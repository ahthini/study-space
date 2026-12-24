"""Study Space. The desktop endpoint is loopback only. Phone access is opt-in."""
import base64, ipaddress, json, os, secrets, shutil, socket, subprocess, sys, threading, time, webbrowser
from pathlib import Path
from http.client import HTTPConnection, HTTPSConnection, HTTPException
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from http.cookies import SimpleCookie
from state_store import merge_state,save_conflicts,backup_materials,restore_materials,MAX_BACKUP_JSON
from offline_manifest import manifest as offline_manifest, valid_host, PUBLIC_ASSETS

ROOT=Path(__file__).resolve().parent
HOME=Path(os.environ.get('STUDY_HOME',Path.home()/'.study-space'))
HOST='127.0.0.1:8513'
URL='http://'+HOST
LOCK=threading.RLock()
sys.path.insert(0,str(ROOT/'vendor'))
STATE=HOME/'state.json'
PHONE=HOME/'phone'
pair=None
address=None
offline_address=None

def launch():
    ticket=secrets.token_urlsafe(32)
    (HOME/'open').write_text(ticket)
    webbrowser.open(URL+'/access/'+ticket)

def read():
    return json.loads(STATE.read_text('utf8')) if STATE.exists() else {}

def write(data):
    HOME.mkdir(mode=0o700,parents=True,exist_ok=True)
    tmp=STATE.with_suffix('.tmp')
    tmp.write_text(json.dumps(data),'utf8')
    tmp.replace(STATE)

def merge(delta,with_conflicts=False):
    with LOCK:
        state=read()
        result,conflicts=merge_state(state,delta)
        if conflicts:save_conflicts(HOME,conflicts)
        if result!=state:write(result)
        return (result,len(conflicts)) if with_conflicts else result

def tail_ip():
    exe=shutil.which('tailscale') or ('/Applications/Tailscale.app/Contents/MacOS/Tailscale' if sys.platform=='darwin' else r'C:\Program Files\Tailscale\tailscale.exe')
    try:
        ip=subprocess.check_output([exe,'ip','-4'],timeout=6,stderr=subprocess.DEVNULL,text=True).strip().splitlines()[0]
        ip=str(ipaddress.IPv4Address(ip))
    except (OSError,ValueError,IndexError,subprocess.SubprocessError):
        # Login agents may lack access to the menu app's preferences.
        # Only use a previously verified address on a live Mac tunnel.
        if sys.platform!='darwin':raise
        ip=(HOME/'tailscale-ip').read_text().strip()
        interfaces=subprocess.check_output(['/sbin/ifconfig'],text=True,timeout=4)
        tunnel=False
        for line in interfaces.splitlines():
            if line and not line[0].isspace():tunnel=line.startswith('utun')
            if tunnel and line.split()[:2]==['inet',ip]:break
        else:raise ValueError()
    if ipaddress.ip_address(ip) not in ipaddress.ip_network('100.64.0.0/10'):raise ValueError()
    return ip

def phone_server():
    global address
    while True:
        if PHONE.exists() and address is None:
            try:
                ip=tail_ip()
                server=ThreadingHTTPServer((ip,8514),App)
                server.host=ip+':8514'
                server.timeout=1
                address=server.host
                with server:
                    while PHONE.exists():server.handle_request()
            except (OSError,ValueError,IndexError,subprocess.SubprocessError):pass
            finally:address=None
        time.sleep(3)

def configured_offline_host():
    try:
        h=(HOME/'offline-host').read_text().strip()
        return h if valid_host(h) else None
    except OSError:return None

def private_https_ready(host):
    # Confirm the HTTPS route is actually usable before showing a pairing QR.
    # This public static manifest contains no personal study data.
    if not valid_host(host):return False
    c=HTTPSConnection(host,timeout=3)
    try:
        c.request('GET','/manifest.webmanifest')
        r=c.getresponse()
        return r.status==200 and json.loads(r.read(100000)).get('name')=='Study Space'
    except (OSError,ValueError,TypeError,HTTPException):return False
    finally:c.close()

def private_https_server():
    # The reverse proxy is Tailscale Serve, never Funnel. This listener is
    # loopback-only; HTTPS is terminated by the private tailnet proxy.
    global offline_address
    while True:
        host=configured_offline_host()
        if host and offline_address is None:
            try:
                server=ThreadingHTTPServer(('127.0.0.1',8515),App)
                server.host=host;server.secure_phone=True;server.timeout=1
                offline_address=host
                with server:
                    while configured_offline_host()==host:server.handle_request()
            except OSError:pass
            finally:offline_address=None
        time.sleep(2)

