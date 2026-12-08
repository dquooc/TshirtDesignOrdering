import {goi_api} from './api.js';
export const GOC_KHACH = '/trang/khach_hang/';
export function phan_tu(the, lop = '', chu = '') {
    const muc=document.createElement(the); muc.className=lop; muc.textContent=chu; return muc;
}
export function so_tien_le(gia) {
    if (!/^\d+(\.\d{1,2})?$/.test(String(gia))) return null;
    const [nguyen,le='']=String(gia).split('.');return BigInt(nguyen)*100n+BigInt(le.padEnd(2,'0'));
}
export function tien_viet(gia) {
    const so=so_tien_le(gia);if(so===null)return 'Chưa có giá';
    return (so/100n).toLocaleString('vi-VN')+(so%100n ? ','+String(so%100n).padStart(2,'0'):'')+' ₫';
}
export function dia_chi_anh(duong_dan) {
    if(!duong_dan)return null;
    try {
        let tep=duong_dan.replace(/^\/?app\/static\//,'/').replace(/^\/?static\//,'/');
        if(!/^https?:\/\//i.test(tep))tep='/'+tep.replace(/^\//,'');
        const url=new URL(tep,location.origin);
        return ['http:','https:'].includes(url.protocol)&&!url.username&&!url.password?url.href:null;
    } catch{return null;}
}
export function hien_anh(vung,duong_dan,mo_ta) {
    vung.replaceChildren();const url=dia_chi_anh(duong_dan);
    if(!url){vung.append(phan_tu('span','chu-phu','Chưa có ảnh sản phẩm'));return;}
    const anh=document.createElement('img');anh.alt=mo_ta;anh.loading='lazy';anh.referrerPolicy='no-referrer';
    anh.onerror=()=>vung.replaceChildren(phan_tu('span','chu-phu','Không tải được ảnh sản phẩm'));
    anh.src=url;vung.append(anh);
}
// Ảnh đại diện dùng cho thẻ sản phẩm, không quyết định góc/màu của Canvas.
export function anh_dai_dien(cac_anh) {
    return cac_anh.find(function(a) { return a.la_anh_chinh; }) ||
        cac_anh.find(function(a) { return a.ma_bien_the == null && a.loai_anh === 'mat_truoc'; }) ||
        cac_anh.find(function(a) { return a.loai_anh === 'mat_truoc'; }) || cac_anh[0] || null;
}
export function anh_chung_theo_goc(cac_anh, ma_san_pham, goc) {
    const ds = cac_anh.filter(function(a) { return a.ma_san_pham === ma_san_pham && a.ma_bien_the == null && a.loai_anh === goc; });
    return ds.find(function(a) { return a.la_anh_chinh; }) || ds[0] || null;
}
export function anh_theo_mau(cac_anh, bien_the, cac_bien_the, goc) {
    if (!bien_the) return null;
    const ds = cac_anh.filter(function(a) {
        if (a.ma_san_pham !== bien_the.ma_san_pham || a.loai_anh !== goc || a.ma_bien_the == null) return false;
        // Đúng size được ưu tiên; size khác cùng màu không cần tải ảnh trùng.
        return [bien_the, ...cac_bien_the].some(function(b) { return b.trang_thai && b.ma_san_pham === bien_the.ma_san_pham && b.ma_bien_the === a.ma_bien_the && b.ma_mau === bien_the.ma_mau; });
    });
    const rieng = ds.filter(function(a) { return a.ma_bien_the === bien_the.ma_bien_the; });
    return rieng.find(function(a) { return a.la_anh_chinh; }) || rieng[0] || ds.find(function(a) { return a.la_anh_chinh; }) || ds[0] || null;
}
export async function du_lieu_the(san_pham) {
    const [bien_the,anh]=await Promise.allSettled([
        goi_api(`/san-pham/${san_pham.ma_san_pham}/bien-the`,{xac_thuc:false}),
        goi_api(`/san-pham/${san_pham.ma_san_pham}/hinh-anh`,{xac_thuc:false})]);
    const cac_gia=bien_the.status==='fulfilled'?bien_the.value.map(b=>b.gia_ban).filter(g=>so_tien_le(g)!==null):[];
    cac_gia.sort((a,b)=>so_tien_le(a)<so_tien_le(b)?-1:so_tien_le(a)>so_tien_le(b)?1:0);
    const cac_anh=anh.status==='fulfilled'?anh.value:[];
    return {...san_pham,gia_tu:cac_gia[0]??null,anh_chinh:anh_dai_dien(cac_anh),
        loi_gia:bien_the.status==='rejected',loi_anh:anh.status==='rejected'};
}
export async function tai_cac_the(danh_sach) {
    // Giới hạn bốn sản phẩm tải đồng thời để tránh dồn request lên Backend.
    const ket_qua=[];
    for(let i=0;i<danh_sach.length;i+=4)ket_qua.push(...await Promise.all(danh_sach.slice(i,i+4).map(du_lieu_the)));
    return ket_qua;
}
export function ve_the(san_pham) {
    const the=phan_tu('article','the the-san-pham');
    const lien_ket=phan_tu('a','anh-san-pham');lien_ket.href=GOC_KHACH+'chi_tiet.html?id='+san_pham.ma_san_pham;
    lien_ket.setAttribute('aria-label','Xem '+san_pham.ten_san_pham);
    if(san_pham.loi_anh)lien_ket.append(phan_tu('span','loi','Không tải được dữ liệu ảnh'));
    else hien_anh(lien_ket,san_pham.anh_chinh?.duong_dan_anh,san_pham.ten_san_pham);
    const ten=phan_tu('h3');const chi_tiet=phan_tu('a','',san_pham.ten_san_pham);chi_tiet.href=lien_ket.href;ten.append(chi_tiet);
    the.append(lien_ket,ten,phan_tu('p','',san_pham.chat_lieu||'Chưa cập nhật chất liệu'),
        phan_tu('strong',san_pham.loi_gia?'loi':'gia-san-pham',san_pham.loi_gia?'Không tải được giá':san_pham.gia_tu===null?'Chưa có biến thể mở bán':'Từ '+tien_viet(san_pham.gia_tu)));
    return the;
}
