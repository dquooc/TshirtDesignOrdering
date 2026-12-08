(async()=>{
const m=await import('/js/thiet_ke_mau_ao.js');
const [anh,mau,vung]=await Promise.all(['/api/san-pham/15/hinh-anh','/api/mau-sac','/api/san-pham/15/vung-thiet-ke'].map(async u=>(await fetch(u,{cache:'no-store'})).json()));
const ds=anh.filter(a=>['mat_truoc','mat_sau','tay_trai','tay_phai'].includes(a.loai_anh));
document.body.removeAttribute('data-trang');document.body.style.cssText='margin:20px;background:#f5f6f5;color:#111;font:15px Arial';
document.body.innerHTML='<h1 style="font-size:25px">Kiểm tra thủ công ảnh áo sản phẩm 15</h1><p>Fabric 5.3.0 · ảnh và HEX lấy trực tiếp từ API · không ghi bản thiết kế</p><nav id="mau-kiem-tra" style="display:flex;gap:12px;margin:20px 0"></nav><p id="trang-thai-mau"></p><section id="cac-goc" style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px"></section>';
window.kiemTraAnh=[];
for(const a of ds){
 const u='/'+a.duong_dan_anh.replace(/^app\/static\//,'');
 const h=await new Promise((ok,bad)=>{const h=new Image();h.onload=()=>ok(h);h.onerror=bad;h.src=u;});
 const card=document.createElement('article');card.style.cssText='background:white;border:1px solid #ddd;padding:8px';
 const title=document.createElement('h2');title.textContent=a.loai_anh;title.style.fontSize='18px';
 const c=document.createElement('canvas'),thumb=document.createElement('canvas'),p=document.createElement('p');
 thumb.width=1254;thumb.height=1254;thumb.style.cssText='width:70px;height:70px;background:#ddd';
 p.textContent=a.ma_hinh_anh+' · '+h.naturalWidth+' × '+h.naturalHeight+' · PNG alpha';
 card.append(title,c,thumb,p);document.getElementById('cac-goc').append(card);
 const f=new fabric.StaticCanvas(c,{width:300,height:360,backgroundColor:'#f5f6f5'});f.setViewportTransform([300/1254,0,0,300/1254,0,25]);
 window.kiemTraAnh.push({a,h,f,thumb,p});
}
window.veMauKiemTra=async function(id){
 const chon=mau.find(x=>x.ma_mau===id);document.getElementById('trang-thai-mau').textContent='Đang xem '+chon.ten_mau;
 for(const d of window.kiemTraAnh){
  d.f.clear();d.f.backgroundColor='#f5f6f5';
  const o=m.tao_anh_ao(d.h,chon.ma_hex);o.set({left:0,top:0,selectable:false});d.f.add(o);
  for(const v of vung.filter(v=>v.vi_tri===d.a.loai_anh))d.f.add(new fabric.Rect({left:Number(v.toa_do_x),top:Number(v.toa_do_y),width:Number(v.chieu_rong),height:Number(v.chieu_cao),fill:'transparent',stroke:'#7cff4f',strokeWidth:4}));
  d.f.renderAll();d.thumb.getContext('2d').clearRect(0,0,1254,1254);d.thumb.getContext('2d').drawImage(o.getElement(),0,0);
  const size=m.kich_thuoc_anh_goc(o.getElement());d.p.textContent=d.a.ma_hinh_anh+' · '+size.rong+' × '+size.cao+' · '+chon.ma_hex;
 }
 document.getElementById('trang-thai-mau').textContent=chon.ten_mau+' · '+chon.ma_hex+' · 4 góc đã vẽ';
 return window.kiemTraAnh.map(d=>({id:d.a.ma_hinh_anh,url:d.h.src,width:d.h.naturalWidth,height:d.h.naturalHeight,hex:chon.ma_hex}));
};
for(const ten of ['Trắng','Đen','Đỏ','Xanh dương','Xám','Xanh navy']){
 const c=mau.find(x=>x.ten_mau===ten);if(!c)continue;const b=document.createElement('button');b.textContent=c.ten_mau+' '+c.ma_hex;b.dataset.mau=c.ma_mau;b.style.cssText='padding:10px 16px;border:1px solid #111;border-radius:6px;cursor:pointer';b.onclick=()=>{window.luotVeMau=window.veMauKiemTra(c.ma_mau);};document.getElementById('mau-kiem-tra').append(b);
}
return {loaded:window.kiemTraAnh.map(d=>({id:d.a.ma_hinh_anh,url:d.h.src})),buttons:Array.from(document.querySelectorAll('[data-mau]')).map(b=>({ma:b.dataset.mau,ten:b.textContent}))};
})()
