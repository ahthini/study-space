import Cocoa
import WebKit

final class Space: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate {
 let window = NSWindow(contentRect:NSMakeRect(0,0,1150,800),styleMask:[.titled,.closable,.miniaturizable,.resizable],backing:.buffered,defer:false)
 let web = WKWebView()
 func applicationDidFinishLaunching(_ notification:Notification) {
  let bar = NSMenu()
  for (name,items) in [("Study Space",[("Reload","reloadPage:","r"),("Close","performClose:","w"),("Quit Study Space","terminate:","q")]),("Edit",[("Undo","undo:","z"),("Cut","cut:","x"),("Copy","copy:","c"),("Paste","paste:","v"),("Select All","selectAll:","a")]),("View",[("Zoom In","bigger:","="),("Zoom Out","smaller:","-"),("Actual Size","resetSize:","0")])] {
   let menu = NSMenu(title:name)
   bar.addItem(withTitle:name,action:nil,keyEquivalent:"").submenu=menu
   for (title,action,key) in items {
    let item=menu.addItem(withTitle:title,action:NSSelectorFromString(action),keyEquivalent:key)
    if ["reloadPage:","bigger:","smaller:","resetSize:"].contains(action){item.target=self}
   }
  }
  NSApp.mainMenu=bar
  web.uiDelegate=self
  web.navigationDelegate=self
  window.title="Study Space"
  window.contentView=web
  window.center()
  window.makeKeyAndOrderFront(nil)
  NSApp.activate(ignoringOtherApps:true)
  let home=FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent(".study-space")
  let ticket=UUID().uuidString.replacingOccurrences(of:"-",with:"")+UUID().uuidString.replacingOccurrences(of:"-",with:"")
  do {
   try ticket.write(to:home.appendingPathComponent("open"),atomically:true,encoding:.utf8)
   web.load(URLRequest(url:URL(string:"http://127.0.0.1:8513/access/"+ticket)!))
  } catch {NSApp.presentError(error)}
 }
 func webView(_ w:WKWebView,didFinish navigation:WKNavigation!){
  guard w.url?.host=="127.0.0.1" else{return}
  DispatchQueue.main.asyncAfter(deadline:.now()+2){
   w.evaluateJavaScript("!!document.querySelector('#coach .hero') && document.getElementById('status').textContent.includes('Synced')"){result,_ in
    if result as? Bool == true {self.window.title="Study Space · Dashboard"}
   }
  }
 }
 func webView(_ w:WKWebView,didFailProvisionalNavigation navigation:WKNavigation!,withError error:Error){
  if (error as NSError).code == NSURLErrorCancelled{return}
  let a=alert("Study Space could not reach its local service. Check that Setup has finished, then press ⌘R to retry.")
  a.runModal()
 }
 @objc func reloadPage(_ s:Any){web.reload()}
 @objc func bigger(_ s:Any){web.pageZoom=min(2,web.pageZoom+0.1)}
 @objc func smaller(_ s:Any){web.pageZoom=max(0.6,web.pageZoom-0.1)}
 @objc func resetSize(_ s:Any){web.pageZoom=1}
 func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool {true}
 func webView(_ w:WKWebView,runOpenPanelWith p:WKOpenPanelParameters,initiatedByFrame f:WKFrameInfo,completionHandler:@escaping ([URL]?)->Void){
  let a=NSOpenPanel();a.allowsMultipleSelection=p.allowsMultipleSelection
  completionHandler(a.runModal() == .OK ? a.urls:nil)
 }
 func alert(_ text:String)->NSAlert{let a=NSAlert();a.messageText=text;a.addButton(withTitle:"OK");return a}
 func webView(_ w:WKWebView,runJavaScriptAlertPanelWithMessage m:String,initiatedByFrame f:WKFrameInfo,completionHandler:@escaping ()->Void){alert(m).runModal();completionHandler()}
 func webView(_ w:WKWebView,runJavaScriptConfirmPanelWithMessage m:String,initiatedByFrame f:WKFrameInfo,completionHandler:@escaping (Bool)->Void){let a=alert(m);a.addButton(withTitle:"Cancel");completionHandler(a.runModal() == .alertFirstButtonReturn)}
 func webView(_ w:WKWebView,runJavaScriptTextInputPanelWithPrompt m:String,defaultText t:String?,initiatedByFrame f:WKFrameInfo,completionHandler:@escaping (String?)->Void){let a=alert(m);let field=NSTextField(frame:NSMakeRect(0,0,300,24));field.stringValue=t ?? "";a.accessoryView=field;a.addButton(withTitle:"Cancel");completionHandler(a.runModal() == .alertFirstButtonReturn ? field.stringValue:nil)}
 func webView(_ w:WKWebView,decidePolicyFor a:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void){
  if a.shouldPerformDownload {decisionHandler(.download);return}
  if let u=a.request.url,["https","http"].contains(u.scheme ?? ""),u.host != "127.0.0.1" {NSWorkspace.shared.open(u);decisionHandler(.cancel);return}
  decisionHandler(.allow)
 }
 func webView(_ w:WKWebView,navigationAction a:WKNavigationAction,didBecome download:WKDownload){download.delegate=self}
 func download(_ d:WKDownload,decideDestinationUsing response:URLResponse,suggestedFilename name:String,completionHandler:@escaping (URL?)->Void){let a=NSSavePanel();a.nameFieldStringValue=name;completionHandler(a.runModal() == .OK ? a.url:nil)}
}
let app=NSApplication.shared
let delegate=Space()
app.delegate=delegate
app.setActivationPolicy(.regular)
app.run()
