import {goi_api} from './api.js';
import {cac_dang_ao, ten_chuan} from './dang_ao.js';
import {tao_quan_ly_anh_vung} from './quan_tri_vung_thiet_ke.js';
import {tao_tai_anh_san_pham} from './quan_tri_tai_anh.js';
import {trang_thai} from './giao_dien.js';
import {phan_tu, tien_viet, hien_anh, anh_dai_dien} from './san_pham.js';
import {khoi_tao_layout_quan_tri} from './quan_tri_layout.js';
import {doc_cac_bien_the, tao_quan_ly_bien_the, tao_bien_the_hang_loat, tien_chuan} from './quan_tri_bien_the.js';

const muc = id => document.getElementById(id), la_ton_kho = document.body.dataset.trangQuanTri === 'ton-kho';
let du_lieu = {san_pham:null,bien_the:null,loai_ao:null,mau_sac:null,kich_thuoc:null};
let dang_tai = false, dang_ghi = false, can_doi_chieu = false, da_xac_thuc = false, trang = 1, tong_trang = 1;
let ma_chon = null, ban_sp = null, ban_tt = null, luot_anh = 0;
let tab_chon = new URLSearchParams(location.search).get('tab') || 'thong-tin';
let bo_cau_hinh = null, da_nap_cau_hinh = false, dang_doc_cau_hinh = false;
let ma_cau_hinh = null, lan_du_lieu = 0, lan_cau_hinh = -1;
let luot_chi_tiet = 0, viec_nap_cau_hinh = null;
const anh_da_doc = new Map();
const tai_anh = muc('sp-tai-anh') ? tao_tai_anh_san_pham(muc('sp-tai-anh')) : null;
const du_du_lieu = () => Object.values(du_lieu).every(Array.isArray);
const duoc_ghi = () => da_xac_thuc && du_du_lieu() && !dang_tai && !dang_ghi && !dang_doc_cau_hinh && !can_doi_chieu;
const khoa_tim = chu => String(chu ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLocaleLowerCase('vi-VN').trim();
const ten = (ds,ma,gia_tri,nhan) => (ds || []).find(d => d[ma] === gia_tri)?.[nhan] || '#' + gia_tri;
const ten_loai = d => ten(du_lieu.loai_ao,'ma_loai_ao',d.ma_loai_ao,'ten_loai_ao');
const cac_bt = ma => (du_lieu.bien_the || []).filter(d => d.ma_san_pham === ma);
function bao_tin(chu,loi = false) { muc('sp-thong-diep').textContent = chu; muc('sp-thong-diep').classList.toggle('loi',loi); }
function khoa(ghi,can_doc = false) { dang_ghi = ghi; if (can_doc) can_doi_chieu = true; dieu_khien(); }
const cong_cu_bt = tao_quan_ly_bien_the({lay_du_lieu:() => du_lieu,duoc_ghi,khoa,tai_lai:tai_du_lieu,bao_tin});
const cong_cu_hang_loat = la_ton_kho ? null : tao_bien_the_hang_loat({lay_du_lieu:function() { return du_lieu; },duoc_ghi,khoa,tai_lai:tai_du_lieu,bao_tin});
function dieu_khien() {
    for (const id of ['sp-tai-lai','sp-tim','sp-trang-thai','sp-loai','sp-kho','sp-nguong','sp-moi-trang']) muc(id).disabled = dang_tai || dang_ghi;
    muc('sp-tai-lai').disabled = dang_tai || dang_ghi || dang_doc_cau_hinh;
    muc('sp-them').disabled = !duoc_ghi();
    for (const n of document.querySelectorAll('[data-sp-ghi]')) n.disabled = !duoc_ghi();
    for (const n of document.querySelectorAll('[data-sp-xem]')) n.disabled = dang_tai || dang_ghi;
    for (const n of document.querySelectorAll('[data-sp-tab]')) n.disabled = dang_tai || dang_ghi || dang_doc_cau_hinh;
    for (const n of document.querySelectorAll('[data-sp-dang]')) n.disabled = dang_tai || dang_ghi || !n.dataset.spDang;
    muc('sp-truoc').disabled = dang_tai || dang_ghi || trang <= 1; muc('sp-sau').disabled = dang_tai || dang_ghi || trang >= tong_trang;
    for (const n of muc('sp-form').querySelectorAll('input,select,textarea')) n.disabled = dang_ghi;
    muc('sp-luu').disabled = !duoc_ghi(); muc('sp-gui-tt').disabled = !duoc_ghi();
    muc('sp-dong').disabled = dang_ghi; muc('sp-dong-tt').disabled = dang_ghi;
    tai_anh?.khoa(dang_ghi);
    bo_cau_hinh?.lam_moi_nut();
    muc('sp-luu').textContent = dang_ghi ? 'Đang lưu…' : 'Lưu sản phẩm'; muc('sp-gui-tt').textContent = dang_ghi ? 'Đang xử lý…' : 'Xác nhận';
}
async function doc_san_pham() {
    const ds = await goi_api('/san-pham/quan-tri/danh-sach');
    if (!Array.isArray(ds) || ds.some(d => !Number.isInteger(d.ma_san_pham) || typeof d.ten_san_pham !== 'string' || typeof d.trang_thai !== 'boolean')) throw new Error('Danh sách sản phẩm chưa đúng cấu trúc.');
    for (const d of ds) tien_chuan(d.gia_co_ban);
    return ds;
}
async function doc_danh_muc(url,khoa_ma,khoa_ten) {
    const ds = await goi_api(url);
    if (!Array.isArray(ds) || ds.some(d => !Number.isInteger(d[khoa_ma]) || typeof d[khoa_ten] !== 'string' || typeof d.trang_thai !== 'boolean')) throw new Error('Danh mục chưa đúng cấu trúc.');
    return ds;
}
async function tai_du_lieu() {
    if (!da_xac_thuc || dang_tai || dang_doc_cau_hinh) return false;
    xoa_noi_dung_chi_tiet();
    dang_tai = true; lan_du_lieu++; luot_anh++; anh_da_doc.clear(); du_lieu = {san_pham:null,bien_the:null,loai_ao:null,mau_sac:null,kich_thuoc:null}; dieu_khien();
    trang_thai(muc('sp-danh-sach'),'tai','Đang đọc sản phẩm, biến thể và danh mục…'); muc('sp-danh-sach').setAttribute('aria-busy','true');
    muc('sp-chi-tiet').hidden = true; muc('sp-so-dong').textContent = 'Đang tải dữ liệu'; muc('sp-trang').textContent = '—';
    const ten_nguon = ['san_pham','bien_the','loai_ao','mau_sac','kich_thuoc'];
    try {
        const kq = await Promise.allSettled([doc_san_pham(),doc_cac_bien_the(),doc_danh_muc('/loai-ao/quan-tri/danh-sach','ma_loai_ao','ten_loai_ao'),doc_danh_muc('/mau-sac/quan-tri/danh-sach','ma_mau','ten_mau'),doc_danh_muc('/kich-thuoc/quan-tri/danh-sach','ma_kich_thuoc','ten_kich_thuoc')]);
        const loi = []; kq.forEach((r,i) => { if (r.status === 'fulfilled') du_lieu[ten_nguon[i]] = r.value; else loi.push(r.reason.message); });
        if (du_du_lieu()) can_doi_chieu = false;
        const loc = muc('sp-loai').value; muc('sp-loai').replaceChildren(new Option('Tất cả loại áo',''));
        for (const d of du_lieu.loai_ao || []) muc('sp-loai').add(new Option(d.ten_loai_ao + (d.trang_thai ? '' : ' (đã ẩn)'),d.ma_loai_ao));
        if ([...muc('sp-loai').options].some(o => o.value === loc)) muc('sp-loai').value = loc;
        const sp_chon = (du_lieu.san_pham || []).find(function(sp) { return sp.ma_san_pham === ma_chon; });
        if (sp_chon) muc('sp-loai').value = String(sp_chon.ma_loai_ao);
        ve_danh_sach(); ve_ao_nen(); ve_chi_tiet();
        if (loi.length) bao_tin('Dữ liệu chưa đầy đủ; tạm khóa thao tác ghi. ' + [...new Set(loi)].join(' '),true);
        return du_du_lieu();
    } catch (loi) { bao_tin(loi.message,true); trang_thai(muc('sp-danh-sach'),'loi','Chưa thể hiển thị đủ dữ liệu.',tai_du_lieu); return false; }
    finally { dang_tai = false; muc('sp-danh-sach').setAttribute('aria-busy','false'); dieu_khien(); }
}
function huy_hieu(d) { return phan_tu('span',d.trang_thai ? 'nhan' : 'nhan sp-ngung',d.trang_thai ? 'Đang kinh doanh' : 'Ngừng kinh doanh'); }
function nut(chu,lam,ghi = true) { const n = phan_tu('button','nut nut-vien',chu); n.type = 'button'; n.dataset[ghi ? 'spGhi' : 'spXem'] = ''; n.onclick = lam; return n; }
function bang_moi(cac_cot,nhan) {
    const bang = document.createElement('table'), dau = document.createElement('thead'), hang = document.createElement('tr'), than = document.createElement('tbody');
    bang.append(phan_tu('caption','qt-caption',nhan));
    for (const chu of cac_cot) { const o = phan_tu('th','',chu); o.scope = 'col'; hang.append(o); } dau.append(hang); bang.append(dau,than); return {bang,than};
}
function ve_bien_the(cho,ds) {
    if (!du_lieu.bien_the) { trang_thai(cho,'loi','Chưa đọc được biến thể.',tai_du_lieu); return; }
    if (!ds.length) { trang_thai(cho,'rong','Không có biến thể trong nhóm đang xem.'); return; }
    const {bang,than} = bang_moi(['Sản phẩm / SKU','Màu sắc','Kích thước','Giá bán','Tồn kho','Trạng thái','Thao tác'],'Biến thể sản phẩm và tồn hiện tại');
    for (const d of ds) {
        const sp = (du_lieu.san_pham || []).find(s => s.ma_san_pham === d.ma_san_pham), hang = document.createElement('tr'), o_ten = phan_tu('td','sp-ten');
        const lien = phan_tu('a','lien-ket',sp?.ten_san_pham || 'Sản phẩm #' + d.ma_san_pham); lien.href = '/trang/quan_tri/san_pham.html?san_pham=' + d.ma_san_pham;
        o_ten.append(lien,phan_tu('p','',d.ma_sku + ' · #' + d.ma_bien_the)); if (sp && !sp.trang_thai) o_ten.append(phan_tu('small','','Sản phẩm đã ngừng kinh doanh'));
        const tt = document.createElement('td'); tt.append(huy_hieu(d));
        const tac_vu = document.createElement('td'), hang_nut = phan_tu('div','sp-tac-vu');
        hang_nut.append(nut(la_ton_kho ? 'Cập nhật tồn' : 'Sửa giá / tồn',() => cong_cu_bt.mo_sua(d,la_ton_kho)),nut(d.trang_thai ? 'Ngừng kinh doanh' : 'Khôi phục',() => cong_cu_bt.mo_trang_thai(d))); tac_vu.append(hang_nut);
        hang.append(o_ten,phan_tu('td','',ten(du_lieu.mau_sac,'ma_mau',d.ma_mau,'ten_mau')),phan_tu('td','',ten(du_lieu.kich_thuoc,'ma_kich_thuoc',d.ma_kich_thuoc,'ten_kich_thuoc')),phan_tu('td','',tien_viet(d.gia_ban)),phan_tu('td','',d.so_luong_ton.toLocaleString('vi-VN')),tt,tac_vu); than.append(hang);
    }
    cho.replaceChildren(bang);
}
async function ve_anh(cac_anh,lan) {
    for (let i=0;i<cac_anh.length;i+=4) {
        if (lan !== luot_anh) return;
        const nhom = cac_anh.slice(i,i+4);
        await Promise.allSettled(nhom.map(async ({sp,cho}) => {
            try {
                let ds = anh_da_doc.get(sp.ma_san_pham);
                if (!ds) { ds = await goi_api('/san-pham/quan-tri/' + sp.ma_san_pham + '/hinh-anh'); if (!Array.isArray(ds) || ds.some(a => a.ma_san_pham !== sp.ma_san_pham)) throw new Error('Ảnh không đúng sản phẩm.'); if (lan === luot_anh) anh_da_doc.set(sp.ma_san_pham,ds); }
                if (lan !== luot_anh) return;
                const anh = anh_dai_dien(ds); hien_anh(cho,anh?.duong_dan_anh,sp.ten_san_pham);
            } catch { if (lan === luot_anh) cho.textContent = 'Chưa đọc được ảnh'; }
        }));
    }
}
function ve_danh_sach() {
    const lan_anh = ++luot_anh, cho = muc('sp-danh-sach');
    if (!du_lieu.san_pham || la_ton_kho && !du_lieu.bien_the) { trang_thai(cho,'loi','Chưa đọc được dữ liệu cần thiết cho danh sách.',tai_du_lieu); muc('sp-so-dong').textContent = 'Chưa tải đủ dữ liệu'; return; }
    const tim = khoa_tim(muc('sp-tim').value), loc = muc('sp-trang-thai').value, loai = Number(muc('sp-loai').value), kho = muc('sp-kho').value, nguong = Number(muc('sp-nguong').value);
    if (la_ton_kho && (muc('sp-nguong').value === '' || !Number.isInteger(nguong) || nguong < 0 || nguong > 2147483647)) { bao_tin('Ngưỡng tồn không hợp lệ; hãy nhập số nguyên không âm.',true); return; }
    const ds = (la_ton_kho ? du_lieu.bien_the : du_lieu.san_pham).filter(d => {
        const sp = la_ton_kho ? du_lieu.san_pham.find(s => s.ma_san_pham === d.ma_san_pham) : d;
        return (!loai || sp?.ma_loai_ao === loai) && (loc === 'tat_ca' || d.trang_thai === (loc === 'dang')) &&
            (!tim || khoa_tim((sp?.ten_san_pham || '') + ' ' + d.ma_san_pham + ' ' + (d.ma_sku || '')).includes(tim)) &&
            (!la_ton_kho || kho === 'tat_ca' || kho === 'con' && d.so_luong_ton > 0 || kho === 'sap' && d.so_luong_ton > 0 && d.so_luong_ton <= nguong || kho === 'het' && d.so_luong_ton === 0);
    });
    const kich_thuoc = Number(muc('sp-moi-trang').value); tong_trang = Math.max(1,Math.ceil(ds.length/kich_thuoc)); trang = Math.min(trang,tong_trang);
    muc('sp-so-dong').textContent = ds.length + (la_ton_kho ? ' biến thể' : ' sản phẩm'); muc('sp-trang').textContent = trang + ' / ' + tong_trang;
    const trang_ds = ds.slice((trang-1)*kich_thuoc,trang*kich_thuoc);
    if (la_ton_kho) { ve_bien_the(cho,trang_ds); dieu_khien(); return; }
    if (!ds.length) { trang_thai(cho,'rong','Không có sản phẩm khớp bộ lọc.'); dieu_khien(); return; }
    const {bang,than} = bang_moi(['Ảnh','Sản phẩm','Loại áo','Số biến thể','Tồn tổng','Trạng thái','Thao tác'],'Danh sách sản phẩm quản trị'), cac_anh = [];
    for (const sp of trang_ds) {
        const hang = document.createElement('tr'), anh = document.createElement('td'), khung_anh = phan_tu('div','sp-anh','Đang đọc ảnh…'); anh.append(khung_anh); cac_anh.push({sp,cho:khung_anh});
        const bt = cac_bt(sp.ma_san_pham), ton = du_lieu.bien_the ? bt.reduce((t,d) => t+BigInt(d.so_luong_ton),0n).toLocaleString('vi-VN') : '—';
        const tt = document.createElement('td'); tt.append(huy_hieu(sp));
        const tac_vu = document.createElement('td'), hn = phan_tu('div','sp-tac-vu'); hn.append(nut('Chi tiết / biến thể',() => mo_chi_tiet(sp.ma_san_pham),false),nut('Sửa',() => mo_sua_sp(sp)),nut(sp.trang_thai ? 'Ngừng kinh doanh' : 'Khôi phục',() => mo_tt_sp(sp))); tac_vu.append(hn);
        hang.classList.add('sp-dong-san-pham'); hang.dataset.spSanPham = String(sp.ma_san_pham);
        hang.classList.toggle('dang-chon',sp.ma_san_pham === ma_chon);
        hang.onclick = function(e) { if (!e.target.closest('button,a,input,select')) mo_chi_tiet(sp.ma_san_pham); };
        hang.append(anh,phan_tu('td','sp-ten',sp.ten_san_pham + ' · #' + sp.ma_san_pham),phan_tu('td','',ten_loai(sp)),phan_tu('td','',du_lieu.bien_the ? bt.length : '—'),phan_tu('td','',ton),tt,tac_vu); than.append(hang);
    }
    cho.replaceChildren(bang); ve_anh(cac_anh,lan_anh); dieu_khien();
}
function dong_bo_url() {
    const url = new URL(location.href);
    if (ma_chon) { url.searchParams.set('san_pham',ma_chon); url.searchParams.set('tab',tab_chon); }
    else { url.searchParams.delete('san_pham'); url.searchParams.delete('tab'); }
    history.replaceState(null,'',url);
}
function xoa_noi_dung_chi_tiet() {
    // Hủy hiệu lực lượt tải cũ trước khi đổi mã sản phẩm hoặc đóng chi tiết.
    luot_chi_tiet++; bao_tin('');
    bo_cau_hinh?.bo_chon_san_pham();
    ma_cau_hinh = null; lan_cau_hinh = -1; dang_doc_cau_hinh = false;
    muc('sp-chi-tiet').hidden = true;
    for (const id of ['sp-dau-chi-tiet','sp-panel-thong-tin','sp-panel-bien-the']) muc(id)?.replaceChildren();
    if (muc('sp-cau-hinh')) muc('sp-cau-hinh').hidden = true;
}
function loc_theo_loai(ma, cuon = false) {
    if (dang_tai || dang_ghi) return;
    xoa_noi_dung_chi_tiet(); ma_chon = null; tab_chon = 'thong-tin';
    muc('sp-loai').value = ma ? String(ma) : '';
    dong_bo_url(); trang = 1; ve_ao_nen(); ve_danh_sach();
    if (cuon) document.querySelector('.sp-bo-loc').scrollIntoView({behavior:'smooth',block:'start'});
}
function mo_chi_tiet(ma) {
    if (dang_tai || dang_ghi) return;
    const sp = (du_lieu.san_pham || []).find(function(d) { return d.ma_san_pham === ma; });
    if (!sp) { bao_tin('Sản phẩm không còn trong danh sách. Hãy làm mới.',true); return; }
    if (ma_chon !== ma) { xoa_noi_dung_chi_tiet(); tab_chon = 'thong-tin'; }
    ma_chon = ma; muc('sp-loai').value = String(sp.ma_loai_ao);
    dong_bo_url(); ve_ao_nen(); ve_danh_sach(); ve_chi_tiet();
    muc('sp-chi-tiet').querySelector('h2')?.focus({preventScroll:true});
    muc('sp-chi-tiet').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
function ve_ao_nen() {
    if (la_ton_kho) return;
    const cho = muc('sp-ao-nen'); cho.replaceChildren();
    for (const dang of cac_dang_ao) {
        const cac_loai = (du_lieu.loai_ao || []).filter(function(l) { return ten_chuan(l.ten_loai_ao) === ten_chuan(dang.ten); });
        const loai = cac_loai.length === 1 ? cac_loai[0] : null;
        const cac_sp = loai ? (du_lieu.san_pham || []).filter(function(sp) { return sp.ma_loai_ao === loai.ma_loai_ao; }) : [];
        const dang_chon = !!loai && muc('sp-loai').value === String(loai.ma_loai_ao);
        const the = phan_tu('article','sp-the-ao-nen');
        the.classList.toggle('dang-chon',dang_chon);
        the.append(phan_tu('small','','DÁNG ÁO'),phan_tu('h2','',dang.ten));
        the.append(phan_tu('p','',loai ? cac_sp.length + ' sản phẩm thuộc dáng này.' : 'Chưa xác định được loại áo. Kiểm tra danh mục.'));
        const xem = nut('Xem sản phẩm',function() { loc_theo_loai(loai?.ma_loai_ao,true); },false);
        xem.dataset.spDang = loai ? String(loai.ma_loai_ao) : '';
        xem.setAttribute('aria-pressed',String(dang_chon));
        the.onclick = function(e) { if (!e.target.closest('button') && loai) loc_theo_loai(loai.ma_loai_ao,true); };
        the.append(xem); cho.append(the);
    }
    dieu_khien();
}
function ve_chi_tiet() {
    const cho = muc('sp-chi-tiet'); cho.hidden = la_ton_kho || !ma_chon;
    if (cho.hidden) return;
    const sp = (du_lieu.san_pham || []).find(function(d) { return d.ma_san_pham === ma_chon; });
    if (!sp) { xoa_noi_dung_chi_tiet(); ma_chon = null; dong_bo_url(); bao_tin('Chưa tìm thấy sản phẩm đã chọn; dữ liệu cũ không được dùng để ghi tiếp.',true); return; }
    const dau = phan_tu('div','sp-dau-chi-tiet'), ten_sp = phan_tu('div'), tieu_de = phan_tu('h2','',sp.ten_san_pham); tieu_de.tabIndex = -1;
    ten_sp.append(phan_tu('p','qt-chu-phu','CHI TIẾT SẢN PHẨM · #' + sp.ma_san_pham),tieu_de,huy_hieu(sp));
    dau.append(ten_sp); muc('sp-dau-chi-tiet').replaceChildren(dau);
    const chung = muc('sp-panel-thong-tin'), thong_tin = phan_tu('dl','sp-thong-tin');
    for (const [nhan,gia_tri] of [['Tên sản phẩm',sp.ten_san_pham],['Loại áo',ten_loai(sp)],['Chất liệu',sp.chat_lieu || 'Chưa cấu hình'],['Giá cơ bản',tien_viet(sp.gia_co_ban)],['Trạng thái',sp.trang_thai ? 'Đang kinh doanh' : 'Ngừng kinh doanh'],['Mô tả',sp.mo_ta || 'Chưa có mô tả']]) {
        const hang = phan_tu('div'); hang.append(phan_tu('dt','',nhan),phan_tu('dd','',gia_tri)); thong_tin.append(hang);
    }
    const hn = phan_tu('div','sp-nut-panel');
    hn.append(nut('Sửa thông tin',function() { mo_sua_sp(sp); }),nut(sp.trang_thai ? 'Ngừng kinh doanh' : 'Khôi phục kinh doanh',function() { mo_tt_sp(sp); }));
    chung.replaceChildren(thong_tin,phan_tu('p','sp-ghi-chu','Giá cơ bản chỉ tham khảo. Khách hàng dùng GiaBan và tồn của từng biến thể; đơn hàng cũ giữ giá đã lưu.'),hn);
    // Tạo ảnh/vùng không tự tạo biến thể; báo dữ liệu còn thiếu ngay tại sản phẩm.
    const cac_bien_the_sp = cac_bt(sp.ma_san_pham);
    const dang_ban = cac_bien_the_sp.filter(function(b) { return b.trang_thai; });
    const hop_le = dang_ban.filter(function(b) {
        return (du_lieu.mau_sac || []).some(function(m) { return m.ma_mau === b.ma_mau && m.trang_thai; }) && (du_lieu.kich_thuoc || []).some(function(k) { return k.ma_kich_thuoc === b.ma_kich_thuoc && k.trang_thai; });
    });
    const cac_loi = [];
    const loai = (du_lieu.loai_ao || []).find(function(l) { return l.ma_loai_ao === sp.ma_loai_ao; });
    if (!sp.trang_thai) cac_loi.push('Sản phẩm ngừng kinh doanh nên không xuất hiện ở khách hàng.');
    if (!loai?.trang_thai) cac_loi.push('Loại áo đang ẩn hoặc không còn tồn tại.');
    if (!du_lieu.bien_the) cac_loi.push('Chưa đọc được biến thể, chưa thể kết luận sản phẩm thiếu cấu hình.');
    else if (!cac_bien_the_sp.length) cac_loi.push('Chưa tạo biến thể: khách chưa có màu, size, giá bán hoặc tồn kho để đặt. Thêm tại tab Biến thể.');
    else if (!dang_ban.length) cac_loi.push('Chưa có biến thể đang kinh doanh.');
    else if (!du_lieu.mau_sac || !du_lieu.kich_thuoc) cac_loi.push('Chưa đọc đủ danh mục màu/size để đối chiếu.');
    else if (!hop_le.length) cac_loi.push('Các biến thể đang bán có màu/size đã ẩn. Kiểm tra danh mục để Studio có lựa chọn hợp lệ.');
    else if (hop_le.every(function(b) { return b.so_luong_ton === 0; })) cac_loi.push('Các biến thể hợp lệ đã hết hàng: khách chỉ xem, chưa đặt được áo.');
    if (cac_loi.length) chung.append(phan_tu('p','sp-ghi-chu',cac_loi.join(' ')));
    hn.append(nut('Xem / tạo biến thể',function() { doi_tab_chi_tiet('bien-the'); },false));
    const bt = muc('sp-panel-bien-the'), loc = phan_tu('div','sp-loc-bien-the'), nhan = phan_tu('label','','Trạng thái '), chon = document.createElement('select'); chon.className = 'o-nhap';
    for (const [v,t] of [['tat_ca','Tất cả'],['dang','Đang kinh doanh'],['ngung','Ngừng kinh doanh']]) chon.add(new Option(t,v));
    nhan.append(chon); loc.append(nhan);
    if (sp.trang_thai) loc.append(nut('Thêm từng biến thể',function() { cong_cu_bt.mo_them(sp.ma_san_pham); }),nut('Tạo nhiều biến thể',function() { cong_cu_hang_loat.mo(sp.ma_san_pham); }));
    const bang = phan_tu('div','qt-vung-danh-sach'); bang.tabIndex = 0;
    bt.replaceChildren(loc,phan_tu('p','sp-ghi-chu',sp.trang_thai ? 'Biến thể mới lấy màu/cỡ từ danh mục. Sửa giá, tồn và đổi trạng thái theo API; không đổi SKU/màu/cỡ đã lưu.' : 'Khôi phục kinh doanh sản phẩm để thêm biến thể theo điều kiện Backend hiện tại.'),bang);
    function ve_bt() { ve_bien_the(bang,cac_bt(sp.ma_san_pham).filter(function(d) { return chon.value === 'tat_ca' || d.trang_thai === (chon.value === 'dang'); })); dieu_khien(); }
    chon.onchange = ve_bt; ve_bt(); doi_tab_chi_tiet(tab_chon,true);
}
async function nap_cau_hinh() {
    if (da_nap_cau_hinh) return;
    // Các lượt chọn nhanh dùng chung một lần tải HTML, không tạo trùng form/dialog.
    if (!viec_nap_cau_hinh) viec_nap_cau_hinh = nap_cau_hinh_noi_bo().finally(function() { viec_nap_cau_hinh = null; });
    await viec_nap_cau_hinh;
}
async function nap_cau_hinh_noi_bo() {
    // Chỉ lấy phần HTML của trang cùng origin; không chạy script hoặc sao chép layout.
    const tra_ve = await fetch('/trang/quan_tri/vung_thiet_ke.html',{cache:'no-store'});
    if (!tra_ve.ok) throw new Error('Chưa tải được giao diện ảnh/vùng in.');
    const trang = new DOMParser().parseFromString(await tra_ve.text(),'text/html');
    const cho = muc('sp-cau-hinh'); cho.replaceChildren();
    for (const bo_chon of ['#vi-thong-diep','.vi-chon-san-pham','#vi-thong-tin-san-pham','.vi-tab','#vi-panel-anh','#vi-panel-vung','#vi-lam-moi']) {
        const phan = trang.querySelector(bo_chon);
        if (!phan) throw new Error('Giao diện cấu hình ảnh/vùng chưa đầy đủ.');
        cho.append(phan);
    }
    const cac_hop = [...trang.querySelectorAll('dialog')];
    for (const hop of cac_hop) document.body.append(hop);
    muc('vi-panel-anh').setAttribute('aria-labelledby','sp-tab-anh'); muc('vi-panel-vung').setAttribute('aria-labelledby','sp-tab-vung');
    try {
        bo_cau_hinh = tao_quan_ly_anh_vung({nhung:true,khi_khoa:khoa,duoc_ghi_ngoai:duoc_ghi,khi_cap_nhat:function(ma) { if (ma !== ma_chon) return; anh_da_doc.delete(ma); ve_danh_sach(); }});
    } catch (loi) {
        for (const hop of cac_hop) hop.remove();
        cho.replaceChildren(); throw loi;
    }
    da_nap_cau_hinh = true;
}
async function doi_tab_chi_tiet(ten_tab, tu_tai = false) {
    if (la_ton_kho || !ma_chon || (dang_ghi || dang_doc_cau_hinh) && !tu_tai) return;
    if (!['thong-tin','bien-the','anh','vung'].includes(ten_tab)) ten_tab = 'thong-tin';
    const ma = ma_chon, lan = ++luot_chi_tiet, lan_du_lieu_cu = lan_du_lieu;
    tab_chon = ten_tab;
    for (const nut of document.querySelectorAll('[data-sp-tab]')) {
        const chon = nut.dataset.spTab === ten_tab; nut.setAttribute('aria-selected',String(chon)); nut.tabIndex = chon ? 0 : -1;
    }
    muc('sp-panel-thong-tin').hidden = ten_tab !== 'thong-tin'; muc('sp-panel-bien-the').hidden = ten_tab !== 'bien-the';
    muc('sp-cau-hinh').hidden = true;
    dong_bo_url();
    if (!['anh','vung'].includes(ten_tab)) { dang_doc_cau_hinh = false; dieu_khien(); return; }
    dang_doc_cau_hinh = true; dieu_khien();
    bao_tin('Đang đọc cấu hình sản phẩm #' + ma + '…');
    try {
        await nap_cau_hinh();
        if (lan !== luot_chi_tiet || ma !== ma_chon) return;
        bo_cau_hinh.doi_tab(ten_tab === 'vung');
        if (ma_cau_hinh !== ma || lan_cau_hinh !== lan_du_lieu_cu) {
            const da_doc = await bo_cau_hinh.mo_san_pham(ma,du_lieu);
            if (lan !== luot_chi_tiet || ma !== ma_chon) return;
            if (da_doc) { ma_cau_hinh = ma; lan_cau_hinh = lan_du_lieu_cu; }
        }
        muc('sp-cau-hinh').hidden = false; bao_tin('');
    } catch (loi) { if (lan === luot_chi_tiet && ma === ma_chon) bao_tin(loi.message,true); }
    finally { if (lan === luot_chi_tiet) { dang_doc_cau_hinh = false; dieu_khien(); } }
}
function mo_sua_sp(d = null) {
    if (!duoc_ghi()) return; ban_sp = d; muc('sp-tieu-de-hop').textContent = d ? 'Sửa sản phẩm' : 'Thêm sản phẩm'; muc('sp-hop').setAttribute('aria-labelledby','sp-tieu-de-hop');
    const chon = muc('sp-loai-form'); chon.replaceChildren(new Option('Chọn loại áo',''));
    for (const l of du_lieu.loai_ao.filter(l => l.trang_thai || l.ma_loai_ao === d?.ma_loai_ao)) chon.add(new Option(l.ten_loai_ao + (l.trang_thai ? '' : ' (đã ẩn)'),l.ma_loai_ao));
    if (d && ![...chon.options].some(o => Number(o.value) === d.ma_loai_ao)) chon.add(new Option('Loại áo #' + d.ma_loai_ao,d.ma_loai_ao));
    chon.value = d?.ma_loai_ao ?? ''; muc('sp-ten').value = d?.ten_san_pham ?? ''; muc('sp-chat-lieu').value = d?.chat_lieu ?? ''; muc('sp-mo-ta').value = d?.mo_ta ?? ''; muc('sp-gia-co-ban').value = d?.gia_co_ban ?? ''; muc('sp-loi').textContent = '';
    if (muc('sp-tai-anh')) muc('sp-tai-anh').hidden = !!d;
    // Tab Thông tin chung không phụ thuộc việc đọc ảnh; ảnh cũ quản lý ở tab Hình ảnh.
    tai_anh?.mo(null,du_lieu.bien_the,du_lieu.mau_sac,du_lieu.kich_thuoc);
    muc('sp-hop').showModal();
}
function mo_tt_sp(d) {
    if (!duoc_ghi()) return; ban_tt = d; muc('sp-mo-ta-tt').textContent = (d.trang_thai ? 'Ngừng kinh doanh' : 'Khôi phục kinh doanh') + ' sản phẩm “' + d.ten_san_pham + '” (#' + d.ma_san_pham + ')?'; muc('sp-loi-tt').textContent = ''; muc('sp-hop-tt').showModal();
}
async function luu_sp(e) {
    e.preventDefault(); if (!duoc_ghi()) return;
    let payload;
    try {
        const ten_sp = muc('sp-ten').value.trim(), chat = muc('sp-chat-lieu').value.trim(), ma_loai = Number(muc('sp-loai-form').value), gia = tien_chuan(muc('sp-gia-co-ban').value);
        if (!ten_sp || ten_sp.length > 200 || chat.length > 150 || !ma_loai) throw new Error('Kiểm tra tên (1–200 ký tự), chất liệu (tối đa 150) và loại áo.');
        const loai = du_lieu.loai_ao.find(function(l) { return l.ma_loai_ao === ma_loai; });
        if (!ban_sp && !cac_dang_ao.some(function(d) { return ten_chuan(d.ten) === ten_chuan(loai?.ten_loai_ao || ''); })) throw new Error('Sản phẩm mới cần thuộc dáng cổ tròn, Polo hoặc Oversize.');
        // Nhiều sản phẩm trong cùng loại; không ép tên sản phẩm bằng tên dáng.
        if ((!ban_sp || ten_chuan(ban_sp.ten_san_pham) !== ten_chuan(ten_sp)) && du_lieu.san_pham.some(function(d) { return d.ma_san_pham !== ban_sp?.ma_san_pham && ten_chuan(d.ten_san_pham) === ten_chuan(ten_sp); })) throw new Error('Tên sản phẩm đã có. Hãy kiểm tra cả dữ liệu ngừng kinh doanh.');
        const moi = {ten_san_pham:ten_sp,ma_loai_ao:ma_loai,chat_lieu:chat || null,mo_ta:muc('sp-mo-ta').value || null,gia_co_ban:gia};
        payload = {};
        const truong = {ten_san_pham:'sp-ten',ma_loai_ao:'sp-loai-form',chat_lieu:'sp-chat-lieu',mo_ta:'sp-mo-ta',gia_co_ban:'sp-gia-co-ban'};
        for (const [k,v] of Object.entries(moi)) {
            if (ban_sp && muc(truong[k]).value === String(ban_sp[k] ?? '')) continue;
            if (!ban_sp || (k === 'gia_co_ban' ? tien_chuan(ban_sp[k]) !== v : (ban_sp[k] ?? null) !== v)) payload[k] = v;
        }
        tai_anh?.kiem_tra();
        if (!Object.keys(payload).length && !tai_anh?.co_tep_cho()) throw new Error('Chưa có thay đổi để lưu.');
    } catch (loi) { muc('sp-loi').textContent = loi.message; return; }
    khoa(true); let can_doc = false, dang_luu_thong_tin = true;
    try {
        let kq = ban_sp;
        if (Object.keys(payload).length) {
            if (ban_sp) {
                const ds = await doc_san_pham(), moi = ds.find(d => d.ma_san_pham === ban_sp.ma_san_pham);
                if (!moi || moi.ngay_cap_nhat !== ban_sp.ngay_cap_nhat || moi.trang_thai !== ban_sp.trang_thai) {
                    can_doc = true; throw new Error('Sản phẩm đã thay đổi. Đóng hộp thoại và làm mới trước khi ghi.');
                }
            }
            kq = await goi_api('/san-pham' + (ban_sp ? '/' + ban_sp.ma_san_pham : ''),{phuong_thuc:ban_sp ? 'PATCH' : 'POST',du_lieu:payload});
            if (!Number.isInteger(kq?.ma_san_pham) || ban_sp && kq.ma_san_pham !== ban_sp.ma_san_pham) {
                can_doc = true; throw new Error('Phản hồi lưu chưa rõ kết quả.');
            }
        }
        // Giữ mã ngay sau khi tạo: lỗi ảnh không được tạo lại sản phẩm ở lần lưu sau.
        ban_sp = kq; ma_chon = kq.ma_san_pham; dang_luu_thong_tin = false;
        muc('sp-tieu-de-hop').textContent = 'Sửa sản phẩm #' + ma_chon;
        const url = new URL(location.href); url.searchParams.set('san_pham',ma_chon); history.replaceState(null,'',url);
        if (tai_anh?.co_tep_cho()) await tai_anh.gui(ma_chon);
        tai_anh?.khoa(true);
        muc('sp-hop').close();
        const da_doc = await tai_du_lieu();
        bao_tin('Đã lưu sản phẩm #' + ma_chon + ' và toàn bộ ảnh đã chọn.' + (da_doc ? '' : ' Chưa đọc lại đủ dữ liệu; hãy làm mới, không gửi lưu lại.'),!da_doc);
    } catch (loi) {
        if (dang_luu_thong_tin) can_doc ||= loi.ma === 0 || loi.ma >= 500;
        const thong_diep = dang_luu_thong_tin ? loi.message : 'Thông tin sản phẩm #' + ma_chon + ' đã lưu. ' + loi.message;
        muc('sp-loi').textContent = thong_diep + (can_doc ? ' Cần đọc lại dữ liệu trước khi gửi tiếp.' : '');
        if (!dang_luu_thong_tin) {
            bao_tin(thong_diep,true);
            tai_anh?.khoa(true);
            await tai_du_lieu();
        }
    } finally { khoa(false,can_doc); }
}

async function gui_tt_sp() {
    if (!duoc_ghi() || !ban_tt) return; const dich = !ban_tt.trang_thai; khoa(true); let can_doc = false;
    try {
        const ds = await doc_san_pham(), moi = ds.find(d => d.ma_san_pham === ban_tt.ma_san_pham);
        if (!moi || moi.trang_thai !== ban_tt.trang_thai || moi.ngay_cap_nhat !== ban_tt.ngay_cap_nhat) { can_doc = true; throw new Error('Sản phẩm đã thay đổi. Đóng hộp thoại và làm mới.'); }
        const kq = await goi_api('/san-pham/' + ban_tt.ma_san_pham + '/trang-thai',{phuong_thuc:'PATCH',du_lieu:{trang_thai:dich}});
        if (kq?.ma_san_pham !== ban_tt.ma_san_pham || kq.trang_thai !== dich) { can_doc = true; throw new Error('Phản hồi trạng thái chưa rõ kết quả.'); }
        muc('sp-hop-tt').close(); const da_doc = await tai_du_lieu(); bao_tin('Đã ' + (dich ? 'khôi phục' : 'ngừng') + ' kinh doanh sản phẩm.' + (da_doc ? '' : ' Chưa đọc lại đủ dữ liệu, hãy làm mới.'),!da_doc);
    } catch (loi) { can_doc ||= loi.ma === 0 || loi.ma >= 500; muc('sp-loi-tt').textContent = loi.message + (can_doc ? ' Cần đọc lại dữ liệu trước khi gửi tiếp.' : ''); }
    finally { khoa(false,can_doc); }
}
async function khoi_tao() {
    try {
        if (!await khoi_tao_layout_quan_tri()) return; da_xac_thuc = true;
        const ma = new URLSearchParams(location.search).get('san_pham');
        if (ma !== null && /^\d+$/.test(ma) && Number(ma) > 0 && Number(ma) <= 2147483647) ma_chon = Number(ma);
        if (!ma_chon) dong_bo_url();
        await tai_du_lieu();
    } catch (loi) { trang_thai(muc('qt-cho'),'loi',loi.message,khoi_tao); }
}
muc('sp-tai-lai').onclick = async () => { if (!dang_ghi) { const ok = await tai_du_lieu(); if (ok) bao_tin('Đã cập nhật dữ liệu.'); } };
muc('sp-them').onclick = () => mo_sua_sp(); muc('sp-form').onsubmit = luu_sp; muc('sp-gui-tt').onclick = gui_tt_sp;
muc('sp-dong').onclick = function() {
    if (!dang_ghi && (!tai_anh?.co_tep_cho() || window.confirm('Ảnh chưa tải đủ. Đóng hộp thoại? Sản phẩm và các ảnh đã lưu vẫn được giữ.'))) muc('sp-hop').close();
};
muc('sp-dong-tt').onclick = () => { if (!dang_ghi) muc('sp-hop-tt').close(); };
for (const id of ['sp-hop','sp-hop-tt']) muc(id).addEventListener('cancel',e => { if (dang_ghi) e.preventDefault(); });
muc('sp-hop').addEventListener('cancel',function(e) {
    if (!dang_ghi && tai_anh?.co_tep_cho() && !window.confirm('Đóng và bỏ hàng đợi ảnh chưa tải?')) e.preventDefault();
});
for (const id of ['sp-tim','sp-trang-thai','sp-kho','sp-nguong','sp-moi-trang']) muc(id).addEventListener(id === 'sp-tim' ? 'input' : 'change',() => { trang = 1; ve_danh_sach(); });
muc('sp-loai').addEventListener('change',function() { loc_theo_loai(Number(muc('sp-loai').value) || null); });
muc('sp-truoc').onclick = () => { if (!dang_ghi && trang > 1) { trang--; ve_danh_sach(); } }; muc('sp-sau').onclick = () => { if (!dang_ghi && trang < tong_trang) { trang++; ve_danh_sach(); } };
window.addEventListener('beforeunload',e => { if (dang_ghi || muc('sp-hop').open && tai_anh?.co_tep_cho()) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('pageshow',e => { if (e.persisted && da_xac_thuc && !dang_ghi && !muc('sp-hop').open && !muc('sp-hop-tt').open && !cong_cu_bt.dang_mo() && !cong_cu_hang_loat?.dang_mo() && !bo_cau_hinh?.dang_ban()) tai_du_lieu(); });
for (const nut of document.querySelectorAll('[data-sp-tab]')) {
    nut.onclick = function() { doi_tab_chi_tiet(nut.dataset.spTab); };
    nut.onkeydown = function(e) {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key) || dang_ghi || dang_doc_cau_hinh) return;
        const ds = [...document.querySelectorAll('[data-sp-tab]')], vi_tri = ds.indexOf(nut);
        let moi = e.key === 'Home' ? 0 : e.key === 'End' ? ds.length - 1 : (vi_tri + (e.key === 'ArrowRight' ? 1 : -1) + ds.length) % ds.length;
        e.preventDefault(); ds[moi].focus(); doi_tab_chi_tiet(ds[moi].dataset.spTab);
    };
}
khoi_tao();
