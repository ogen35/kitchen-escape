'use strict'
const {app,BrowserWindow,Menu,protocol,screen,ipcMain,dialog}=require('electron')
const path=require('node:path')
const fs=require('node:fs/promises')
app.setName('KitchenEscape')
app.setAppUserModelId('ogen35.KitchenEscape')
protocol.registerSchemesAsPrivileged([{scheme:'kitchen',privileges:{standard:true,secure:true,supportFetchAPI:true}}])
const address='kitchen://hotel/index.html'
let main
if(!app.requestSingleInstanceLock())app.quit()
else {
  app.on('second-instance',()=>{
    if(main){if(main.isMinimized())main.restore();main.focus()}
  })
  app.whenReady().then(launch).catch(failure)
}
function failure(e){
  dialog.showErrorBox('今日沽清 · 启动失败','请把游戏完整解压后再运行。\n'+e.message)
  app.quit()
}
async function launch(){
  Menu.setApplicationMenu(null)
  const root=app.getAppPath()
  // 固定来源使存档与安装文件夹无关。仅提供游戏里的本地静态文件。
  protocol.handle('kitchen',async request=>{
    const url=new URL(request.url)
    const name=url.pathname.slice(1)
    if(url.host!=='hotel'||!(/^(index\.html|game\.js|boot\.js|style\.css|src\/[a-z]+\.(css|js)|vendor\/(?:three\.module\.min\.js|Kitchen(?:Text|Song)\.woff2))$/.test(name)))
      return new Response('Not found',{status:404})
    try{
      const type=({'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'})[path.extname(name)]
      return new Response(await fs.readFile(path.join(root,name)),{headers:{'Content-Type':type+'; charset=utf-8'}})
    }catch{return new Response('Not found',{status:404})}
  })
  const {width:w,height:h}=screen.getPrimaryDisplay().workAreaSize
  const width=Math.min(1600,Math.floor(Math.min(w*.92,(h-64)*16/9)))
  main=new BrowserWindow({width,height:Math.round(width*9/16),useContentSize:true,
    minWidth:Math.min(900,w-12),minHeight:Math.min(530,h-20),show:false,
    title:'今日沽清 · 后厨大逃亡',backgroundColor:'#0f353b',
    icon:path.join(__dirname,'kitchen.ico'),
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,nodeIntegration:false,
      contextIsolation:true,webviewTag:false,devTools:!app.isPackaged,spellcheck:false}})
  const wc=main.webContents
  wc.setWindowOpenHandler(()=>({action:'deny'}))
  wc.session.setPermissionRequestHandler((_contents,_perm,callback)=>callback(false))
  wc.on('will-navigate',event=>event.preventDefault())
  wc.on('render-process-gone',(_e,info)=>{
    if(info.reason!=='clean-exit')failure(new Error('渲染进程已退出（'+info.reason+'）。'))
  })
  ipcMain.on('kitchen:quit',e=>{if(e.sender===wc)app.quit()})
  ipcMain.on('kitchen:full',e=>{if(e.sender===wc)main.setFullScreen(!main.isFullScreen())})
  const update=()=>wc.send('kitchen:display',main.isFullScreen())
  main.on('enter-full-screen',update);main.on('leave-full-screen',update)
  main.on('closed',()=>{main=null;app.quit()})
  main.once('ready-to-show',()=>main?.show())
  await main.loadURL(address)
}
