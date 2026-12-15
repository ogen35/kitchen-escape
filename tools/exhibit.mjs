// node tools/exhibit.mjs <capture dir> [output.html]
// The orbit tests write their optional mesh data when POSE_LIBRARY=1.
import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve,dirname} from 'node:path'
const [base='.cache',target='dist/Exhibit.html']=process.argv.slice(2)
const inputs=await Promise.all(['acting-orbit','hotel'].map(d=>readFile(resolve(base,d,'poses.gz'))))
const script=(await build({entryPoints:['tools/exhibit.js'],charset:'utf8',bundle:true,minify:true,format:'iife',target:'chrome120',write:false})).outputFiles[0].text
const html=(await readFile('tools/exhibit.html','utf8')).replace('/*view*/',()=>
  'const archive='+JSON.stringify(inputs.map(b=>b.toString('base64')))+';'+script)
const license=await readFile('vendor/three.LICENSE.txt','utf8')
await mkdir(dirname(resolve(target)),{recursive:true})
await writeFile(target,html+'\n<!-- Three.js r160\n'+license+' -->\n')
console.log('Exhibit',target,html.length)
