import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'

const port=Number(process.env.PORT || 4174)
const root=path.resolve('dist')
const mime={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.webp':'image/webp','.svg':'image/svg+xml','.xml':'application/xml; charset=utf-8',
  '.txt':'text/plain; charset=utf-8'
}
http.createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end()
    const uri=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file=path.resolve(root,'.'+uri)
    if(!file.startsWith(root+path.sep) && file!==root) return res.writeHead(403).end()
    const filename=(await fs.stat(file)).isDirectory()?path.join(file,'index.html'):file
    const data=await fs.readFile(filename)
    res.writeHead(200,{'content-type':mime[path.extname(filename)]||'application/octet-stream',
      'cache-control':'no-cache','x-content-type-options':'nosniff'})
    res.end(req.method==='HEAD'?undefined:data)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:'+port+'/'))
