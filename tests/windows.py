"""Run only on a disposable Windows runner. Exercises real Windows shell shortcuts."""
import os,sys,time,subprocess,socket,tempfile,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
if sys.platform!='win32' or os.getenv('GITHUB_ACTIONS')!='true' or os.getenv('RUNNER_ENVIRONMENT')!='github-hosted':
    raise SystemExit('Requires disposable GitHub Windows runner')
root=Path(tempfile.mkdtemp())/'Study Space test'
src=root/'Downloaded app'
home=root/'Local profile'
os.environ['STUDY_HOME']=str(home)
src.mkdir(parents=True)
subprocess.run(['git','archive','--format=zip','-o',str(root/'app.zip'),'HEAD'],check=True)
zipfile.ZipFile(root/'app.zip').extractall(src)
def wait(fn):
    for _ in range(80):
        if fn():return
        time.sleep(.25)
    raise RuntimeError('Timed out waiting for '+str(fn))
def up():
    with socket.socket() as s:
        s.settimeout(.2)
        return s.connect_ex(('127.0.0.1',8513))==0
def setup(n):
    err=tempfile.TemporaryFile(mode="w+")
    result=subprocess.run(['cmd','/c','Setup.bat'],input=str(n)+'\n\n',text=True,cwd=src,check=True,timeout=45,stderr=err)
    err.seek(0)
    errors=err.read()
    err.close()
    assert 'Traceback' not in errors,errors
def link(folder,launch=False):
    script=f"""
    $ErrorActionPreference='Stop'
    $s=New-Object -ComObject WScript.Shell
    $p=Join-Path ($s.SpecialFolders.Item('{folder}')) 'Study Space.lnk'
    if (!(Test-Path $p)) {{throw 'Missing shortcut'}}
    $l=$s.CreateShortcut($p)
    if (!(Test-Path $l.TargetPath) -or $l.IconLocation -notmatch 'Pip.ico') {{throw 'Invalid shortcut'}}
    """
    if launch:script+='Start-Process -FilePath $p'
    subprocess.run(['powershell','-NoProfile','-Command',script],check=True)
assert not up()
setup(1)
assert up()
link('Desktop')
link('Startup')
assert len(list((home/'app').glob('[012]/Week_*_Revision_Guide.html')))==32
print('Installed, both shortcuts and 32 weeks present',flush=True)
(home/'stop').touch()
wait(lambda:not up())
link('Startup',True)
wait(up)
print('Startup shortcut passed',flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.clock.install(time=1797692400000)
    def visit():
        (home/'open').write_text('ci-test')
        page.goto('http://127.0.0.1:8513/access/ci-test')
    visit()
    page.fill('#nickname','Tini')
    for i in range(3):page.click('#m'+str(i))
    page.fill('#t60','20:00')
    page.fill('#t61','22:00')
    page.click('#setup .primary')
    page.wait_for_selector('#coach .hero')
    assert page.evaluate('xp()')==0
    page.click('#one53')
    page.select_option('#subject53','-2')
    assert page.locator('.choice53').count()==0
    page.select_option('#subject53','-1')
    page.locator('.choice53').first.click()
    assert page.locator('.yes67').count()==1
    assert page.locator('.no67').count()<=1
    page.click('#revision [data-close]')
    for i in range(3):
        page.locator(f'#library55 details[data-m="{i}"] summary').click()
        page.locator(f'#library55 [data-open="{i}-0"]').first.click()
        page.frame_locator('iframe').first.locator('.rail64').first.wait_for(state='attached')
        page.click('#back')
    wait(lambda:(home/'state.json').exists() and b'Tini' in (home/'state.json').read_bytes())
    assert not errors,errors
    browser.close()
print('Edge onboarding, practice and all three modules passed',flush=True)
before=(home/'state.json').read_bytes()
setup(1)
assert up() and (home/'state.json').read_bytes()==before
print('Refresh preserved progress',flush=True)
setup(5)
wait(lambda:not up())
assert (home/'state.json').read_bytes()==before
print('Shortcut removal preserved progress',flush=True)
proc=subprocess.Popen('cmd /c "Start Study Space.bat"',cwd=src)
wait(up)
print('Portable launch passed')
subprocess.run(['taskkill','/PID',str(proc.pid),'/T','/F'],check=True)
