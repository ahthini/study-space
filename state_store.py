"""Three-way study state merge and bounded private backup material helpers."""
import base64
from collections import Counter
import json
import re
import time
from pathlib import Path

MISSING = object()
PDF_URL = re.compile(r'materials/([A-Za-z0-9][A-Za-z0-9._ -]{0,119}\.pdf)\Z')
MAX_PDF = 8_000_000
MAX_MATERIALS = 32_000_000
MAX_BACKUP_JSON = 60_000_000
MAX_STATE_BYTES = 12_000_000

def equal(a,b):
    return a is b or (a is not MISSING and b is not MISSING and a==b)

def encoded(x):
    return {'missing': True} if x is MISSING else {'value': x}

def conflict(key,path,base,proposed,kept,records):
    if not key.startswith(('@mastery2/award/','@xp30/quiz/')):
        records.append({'key':key,'path':list(path),'base':encoded(base),'proposed':encoded(proposed),'kept':encoded(kept)})
    return kept

IMMUTABLE_PREFIXES = ('@mastery2/event/', '@mastery2/award/', '@focus2/session/')

def immutable(key):
    return key.startswith(IMMUTABLE_PREFIXES)

def json_equal(a,b):
    if equal(a,b):return True
    try:return json.loads(a)==json.loads(b)
    except (ValueError,TypeError):return False

def history_union(*groups):
    # Genuine legacy entries have no IDs; keep their original multiplicities.
    # New entries with an eventId are copied into the immutable store below.
    result=[];have=Counter()
    for group in groups:
        seen=Counter()
        for item in group:
            ident=json.dumps(item,sort_keys=True,ensure_ascii=False,separators=(',',':'))
            seen[ident]+=1
            if seen[ident]>have[ident]:result.append(item);have[ident]+=1
    return result

def valid_event(item):
    # Only migrate well-formed modern attempt records. Keep malformed or
    # conflicting legacy entries intact for the browser recovery validator.
    if not isinstance(item,dict):return False
    integer=lambda v:type(v) is int and v>=0
    return (isinstance(item.get('eventId'),str) and bool(item['eventId']) and len(item['eventId'])<3900
            and type(item.get('m')) is int and item['m'] in (0,1,2) and integer(item.get('r'))
            and isinstance(item.get('key'),str) and isinstance(item.get('type'),str)
            and type(item.get('ok')) is bool and type(item.get('help')) is bool
            and isinstance(item.get('day'),str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}',item['day']) is not None
            and integer(item.get('at')))

def compact_history(result):
    try:rows=json.loads(result['history66'])
    except (KeyError,TypeError,ValueError):return
    if not isinstance(rows,list):return
    keep=[]
    for row in rows:
        if not valid_event(row):keep.append(row);continue
        key='@mastery2/event/'+row['eventId']
        value=json.dumps(row,ensure_ascii=False,separators=(',',':'))
        if key not in result:result[key]=value
        elif not json_equal(result[key],value):keep.append(row)
    if len(keep)!=len(rows):result['history66']=json.dumps(keep,ensure_ascii=False,separators=(',',':'))


