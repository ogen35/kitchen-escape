'use strict'
const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('kitchenDesktop',{
  postcard:(i,png)=>ipcRenderer.invoke('kitchen:print',i,png),
  fullscreen:()=>ipcRenderer.send('kitchen:full'),
  quit:()=>ipcRenderer.send('kitchen:quit'),
  onFullscreen:fn=>ipcRenderer.on('kitchen:display',(_,flag)=>fn(flag))
})
