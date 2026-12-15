import * as asar from '@electron/asar'
import {build} from 'esbuild'
import {NtExecutable,NtExecutableResource} from 'pe-library'
import {Data,Resource} from 'resedit'
import {readFile,writeFile,mkdir,cp,readdir,copyFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {dirname} from 'node:path'
import {createHash} from 'node:crypto'
const manifest=JSON.parse(await readFile('package.json','utf8'))
const app='dist/application',out='dist/KitchenEscape',exe='KitchenEscape.exe'
await mkdir(app+'/desktop',{recursive:true})
await mkdir('dist/Steamworks',{recursive:true})
const config=(await readFile('tools/SteamConfig.html','utf8')).replace(/Kitchen Escape Win64 [0-9.]+/,'Kitchen Escape Win64 '+manifest.version)
await writeFile('dist/Steamworks/SteamConfig.html',config)
const sample=process.argv.find(v=>v.startsWith('--sample='))
const pick=sample?Number(sample.split('=')[1])-1:null
if(sample&&(!process.argv.includes('--web')||!Number.isInteger(pick)||pick<0||pick>=5))throw Error('--sample=1..5 requires --web')
const js=(await build({define:{__NIGHT_PREVIEW__:sample?String(pick):'undefined'},entryPoints:['src/game.js'],bundle:true,minify:true,charset:'utf8',write:false,format:'iife',target:'chrome120'})).outputFiles[0].text
let css=await readFile('src/style.css','utf8'),boot=await readFile('src/boot.js','utf8')
const fonts=['KitchenText','KitchenSong']
for(const family of fonts){
  const path='vendor/'+family+'.woff2'
  css=css.replace('../'+path,'data:font/woff2;base64,'+(await readFile(path)).toString('base64'))
}
const head=(await readFile('index.html','utf8')).replace('./src/style.css','style.css').replace('./src/boot.js','boot.js').replace('type="module" src="./src/game.js"','defer src="game.js"')
const meta={name:manifest.name,productName:manifest.productName,version:manifest.version,main:manifest.main}
for(const [file,data] of Object.entries({'index.html':head,'style.css':css,'game.js':js,'boot.js':boot,'package.json':JSON.stringify(meta)}))
  if(!sample)await writeFile(app+'/'+file,data)
for(const f of ['main.cjs','preload.cjs','kitchen.ico'])await copyFile('desktop/'+f,app+'/desktop/'+f)
const license=await readFile('vendor/three.LICENSE.txt','utf8')
const fontLicenses=await Promise.all(['Sans','Serif'].map(async(style,i)=>{
  const name='Noto'+style+'SC'
  return fonts[i]+' (subset of '+name+')\n'+await readFile('vendor/'+name+'.LICENSE.txt','utf8')
}))
const credits=license+'\n'+fontLicenses.join('\n')
const hash=s=>"'sha256-"+createHash('sha256').update(s.replaceAll('\r\n','\n')).digest('base64')+"'"
const inline=head.replace("script-src 'self'",'script-src '+hash(boot)+' '+hash(js))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="boot.js"></script>',()=>'<script>'+boot+'</script>')
  .replace('<script defer src="game.js"></script>',()=>'<script>'+js+'</script>\n<!-- Three.js r160\n'+credits+' -->')
await writeFile(sample?'dist/AfterHours.html':'dist/KitchenEscape.html',inline)
if(process.argv.includes('--web'))process.exit(0)
if(process.platform!=='win32'||process.arch!=='x64')throw new Error('Windows x64 required for native packaging')
const require=createRequire(import.meta.url)
const runtime=dirname(require('electron'))
await mkdir(out+'/resources',{recursive:true})
for(const entry of await readdir(runtime)){
  if(['electron.exe','version','resources'].includes(entry))continue
  await cp(runtime+'/'+entry,out+'/'+entry,{recursive:true})
}
const buf=await readFile(runtime+'/electron.exe')
const pe=NtExecutable.from(buf,{ignoreCert:true}),res=NtExecutableResource.from(pe)
const icon=Data.IconFile.from(await readFile('desktop/kitchen.ico'))
for(const {id,lang} of Resource.IconGroupEntry.fromEntries(res.entries))
  Resource.IconGroupEntry.replaceIconsForResource(res.entries,id,lang,icon.icons.map(x=>x.data))
for(const ver of Resource.VersionInfo.fromEntries(res.entries)){
  for(const lang of ver.getAllLanguagesForStringValues()){
    ver.setFileVersion(manifest.version+'.0',lang.lang);ver.setProductVersion(manifest.version+'.0',lang.lang)
    ver.setStringValues(lang,{CompanyName:manifest.author,FileDescription:manifest.productName,ProductName:manifest.productName,
      InternalName:exe,OriginalFilename:exe,LegalCopyright:'© '+manifest.author+' · Electron and Chromium notices included'})
  }
  ver.outputToResourceEntries(res.entries)
}
res.outputResource(pe)
await writeFile(out+'/'+exe,Buffer.from(pe.generate()))
await copyFile('vendor/three.LICENSE.txt',out+'/LICENSE.three.txt')
await writeFile(out+'/LICENSE.fonts.txt',fontLicenses.join('\n'))
// Fail closed on a stale or manually edited staging tree.
const entries=(await readdir(app,{recursive:true,withFileTypes:true})).filter(e=>!e.isDirectory())
const expected=['game.js','style.css','index.html','boot.js','package.json','main.cjs','preload.cjs','kitchen.ico']
if(entries.length!==expected.length||entries.some(e=>!e.isFile()||!expected.includes(e.name)))
  throw Error('Unexpected files in dist/application. Use an empty build directory.')
await asar.createPackage(app,out+'/resources/app.asar')
console.log('Windows x64 · '+out+'/'+exe+' · version '+manifest.version)
