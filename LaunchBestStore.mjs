import http from 'node:http';
import fs from 'node:fs';
const page=fs.readFileSync(new URL(process.argv.includes('--reader')?'./RecoveryReader.html':'./BestStore.html',import.meta.url));
const server=http.createServer((req,res)=>{
 const expected=`127.0.0.1:${server.address().port}`;
 if(req.headers.host!==expected || req.method!=='GET' || req.url!=='/'){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'});res.end(page);
});
server.listen(0,'127.0.0.1',()=>console.log(`Open http://127.0.0.1:${server.address().port}/ in your browser. Keep this terminal open. Ctrl+C to stop.`));