def merge_tree(base,proposed,remote,key,path,records):
    # A change to a different subtree is independent; preserve both.
    if equal(proposed,remote) or equal(remote,base):return proposed
    if equal(proposed,base):return remote
    # Answer records and term results must stay atomic; otherwise the chosen
    # option and its grade could be combined from two different attempts.
    if key.startswith('study64/dictionary-v1/') and len(path)==3 and path[0]=='directional' and path[1] in ('term','definition'):
        def valid_attempt(v):
            return isinstance(v,dict) and type(v.get('right')) is bool and type(v.get('attempts')) is int and v['attempts']>=0 and type(v.get('at')) in (int,float) and v['at']>=0
        if valid_attempt(proposed) and valid_attempt(remote):
            winner=dict(proposed if proposed['at']>remote['at'] else remote)
            previous=base['attempts'] if valid_attempt(base) else 0 if base is MISSING else None
            if previous is not None and min(proposed['attempts'],remote['attempts'])>=previous:
                winner['attempts']=proposed['attempts']+remote['attempts']-previous
            return winner
        return conflict(key,path,base,proposed,remote,records)
    atomic=(len(path)>=2 and path[-2] in ('q','stats'))
    if atomic:return conflict(key,path,base,proposed,remote,records)
    if isinstance(proposed,dict) and isinstance(remote,dict) and (base is MISSING or isinstance(base,dict)):
        a={} if base is MISSING else base
        result={}
        for k in dict.fromkeys([*remote,*proposed,*a]):
            v=merge_tree(a.get(k,MISSING),proposed.get(k,MISSING),remote.get(k,MISSING),key,path+(k,),records)
            if v is not MISSING:result[k]=v
        # A shuffled dictionary round should not become a mix of two rounds.
        if key.startswith('study64/dictionary-v1/') and not path:
            fields=('queue','i','pick','options','mode')
            left=tuple(proposed.get(k,MISSING) for k in fields)
            right=tuple(remote.get(k,MISSING) for k in fields)
            old=tuple(a.get(k,MISSING) for k in fields)
            if not equal(left,old) and not equal(right,old) and not equal(left,right):
                for k in fields:
                    if k in remote:result[k]=remote[k]
                    else:result.pop(k,None)
        # FML quiz pass status is determined by the merged attempts.
        if key.startswith('fml-mcq-1-') and len(path)==1 and isinstance(result.get('items'),list) and all(isinstance(v,dict) and 'correct' in v for v in result['items']):
            result['passed']=bool(result['items']) and all(v.get('pick',MISSING)==v['correct'] for v in result['items'])
        return result
    if isinstance(base,list) and isinstance(proposed,list) and isinstance(remote,list):
        # FML's in-progress quiz stores items in a positional array. Merge only
        # when the round is unchanged and every position has the same identity.
        if path and path[-1]=='items' and key.startswith('fml-mcq-1-') and len(base)==len(proposed)==len(remote):
            def identity(x):
                if not isinstance(x,dict):return None
                return tuple(json.dumps(x.get(k),sort_keys=True) for k in ('j','correct','reverse','order'))
            if all(identity(a)==identity(b)==identity(c) and identity(a) is not None for a,b,c in zip(base,proposed,remote)):
                return [merge_tree(a,b,c,key,path+(str(i),),records) if not (a!=b and a!=c and b!=c) else conflict(key,path+(str(i),),a,b,c,records) for i,(a,b,c) in enumerate(zip(base,proposed,remote))]
        # Boolean-only independent checklist entries can be merged positionally.
        if len(base)==len(proposed)==len(remote) and all(isinstance(v,bool) for row in (base,proposed,remote) for v in row):
            return [merge_tree(a,b,c,key,path+(str(i),),records) for i,(a,b,c) in enumerate(zip(base,proposed,remote))]
    return conflict(key,path,base,proposed,remote,records)

def json_value(raw):
    if raw is MISSING:return MISSING
    return json.loads(raw)

def merge_state(state,delta):
    if not isinstance(delta,dict):raise ValueError('Invalid sync delta')
    result=dict(state);records=[]
    for key,change in delta.items():
        if not isinstance(key,str) or len(key)>4000 or not isinstance(change,list) or len(change)!=2:raise ValueError('Invalid sync entry')
        old,new=change
        if not isinstance(old,(str,type(None))) or not isinstance(new,(str,type(None))):raise ValueError('Invalid value')
        current=result.get(key,MISSING)
        old=MISSING if old is None else old;new=MISSING if new is None else new
        if immutable(key):
            if new is MISSING:continue
            if current is MISSING:result[key]=new
            elif not json_equal(current,new):conflict(key,(),old,new,current,records)
            continue
        if key=='history66':
            try:
                a=json.loads(current) if current is not MISSING else []
                b=json.loads(new) if new is not MISSING else []
                c=json.loads(old) if old is not MISSING else []
                if all(isinstance(x,list) for x in (a,b,c)):
                    combined=history_union(a,b,c)
                    if combined or current is not MISSING or new is not MISSING:
                        result[key]=json.dumps(combined,ensure_ascii=False,separators=(',',':'))
                    continue
            except (ValueError,TypeError):pass
        if equal(current,new):continue
        if equal(current,old):chosen=new
        elif equal(old,new):continue
        else:
            try:
                old_obj,new_obj,remote_obj=map(json_value,(old,new,current))
                if key=='history66' and old_obj is MISSING and isinstance(new_obj,list) and isinstance(remote_obj,list):old_obj=[]
                if key!='history66' and not isinstance(old_obj,(dict,list)) and old_obj is not MISSING:
                    raise TypeError()
                merged=merge_tree(old_obj,new_obj,remote_obj,key,(),records)
                chosen=MISSING if merged is MISSING else json.dumps(merged,ensure_ascii=False,separators=(',',':'))
            except (ValueError,TypeError,RecursionError):
                chosen=conflict(key,(),old,new,current,records)
        if chosen is MISSING:result.pop(key,None)
        else:result[key]=chosen
    compact_history(result)
    return result,records