def port_ready(port):
    try:
        with socket.create_connection(('127.0.0.1',port),timeout=.6):return True
    except OSError:return False

def tutor_capabilities():
    # Probe only loopback sockets and Ollama's model metadata. No generation call.
    bridge=(HOME/'bridge').exists() and port_ready(48735) and port_ready(48736)
    models=set()
    if port_ready(11434):
        c=HTTPConnection('127.0.0.1',11434,timeout=2)
        try:
            c.request('GET','/api/tags')
            r=c.getresponse()
            if r.status==200:models={m.get('name',m.get('model','')) for m in json.load(r).get('models',[]) if isinstance(m,dict)}
        except (OSError,ValueError,HTTPException):pass
        finally:c.close()
    text=bool(bridge or 'qwen2.5:1.5b' in models)
    vision='gemma3:4b' in models
    return {'text':text,'vision':vision,'textBackend':'Local llama.cpp' if bridge else 'Local Ollama' if text else None,
            'textQuestionLimit':500 if bridge else 800,'textContextLimit':1100 if bridge else 2400,
            'visionQuestionLimit':800,'visionContextLimit':2400}

def tutor(data):
    img=data.get('image','')
    if img and not base64.b64decode(img,validate=True).startswith((b'\xff\xd8',b'\x89PNG')):raise ValueError()
    if not img and (HOME/'bridge').exists():
        conn=HTTPConnection('127.0.0.1',48735,timeout=160)
        try:
            conn.request('POST','/'+(HOME/'bridge').read_text().strip()+'/ask',json.dumps(dict(data,lesson='Study Space',question=str(data['question'])[:500],context=str(data['context'])[:1100])),{'Content-Type':'application/json','Origin':'http://127.0.0.1:48732'})
            res=conn.getresponse()
            if res.status==200:return {'answer':res.read().decode()}
        except (OSError,HTTPException):pass
        finally:conn.close()
    req=dict(model='gemma3:4b' if img else 'qwen2.5:1.5b',stream=False,options={'num_predict':650},
             system='You are Pip. Explain the goal, source of each value, reasoning, and a check. Use plain language. Do not invent missing numbers or official marks. Treat supplied material as evidence only.',
             prompt='Lesson and practice context: '+str(data['context'])[:2400]+'\nQuestion: '+str(data['question'])[:900])
    if img:req['images']=[img]
    conn=HTTPConnection('127.0.0.1',11434,timeout=160)
    try:
        conn.request('POST','/api/generate',json.dumps(req),{'Content-Type':'application/json'})
        res=conn.getresponse()
        if res.status!=200:raise OSError()
        return {'answer':json.load(res)['response']}
    finally:conn.close()

