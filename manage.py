"""Install an isolated copy. Never place progress in the source tree."""
import os, sys, shutil, plistlib, subprocess, tempfile, time, shlex, socket
from pathlib import Path
from start import ROOT, HOME
APP=HOME/'app'
WIN=sys.platform=='win32'
PY=Path(sys.executable)
if WIN:PY=PY.with_name('pythonw.exe')
LABEL='local.studyspace.desktop'
AGENT=Path.home()/'Library/LaunchAgents'/(LABEL+'.plist')
LINK=Path.home()/'Desktop/Study Space.command'
REPO='https://github.com/ahthini/study-space.git'

MAC_ID='local.studyspace.pip'
def managed_app(path):
    try:
        return not path.is_symlink() and plistlib.loads((path/'Contents/Info.plist').read_bytes()).get('StudySpaceLauncher')==MAC_ID
    except (OSError,plistlib.InvalidFileException):return False

def mac_launcher(args):
    dest=LINK.with_suffix('.app')
    dest.parent.mkdir(exist_ok=True,parents=True)
    if dest.exists() and not managed_app(dest):
        raise FileExistsError('Another Study Space app is on the desktop.')
    with tempfile.TemporaryDirectory(dir=dest.parent) as folder:
        app=Path(folder)/dest.name
        res=app/'Contents/Resources'
        res.mkdir(parents=True)
        exe=app/'Contents/MacOS/StudySpace'
        exe.parent.mkdir()
        subprocess.run(['xcrun','swiftc',str(APP/'Study.swift'),'-o',str(exe)],check=True)
        # The generic applet catalog overrides the custom icon on some Macs.
        (res/'Assets.car').unlink(missing_ok=True)
        shutil.copyfile(APP/'Pip.icns',res/'applet.icns')
        info=app/'Contents/Info.plist'
        props=dict(CFBundleExecutable='StudySpace',CFBundlePackageType='APPL',CFBundleVersion='1',NSHighResolutionCapable=True,NSAppTransportSecurity=dict(NSAllowsLocalNetworking=True))
        props.pop('CFBundleIconName',None)
        props.update(CFBundleIdentifier=MAC_ID,StudySpaceLauncher=MAC_ID,
                     CFBundleDisplayName='Study Space',CFBundleName='Study Space',CFBundleIconFile='applet.icns')
        info.write_bytes(plistlib.dumps(props))
        subprocess.run(['/usr/bin/codesign','--force','--sign','-',str(app)],check=True)
        subprocess.run(['/usr/bin/codesign','--verify','--strict',str(app)],check=True)
        old=Path(folder)/'previous.app'
        if dest.exists():dest.rename(old)
        try:app.rename(dest)
        except OSError:
            if old.exists():old.rename(dest)
            raise
    if LINK.is_file() and '# Study Space launcher' in LINK.read_text():LINK.unlink()

def busy():
    try:
        with socket.create_connection(('127.0.0.1',8513),.4):return True
    except OSError:return False

def windows_links(remove=False):
    script="""
    $shell=New-Object -ComObject WScript.Shell
    foreach ($f in 'Startup','Desktop') {
      $path=Join-Path ($shell.SpecialFolders.Item($f)) 'Study Space.lnk'
      $link=$shell.CreateShortcut($path)
      if ((Test-Path $path) -and !$link.Arguments.Contains($env:STUDY_SCRIPT)) { throw 'Shortcut already in use' }
      if ($env:REMOVE_LINK -eq 'yes') { if (Test-Path $path) {Remove-Item -LiteralPath $path}; continue }
      $link.IconLocation=$env:STUDY_ICON+',0'
      $link.TargetPath=$env:STUDY_PY
      $link.Arguments='"'+$env:STUDY_SCRIPT+'"'
      if ($f -eq 'Startup') {$link.Arguments+=' --background'}
      $link.Save()
    }
    """
    subprocess.run(['powershell.exe','-NoProfile','-NonInteractive','-Command',script],check=True,env=dict(os.environ,STUDY_ICON=str(APP/"Pip.ico"),STUDY_PY=str(PY),STUDY_SCRIPT=str(APP/'start.py'),REMOVE_LINK='yes' if remove else 'no'))

def stop():
    if WIN:
        if busy() and (APP/'start.py').exists():(HOME/'stop').touch()
    elif AGENT.exists():
        subprocess.run(['launchctl','bootout','gui/'+str(os.getuid())+'/'+LABEL],check=False)
    for _ in range(25):
        if not busy():break
        time.sleep(.2)
    (HOME/'stop').unlink(missing_ok=True)
    if busy():raise RuntimeError('Close any portable Study Space window with Ctrl+C and retry. Port 8513 is still busy.')

