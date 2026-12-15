(()=>{
  const loading=document.getElementById('loading'),line=document.getElementById('bootline')
  // Load both typefaces before drawing the restaurant signs on canvas.
  for(const family of ['KitchenText','KitchenSong'])document.fonts.load('700 18px '+family,'今日沽清').catch(()=>{})
  function unavailable(text){
    loading.hidden=false;line.textContent=text
    if(!loading.querySelector('button')){
      const retry=document.createElement('button')
      retry.textContent='重新加载';retry.onclick=()=>location.reload();line.after(retry)
    }
  }
  window.addEventListener('error',e=>{
    if(!loading.hidden)unavailable('后厨未能启动。请使用完整离线版或在网页服务器上打开，检查显卡是否支持 WebGL。')
  },true)
  document.querySelector('canvas').addEventListener('webglcontextlost',()=>{
    unavailable('正在恢复画面。若无法恢复，可重新加载。已保存的通关记录会保留。')
  })
})()