def save_conflicts(home,records):
    if not records:return
    path=home/('sync-recovery-'+str(time.time_ns())+'.json')
    with path.open('x',encoding='utf8') as f:json.dump({'format':'study-space-sync-recovery-1','conflicts':records},f,ensure_ascii=False)
    path.chmod(0o600)

def material_refs(values):
    if not isinstance(values,dict) or not all(isinstance(k,str) and isinstance(v,str) for k,v in values.items()):raise ValueError('Invalid storage map')
    if len(json.dumps(values).encode('utf8'))>MAX_STATE_BYTES:raise ValueError('Backup too large')
    profile=json.loads(values['studySpace.v1'])
    extra=profile.get('extra',[])
    if not isinstance(extra,list):raise ValueError('Invalid extra sessions')
    refs=[]
    for x in extra:
        if not isinstance(x,dict):raise ValueError('Invalid session')
        url=x.get('url','')
        if isinstance(url,str) and url.startswith('materials/'):
            if not PDF_URL.fullmatch(url):raise ValueError('Invalid PDF reference')
            if url not in refs:refs.append(url)
    return refs

def backup_materials(home,values):
    refs=material_refs(values)
    folder=home/'materials';materials={};missing=[];total=0
    if folder.is_symlink():raise ValueError('Invalid material folder')
    for url in refs:
        f=folder/PDF_URL.fullmatch(url).group(1)
        if not f.is_file() or f.is_symlink():missing.append(url);continue
        size=f.stat().st_size
        if size>MAX_PDF or total+size>MAX_MATERIALS:raise ValueError('Material bundle is too large')
        raw=f.read_bytes()
        if not raw.startswith(b'%PDF-'):missing.append(url);continue
        total+=len(raw);materials[url]=base64.b64encode(raw).decode('ascii')
    return {'format':'study-space-2','values':values,'materials':materials,'missingMaterials':missing}

def restore_materials(home,bundle):
    if bundle.get('format')!='study-space-2':raise ValueError('Invalid backup version')
    refs=set(material_refs(bundle.get('values')))
    materials=bundle.get('materials',{})
    if not isinstance(materials,dict) or not set(materials)<=refs:raise ValueError('Unexpected material')
    folder=home/'materials';decoded={};total=0
    if folder.is_symlink():raise ValueError('Invalid material folder')
    # Validate all data and collision checks before creating any material.
    for url,content in materials.items():
        match=PDF_URL.fullmatch(url)
        if not match or not isinstance(content,str) or len(content)>MAX_PDF*4//3+8:raise ValueError('Invalid PDF')
        raw=base64.b64decode(content,validate=True);total+=len(raw)
        if len(raw)>MAX_PDF or total>MAX_MATERIALS or not raw.startswith(b'%PDF-'):raise ValueError('Invalid PDF')
        f=folder/match.group(1)
        if f.is_symlink() or (f.exists() and (not f.is_file() or f.read_bytes()!=raw)):raise ValueError('Existing PDF differs; no files replaced')
        decoded[f]=raw
    created=[]
    try:
        if decoded:folder.mkdir(mode=0o700,exist_ok=True)
        for f,raw in decoded.items():
            if f.exists():continue
            with f.open('xb') as handle:
                created.append(f);handle.write(raw)
    except OSError:
        for f in created:f.unlink(missing_ok=True)
        raise
    return {'restored':len(created),'alreadyPresent':len(decoded)-len(created),'missingMaterials':sorted(url for url in refs if not (folder/PDF_URL.fullmatch(url).group(1)).is_file())}