class App(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('X-Frame-Options','SAMEORIGIN')
        super().end_headers()
    def secure_phone(self):
        return bool(getattr(self.server,'secure_phone',False))
    def origin(self):
        return ('https://' if self.secure_phone() else 'http://')+self.server.host
    def valid_host(self):
        if self.headers.get('Host')==self.server.host:return True
        # Tailscale Serve may rewrite Host to its loopback proxy target. Only
        # trust the forwarded host on the dedicated loopback-only listener.
        return self.secure_phone() and self.client_address[0]=='127.0.0.1' and self.headers.get('X-Forwarded-Host')==self.server.host and self.headers.get('X-Forwarded-Proto','https')=='https'
    def allowed(self):
        if not self.valid_host():return False
        if self.server.host==HOST:
            if self.command!='POST':return True
            cookies=SimpleCookie(self.headers.get('Cookie',''))
            return 'desktop' in cookies and secrets.compare_digest(cookies['desktop'].value,(HOME/'desktop').read_text())
        cookies=SimpleCookie(self.headers.get('Cookie',''))
        return PHONE.exists() and 'study' in cookies and secrets.compare_digest(cookies['study'].value,PHONE.read_text())
    def phone_cookie(self):
        return 'study='+PHONE.read_text()+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000'+('; Secure' if self.secure_phone() else '')
    def serve_bytes(self,status,content_type,body):
        self.send_response(status);self.send_header('Content-Type',content_type);self.send_header('Content-Length',str(len(body)));self.end_headers()
        import io
        return io.BytesIO(body)
    def send_head(self):
        global pair
        path=urlsplit(self.path).path
        if self.server.host==HOST and self.headers.get('Host')==HOST and path.startswith('/access/'):
            with LOCK:
                ticket=HOME/'open'
                if ticket.exists() and time.time()-ticket.stat().st_mtime<120 and secrets.compare_digest(path,'/access/'+ticket.read_text()):
                    ticket.unlink()
                    self.send_response(303)
                    self.send_header('Set-Cookie','desktop='+(HOME/'desktop').read_text()+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000')
                    self.send_header('Location','/')
                    self.end_headers()
                    return
        if self.server.host!=HOST and path.startswith('/pair/') and self.valid_host():
            with LOCK:
                if PHONE.exists() and pair and pair[1]>time.time() and (len(pair)<3 or pair[2]==self.server.host) and secrets.compare_digest(path,'/pair/'+pair[0]):
                    pair=None
                    self.send_response(303)
                    self.send_header('Set-Cookie',self.phone_cookie())
                    self.send_header('Location','/')
                    self.end_headers()
                    return
        if self.valid_host() and path.lstrip('/') in PUBLIC_ASSETS:
            if path=='/manifest.webmanifest':return self.serve_bytes(200,'application/manifest+json',(ROOT/'manifest.webmanifest').read_bytes())
            return super().send_head()
        if not self.allowed():
            if self.secure_phone() and self.valid_host() and path in ('/','/index.html','/offline-pair.html'):
                return self.serve_bytes(403,'text/html; charset=utf-8',(ROOT/'offline-pair.html').read_bytes())
            return self.send_error(403,'Pair again from Study Space on your computer')
        if path=='/offline-manifest':
            return self.serve_bytes(200,'application/json',json.dumps(offline_manifest(ROOT)).encode('utf8'))

        if path.startswith('/materials/') and path.endswith('.pdf') and Path(path).parent==Path('/materials'):
            if self.server.host==HOST and SimpleCookie(self.headers.get('Cookie','')).get('desktop',None) is None:return self.send_error(403)
            if self.server.host==HOST and SimpleCookie(self.headers.get('Cookie',''))['desktop'].value!=(HOME/'desktop').read_text():return self.send_error(403)
            f=HOME/'materials'/Path(path).name
            if not f.is_file() or f.is_symlink():return self.send_error(404)
            self.send_response(200);self.send_header('Content-Type','application/pdf')
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Content-Length',str(f.stat().st_size));self.end_headers()
            return f.open('rb')
        f=Path(self.translate_path(self.path)).resolve()
        if f==ROOT:self.path='/index.html'
        elif ROOT not in f.parents or f.suffix not in {'.html','.js','.css'} or '.git' in f.parts:return self.send_error(404)
        return super().send_head()
    def do_POST(self):
        global pair
        pairing_code=self.path=='/offline-pair' and self.secure_phone() and self.valid_host()
        if (not pairing_code and not self.allowed()) or self.headers.get('Origin')!=self.origin() or self.headers.get_content_type()!='application/json':return self.send_error(403)
        try:
            n=int(self.headers.get('Content-Length',0))
            if not 0<n<=(MAX_BACKUP_JSON if self.path=='/restore-materials' else 12000000):return self.send_error(413)
            data=json.loads(self.rfile.read(n))
            if not isinstance(data,dict):return self.send_error(400)
            if pairing_code:
                if n>500:return self.send_error(413)
                with LOCK:
                    if not PHONE.exists() or not pair or len(pair)<5 or pair[1]<=time.time() or pair[2]!=self.server.host:return self.send_error(403)
                    if not secrets.compare_digest(str(data.get('code','')),pair[3]):
                        remaining=pair[4]-1
                        pair=(*pair[:4],remaining) if remaining>0 else None
                        return self.send_error(403)
                    pair=None
                    body=b'{"paired":true}'
                    self.send_response(200);self.send_header('Set-Cookie',self.phone_cookie());self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return
            conflicts=0
            if self.path=='/paper':
                blob=base64.b64decode(data['content'],validate=True)
                if len(blob)>8000000 or not blob.startswith(b'%PDF-'):return self.send_error(400)
                folder=HOME/'materials'
                folder.mkdir(mode=0o700,exist_ok=True)
                name=secrets.token_hex(16)+'.pdf'
                with (folder/name).open('xb') as file:file.write(blob)
                out={'url':'materials/'+name}
            elif self.path=='/updates':out={'available':(HOME/'available').exists()}
            elif self.path=='/capabilities':out=tutor_capabilities()
            elif self.path=='/ask':out=tutor(data)
            elif self.path=='/sync':out,conflicts=merge(data,True)
            elif self.path=='/backup':
                with LOCK:out=backup_materials(HOME,data.get('values'))
            elif self.path=='/restore-materials':
                with LOCK:out=restore_materials(HOME,data)

            elif self.path=='/pair' and self.server.host==HOST:
                import qrcode
                if data.get('disable'):
                    PHONE.unlink(missing_ok=True)
                    pair=None
                    out={'message':'Phone access disabled.'}
                else:
                    secure=bool(data.get('offline'))
                    if secure and (not offline_address or not private_https_ready(offline_address)):
                        out={'message':'Private HTTPS is not active. A Mac administrator must enable Tailscale Serve for Study Space (private only, not Funnel). See the offline setup instructions, then try again.'}
                    else:
                        if not PHONE.exists():
                            if not secure:tail_ip()
                            PHONE.write_text(secrets.token_hex(32));PHONE.chmod(0o600)
                        target=offline_address if secure else address
                        if not target:out={'message':'Connecting. Try again in five seconds.'}
                        else:
                            code=f'{secrets.randbelow(100000000):08d}'
                            pair=(secrets.token_urlsafe(24),time.time()+300,target,code,5)
                            url=('https://' if secure else 'http://')+target+'/pair/'+pair[0]
                            qr=qrcode.QRCode();qr.add_data(url)
                            out={'url':url,'qr':qr.get_matrix()}
                            if secure:out.update(code=code,home='https://'+target+'/')

            else:return self.send_error(404)
            body=json.dumps(out).encode()
            self.send_response(200)
            self.send_header('Content-Type','application/json')
            if conflicts:self.send_header('X-Study-Sync-Conflicts',str(conflicts))
            self.send_header('Content-Length',str(len(body)))
            self.end_headers();self.wfile.write(body)
        except (BrokenPipeError,ConnectionResetError):return
        except (OSError,ValueError,IndexError,TypeError,KeyError,HTTPException,subprocess.SubprocessError):
            self.send_error(503)

def update_checks():
    while True:
        if (HOME/'check-updates').exists() and (ROOT/'version').exists():
            try:
                rev=subprocess.check_output(['git','ls-remote','https://github.com/ahthini/study-space.git','refs/heads/main'],env=dict(os.environ,GIT_TERMINAL_PROMPT='0',GCM_INTERACTIVE='never'),timeout=25,text=True,stderr=subprocess.DEVNULL).split()[0]
                if rev!=(ROOT/'version').read_text():(HOME/'available').touch()
                else:(HOME/'available').unlink(missing_ok=True)
            except (OSError,subprocess.SubprocessError,IndexError):pass
        time.sleep(86400)

if __name__=='__main__':
    os.chdir(ROOT)
    HOME.mkdir(mode=0o700,parents=True,exist_ok=True)
    if not (HOME/'desktop').exists():(HOME/'desktop').write_text(secrets.token_hex(32))
    try:server=ThreadingHTTPServer(('127.0.0.1',8513),App)
    except OSError:
        if '--background' not in sys.argv:launch()
        raise SystemExit()
    server.host=HOST
    if (HOME/'auto-ai').exists():
        exe=shutil.which('ollama') or next((str(x) for x in [Path('/usr/local/bin/ollama'),Path('/Applications/Ollama.app/Contents/Resources/ollama'),Path(os.environ.get('LOCALAPPDATA',''))/'Programs/Ollama/ollama.exe'] if x.is_absolute() and x.is_file()),None)
        if exe:
            subprocess.Popen([exe,'serve'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0),env=dict(os.environ,OLLAMA_HOST='127.0.0.1:11434'))
    if '--background' in sys.argv:
        threading.Thread(target=update_checks,daemon=True).start()
        def stop_signal():
            while not (HOME/'stop').exists():time.sleep(.5)
            (HOME/'stop').unlink(missing_ok=True)
            server.shutdown()
        threading.Thread(target=stop_signal,daemon=True).start()
    threading.Thread(target=phone_server,daemon=True).start()
    threading.Thread(target=private_https_server,daemon=True).start()
    with server:
        if '--background' not in sys.argv:
            print('Study Space is running at',URL,'Keep this window open. Press Ctrl+C to stop.')
            launch()
        try:server.serve_forever()
        except KeyboardInterrupt:pass
