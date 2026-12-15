// Standard Gamepad mapping, using the button's action at the instant it went
// down. A button held over a scene change is never interpreted a second time.
const directions=['KeyW','KeyS','KeyA','KeyD']
const shortcuts=['Space','Escape','KeyZ','KeyH','Backspace','KeyQ','KeyM','KeyN','KeyR','KeyP']
function action(index,mode){
  if(index===10)return 'KeyE'
  if(index===11)return 'KeyC'
  if(index===2&&mode==='action')return 'KeyF'
  if(index===2&&['menu','end','photo'].includes(mode))return 'KeyG'
  if(index===3&&['menu','end'].includes(mode))return 'KeyT'
  return shortcuts[index]
}
export class Pad {
  constructor(send,drop){
    this.send=send;this.drop=drop
    this.held=new Map()
    this.slot=null
    this.blocked=false
  }
  suspend(){
    this.blocked=true
    this.held.clear()
  }
  poll(pads,mode){
    let pad=this.slot!==null?pads[this.slot]:null
    if(this.slot!==null&&(!pad||!pad.connected||pad.id!==this.id)){
      this.drop()
      this.slot=null;this.held.clear();this.blocked=true
      return
    }
    if(!pad){
      for(const p of pads){
        if(!p?.connected||p.mapping!=='standard')continue
        if(p.buttons.some(b=>b.pressed)||Math.max(Math.abs(p.axes[0]),Math.abs(p.axes[1]))>.57){
          pad=p;this.slot=p.index;this.id=p.id;this.blocked=false;break
        }
      }
    }
    if(!pad)return
    const down=i=>!!pad.buttons[i]?.pressed
    const hit=new Set(),x=pad.axes[0]||0,y=pad.axes[1]||0
    const values=[-y,y,-x,x]
    for(let i=0;i<4;i++){
      if(down(12+i)||values[i]>(this.held.has(12+i)?.31:.57))hit.add(12+i)
    }
    for(let i=0;i<10;i++)if(down(i))hit.add(i)
    if(down(10))hit.add(10)
    if(down(11))hit.add(11)
    if(this.blocked){
      if(!hit.size)this.blocked=false
      return
    }
    for(const [i,k] of this.held){
      if(hit.has(i))continue
      this.held.delete(i)
      this.send(k,false)
    }
    for(const i of hit){
      if(this.held.has(i))continue
      const k=i>=12?directions[i-12]:action(i,mode)
      this.held.set(i,k)
      this.send(k,true)
    }
  }
}
const labels={W:'↑',S:'↓',A:'←',D:'→',Space:'Ａ',空格:'Ａ',Esc:'Ｂ',P:'Start',Q:'RB',G:'Ｘ',T:'Ｙ',R:'View',
  Z:'Ｘ',H:'Ｙ',F:'Ｘ',C:'R3',E:'L3',退格:'LB',退格键:'LB',M:'LT',N:'RT'}
export function padText(s){
  return s.replaceAll('W A S D','方向键').replace(/\b(W|S|A|D|Space|Esc|P|Q|G|T|R|Z|H|M|N|F|C|E)\b|空格|退格键?/g,k=>labels[k])
}
const originals=new WeakMap()
export function prompts(el,pad){
  if(!el)return
  const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  while(tree.nextNode()){
    const node=tree.currentNode
    let old=originals.get(node)
    if(pad){
      if(old&&node.data===old.mapped)continue
      const original=node.data,mapped=padText(original)
      if(mapped!==original){
        originals.set(node,{original,mapped});node.data=mapped
      }
    }else if(old){
      if(node.data===old.mapped)node.data=old.original
      originals.delete(node)
    }
  }
}
