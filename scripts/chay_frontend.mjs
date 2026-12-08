// Máy chủ phát triển Frontend: static + proxy cùng origin, không sửa FastAPI.
import http from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const thu_muc = fileURLToPath(new URL('../app/static/', import.meta.url));
const goc = await realpath(thu_muc);
const loai_tep = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.woff2':'font/woff2' };
const may_chu = http.createServer(async (yeu_cau, phan_hoi) => {
    const url = new URL(yeu_cau.url, 'http://127.0.0.1:5173');
    phan_hoi.setHeader('X-Content-Type-Options','nosniff');
    phan_hoi.setHeader('Cache-Control','no-store');
    if (url.pathname.startsWith('/api/')) {
        // Đích cố định; không dùng host hoặc URL do client chỉ định để proxy.
        const tieu_de = { accept:'application/json' };
        for (const ten of ['content-type','authorization']) if(yeu_cau.headers[ten]) tieu_de[ten]=yeu_cau.headers[ten];
        const dich = http.request({ hostname:'127.0.0.1', port:8000,
            path:url.pathname.slice(4)+url.search, method:yeu_cau.method, headers:tieu_de }, (tra_ve) => {
            phan_hoi.writeHead(tra_ve.statusCode, { 'Content-Type':tra_ve.headers['content-type'] || 'application/json' });
            tra_ve.pipe(phan_hoi);
        });
        // Xóa nền chạy trên CPU có thể lâu hơn request dữ liệu thông thường.
        dich.setTimeout(url.pathname === '/api/hinh-anh/tai-len' ? 180000 : 20000,()=>dich.destroy());
        dich.on('error',()=>{if(!phan_hoi.headersSent){phan_hoi.writeHead(502,{'Content-Type':'application/json'});phan_hoi.end(JSON.stringify({detail:'Không kết nối được FastAPI tại cổng 8000.'}));}else phan_hoi.destroy();});
        yeu_cau.on('aborted',()=>dich.destroy());
        yeu_cau.pipe(dich);return;
    }
    if(!['GET','HEAD'].includes(yeu_cau.method)){phan_hoi.writeHead(405);phan_hoi.end();return;}
    try {
        const duong_dan=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
        const tep=await realpath(resolve(goc,'.'+duong_dan));
        if(!tep.startsWith(goc+sep)||!loai_tep[extname(tep)]){phan_hoi.writeHead(403);phan_hoi.end();return;}
        const noi_dung=await readFile(tep);phan_hoi.setHeader('Content-Type',loai_tep[extname(tep)]);
        phan_hoi.end(yeu_cau.method==='HEAD'?undefined:noi_dung);
    }catch{phan_hoi.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});phan_hoi.end('Không tìm thấy trang.');}
});
may_chu.on('error',(loi)=>{console.error('Không thể mở Frontend:',loi.code);process.exitCode=1;});
may_chu.listen(5173,'127.0.0.1',()=>console.log('Frontend: http://127.0.0.1:5173 · API proxy: http://127.0.0.1:8000'));
