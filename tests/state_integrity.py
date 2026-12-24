"""Portable, local tests. No learner profile, network, tutor, GitHub or credentials."""
import base64,json,sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from state_store import merge_state,backup_materials,restore_materials
def js(x):return json.dumps(x)
class StateTests(unittest.TestCase):
    def merge(self,key,old,first,second):
        a,_=merge_state({key:js(old)}, {key:[js(old),js(first)]})
        result,conflict=merge_state(a,{key:[js(old),js(second)]})
        return json.loads(result[key]),conflict
    def test_distinct_workbook_cases(self):
        for key in ('cv-study-3:1-1','surrey-ethics-workbook-3:1'):
            v,c=self.merge(key,{'q':{}},{'q':{'0':{'ok':True}}},{'q':{'1':{'ok':False}}})
            self.assertEqual(len(v['q']),2);self.assertFalse(c)
    def test_profile_completion(self):
        v,c=self.merge('studySpace.v1',{'done':{}},{'done':{'a':'x'}},{'done':{'b':'y'}})
        self.assertEqual(v['done'],{'a':'x','b':'y'});self.assertFalse(c)
    def test_same_question_keeps_atomic_answer(self):
        v,c=self.merge('cv-study-3:0',{'q':{}},{'q':{'1':{'idx':0,'ok':True,'order':[0,1]}}},{'q':{'1':{'idx':1,'ok':False,'order':[1,0]}}})
        self.assertEqual(v['q']['1'],{'idx':0,'ok':True,'order':[0,1]});self.assertEqual(len(c),1)
    def test_fml_unchanged_round_merge_and_pass(self):
        a={'items':[{'j':1,'correct':0,'order':[0,1,2]},{'j':2,'correct':1,'order':[2,1,0]}],'passed':False}
        b=json.loads(js(a));b['items'][0]['pick']=0
        c=json.loads(js(a));c['items'][1]['pick']=1
        v,conf=self.merge('fml-mcq-1-1',{'section-1':a},{'section-1':b},{'section-1':c})
        self.assertTrue(v['section-1']['passed']);self.assertFalse(conf)
    def test_conflicting_new_round_remains_coherent(self):
        a={'items':[{'j':1,'correct':0,'order':[0,1,2]}],'passed':False}
        b={'items':[{'j':2,'correct':1,'order':[2,0,1],'pick':1}],'passed':True}
        c={'items':[{'j':1,'correct':0,'order':[0,1,2],'pick':0}],'passed':True}
        v,conf=self.merge('fml-mcq-1-1',{'section-1':a},{'section-1':b},{'section-1':c})
        self.assertEqual(v['section-1']['items'],b['items']);self.assertTrue(conf)
    def test_dictionary_stats_not_torn_round(self):
        a={'stats':{},'queue':['x','y'],'i':0,'pick':None,'options':['x','y'],'mode':'term'}
        b=dict(a,stats={'x':{'right':True,'attempts':1}},pick='x')
        c=dict(a,stats={'z':{'right':True,'attempts':1}},queue=['z','y'],pick='z',options=['z','y'])
        v,conf=self.merge('study64/dictionary-v1/0/0',a,b,c)
        self.assertEqual(set(v['stats']),{'x','z'});self.assertEqual(v['queue'],b['queue']);self.assertEqual(v['pick'],'x')
    def test_checklist(self):
        v,c=self.merge('study-checks',[False,False],[True,False],[False,True]);self.assertEqual(v,[True,True])
    def test_delete_and_independent_edit(self):
        v,c=self.merge('cv-study-3:1',{'q':{'a':{'ok':True}}},{'q':{}},{'q':{'a':{'ok':True},'b':{'ok':True}}})
        self.assertEqual(v['q'],{'b':{'ok':True}});self.assertFalse(c)
    def test_history_distinct_initial_events(self):
        a={'eventId':'a','at':1};b={'eventId':'b','at':2}
        state,_=merge_state({}, {'history66':[None,js([a])]})
        v,c=merge_state(state,{'history66':[None,js([b])]})
        self.assertEqual(json.loads(v['history66']),[a,b]);self.assertFalse(c)
    def test_modern_history_migration_keeps_legacy_and_awards(self):
        e={'m':1,'r':0,'key':'foo','type':'MCQ','ok':True,'help':False,'day':'2026-12-24','at':42,'eventId':'old'}
        legacy={'m':0,'r':0,'key':'legacy','type':'MCQ','ok':False,'help':False,'day':'2026-12-24'}
        state={'history66':js([legacy,legacy,e]),'@mastery2/award/question/foo':js({'xp':10,'kind':'question','day':'2026-12-24'})}
        result,c=merge_state(state,{})
        self.assertEqual(json.loads(result['history66']),[legacy,legacy])
        self.assertEqual(json.loads(result['@mastery2/event/old']),e)
        self.assertEqual(result['@mastery2/award/question/foo'],state['@mastery2/award/question/foo'])
        self.assertFalse(c)
        # An outdated device still sends a duplicate history entry; no duplicate
        # persists, nor may stale deletion erase its canonical attempt/award.
        after,c=merge_state(result,{'history66':[None,js([legacy,e])],'@mastery2/event/old':['@immutable-present-v1',None],'@mastery2/award/question/foo':[None,None]})
        self.assertEqual(after,result);self.assertFalse(c)
    def test_history_not_truncated_and_conflicting_event_preserved(self):
        rows=[{'key':str(i)} for i in range(1800)]
        state={'history66':js(rows)}
        after,c=merge_state(state,{'history66':[js(rows),js(rows[-50:])]})
        self.assertEqual(json.loads(after['history66']),rows);self.assertFalse(c)
        e={'m':1,'r':0,'key':'foo','type':'MCQ','ok':True,'help':False,'day':'2026-12-24','at':42,'eventId':'old'}
        differing=dict(e,ok=False)
        result,_=merge_state({'@mastery2/event/old':js(e),'history66':js([differing])},{})
        self.assertEqual(json.loads(result['history66']),[differing])
        self.assertEqual(json.loads(result['@mastery2/event/old']),e)
    def test_dictionary_directional_latest_atomic_and_increment_total(self):
        key='study64/dictionary-v1/0/0'
        base={'directional':{'term':{'x':{'right':False,'at':1,'attempts':1}}}}
        a={'directional':{'term':{'x':{'right':False,'at':3,'attempts':2}}}}
        b={'directional':{'term':{'x':{'right':True,'at':2,'attempts':2}},'definition':{'x':{'right':True,'at':2,'attempts':1}}}}
        result,c=self.merge(key,base,a,b)
        self.assertEqual(result['directional']['term']['x'],{'right':False,'at':3,'attempts':3})
        self.assertTrue(result['directional']['definition']['x']['right']);self.assertFalse(c)
    def test_independent_focus_sessions_and_repeat(self):
        legacy={'focus':js({'2026-12-24':25})}
        mac={'day':'2026-12-24','minutes':25,'at':1}
        phone={'day':'2026-12-24','minutes':20,'at':2}
        a,_=merge_state(legacy,{'@focus2/session/mac':[None,js(mac)]})
        b,conflicts=merge_state(a,{'@focus2/session/phone':[None,js(phone)]})
        c,repeated=merge_state(b,{'@focus2/session/mac':[None,js(mac)]})
        self.assertFalse(conflicts);self.assertFalse(repeated)
        self.assertEqual(b,c)
        self.assertEqual(json.loads(c['focus'])['2026-12-24']+sum(json.loads(v)['minutes'] for k,v in c.items() if k.startswith('@focus2/session/')),70)
    def test_conflict_recovery_keeps_remote_and_local(self):
        v,c=self.merge('notes',{'text':'old'},{'text':'remote'},{'text':'local'})
        self.assertEqual(v['text'],'remote');self.assertEqual(c[0]['proposed'],{'value':'local'})
    def test_invalid_delta_no_partial_mutation(self):
        state={'a':'old'}
        with self.assertRaises(ValueError):merge_state(state,{'a':['old','new'],'b':'bad'})
        self.assertEqual(state,{'a':'old'})
    def test_pdf_bundle_safe_and_portable(self):
        with tempfile.TemporaryDirectory() as a,tempfile.TemporaryDirectory() as b:
            a,b=Path(a),Path(b);(a/'materials').mkdir();raw=b'%PDF-1.4\nsynthetic test\n%%EOF'
            url='materials/FML-2024.pdf';(a/url).write_bytes(raw);values={'studySpace.v1':js({'extra':[{'url':url}]})}
            bundle=backup_materials(a,values);self.assertEqual(bundle['format'],'study-space-2');self.assertEqual(bundle['missingMaterials'],[])
            result=restore_materials(b,bundle);self.assertEqual(result['restored'],1);self.assertEqual((b/url).read_bytes(),raw)
            self.assertEqual(restore_materials(b,bundle)['alreadyPresent'],1)
            bad=dict(bundle,materials={url:base64.b64encode(b'%PDF-1.4 different').decode()})
            with self.assertRaises(ValueError):restore_materials(b,bad)
            self.assertEqual((b/url).read_bytes(),raw)
    def test_invalid_pdf_path_and_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);values={'studySpace.v1':js({'extra':[{'url':'materials/../untrusted.pdf'}]})}
            with self.assertRaises(ValueError):backup_materials(root,values)
            values={'studySpace.v1':js({'extra':[{'url':'materials/test.pdf'}]})}
            bundle={'format':'study-space-2','values':values,'materials':{'materials/test.pdf':base64.b64encode(b'not pdf').decode()}}
            with self.assertRaises(ValueError):restore_materials(root,bundle)
            self.assertFalse((root/'materials').exists())
    def test_missing_pdf_report(self):
        with tempfile.TemporaryDirectory() as tmp:
            bundle=backup_materials(Path(tmp),{'studySpace.v1':js({'extra':[{'url':'materials/missing.pdf'}]})})
            self.assertEqual(bundle['missingMaterials'],['materials/missing.pdf'])
if __name__=='__main__':unittest.main(verbosity=2)
