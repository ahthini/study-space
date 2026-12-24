"""Local-only authentication and offline manifest probes; never access real profiles."""
import json,os,sys,tempfile,http.client,threading,unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from offline_manifest import manifest
class OfflineSecurity(unittest.TestCase):
    def test_secure_pairing_and_manifest(self):
        with tempfile.TemporaryDirectory() as temp:
            os.environ['STUDY_HOME']=temp
            import start
            start.HOME.joinpath('desktop').write_text('only-test')
            start.PHONE.write_text('test-phone-token')
            host='test-machine.tail123.ts.net'
            server=ThreadingHTTPServer(('127.0.0.1',0),start.App)
            server.host=host;server.secure_phone=True
            threading.Thread(target=server.serve_forever,daemon=True).start()
            def req(method,path,body=None,cookie=None,origin=None,hostname=host):
                c=http.client.HTTPConnection('127.0.0.1',server.server_port,timeout=10)
                headers={'Host':hostname}
                if cookie:headers['Cookie']=cookie
                if origin:headers['Origin']=origin
                if body is not None:headers['Content-Type']='application/json';body=json.dumps(body)
                c.request(method,path,body,headers);r=c.getresponse();out=(r.status,r.getheader('Set-Cookie'),r.read());c.close();return out
            origin='https://'+host
            try:
                code,cookie,body=req('GET','/')
                self.assertEqual(code,403);self.assertIn(b'Pair Study Space',body)
                self.assertEqual(req('GET','/offline-manifest')[0],403)
                self.assertEqual(req('GET','/0/Week_1_Revision_Guide.html')[0],403)
                self.assertEqual(req('GET','/manifest.webmanifest')[0],200)
                self.assertEqual(req('GET','/',hostname='wrong.ts.net')[0],403)
                start.pair=('dummy-test-ticket',__import__('time').time()+300,host,'24681357',5)
                self.assertEqual(req('POST','/offline-pair',{'code':'24681357'},origin='https://wrong.ts.net')[0],403)
                self.assertEqual(req('POST','/offline-pair',{'code':'00000000'},origin=origin)[0],403)
                result=req('POST','/offline-pair',{'code':'24681357'},origin=origin)
                self.assertEqual(result[0],200);self.assertIn('; Secure',result[1]);self.assertIn('HttpOnly',result[1])
                self.assertEqual(req('POST','/offline-pair',{'code':'24681357'},origin=origin)[0],403)
                token='study=test-phone-token'
                r=req('GET','/offline-manifest',cookie=token)
                self.assertEqual(r[0],200);m=json.loads(r[2])
                self.assertTrue(any(a['path']=='/index.html' for a in m['assets']))
                self.assertEqual(sum(a['path'].endswith('Revision_Guide.html') for a in m['assets']),32)
                self.assertFalse(any('/materials/' in a['path'] or 'state.json' in a['path'] for a in m['assets']))
                self.assertEqual(req('POST','/sync',{},cookie=token,origin=origin)[0],200)
                self.assertEqual(req('POST','/sync',{},cookie=token,origin='http://'+host)[0],403)
                start.PHONE.unlink()
                self.assertEqual(req('GET','/offline-manifest',cookie=token)[0],403)
            finally:server.shutdown();server.server_close()
if __name__=='__main__':unittest.main(verbosity=2)