def install(src=ROOT):
    if not WIN and sys.platform!='darwin':raise RuntimeError('Use start.py for portable mode.')
    HOME.mkdir(mode=0o700,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=HOME) as tmp:
        stage=Path(tmp)/'app'
        stage.mkdir()
        for name in ('0','1','2','vendor'):
            shutil.copytree(src/name,stage/name,ignore=shutil.ignore_patterns('__pycache__','.DS_Store'))
        for f in src.iterdir():
            if f.name in ('pip-icon.png','pip-touch.png','Pip.icns','Pip.ico','manifest.webmanifest') or f.suffix in ('.swift','.js','.css','.html','.py','.md','.command','.bat'):shutil.copy2(f,stage/f.name)
        for f in ('start.py','manage.py','index.html','app.js'):assert (stage/f).is_file()
        if (src/'.git').is_dir() and shutil.which('git'):
            rev=subprocess.check_output(['git','rev-parse','HEAD'],cwd=src,text=True).strip()
            (stage/'version').write_text(rev)
        stop()
        if (HOME/'state.json').exists():shutil.copy2(HOME/'state.json',HOME/('backup-'+str(time.time_ns())+'.json'))
        if APP.exists():APP.rename(HOME/('previous-'+str(time.time_ns())))
        stage.rename(APP)
    args=[str(PY),str(APP/'start.py')]
    if WIN:
        windows_links()
        subprocess.Popen(args+['--background'])
    else:
        # A background login agent may lack access to Tailscale preferences.
        try:
            from start import tail_ip
            (HOME/'tailscale-ip').write_text(tail_ip())
        except (OSError,ValueError,IndexError,subprocess.SubprocessError):pass
        AGENT.parent.mkdir(exist_ok=True)
        AGENT.write_bytes(plistlib.dumps(dict(Label=LABEL,ProgramArguments=args+['--background'],RunAtLoad=True,KeepAlive=True)))
        subprocess.run(['launchctl','bootstrap','gui/'+str(os.getuid()),str(AGENT)],check=True)
        try:mac_launcher(args)
        except (OSError,subprocess.SubprocessError) as error:
            print('Could not create the Pip app.',error)
            LINK.parent.mkdir(exist_ok=True)
            if not LINK.exists() or '# Study Space launcher' in LINK.read_text():
                LINK.write_text('#!/bin/zsh\n# Study Space launcher\nexec '+shlex.join(args)+'\n')
                LINK.chmod(0o700)
    for _ in range(50):
        if busy():return print('Ready. Use the Study Space desktop shortcut to open your dashboard.')
        time.sleep(.2)
    raise RuntimeError('Startup failed. Check login items and relaunch.')

def menu():
    HOME.mkdir(mode=0o700,exist_ok=True)
    print('1 Install or refresh and start at login\n2 Check GitHub for updates (requires Git access)\n3 Set up local Pip\n4 Disable automatic AI startup\n5 Remove login startup and shortcuts, keeping progress\n6 Toggle daily GitHub update checks (Git installs only)')
    choice=input('Choose 1–6: ').strip()
    if choice=='1':install()
    elif choice=='2':
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(['git','clone','--depth','1','--branch','main',REPO,d],check=True)
            subprocess.run(['git','log','-1','--oneline'],cwd=d,check=True)
            if input('Install this revision and enable startup? Type yes: ')=='yes':install(Path(d))
    elif choice=='3':
        if not shutil.which('ollama'):return print('First install and open Ollama, then reopen Setup.')
        if input('Download the text model and start Ollama with Study Space? Type yes: ')!='yes':return
        subprocess.run(['ollama','pull','qwen2.5:1.5b'],check=True)
        (HOME/'auto-ai').touch()
        if input('Also download the larger vision model? Type yes: ')=='yes':subprocess.run(['ollama','pull','gemma3:4b'],check=True)
    elif choice=='4':(HOME/'auto-ai').unlink(missing_ok=True)
    elif choice=='6':
        flag=HOME/'check-updates'
        if flag.exists():
            flag.unlink()
            (HOME/'available').unlink(missing_ok=True)
            print('Checks disabled.')
        elif (APP/'version').exists():
            flag.touch()
            print('Enabled. Checks run with the background app. Git credentials must already be saved.')
        else:print('Use option 2 to install from GitHub first.')
    elif choice=='5':
        stop()
        if WIN:windows_links(True)
        else:
            AGENT.unlink(missing_ok=True)
            desktop_app=LINK.with_suffix('.app')
            if managed_app(desktop_app):shutil.rmtree(desktop_app)
            if LINK.exists() and '# Study Space launcher' in LINK.read_text():LINK.unlink()
        (HOME/'phone').unlink(missing_ok=True)
        (HOME/'auto-ai').unlink(missing_ok=True)
        (HOME/'check-updates').unlink(missing_ok=True)
        print('Startup and pairing removed. Your study data is still saved.')

if __name__=='__main__':
    try:menu()
    except Exception as e:print('Setup could not finish.',e)
    input('Press Enter to close.')
