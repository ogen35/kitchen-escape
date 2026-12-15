// Windows includes tar.exe. Preserve one top-level directory so EXE, resources,
// DLLs, locales and the licenses cannot be mistaken for separate downloads.
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {stat,readFile,readdir,lstat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'

if(process.platform!=='win32')throw Error('Run on Windows x64 after npm run build.')
const root=resolve('dist/KitchenEscape')
const runtime=dirname(createRequire(import.meta.url)('electron'))
const expected=new Set(['KitchenEscape.exe','resources/app.asar','LICENSE.three.txt','LICENSE.fonts.txt'])
for(const file of await readdir(runtime,{recursive:true})){
 if(/^(?:version$|electron\.exe$|resources[\\/])/.test(file))continue
 if((await stat(resolve(runtime,file))).isFile())expected.add(file.replaceAll('\\','/'))
}
const actual=new Set()
for(const name of await readdir(root,{recursive:true})){
 const info=await lstat(resolve(root,name))
 assert.ok(!info.isSymbolicLink(),name)
 if(info.isFile())actual.add(name.replaceAll('\\','/'))
}
assert.deepEqual(actual,expected,'Unexpected file list in dist/KitchenEscape')
for(const item of ['KitchenEscape.exe','resources/app.asar','LICENSE','LICENSES.chromium.html'])
 assert.ok((await stat(resolve(root,item))).size>0,item)
const archive=resolve('dist/KitchenEscape-Windows-x64.zip')
const cmd=(...args)=>{
 const r=spawnSync('tar.exe',args,{encoding:'utf8'})
 if(r.status!==0)throw r.error||Error(r.stderr)
 return r.stdout
}
cmd('-a','-cf',archive,'-C','dist','KitchenEscape')
const files=cmd('-tf',archive).trim().split(/\r?\n/).filter(x=>x&&!x.endsWith('/'))
assert.deepEqual(new Set(files),new Set([...expected].map(x=>'KitchenEscape/'+x)))
console.log(archive,files.length,'files')
console.log('SHA256',createHash('sha256').update(await readFile(archive)).digest('hex'))
