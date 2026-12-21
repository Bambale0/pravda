import fs from 'node:fs'
import assert from 'node:assert/strict'

const base='http://127.0.0.1:'+(process.env.PORT || 4174)
const files=fs.readdirSync('dist',{recursive:true})
  .filter(x=>fs.statSync('dist/'+x).isFile())
for(const file of files){
  const route='/'+file.replace(/\\/g,'/').replace(/index\.html$/,'')
  const response=await fetch(base+route)
  assert.equal(response.status,200,route)
  if(file.endsWith('html')) assert((await response.text()).includes('СНТ «Правда»'),route)
  if(file.endsWith('mjs')) assert.match(response.headers.get('content-type'),/javascript/)
}
assert.equal((await fetch(base+'/this-does-not-exist')).status,404)
console.log('HTTP OK:',files.length,'pages and assets, module MIME and 404')
