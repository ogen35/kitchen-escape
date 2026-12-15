import {spawnSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
import {performance} from 'node:perf_hooks'

const start=performance.now()
const flags=new Set(process.argv.slice(2))
const run=(args,env={})=>{
  const time=performance.now()
  console.log('\n> node '+args.join(' '))
  const child=spawnSync(process.execPath,args,{stdio:'inherit',env:{...process.env,...env}})
  if(child.error)throw child.error
  if(child.status!==0)process.exit(child.status||1)
  console.log('OK · '+((performance.now()-time)/1000).toFixed(1)+' s')
}
run(['--test',...readdirSync('tests').filter(n=>n.endsWith('.test.mjs')).map(n=>'tests/'+n)])
for(const suite of ['kitchen','audio','camera','tricks','album','supper','acting-night','acting-drop','hotel-night','hotel','timing','play','relay','pad','edge','soak','shaders','recovery','feedback']){
 run(['tests/'+suite+'.mjs'],suite==='soak'?{LOOPS:process.env.LOOPS||'20'}:{})
}
if(!flags.has('--source')){
  if(!flags.has('--prebuilt'))run(['tools/build.mjs'])
  const env={TEST_VDF:process.env.TEST_VDF||'dist/Steamworks/SteamConfig.html'}
  for(const name of ['desktop','release','steam'])run(['tests/'+name+'.mjs'],env)
  if(flags.has('--live'))run(['tests/live.mjs'])
}
if(flags.has('--performance'))run(['tests/performance.mjs'],{ALL:'1'})
if(flags.has('--media'))run(['tests/media.mjs'])
console.log('PASS · verification completed in '+((performance.now()-start)/1000).toFixed(1)+' s')
