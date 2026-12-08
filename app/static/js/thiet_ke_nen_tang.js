import {xoa_ban_thiet_ke} from './ban_thiet_ke_chung.js';
import {tai_gio_hang, cap_nhat_dem_gio, khoi_tao_gio_header} from './gio_hang_chung.js';
import {goi_api} from './api.js';
import {nhom_theo_dang} from './dang_ao.js';
import {yeu_cau_vai_tro} from './xac_thuc.js';
import {ve_bieu_tuong} from './giao_dien.js';
import {phan_tu, dia_chi_anh, so_tien_le, tien_viet, anh_theo_mau, anh_chung_theo_goc} from './san_pham.js';
import {du_lieu_dong, dau_vet, da_dat_hang, luu_ban, co_giao_vung, doc_kieu_chu, khoa_kieu_chu, tao_kieu_chu_theo_lop} from './thiet_ke_du_lieu.js';
import {tai_anh} from './thiet_ke_canvas.js';
import {KhungTuongTac} from './thiet_ke_tuong_tac.js';
import {khoi_tao_bo_cuc} from './thiet_ke_bo_cuc.js';
import {khoi_tao_art} from './thiet_ke_art.js';
import {chuan_hoa_hex, tao_anh_ao, kich_thuoc_anh_goc} from './thiet_ke_mau_ao.js';

const muc = id => document.getElementById(id);
const doc = url => goi_api(url, {xac_thuc: false});
// Chỉ ánh xạ tên vị trí theo nghiệp vụ đã chốt, không sinh tọa độ hoặc giá.
const cac_goc = {
    mat_truoc: {ten: 'Mặt trước', vi_tri: ['mat_truoc', 'nguc_trai', 'nguc_phai']},
    mat_sau: {ten: 'Mặt sau', vi_tri: ['mat_sau']},
    tay_trai: {ten: 'Tay trái', vi_tri: ['tay_trai']},
    tay_phai: {ten: 'Tay phải', vi_tri: ['tay_phai']}
};
const ten_vi_tri = {mat_truoc: 'Mặt trước', nguc_trai: 'Ngực trái', nguc_phai: 'Ngực phải', mat_sau: 'Mặt sau', tay_trai: 'Tay trái', tay_phai: 'Tay phải'};
// Mỗi thành phần giữ mã vùng và mặt thiết kế riêng.
// Không ghi ảnh áo, đường vùng in hoặc JSON của Fabric vào danh sách này.
export const du_lieu_thiet_ke = {
    he_toa_do: 'pixel_anh_goc_v1', ma_san_pham: null, ma_bien_the: null,
    goc_nhin: 'mat_truoc', ma_vung_dang_chon: null, khung_theo_goc: {}, thanh_phan: []
};
let khung, bo_cuc, bien_the = [], vung = [], anh = [], mau = [], kich_thuoc = [];
let luot_tai = 0, luot_hien = 0, dang_tai = false;
let cac_ao_nen = [], dang_doi_dang = false;
const so_luong_theo_bien_the = new Map();
let loi_anh_theo_goc = {};
let cac_anh_nen = {}, anh_da_luu = null, mau_da_luu = null, che_do_ao_trang = true;
let vung_cat_da_luu = null;
const bien_the_chon = () => bien_the.find(b => String(b.ma_mau) === muc('mau').value && String(b.ma_kich_thuoc) === muc('kich-thuoc').value);
const vung_hien_tai = () => vung.map(vung_de_hien_thi).filter(v => cac_goc[du_lieu_thiet_ke.goc_nhin].vi_tri.includes(v.vi_tri));
function vung_de_hien_thi(v) {
    const cat = v && vung_cat_da_luu?.[v.ma_vung_thiet_ke];
    if (!cat) return v;
    return {...v,vi_tri:cat.vi_tri,toa_do_x:cat.toa_do_x,toa_do_y:cat.toa_do_y,chieu_rong:cat.chieu_rong,chieu_cao:cat.chieu_cao};
}
function cung_vung_cat(a,b) {
    return !!a && !!b && a.vi_tri === b.vi_tri && ['toa_do_x','toa_do_y','chieu_rong','chieu_cao'].every(ten => Number(a[ten]) === Number(b[ten]));
}
function lay_vung_cat() {
    const ket_qua = {};
    // Giữ cấu hình cả sản phẩm để vẫn mở được nếu lần lưu nhiều request bị gián đoạn.
    for (const v of vung) {
        ket_qua[v.ma_vung_thiet_ke] = {vi_tri:v.vi_tri,toa_do_x:v.toa_do_x,toa_do_y:v.toa_do_y,chieu_rong:v.chieu_rong,chieu_cao:v.chieu_cao};
    }
    return ket_qua;
}

function bao_trang_thai(noi_dung, loi = false) {
    muc('thong-diep').textContent = noi_dung;
    muc('thong-diep').classList.toggle('loi', loi);
    muc('tai-lai').hidden = !loi;
}
function trong_canvas(tieu_de, mo_ta) {
    muc('trang-thai-canvas').hidden = false;
    muc('tieu-de-canvas').textContent = tieu_de;
    muc('mo-ta-canvas').textContent = mo_ta;
    muc('thong-tin-anh').textContent = 'Chưa hiển thị ảnh';
    khung?.xoa();
}
function dieu_khien() {
    const ban = dang_them_gio || dang_tai || dang_luu || dang_phuc_hoi || dang_ve > 0 || !!khung?.ban;
    muc('san-pham').disabled = ban || dang_doi_dang || ban_luu.khong_ro || !Array.from(muc('san-pham').options).some(function(o) { return !!o.value; });
    for (const nut of muc('cac-san-pham-studio').querySelectorAll('button')) nut.disabled = muc('san-pham').disabled;
    muc('dang-ao').disabled = ban || dang_doi_dang || ban_luu.khong_ro || !cac_ao_nen.length;
    muc('xem-truoc').disabled = ban || !khung || !du_lieu_thiet_ke.ma_san_pham;
    muc('mau').disabled = ban || ban_luu.khoa || ban_luu.khong_ro || !bien_the.length;
    muc('kich-thuoc').disabled = ban || ban_luu.khoa || ban_luu.khong_ro || !bien_the.length || !muc('kich-thuoc').value;
    muc('vung').disabled = ban || !vung_hien_tai().length;
    for (const nut of muc('bang-mau-ao').querySelectorAll('button')) nut.disabled = ban || ban_luu.khoa || ban_luu.khong_ro;
    for (const o of muc('bang-size-ao').querySelectorAll('input')) {
        const b = bien_the.find(function(d) { return d.ma_bien_the === Number(o.dataset.bienThe); });
        o.disabled = ban || ban_luu.khong_ro || !b || b.so_luong_ton <= 0 && String(so_luong_theo_bien_the.get(b.ma_bien_the) ?? '0') === '0';
    }
    document.querySelectorAll('[data-goc]').forEach(nut => nut.disabled = ban || !du_lieu_thiet_ke.ma_san_pham);
}
function url_anh(a) {
    if (!a?.duong_dan_anh || /^(data|blob|javascript):/i.test(a.duong_dan_anh.trim())) return null;
    return dia_chi_anh(a.duong_dan_anh);
}
function anh_dung_mau(goc) {
    if (!cac_goc[goc]) return null;
    return anh_theo_mau(anh,bien_the_chon(),bien_the,goc);
}
function anh_goc(goc) {
    if (!cac_goc[goc]) return null;
    const ma_cu = anh_da_luu?.[goc]?.ma_hinh_anh;
    if (ma_cu) return anh.find(a => a.ma_hinh_anh === ma_cu && a.ma_san_pham === du_lieu_thiet_ke.ma_san_pham && a.loai_anh === goc) || null;
    const rieng = anh_dung_mau(goc);
    if (rieng) return rieng;
    // Ảnh chung là bộ áo trắng; cũng nhận ảnh gắn với một size màu trắng.
    const chung = anh_chung_theo_goc(anh,du_lieu_thiet_ke.ma_san_pham,goc);
    if (chung) return chung;
    const bien_the_trang = bien_the.find(b => chuan_hoa_hex(mau.find(m => m.ma_mau === b.ma_mau)?.ma_hex) === '#FFFFFF');
    return anh_theo_mau(anh,bien_the_trang,bien_the,goc);
}
function mau_ao_chon() {
    const b = bien_the_chon();
    if (!b) return null;
    if (mau_da_luu?.ma_mau === b.ma_mau) return mau_da_luu;
    const m = mau.find(m => m.ma_mau === b.ma_mau);
    return {ma_mau:b.ma_mau,ma_hex:chuan_hoa_hex(m?.ma_hex),ten_mau:m?.ten_mau || ''};
}
function ve_bang_mau() {
    const cho = muc('bang-mau-ao'); cho.replaceChildren();
    for (const lua_chon of muc('mau').options) {
        if (!lua_chon.value) continue;
        const m = mau.find(function(d) { return String(d.ma_mau) === lua_chon.value; });
        const nut = phan_tu('button','o-mau-ao'); nut.type = 'button';
        nut.dataset.maMau = lua_chon.value;
        nut.setAttribute('aria-label',lua_chon.textContent); nut.title = lua_chon.textContent;
        nut.setAttribute('aria-pressed',String(lua_chon.value === muc('mau').value));
        const o_mau = phan_tu('span','mau-truc-quan');
        let hex = m?.ma_hex;
        if (lua_chon.value === muc('mau').value && mau_da_luu?.ma_mau === m?.ma_mau) hex = mau_da_luu.ma_hex;
        const ma_hex = chuan_hoa_hex(hex);
        if (ma_hex) o_mau.style.backgroundColor = ma_hex;
        else { o_mau.classList.add('chua-co-ma-mau'); o_mau.textContent = '?'; nut.title += ' · chưa có mã màu hợp lệ'; }
        nut.append(o_mau,phan_tu('span','',lua_chon.textContent));
        nut.onclick = function() { doi_mau_ao(lua_chon.value); };
        cho.append(nut);
    }
    if (!bien_the.length) cho.append(phan_tu('p','chu-phu-studio','Bạn vẫn có thể thiết kế nháp. Màu và size đặt áo sẽ có khi sản phẩm sẵn sàng.'));
    muc('ten-mau-ao').textContent = bien_the_chon() ? 'Màu đang chọn: ' + muc('mau').selectedOptions[0].textContent : 'Chưa có màu để đặt áo';
}
function cac_bien_the_cung_mau() {
    return bien_the.filter(function(b) { return String(b.ma_mau) === muc('mau').value && b.trang_thai; });
}
function ve_bang_size() {
    const cho = muc('bang-size-ao'); cho.replaceChildren();
    const ds = cac_bien_the_cung_mau();
    if (!ds.length) { cho.append(phan_tu('p','chu-phu-studio',bien_the.length ? 'Màu này chưa có biến thể đang kinh doanh.' : 'Chưa có size để đặt áo. Bạn vẫn có thể thiết kế nháp.')); return; }
    for (const b of ds) {
        const co = kich_thuoc.find(function(d) { return d.ma_kich_thuoc === b.ma_kich_thuoc; });
        const hang = phan_tu('div','dong-size-ao');
        const ten = phan_tu('label','',co?.ten_kich_thuoc || 'Cỡ #' + b.ma_kich_thuoc);
        const o = document.createElement('input'); o.className = 'o-nhap'; o.type = 'number'; o.min = '0'; o.max = String(b.so_luong_ton); o.step = '1'; o.inputMode = 'numeric';
        o.id = 'so-luong-bien-the-' + b.ma_bien_the; o.dataset.bienThe = b.ma_bien_the;
        o.value = so_luong_theo_bien_the.get(b.ma_bien_the) ?? '0'; ten.htmlFor = o.id;
        o.oninput = function() { so_luong_theo_bien_the.set(b.ma_bien_the,o.value); hang.classList.toggle('size-da-chon',Number(o.value) > 0); ve_gia(); };
        hang.classList.toggle('size-da-chon',Number(o.value) > 0);
        const gia = phan_tu('small','',tien_viet(b.gia_ban) + ' + phí in · tồn ' + b.so_luong_ton);
        const thanh_tien = phan_tu('small','thanh-tien-size'); thanh_tien.dataset.tienBienThe = b.ma_bien_the;
        hang.append(ten,o,gia,thanh_tien); cho.append(hang);
    }
}
function doc_cac_size_dat() {
    const ds = [];
    for (const b of cac_bien_the_cung_mau()) {
        const chu = String(so_luong_theo_bien_the.get(b.ma_bien_the) ?? '0');
        if (!/^\d+$/.test(chu) || BigInt(chu) > 2147483647n) throw new Error('Số lượng từng size phải là số nguyên từ 0 đến 2147483647.');
        const so_luong = Number(chu);
        if (so_luong > b.so_luong_ton) throw new Error('Số lượng cỡ #' + b.ma_kich_thuoc + ' vượt tồn kho ' + b.so_luong_ton + ' áo.');
        if (so_luong > 0) ds.push({bien_the:b,so_luong});
    }
    return ds;
}
async function cap_nhat_anh_mau() {
    const cac_loi = {}, cac_loi_mau = [], cac_anh_chung = [];
    const mau_chon = mau_ao_chon();
    cac_anh_nen = {};
    for (const goc of Object.keys(cac_goc)) {
        const a = anh_goc(goc), cu = du_lieu_thiet_ke.khung_theo_goc[goc];
        // Không giữ mã ảnh của màu cũ khi màu mới chưa có ảnh phù hợp.
        if (cu) du_lieu_thiet_ke.khung_theo_goc[goc] = {rong:cu.rong,cao:cu.cao};
        try {
            if (!a || !url_anh(a)) throw new Error('Chưa có ảnh áo ở mặt này.');
            const hinh = await tai_anh(url_anh(a));
            const kich_thuoc = kich_thuoc_anh_goc(hinh);
            if (cu && du_lieu_thiet_ke.thanh_phan.some(function(d) { return d.mat_thiet_ke === goc; }) && (cu.rong !== kich_thuoc.rong || cu.cao !== kich_thuoc.cao)) throw new Error('Ảnh áo đã đổi kích thước. Bản nháp vẫn được giữ.');
            const can_to_mau = anh_da_luu?.[goc]?.to_mau ?? (che_do_ao_trang && !!mau_chon && !anh_dung_mau(goc));
            const thong_tin = {hinh,rong_goc:kich_thuoc.rong,cao_goc:kich_thuoc.cao,ma_hex:null,loi_mau:'',anh_fabric:null};
            if (can_to_mau) {
                try {
                    if (!mau_chon?.ma_hex) throw new Error('Màu áo chưa có mã HEX hợp lệ.');
                    thong_tin.anh_fabric = tao_anh_ao(hinh,mau_chon.ma_hex);
                    thong_tin.ma_hex = mau_chon.ma_hex;
                } catch (loi) { thong_tin.loi_mau = loi.message; cac_loi_mau.push(goc); }
            }
            if (!thong_tin.anh_fabric) thong_tin.anh_fabric = tao_anh_ao(hinh);
            if (!can_to_mau && a.ma_bien_the == null) cac_anh_chung.push(cac_goc[goc].ten);
            cac_anh_nen[goc] = thong_tin;
            du_lieu_thiet_ke.khung_theo_goc[goc] = {rong:kich_thuoc.rong,cao:kich_thuoc.cao,ma_hinh_anh:a.ma_hinh_anh,to_mau:can_to_mau};
        } catch (loi) { cac_loi[goc] = loi.message; }
    }
    loi_anh_theo_goc = cac_loi;
    const cac_goc_loi = Object.keys(cac_loi).map(function(g) { return cac_goc[g].ten; });
    let chu = cac_goc_loi.length ? 'Chưa tải được ảnh: ' + cac_goc_loi.join(', ') + '.' : '';
    if (cac_anh_chung.length) chu += ' Đang dùng ảnh chung, màu áo chưa được xác nhận.';
    if (cac_loi_mau.length) chu += ' Chưa đổi màu: ' + cac_loi_mau.map(g => cac_goc[g].ten).join(', ') + '. ' + cac_anh_nen[cac_loi_mau[0]].loi_mau;
    muc('canh-bao-anh-mau').textContent = chu.trim();
    ve_thumbnail();
}
async function doi_mau_ao(ma_mau) {
    if (dang_tai || dang_luu || dang_them_gio || dang_phuc_hoi || dang_ve || khung?.ban || ban_luu.khoa || ban_luu.khong_ro || ma_mau === muc('mau').value) return;
    khung?.chon()?.exitEditing?.(); ghi_lich_su();
    const co_cu = muc('kich-thuoc').value;
    // Đổi màu là lựa chọn mới; không dùng bộ ảnh/mã HEX đã lưu của màu trước.
    anh_da_luu = null; mau_da_luu = null; che_do_ao_trang = true; cac_anh_nen = {};
    muc('mau').value = ma_mau; doi_kich_thuoc(co_cu);
    const b = bien_the_chon();
    du_lieu_thiet_ke.ma_bien_the = b?.ma_bien_the ?? null;
    if (b && !so_luong_theo_bien_the.has(b.ma_bien_the)) so_luong_theo_bien_the.set(b.ma_bien_the,'0');
    ve_bang_mau(); ve_bang_size();
    dang_tai = true; cap_nhat_luu();
    trong_canvas('Đang tải ảnh màu đã chọn…','Đang cập nhật bốn góc nhìn. Thành phần thiết kế vẫn được giữ nguyên.'); ve_thumbnail();
    try { await cap_nhat_anh_mau(); ve_gia(); await ve_goc(); cap_nhat_url(); }
    finally { dang_tai = false; cap_nhat_luu(); }
}
function ve_thumbnail() {
    for (const nut of document.querySelectorAll('[data-goc]')) {
        const goc = nut.dataset.goc, cho_anh = nut.querySelector('.anh-goc-nhin');
        const a = anh_goc(goc), url = url_anh(a);
        const thong_tin = cac_anh_nen[goc];
        const nhan = thong_tin?.ma_hex ? ' · Màu mô phỏng' : thong_tin?.loi_mau ? ' · Chưa đổi màu' : a?.ma_bien_the == null ? ' · Ảnh chung' : '';
        nut.lastElementChild.textContent = cac_goc[goc].ten + nhan;
        nut.title = cac_goc[goc].ten + nhan + (thong_tin?.loi_mau ? ': ' + thong_tin.loi_mau : '');
        nut.setAttribute('aria-pressed', String(goc === du_lieu_thiet_ke.goc_nhin));
        cho_anh.replaceChildren();
        if (!url) cho_anh.textContent = a ? 'Ảnh chưa hợp lệ' : 'Chưa có ảnh';
        else {
            const mo_ta = 'Ảnh ' + cac_goc[goc].ten.toLocaleLowerCase('vi') + nhan;
            let hinh;
            if (thong_tin?.anh_fabric) {
                // Thumbnail có bitmap riêng, không đưa ảnh gốc/Fabric vào DOM hoặc sửa thuộc tính tải ảnh.
                hinh = document.createElement('canvas');
                hinh.width = thong_tin.rong_goc; hinh.height = thong_tin.cao_goc;
                hinh.getContext('2d').drawImage(thong_tin.anh_fabric.getElement(),0,0);
            } else {
                hinh = document.createElement('img');
                hinh.alt = mo_ta; hinh.referrerPolicy = 'no-referrer';
                hinh.onerror = () => cho_anh.replaceChildren(phan_tu('span', '', 'Không tải được ảnh'));
                hinh.src = url;
            }
            hinh.setAttribute('role','img'); hinh.setAttribute('aria-label',mo_ta);
            cho_anh.append(hinh);
        }
    }
}
function mo_ta_vung() {
    const v = vung_hien_tai().find(v => String(v.ma_vung_thiet_ke) === muc('vung').value);
    du_lieu_thiet_ke.ma_vung_dang_chon = v?.ma_vung_thiet_ke ?? null;
    muc('thong-tin-vung').textContent = v
        ? `X ${v.toa_do_x} · Y ${v.toa_do_y} · ${v.chieu_rong} × ${v.chieu_cao} px ảnh gốc`
        : 'Sản phẩm chưa cấu hình vùng in cho góc nhìn này.';
    khung?.chon_vung(v?.ma_vung_thiet_ke);
}
function ve_danh_sach_vung() {
    const ds = vung_hien_tai();
    const ma_cu = du_lieu_thiet_ke.ma_vung_dang_chon;
    muc('vung').replaceChildren();
    for (const v of ds) muc('vung').add(new Option(`${ten_vi_tri[v.vi_tri]} · #${v.ma_vung_thiet_ke}`, v.ma_vung_thiet_ke));
    if (ds.some(v => v.ma_vung_thiet_ke === ma_cu)) muc('vung').value = String(ma_cu);
    if (!ds.length) muc('vung').add(new Option('Chưa có vùng in', ''));
    const khong_ho_tro = vung.filter(v => !ten_vi_tri[v.vi_tri]);
    const thieu = Object.keys(ten_vi_tri).filter(function(vt) { return !vung.some(function(v) { return v.vi_tri === vt; }); });
    let ghi_chu = thieu.length ? 'Chưa cấu hình vùng: ' + thieu.map(function(vt) { return ten_vi_tri[vt]; }).join(', ') + '. Không tự tạo vùng thay thế.' : '';
    if (khong_ho_tro.length) ghi_chu += ' Có vị trí ngoài sáu loại đã thống nhất; chưa hiển thị các vùng đó.';
    muc('gioi-han-vung').textContent = ghi_chu;
    mo_ta_vung();
}
function ve_gia() {
    const b = bien_the_chon();
    du_lieu_thiet_ke.ma_bien_the = b?.ma_bien_the ?? null;
    let tong = so_tien_le(b?.gia_ban), du_gia = tong !== null, phi_in = 0n;
    const hien_tien = so => tien_viet(`${so / 100n}.${String(so % 100n).padStart(2, '0')}`);
    const cung_mau = cac_bien_the_cung_mau();
    const cac_gia = cung_mau.map(function(d) { return d.gia_ban; }).filter(function(g) { return so_tien_le(g) !== null; });
    cac_gia.sort(function(a,b) { return so_tien_le(a) < so_tien_le(b) ? -1 : so_tien_le(a) > so_tien_le(b) ? 1 : 0; });
    muc('gia-ao').textContent = cac_gia.length ? tien_viet(cac_gia[0]) + (so_tien_le(cac_gia[0]) !== so_tien_le(cac_gia[cac_gia.length-1]) ? ' – ' + tien_viet(cac_gia[cac_gia.length-1]) : '') : '—';
    const tong_ton = cung_mau.reduce(function(t,d) { return t + BigInt(d.so_luong_ton); },0n);
    muc('ton-kho').textContent = cung_mau.length ? 'Tồn màu đang chọn: ' + tong_ton.toLocaleString('vi-VN') + ' áo / ' + cung_mau.length + ' size. Tồn từng size ở mỗi dòng.' : 'Chưa có biến thể tương ứng';
    const vung_da_dung = new Set(du_lieu_thiet_ke.thanh_phan.map(d => d.ma_vung_thiet_ke));
    const cho_phi = muc('phi-vung-in');
    cho_phi.replaceChildren();
    for (const v of vung) {
        const dong = phan_tu('div', 'dong-gia');
        const ten = phan_tu('span', '', (ten_vi_tri[v.vi_tri] || v.vi_tri) + ' · #' + v.ma_vung_thiet_ke);
        ten.append(phan_tu('small', '', vung_da_dung.has(v.ma_vung_thiet_ke) ? 'Đã sử dụng' : 'Chưa sử dụng · mức in ' + tien_viet(v.gia_in)));
        dong.append(ten, phan_tu('span', '', !vung_da_dung.has(v.ma_vung_thiet_ke) ? tien_viet('0') : so_tien_le(v.gia_in) === null ? 'Chưa cấu hình' : tien_viet(v.gia_in)));
        cho_phi.append(dong);
        if (vung_da_dung.has(v.ma_vung_thiet_ke)) {
            const phi = so_tien_le(v.gia_in);
            if (phi === null) du_gia = false;
            else { phi_in += phi; if (tong !== null) tong += phi; }
        }
    }
    if (!vung.length) cho_phi.append(phan_tu('p', 'chu-phu-studio', 'Sản phẩm chưa cấu hình vùng in.'));
    if ([...vung_da_dung].some(ma => !vung.some(v => v.ma_vung_thiet_ke === ma))) du_gia = false;
    gia_hop_le = du_gia;
    muc('tong-phi-in').textContent = du_gia ? hien_tien(phi_in) : 'Chưa đủ dữ liệu';
    muc('tong-gia').textContent = du_gia ? hien_tien(tong) : 'Chưa đủ dữ liệu';
    let tong_tien = 0n, tong_so = 0n, loi = '', loi_nhap_so = false;
    try {
        const cac_size = doc_cac_size_dat();
        if (!cac_size.length) loi = 'Nhập số lượng lớn hơn 0 cho ít nhất một size.';
        for (const d of cac_size) {
            const gia_ao = so_tien_le(d.bien_the.gia_ban);
            if (gia_ao === null) { du_gia = false; continue; }
            tong_so += BigInt(d.so_luong); tong_tien += (gia_ao + phi_in) * BigInt(d.so_luong);
        }
    } catch (e) { loi = e.message; loi_nhap_so = true; }
    gia_hop_le = du_gia;
    for (const o of muc('bang-size-ao').querySelectorAll('[data-tien-bien-the]')) {
        const ma = Number(o.dataset.tienBienThe), b = bien_the.find(function(d) { return d.ma_bien_the === ma; });
        const chu = String(so_luong_theo_bien_the.get(ma) ?? '0'), gia = so_tien_le(b?.gia_ban);
        o.textContent = du_gia && gia !== null && /^\d+$/.test(chu) && BigInt(chu) <= 2147483647n ? 'Thành tiền: ' + hien_tien((gia + phi_in) * BigInt(chu)) : 'Chưa tính được';
    }
    muc('loi-so-luong').textContent = loi;
    for (const o of muc('bang-size-ao').querySelectorAll('input')) {
        const b = bien_the.find(function(d) { return d.ma_bien_the === Number(o.dataset.bienThe); });
        const hop_le = /^\d+$/.test(o.value) && BigInt(o.value) <= 2147483647n && b && BigInt(o.value) <= BigInt(b.so_luong_ton);
        o.setAttribute('aria-invalid',String(!hop_le));
    }
    muc('tong-so-ao').textContent = loi_nhap_so ? '—' : tong_so.toLocaleString('vi-VN'); muc('so-luong').value = loi_nhap_so ? '' : String(tong_so);
    muc('thanh-tien').textContent = du_gia && !loi ? hien_tien(tong_tien) : '—';
    cap_nhat_luu();
}
async function ve_goc() {
    khung?.chon()?.exitEditing?.();
    ghi_lich_su();
    dang_ve++;
    cap_nhat_luu();
    try { return await ve_goc_noi_bo(); }
    finally { dang_ve--; cap_nhat_luu(); }
}
async function ve_goc_noi_bo() {
    const lan = ++luot_hien, goc = du_lieu_thiet_ke.goc_nhin;
    const a = anh_goc(goc), ds_vung = vung_hien_tai();
    muc('ten-goc-nhin').textContent = cac_goc[goc].ten;
    ve_thumbnail();
    ve_danh_sach_vung();
    dieu_khien();
    if (loi_anh_theo_goc[goc]) {
        trong_canvas('Chưa tải được ảnh góc nhìn này',loi_anh_theo_goc[goc] + ' Thành phần thiết kế vẫn được giữ.');
        bao_trang_thai(loi_anh_theo_goc[goc]); return;
    }
    if (!a) {
        const ly_do = 'Chưa có ảnh áo ở mặt này. Hãy thử mặt khác.';
        trong_canvas('Chưa có ảnh ' + cac_goc[goc].ten.toLocaleLowerCase('vi'), ly_do);
        bao_trang_thai(ly_do);
        return;
    }
    const url = url_anh(a);
    if (!url) {
        trong_canvas('Đường dẫn ảnh chưa được hỗ trợ', 'Cần ảnh HTTP(S) hoặc tệp Static hợp lệ từ API; không tự dựng ảnh thay thế.');
        bao_trang_thai('Ảnh sản phẩm đang dùng định dạng đường dẫn chưa được hỗ trợ.', true);
        return;
    }
    trong_canvas('Đang tải ảnh áo…', 'Đang kiểm tra vùng in theo kích thước ảnh gốc.');
    try {
        const thong_tin = cac_anh_nen[goc];
        const da_ve = await khung.ve(url, ds_vung, muc('vung').value,thong_tin);
        if (lan !== luot_hien || !da_ve) return;
        ve_thumbnail();
        du_lieu_thiet_ke.khung_theo_goc[goc] = {...du_lieu_thiet_ke.khung_theo_goc[goc],rong: khung.rong, cao: khung.cao, ma_hinh_anh: a.ma_hinh_anh};
        muc('trang-thai-canvas').hidden = true;
        const anh_chung = a.ma_bien_the == null;
        const dung_co = a.ma_bien_the === bien_the_chon()?.ma_bien_the;
        const nhan = thong_tin?.ma_hex ? 'Màu mô phỏng từ áo trắng · ' + thong_tin.ma_hex : thong_tin?.loi_mau ? 'Ảnh gốc · chưa đổi được màu. ' + thong_tin.loi_mau : anh_chung ? 'Ảnh chung · chưa xác nhận màu' : dung_co ? 'Ảnh màu đã chọn' : 'Ảnh dùng chung các size cùng màu';
        muc('thong-tin-anh').textContent = nhan;
        let thong_bao = 'Sẵn sàng thiết kế.';
        if (!bien_the.length) thong_bao += ' Bạn có thể lưu nháp, chọn màu và size sau.';
        else if (thong_tin?.ma_hex) thong_bao += ' Màu mô phỏng có thể khác màu vải thực tế.';
        else if (anh_chung) thong_bao += ' Đang dùng ảnh chung; áo đặt theo màu bạn chọn.';
        if (!ds_vung.length) thong_bao = 'Mặt này chưa có vùng in. Hãy chọn mặt khác.';
        bao_trang_thai(thong_bao);
        return true;
    } catch (loi) {
        if (lan !== luot_hien) return;
        trong_canvas('Chưa hiển thị được Canvas', loi.message);
        bao_trang_thai(loi.message, true);
    }
}
function doi_kich_thuoc(ma_cu) {
    muc('kich-thuoc').replaceChildren();
    for (const b of bien_the.filter(b => String(b.ma_mau) === muc('mau').value)) {
        const kt = kich_thuoc.find(k => k.ma_kich_thuoc === b.ma_kich_thuoc);
        muc('kich-thuoc').add(new Option(kt?.ten_kich_thuoc || 'Cỡ #' + b.ma_kich_thuoc, b.ma_kich_thuoc));
    }
    if ([...muc('kich-thuoc').options].some(o => o.value === String(ma_cu))) muc('kich-thuoc').value = ma_cu;
    else muc('kich-thuoc').selectedIndex = 0;
    if (!muc('kich-thuoc').options.length) muc('kich-thuoc').add(new Option('Chưa có size từ biến thể',''));
}
function cap_nhat_url() {
    const url = new URL(location.href);
    url.searchParams.set('san_pham', du_lieu_thiet_ke.ma_san_pham);
    if (bien_the_chon()) url.searchParams.set('bien_the', bien_the_chon().ma_bien_the);
    else url.searchParams.delete('bien_the');
    history.replaceState(null, '', url);
}
async function tai_san_pham(ma, ma_bien_the) {
    if (du_lieu_thiet_ke.thanh_phan.length && ma !== du_lieu_thiet_ke.ma_san_pham &&
        !window.confirm('Đổi sản phẩm sẽ bỏ các thành phần chưa lưu. Tiếp tục?')) {
        muc('san-pham').value = du_lieu_thiet_ke.ma_san_pham;
        return;
    }
    const lan = ++luot_tai;
    luot_hien++;
    dang_tai = true;
    bien_the = []; vung = []; anh = []; loi_anh_theo_goc = {}; so_luong_theo_bien_the.clear();
    du_lieu_thiet_ke.ma_san_pham = null;
    du_lieu_thiet_ke.ma_bien_the = null;
    du_lieu_thiet_ke.thanh_phan = [];
    du_lieu_thiet_ke.khung_theo_goc = {};
    muc('mau').replaceChildren(); muc('kich-thuoc').replaceChildren();
    ve_danh_sach_vung(); ve_gia(); ve_thumbnail(); dieu_khien();
    trong_canvas(ma ? 'Đang tải sản phẩm…' : 'Bắt đầu từ chiếc áo của bạn', 'Chọn sản phẩm bên trái; màu và kích thước bên phải.');
    if (!ma) {
        dang_tai = false;
        muc('thong-tin-ao').textContent = 'Chọn áo để xem các lựa chọn thực tế.';
        bao_trang_thai('Chọn sản phẩm để bắt đầu.');
        const url = new URL(location.href);
        url.searchParams.delete('san_pham'); url.searchParams.delete('bien_the');
        history.replaceState(null, '', url);
        dat_lai_lich_su();
        return;
    }
    try {
        const [sp, ds_bien_the, ds_anh, ds_vung] = await Promise.all([
            doc('/san-pham/' + ma), doc(`/san-pham/${ma}/bien-the`),
            doc(`/san-pham/${ma}/hinh-anh`), doc(`/san-pham/${ma}/vung-thiet-ke`)
        ]);
        if (lan !== luot_tai) return;
        if (sp.ma_san_pham !== ma || [...ds_bien_the, ...ds_anh, ...ds_vung].some(d => d.ma_san_pham !== ma)) throw new Error('API trả dữ liệu không thuộc sản phẩm đã chọn.');
        du_lieu_thiet_ke.ma_san_pham = ma;
        // Chỉ chọn biến thể có màu và size hoạt động thật, không lấy danh mục làm biến thể giả.
        bien_the = ds_bien_the.filter(function(d) {
            return d.trang_thai && mau.some(function(m) { return m.ma_mau === d.ma_mau && m.trang_thai; }) && kich_thuoc.some(function(k) { return k.ma_kich_thuoc === d.ma_kich_thuoc && k.trang_thai; });
        });
        anh = ds_anh; vung = ds_vung;
        document.dispatchEvent(new Event('lua-chon-san-pham'));
        bo_cuc?.cap_nhat_san_pham(sp,kich_thuoc.filter(function(k) { return bien_the.some(function(b) { return b.ma_kich_thuoc === k.ma_kich_thuoc; }); }));
        muc('thong-tin-ao').textContent = sp.chat_lieu || 'Chưa có thông tin chất liệu.';
        for (const id of new Set(bien_the.map(b => b.ma_mau))) muc('mau').add(new Option(mau.find(m => m.ma_mau === id)?.ten_mau || 'Màu #' + id, id));
        const b = bien_the.find(b => b.ma_bien_the === ma_bien_the) || bien_the[0];
        if (b) muc('mau').value = b.ma_mau;
        doi_kich_thuoc(b?.ma_kich_thuoc);
        if (!bien_the.length) {
            muc('mau').add(new Option('Chưa có màu từ biến thể',''));
            muc('thong-tin-ao').textContent += ' Chưa mở đặt áo, bạn vẫn có thể thiết kế và lưu nháp.';
        } else if (ma_bien_the && b.ma_bien_the !== ma_bien_the) {
            muc('thong-tin-ao').textContent += ' Đã chọn màu hiện có của sản phẩm.';
        }
        const b_dau = bien_the_chon();
        // Chọn màu sẵn nếu có; số lượng để khách chủ động nhập khi đặt áo.
        if (b_dau) so_luong_theo_bien_the.set(b_dau.ma_bien_the,'0');
        ve_bang_mau(); ve_bang_size(); ve_gia();
        // Thiết kế nháp không phụ thuộc màu, size hoặc số lượng.
        await cap_nhat_anh_mau();
        await ve_goc();
        cap_nhat_url();
    } catch (loi) {
        if (lan !== luot_tai) return;
        trong_canvas('Không tải được sản phẩm', loi.message);
        bao_trang_thai(loi.message, true);
    } finally { if (lan === luot_tai) { dang_tai = false; dat_lai_lich_su(); } }
}
function doc_ma(params, ten) {
    const chu = params.get(ten);
    if (chu === null || chu === '') return null;
    const ma = Number(chu);
    if (!/^\d+$/.test(chu) || !Number.isSafeInteger(ma) || ma < 1 || ma > 2147483647) throw new Error('Mã ' + (ten === 'san_pham' ? 'sản phẩm' : 'biến thể') + ' trên URL không hợp lệ.');
    return ma;
}
async function khoi_tao() {
    try {
        if (document.readyState !== 'complete') await new Promise(r => window.addEventListener('load', r, {once: true}));
        ve_bieu_tuong();
        const nguoi = await yeu_cau_vai_tro('khach_hang'); if (!nguoi) return;
        khoi_tao_gio_header(nguoi);
        if (!window.fabric || window.fabric.version !== '5.3.0') throw new Error('Không nạp được Fabric.js 5.3.0 nội bộ. Kiểm tra /libs/fabric.min.js trên máy chủ Frontend và tải lại.');
        khung = new KhungTuongTac(({ti_le}) => {
            muc('ti-le-canvas').textContent = ti_le === null ? '—' : Math.round(ti_le * 100) + '%';
            for (const id of ['thu-nho', 'phong-to', 'can-giua']) muc(id).disabled = ti_le === null;
        }, du_lieu_thiet_ke, ve_gia, bao_trang_thai);
        bo_cuc = khoi_tao_bo_cuc(khung, xoa_ban_ca_nhan);
        khoi_tao_art(khung);
        const params = new URLSearchParams(location.search);
        const ma_ban = doc_ma(params, 'ban');
        khung.khi_sua = ghi_lich_su;
        khung.khi_thay_doi = cap_nhat_luu;
        khung.khi_chon_vung = function(ma) { muc('vung').value = String(ma); mo_ta_vung(); };
        khung.tai_thu_vien();
        const ma = doc_ma(params, 'san_pham'), ma_bien_the = doc_ma(params, 'bien_the');
        const [ds, ds_mau, ds_kt] = await Promise.all([doc('/san-pham'), doc('/mau-sac'), doc('/kich-thuoc')]);
        mau = ds_mau; kich_thuoc = ds_kt;
        // Nếu danh mục lỗi, vẫn giữ luồng mở bản đã lưu; chỉ khóa chọn dáng mới.
        let ds_loai = [];
        try { ds_loai = await doc('/loai-ao'); }
        catch (loi) { muc('ghi-chu-dang-ao').textContent = 'Chưa đọc được loại áo. Tạm khóa đổi dáng: ' + loi.message; }
        cac_ao_nen = nhom_theo_dang(ds,ds_loai);
        muc('dang-ao').replaceChildren(new Option('1. Chọn dáng áo',''));
        for (const dang of cac_ao_nen) {
            const o = new Option(dang.ten + (dang.loi ? ' · ' + dang.loi : ''),dang.ma_loai_ao || '');
            o.disabled = !dang.ma_loai_ao;
            muc('dang-ao').add(o);
        }
        const dang = cac_ao_nen.find(function(d) { return d.san_pham.some(function(sp) { return sp.ma_san_pham === ma; }); });
        const loai = dang?.ma_loai_ao || doc_ma(params,'loai');
        muc('dang-ao').value = loai || '';
        ve_chon_san_pham();
        if (ma_ban) { await mo_ban(ma_ban); return; }
        if (ma) {
            if (!dang) throw new Error('Sản phẩm chưa mở bán hoặc không thuộc ba dáng áo hiện tại. Bản đã lưu vẫn mở bằng mã bản riêng.');
            muc('san-pham').value = ma;
            await tai_san_pham(ma, ma_bien_the);
            dat_lai_lich_su();
        } else {
            trong_canvas('Chọn dáng và sản phẩm của bạn','Chọn dáng áo, sau đó chọn sản phẩm cụ thể ở bảng Chọn sản phẩm bên trái.');
            bao_trang_thai('Chọn sản phẩm cụ thể trước khi thêm chữ, ảnh hoặc Art.');
            bo_cuc.mo_chon_san_pham();
            ve_thumbnail();
        }
    } catch (loi) {
        trong_canvas('Studio chưa sẵn sàng', loi.message);
        bao_trang_thai(loi.message, true);
    }
}
function ve_chon_san_pham() {
    const dang = cac_ao_nen.find(function(d) { return String(d.ma_loai_ao) === muc('dang-ao').value; });
    muc('san-pham').replaceChildren(new Option('2. Chọn sản phẩm cụ thể',''));
    for (const sp of dang?.san_pham || []) muc('san-pham').add(new Option(sp.ten_san_pham,sp.ma_san_pham));
    muc('ghi-chu-dang-ao').textContent = dang?.loi || 'Đổi sản phẩm mở bản mới. Bản đã lưu được giữ nguyên.';
    document.dispatchEvent(new Event('lua-chon-san-pham'));
    dieu_khien();
}
muc('dang-ao').onchange = function() {
    if (!muc('dang-ao').value) {
        const cu = cac_ao_nen.find(function(d) { return d.san_pham.some(function(sp) { return sp.ma_san_pham === du_lieu_thiet_ke.ma_san_pham; }); });
        muc('dang-ao').value = cu?.ma_loai_ao || ''; return;
    }
    const dang_cu = cac_ao_nen.find(function(d) { return d.san_pham.some(function(sp) { return sp.ma_san_pham === du_lieu_thiet_ke.ma_san_pham; }); });
    khung?.chon()?.exitEditing?.();
    if (chua_luu() && !confirm('Có thay đổi chưa lưu. Đổi dáng sẽ mở bản mới và bỏ phần chưa lưu. Tiếp tục?')) {
        muc('dang-ao').value = dang_cu?.ma_loai_ao || ''; return;
    }
    if (!du_lieu_thiet_ke.ma_san_pham) { ve_chon_san_pham(); return; }
    dang_doi_dang = true; dieu_khien();
    location.assign('/trang/khach_hang/thiet_ke.html?loai=' + muc('dang-ao').value);
};
muc('san-pham').addEventListener('change', function() {
    const ma = Number(muc('san-pham').value);
    const ma_cu = du_lieu_thiet_ke.ma_san_pham || '';
    if (ma === ma_cu) return;
    if (dang_tai || dang_luu || dang_them_gio || dang_phuc_hoi || dang_ve || khung?.ban || ban_luu.khong_ro || !cac_ao_nen.some(function(d) { return d.san_pham.some(function(sp) { return sp.ma_san_pham === ma; }); })) {
        muc('san-pham').value = ma_cu; return;
    }
    khung?.chon()?.exitEditing?.();
    if (chua_luu() && !window.confirm('Bạn có thay đổi chưa lưu. Đổi sản phẩm sẽ bỏ phần chưa lưu và mở bản mới. Bản đã lưu vẫn được giữ nguyên. Tiếp tục?')) {
        muc('san-pham').value = ma_cu; return;
    }
    // Mở nháp mới, không PATCH sản phẩm hoặc thành phần của bản đã lưu.
    dang_doi_dang = true; dieu_khien();
    location.assign('/trang/khach_hang/thiet_ke.html?san_pham=' + ma);
});

muc('kich-thuoc').addEventListener('change', async function() {
    if (dang_tai || dang_luu || dang_them_gio || ban_luu.khoa) return;
    khung?.chon()?.exitEditing?.(); dang_tai = true; cap_nhat_luu();
    ve_gia(); trong_canvas('Đang tải ảnh cỡ xem trước…','Các số lượng theo size và thành phần thiết kế vẫn được giữ nguyên.');
    try { await cap_nhat_anh_mau(); ve_gia(); cap_nhat_url(); await ve_goc(); }
    finally { dang_tai = false; cap_nhat_luu(); }
});
muc('vung').addEventListener('change', function() {
    if (khung?.san_sang) khung.chon_vung_thiet_ke(muc('vung').value, true);
    else mo_ta_vung();
});
for (const nut of document.querySelectorAll('[data-goc]')) nut.addEventListener('click', () => { du_lieu_thiet_ke.goc_nhin = nut.dataset.goc; ve_goc(); });
muc('thu-nho').addEventListener('click', () => khung?.thu_phong(1 / 1.2));
muc('phong-to').addEventListener('click', () => khung?.thu_phong(1.2));
muc('can-giua').addEventListener('click', () => khung?.can_giua());
let luot_xem_truoc = 0, cac_url_xem_truoc = [], nut_mat_da_mo = null, vi_tri_cuon_xem = 0;
const hop_xem_truoc = muc('hop-xem-truoc');
function ve_bon_mat() {
    muc('mat-phong-to').hidden = true;
    muc('cac-mat-xem-truoc').hidden = false;
    muc('ve-bon-mat').hidden = true;
    muc('noi-dung-xem-truoc').scrollTop = vi_tri_cuon_xem;
    nut_mat_da_mo?.focus({preventScroll:true});
}
function phong_to_mat(nut, url, ten, luu_y) {
    nut_mat_da_mo = nut;
    vi_tri_cuon_xem = muc('noi-dung-xem-truoc').scrollTop;
    muc('anh-mat-phong-to').src = url;
    muc('anh-mat-phong-to').style.width = nut.querySelector('img').getAttribute('width') + 'px';
    muc('anh-mat-phong-to').alt = 'Thiết kế ' + ten.toLocaleLowerCase('vi');
    muc('ten-mat-phong-to').textContent = ten;
    muc('luu-y-mat-phong-to').textContent = luu_y + ' Cuộn để xem ảnh kích thước gốc.';
    muc('cac-mat-xem-truoc').hidden = true;
    muc('mat-phong-to').hidden = false;
    muc('ve-bon-mat').hidden = false;
    muc('noi-dung-xem-truoc').scrollTop = 0;
    muc('ve-bon-mat').focus({preventScroll:true});
}
muc('xem-truoc').onclick = async function() {
    if (muc('xem-truoc').disabled || hop_xem_truoc.open) return;
    const lan = ++luot_xem_truoc;
    // Chụp dữ liệu nháp, không đổi mặt, vùng chọn hoặc lịch sử của Canvas đang sửa.
    const cac_dong = JSON.parse(JSON.stringify(du_lieu_thiet_ke.thanh_phan));
    const cac_vung = vung.map(vung_de_hien_thi);
    const cac_nen = {...cac_anh_nen};
    const cho = muc('cac-mat-xem-truoc');
    cho.replaceChildren(); nut_mat_da_mo = null; vi_tri_cuon_xem = 0;
    ve_bon_mat();
    muc('nhan-xem-truoc').textContent = muc('ten-mau-ao').textContent + ' · Bao gồm thay đổi chưa lưu.';
    const cac_the = {};
    for (const goc of Object.keys(cac_goc)) {
        const the = phan_tu('section','mat-xem-truoc');
        const trang_thai = phan_tu('p','','Đang dựng ảnh…');
        trang_thai.setAttribute('role','status');
        the.append(phan_tu('h3','',cac_goc[goc].ten),trang_thai);
        cho.append(the); cac_the[goc] = {the,trang_thai};
    }
    hop_xem_truoc.showModal();
    document.documentElement.classList.add('dang-xem-truoc');
    muc('noi-dung-xem-truoc').scrollTop = 0;
    // Dựng tuần tự trên khung riêng ở kích thước ảnh gốc, không dùng zoom màn hình.
    for (const goc of Object.keys(cac_goc)) {
        if (lan !== luot_xem_truoc || !hop_xem_truoc.open) return;
        const {the,trang_thai} = cac_the[goc];
        let khung_xem = null;
        try {
            const nen = cac_nen[goc];
            if (!nen?.anh_fabric) throw new Error(loi_anh_theo_goc[goc] || 'Chưa có ảnh áo ở mặt này.');
            const {rong,cao} = kich_thuoc_anh_goc(nen.hinh);
            const tam = document.createElement('canvas');
            khung_xem = new fabric.StaticCanvas(tam, {width:rong,height:cao,enableRetinaScaling:false,renderOnAddRemove:false,backgroundColor:'#F5F6F5'});
            // Dùng bitmap áo đã đổi màu; chỉ tạo Fabric.Image mới, không lấy lớp nền khỏi Studio.
            khung_xem.add(new fabric.Image(nen.anh_fabric.getElement(), {left:0,top:0,width:rong,height:cao}));
            const cac_vung_mat = cac_vung.filter(function(v) { return cac_goc[goc].vi_tri.includes(v.vi_tri); });
            const cac_lop = cac_dong.filter(function(d) { return d.mat_thiet_ke === goc; }).sort(function(a,b) { return a.thu_tu_lop - b.thu_tu_lop; });
            for (const dong of cac_lop) {
                if (!cac_vung_mat.some(function(v) { return v.ma_vung_thiet_ke === dong.ma_vung_thiet_ke; })) {
                    throw new Error('Thiếu vùng in của một thành phần. Bản nháp vẫn được giữ.');
                }
                const doi_tuong = await khung.doi_tuong(dong,cac_vung_mat);
                if (lan !== luot_xem_truoc || !hop_xem_truoc.open) return;
                khung_xem.add(doi_tuong);
            }
            khung_xem.renderAll();
            const tep = await new Promise(function(xong) { tam.toBlob(xong,'image/png'); });
            if (lan !== luot_xem_truoc || !hop_xem_truoc.open) return;
            if (!tep) throw new Error('Không tạo được ảnh xem trước.');
            const url = URL.createObjectURL(tep);
            cac_url_xem_truoc.push(url);
            const nut = phan_tu('button','anh-mat-xem-truoc'); nut.type = 'button';
            nut.setAttribute('aria-label','Phóng to ' + cac_goc[goc].ten.toLocaleLowerCase('vi'));
            const anh_xem = document.createElement('img');
            anh_xem.src = url; anh_xem.alt = 'Thiết kế ' + cac_goc[goc].ten.toLocaleLowerCase('vi');
            anh_xem.width = rong; anh_xem.height = cao;
            nut.append(anh_xem); the.insertBefore(nut,trang_thai);
            let luu_y = cac_lop.length ? 'Chỉ hiển thị phần nằm trong vùng in.' : 'Áo trơn · chưa thêm thiết kế.';
            if (nen.loi_mau) {
                luu_y += ' Chưa đổi được màu áo: ' + nen.loi_mau;
                trang_thai.classList.add('loi');
            } else if (!nen.ma_hex && anh_goc(goc)?.ma_bien_the == null) {
                luu_y += ' Ảnh chung · chưa xác nhận màu áo.';
            }
            trang_thai.textContent = luu_y;
            nut.onclick = function() { phong_to_mat(nut,url,cac_goc[goc].ten,luu_y); };
        } catch (loi) {
            trang_thai.textContent = 'Không hiển thị được mặt này: ' + loi.message;
            trang_thai.classList.add('loi');
        } finally {
            khung_xem?.dispose();
        }
    }
};
muc('ve-bon-mat').onclick = ve_bon_mat;
muc('dong-xem-truoc').onclick = function() { hop_xem_truoc.close(); };
// Ngăn Delete/Undo/Redo toàn trang tác động đến thiết kế phía sau modal.
hop_xem_truoc.addEventListener('keydown',function(e) { e.stopPropagation(); });
hop_xem_truoc.addEventListener('cancel',function(e) {
    if (!muc('mat-phong-to').hidden) { e.preventDefault(); ve_bon_mat(); }
});
hop_xem_truoc.addEventListener('close',function() {
    luot_xem_truoc++;
    document.documentElement.classList.remove('dang-xem-truoc');
    muc('cac-mat-xem-truoc').replaceChildren();
    muc('anh-mat-phong-to').removeAttribute('src');
    for (const url of cac_url_xem_truoc) URL.revokeObjectURL(url);
    cac_url_xem_truoc = []; nut_mat_da_mo = null;
    muc('xem-truoc').focus({preventScroll:true});
});
muc('tai-lai').addEventListener('click', () => location.reload());


// Giữ mã server ngoài lịch sử Canvas để Undo/Redo sau lưu vẫn cập nhật đúng dòng.
const ban_luu = {ma: null, ma_san_pham: null, dong: [], ma_dong: new Map(), khoa: false, khong_ro: false, dau_vet: null};
let dang_them_gio = false, gio_chua_ro = false, gia_hop_le = false, lan_da_them = null, ban_da_mo = false;
let dang_xoa_ban = false;
let dang_ve = 0, dang_luu = false, dang_phuc_hoi = false, moc_da_luu = null, loi_luu = '';
let lich_su = ['[]'], buoc_lich_su = 0, meta_cu = {};
async function xoa_ban_ca_nhan(ma, nut) {
    if (dang_xoa_ban || dang_them_gio || dang_luu || dang_tai || dang_ve || dang_phuc_hoi || khung.ban || khung.dang_upload) {
        bao_trang_thai('Vui lòng chờ thao tác hiện tại hoàn tất trước khi xóa.');
        return false;
    }
    dang_xoa_ban = true; khung.ban = true; cap_nhat_luu();
    try {
        if (!await xoa_ban_thiet_ke(ma,nut)) return false;
        if (ban_luu.ma === ma) {
            // Xác nhận xóa cũng kết thúc bản đang mở, không tự lưu lại bản đã xóa.
            dang_doi_dang = true;
            location.replace('/trang/khach_hang/thiet_ke.html');
            return false;
        }
        bao_trang_thai('Đã xóa bản thiết kế #' + ma + '.');
        return true;
    } catch (loi) {
        bao_trang_thai(loi.message,true);
        return false;
    } finally {
        dang_xoa_ban = false;
        if (!dang_doi_dang) { khung.ban = false; cap_nhat_luu(); }
    }
}
function dau_nhap() {
    return JSON.stringify([muc('ten-ban').value, du_lieu_thiet_ke.ma_bien_the, du_lieu_thiet_ke.thanh_phan]);
}
function chua_luu() {
    if (!ban_luu.khoa && vung_cat_da_luu && du_lieu_thiet_ke.thanh_phan.some(d => !cung_vung_cat(vung_cat_da_luu[d.ma_vung_thiet_ke],vung.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke)))) return true;
    return moc_da_luu === null ? du_lieu_thiet_ke.thanh_phan.length > 0 || muc('ten-ban').value !== 'Bản thiết kế của tôi' : dau_nhap() !== moc_da_luu;
}
function cap_nhat_luu() {
    const cam = dang_them_gio || dang_ve > 0 || dang_luu || dang_tai || dang_phuc_hoi || !!khung?.ban || ban_luu.khoa || ban_luu.khong_ro;
    const thieu_anh = du_lieu_thiet_ke.thanh_phan.some(function(d) { return !!loi_anh_theo_goc[d.mat_thiet_ke] || !anh_goc(d.mat_thiet_ke); });
    const chua_doi_mau = du_lieu_thiet_ke.thanh_phan.some(d => !!cac_anh_nen[d.mat_thiet_ke]?.loi_mau);
    muc('luu').disabled = cam || !du_lieu_thiet_ke.ma_san_pham || !chua_luu() || thieu_anh;
    muc('undo').disabled = cam || buoc_lich_su <= 0;
    muc('redo').disabled = cam || buoc_lich_su >= lich_su.length - 1;
    muc('ten-ban').disabled = cam;
    muc('so-luong').disabled = dang_them_gio || dang_luu;
    const b = bien_the_chon(), so_luong = doc_so_luong();
    muc('them-gio').disabled = dang_them_gio || dang_luu || dang_tai || dang_ve > 0 || dang_phuc_hoi || !!khung?.ban || ban_luu.khong_ro || gio_chua_ro || !gia_hop_le ||
        !b || so_luong === null || so_luong <= 0 || thieu_anh || chua_doi_mau || !du_lieu_thiet_ke.thanh_phan.length || (ban_luu.khoa && !ban_da_mo) || lan_da_them === dau_them_gio();
    muc('them-gio').setAttribute('aria-busy', String(dang_them_gio));
    muc('sao-chep').hidden = !ban_luu.ma;
    muc('sao-chep').disabled = dang_them_gio || dang_ve > 0 || dang_tai || dang_luu || dang_phuc_hoi || !!khung?.ban || ban_luu.khong_ro;
    muc('trang-thai-luu').textContent = dang_luu ? 'Đang lưu…' : loi_luu ? 'Lỗi lưu' : ban_luu.khoa ? 'Chỉ xem' : chua_luu() || !ban_luu.ma ? 'Chưa lưu' : 'Đã lưu';
    if (khung) {
        khung.chi_xem = ban_luu.khoa || ban_luu.khong_ro;
        khung.tam_khoa = dang_them_gio || dang_luu || dang_phuc_hoi || dang_tai || dang_ve > 0;
        khung.panel();
    }
    dieu_khien();
}
function dat_lai_lich_su() {
    lich_su = [JSON.stringify(du_lieu_thiet_ke.thanh_phan)]; buoc_lich_su = 0;
    cap_nhat_luu();
}
function ghi_lich_su() {
    if (dang_phuc_hoi || dang_luu || ban_luu.khoa) return;
    const noi_dung = JSON.stringify(du_lieu_thiet_ke.thanh_phan);
    if (lich_su[buoc_lich_su] !== noi_dung) {
        lich_su = lich_su.slice(0, buoc_lich_su + 1);
        lich_su.push(noi_dung);
        if (lich_su.length > 41) lich_su.shift();
        buoc_lich_su = lich_su.length - 1;
    }
    cap_nhat_luu();
}
async function hoan_tac(buoc) {
    if (dang_them_gio || dang_ve || dang_tai || dang_luu || dang_phuc_hoi || khung?.ban || ban_luu.khoa || ban_luu.khong_ro) return;
    ghi_lich_su();
    const moi = buoc_lich_su + buoc;
    if (moi < 0 || moi >= lich_su.length) return;
    dang_phuc_hoi = true; cap_nhat_luu();
    try {
        buoc_lich_su = moi;
        du_lieu_thiet_ke.thanh_phan = JSON.parse(lich_su[moi]);
        ve_gia(); await ve_goc();
    } finally { dang_phuc_hoi = false; cap_nhat_luu(); }
}
async function danh_dau_thanh_phan(dong) {
    // Tự mở đúng mặt, chọn đúng lớp lỗi; không sửa dữ liệu để làm nó hợp lệ.
    if (du_lieu_thiet_ke.goc_nhin !== dong.mat_thiet_ke) {
        du_lieu_thiet_ke.goc_nhin = dong.mat_thiet_ke;
        await ve_goc();
    }
    muc('vung').value = String(dong.ma_vung_thiet_ke); mo_ta_vung();
    khung.canvas.discardActiveObject();
    const o = khung.canvas.getObjects().find(o => o.du_lieu?.khoa === dong.khoa);
    if (o) khung.canvas.setActiveObject(o);
    khung.panel(); khung.canvas.requestRenderAll();
}
async function kiem_tra_toan_ban() {
    if (!du_lieu_thiet_ke.thanh_phan.length) throw new Error('Thêm ít nhất một thành phần trước khi lưu.');
    khung.du_lieu_chuan_bi();
    for (const d of du_lieu_thiet_ke.thanh_phan) {
        const v = vung_de_hien_thi(vung.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke));
        if (!cac_goc[d.mat_thiet_ke]) throw new Error('Góc nhìn thành phần chưa hợp lệ.');
        let loi = '';
        if (!v || !cac_goc[d.mat_thiet_ke].vi_tri.includes(v.vi_tri) || !co_giao_vung(d, {...v, vi_tri: d.mat_thiet_ke})) loi = 'Thành phần không có phần giao với vùng in. Hãy di chuyển hoặc chỉnh kích thước để có nội dung được in.';
        else if (d.loai_thanh_phan === 'chu' && (!d.noi_dung?.trim() || !d.phong_chu || !Number.isFinite(Number(d.co_chu)) || Number(d.co_chu) <= 0)) loi = 'Kiểm tra nội dung, font và cỡ chữ.';
        else if (d.loai_thanh_phan === 'hinh_anh' && !d.ma_anh_tai_len) loi = 'Ảnh thiếu mã tải lên.';
        else if (!['chu','hinh_anh'].includes(d.loai_thanh_phan)) loi = 'Thành phần cũ chưa được hỗ trợ trong studio.';
        if (loi) {
            await danh_dau_thanh_phan(d);
            const nhan = d.loai_thanh_phan === 'chu' ? 'Chữ “' + (d.noi_dung || '').slice(0,40) + '”' : 'Ảnh/Art #' + d.ma_anh_tai_len;
            throw new Error(cac_goc[d.mat_thiet_ke].ten + ' · ' + nhan + ' · vùng #' + d.ma_vung_thiet_ke + ': ' + loi);
        }
    }
    for (const goc of new Set(du_lieu_thiet_ke.thanh_phan.map(d => d.mat_thiet_ke))) {
        const a = anh_goc(goc), url = url_anh(a);
        if (!url || loi_anh_theo_goc[goc]) throw new Error('Chưa tải được ảnh để lưu mặt ' + cac_goc[goc].ten + '. ' + (loi_anh_theo_goc[goc] || ''));
        const hinh = await tai_anh(url), cu = du_lieu_thiet_ke.khung_theo_goc[goc];
        const kich_thuoc = kich_thuoc_anh_goc(hinh);
        if (!cu || cu.rong !== kich_thuoc.rong || cu.cao !== kich_thuoc.cao) throw new Error('Kích thước ảnh gốc không khớp bản thiết kế. Chọn lại biến thể và kiểm tra từng mặt.');
        for (const v of vung.map(vung_de_hien_thi).filter(v => cac_goc[goc].vi_tri.includes(v.vi_tri))) {
            if (Number(v.toa_do_x) < 0 || Number(v.toa_do_y) < 0 || Number(v.toa_do_x) + Number(v.chieu_rong) > cu.rong || Number(v.toa_do_y) + Number(v.chieu_cao) > cu.cao) throw new Error('Vùng in nằm ngoài ảnh áo.');
        }
    }
}
async function luu_thiet_ke(tu_gio = false) {
    if (dang_ve || dang_tai || dang_luu || dang_phuc_hoi || khung?.ban || ban_luu.khoa || ban_luu.khong_ro) return;
    if (dang_them_gio && tu_gio !== true) return false;
    khung.chon()?.exitEditing?.(); ghi_lich_su();
    dang_luu = true; loi_luu = ''; cap_nhat_luu();
    try {
        const vung_moi = await doc('/san-pham/' + du_lieu_thiet_ke.ma_san_pham + '/vung-thiet-ke');
        if (vung_moi.some(v => v.ma_san_pham !== du_lieu_thiet_ke.ma_san_pham)) throw new Error('Vùng in trả về không thuộc sản phẩm đã chọn.');
        const da_doi_vung = du_lieu_thiet_ke.thanh_phan.some(d => !cung_vung_cat(vung_de_hien_thi(vung.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke)),vung_moi.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke)));
        if (da_doi_vung && !window.confirm('Admin đã thay đổi vùng in. Cập nhật vùng cắt để lưu lại? Vị trí và kích thước các đối tượng vẫn được giữ.')) return false;
        vung = vung_moi; vung_cat_da_luu = null;
        await cap_nhat_anh_mau();
        await ve_goc(); ve_gia();
        await kiem_tra_toan_ban();
        const mau_chon = mau_ao_chon();
        const mau_luu = mau_chon ? {...mau_chon,doi_mau_tu_anh_trang:che_do_ao_trang} : null;
        const cac_vung_cat = lay_vung_cat();
        const meta = {...meta_cu, quy_tac_vung_in:'phan_giao_v1', vung_cat:cac_vung_cat, gioi_han_hien_thi:'vung_in_v1', mau_ao:mau_luu, kieu_chu_theo_lop:tao_kieu_chu_theo_lop(du_lieu_thiet_ke.thanh_phan), he_toa_do: du_lieu_thiet_ke.he_toa_do, khung: du_lieu_thiet_ke.khung_theo_goc, ma_bien_the: du_lieu_thiet_ke.ma_bien_the};
        ban_luu.ma_san_pham = du_lieu_thiet_ke.ma_san_pham;
        ban_luu.dong = du_lieu_thiet_ke.thanh_phan;
        const ket_qua = await luu_ban(ban_luu, muc('ten-ban').value, meta);
        vung_cat_da_luu = structuredClone(cac_vung_cat);
        muc('ten-ban').value = ket_qua.ban_thiet_ke.ten_ban_thiet_ke;
        moc_da_luu = dau_nhap();
        bao_trang_thai('Đã lưu thiết kế #' + ban_luu.ma + '.' + (!bien_the_chon() ? ' Có thể chọn màu và size sau.' : ''));
        return true;
    } catch (loi) { loi_luu = loi.message; bao_trang_thai(loi.message, true); return false; }
    finally { dang_luu = false; cap_nhat_luu(); }
}
async function mo_ban(ma) {
    ban_luu.khoa = true; dang_phuc_hoi = true; cap_nhat_luu();
    try {
        const du_lieu = await goi_api('/thiet-ke/' + ma);
        const ban = du_lieu.ban_thiet_ke;
        ban_luu.ma = ma; ban_luu.dau_vet = dau_vet(du_lieu);
        muc('ten-ban').value = ban.ten_ban_thiet_ke;
        try { meta_cu = JSON.parse(ban.du_lieu_mat_truoc); } catch { meta_cu = null; }
        if (meta_cu?.he_toa_do !== 'pixel_anh_goc_v1' || !meta_cu.khung) throw new Error('Bản cũ chưa xác định hệ tọa độ. Cần làm rõ dữ liệu trước khi mở Canvas; dữ liệu đã lưu được giữ nguyên.');
        vung_cat_da_luu = null;
        if (meta_cu.quy_tac_vung_in === 'phan_giao_v1') {
            if (!meta_cu.vung_cat || typeof meta_cu.vung_cat !== 'object' || Array.isArray(meta_cu.vung_cat)) throw new Error('Thiếu dữ liệu vùng cắt đã lưu.');
            for (const cat of Object.values(meta_cu.vung_cat)) {
                if (!cat || !ten_vi_tri[cat.vi_tri] || !['toa_do_x','toa_do_y','chieu_rong','chieu_cao'].every(ten => Number.isFinite(Number(cat[ten]))) || Number(cat.chieu_rong) <= 0 || Number(cat.chieu_cao) <= 0) throw new Error('Vùng cắt đã lưu chưa hợp lệ.');
            }
            if (du_lieu.chi_tiet.some(d => !meta_cu.vung_cat[d.ma_vung_thiet_ke])) throw new Error('Thiếu vùng cắt của thành phần đã lưu.');
            vung_cat_da_luu = structuredClone(meta_cu.vung_cat);
        }
        // MaBienThe không thuộc Schema bắt buộc của bản thiết kế; null là nháp chưa chọn áo đặt.
        const co_bien_the_goc = Number.isInteger(meta_cu.ma_bien_the) && meta_cu.ma_bien_the > 0;
        if (meta_cu.ma_bien_the !== null && !co_bien_the_goc) throw new Error('Bản cũ chưa rõ lựa chọn màu gốc. Dữ liệu đã lưu vẫn được giữ nguyên.');
        if (du_lieu.chi_tiet.some(d => !cac_goc[d.mat_thiet_ke] || !meta_cu.khung[d.mat_thiet_ke] || !['chu','hinh_anh'].includes(d.loai_thanh_phan) || !d.ma_vung_thiet_ke || !d.chieu_rong || !d.chieu_cao)) throw new Error('Bản cũ có thành phần thiếu vùng/kích thước hoặc loại chưa được hỗ trợ. Cần làm rõ dữ liệu trước khi chỉnh sửa.');
        const dang = cac_ao_nen.find(function(d) { return d.san_pham.some(function(sp) { return sp.ma_san_pham === ban.ma_san_pham; }); });
        muc('dang-ao').value = dang?.ma_loai_ao || ''; ve_chon_san_pham();
        if (![...muc('san-pham').options].some(o => o.value === String(ban.ma_san_pham))) {
            const ao_cu = new Option('Áo của bản đã lưu · #' + ban.ma_san_pham, ban.ma_san_pham);
            ao_cu.disabled = true; muc('san-pham').add(ao_cu);
        }
        muc('san-pham').value = ban.ma_san_pham;
        await tai_san_pham(ban.ma_san_pham, meta_cu.ma_bien_the);
        if (co_bien_the_goc && bien_the_chon()?.ma_bien_the !== meta_cu.ma_bien_the) throw new Error('Biến thể gốc không còn khả dụng. Chưa thể mở lại đúng bản thiết kế.');
        // Giữ cách xem của bản cũ; không tự tô lại bản chưa có metadata màu.
        che_do_ao_trang = Object.hasOwn(meta_cu,'mau_ao');
        mau_da_luu = null; anh_da_luu = structuredClone(meta_cu.khung);
        if (meta_cu.mau_ao) {
            const m = meta_cu.mau_ao;
            if (m.ma_mau !== bien_the_chon()?.ma_mau || (m.ma_hex !== null && !chuan_hoa_hex(m.ma_hex))) throw new Error('Màu đã lưu không khớp biến thể hoặc chưa có HEX hợp lệ.');
            mau_da_luu = {ma_mau:m.ma_mau,ma_hex:chuan_hoa_hex(m.ma_hex),ten_mau:typeof m.ten_mau === 'string' ? m.ten_mau : ''};
            che_do_ao_trang = m.doi_mau_tu_anh_trang === true;
        }
        if (!co_bien_the_goc && bien_the_chon() && che_do_ao_trang) anh_da_luu = null;
        ve_bang_mau();
        du_lieu_thiet_ke.khung_theo_goc = structuredClone(meta_cu.khung);
        du_lieu_thiet_ke.thanh_phan = du_lieu.chi_tiet.map(d => {
            const dong = {...du_lieu_dong(d), khoa: String(d.ma_chi_tiet)};
            if (dong.loai_thanh_phan === 'chu') dong.kieu_chu = doc_kieu_chu(meta_cu.kieu_chu_theo_lop?.[khoa_kieu_chu(d)]);
            for (const ten of ['toa_do_x','toa_do_y','chieu_rong','chieu_cao','goc_xoay','co_chu']) if (dong[ten] !== null) dong[ten] = Number(dong[ten]);
            ban_luu.ma_dong.set(dong.khoa, d.ma_chi_tiet);
            return dong;
        });
        du_lieu_thiet_ke.goc_nhin = du_lieu_thiet_ke.thanh_phan[0]?.mat_thiet_ke || 'mat_truoc';
        const khoa = await da_dat_hang(ma);
        ban_luu.khoa = khoa;
        // Bản đã đặt được xem theo dữ liệu hiện tại, không tự dời thành phần theo vùng mới.
        khung.chi_xem = khoa;
        await cap_nhat_anh_mau();
        const da_ve = await ve_goc(); ve_gia();
        ban_da_mo = true;
        // Nếu nháp cũ chưa chọn màu mà nay có màu mới, giữ trạng thái chưa lưu lựa chọn mới.
        moc_da_luu = JSON.stringify([muc('ten-ban').value,meta_cu.ma_bien_the,du_lieu_thiet_ke.thanh_phan]);
        dat_lai_lich_su();
        if (!da_ve) {
            // Đã đọc được dữ liệu gốc: thiếu ảnh màu không được biến bản nháp thành bản khóa.
            bao_trang_thai('Đã mở dữ liệu thiết kế #' + ma + ' nhưng chưa có ảnh/khung phù hợp để xem. Thành phần được giữ nguyên; kiểm tra thông báo màu hoặc chọn màu khác nếu bản chưa đặt hàng.',true);
            return;
        }
        bao_trang_thai(khoa ? 'Bản đã đặt hàng · chỉ xem theo cấu hình hiện tại. Chọn “Thiết kế tiếp từ mẫu này” để tạo bản mới.' : 'Đã mở bản thiết kế #' + ma + '.' + (!co_bien_the_goc && bien_the_chon() ? ' Đã chọn màu hiện có; lưu để giữ lựa chọn mới.' : ''));
    } catch (loi) {
        ban_luu.khoa = true;
        moc_da_luu = dau_nhap();
        bao_trang_thai(loi.message, true);
    } finally { dang_phuc_hoi = false; cap_nhat_luu(); }
}
async function sao_chep() {
    if (dang_them_gio || !ban_luu.ma || dang_ve || dang_tai || dang_phuc_hoi || dang_luu || ban_luu.khong_ro || khung?.ban) return;
    if (chua_luu() && !confirm('Sao chép dữ liệu đã lưu trên máy chủ. Các thay đổi chưa lưu sẽ bị bỏ khi mở bản mới. Tiếp tục?')) return;
    dang_luu = true; cap_nhat_luu();
    try {
        const moi = await goi_api('/thiet-ke/' + ban_luu.ma + '/sao-chep', {phuong_thuc: 'POST', du_lieu: {}});
        if (!Number.isInteger(moi?.ban_thiet_ke?.ma_ban_thiet_ke)) throw new Error('Phản hồi sao chép thiếu mã bản mới.');
        moc_da_luu = dau_nhap(); dang_luu = false;
        location.assign('?ban=' + moi.ban_thiet_ke.ma_ban_thiet_ke);
    } catch (loi) {
        ban_luu.khong_ro = !loi.ma || loi.ma >= 500;
        bao_trang_thai(loi.message + (ban_luu.khong_ro ? ' Kết quả sao chép chưa rõ. Kiểm tra danh sách trong Tài khoản trước khi sao chép lại.' : ''), true);
    } finally { dang_luu = false; cap_nhat_luu(); }
}
muc('luu').onclick = () => luu_thiet_ke();
muc('sao-chep').onclick = sao_chep;
muc('undo').onclick = () => hoan_tac(-1);
muc('redo').onclick = () => hoan_tac(1);
muc('ten-ban').addEventListener('input', cap_nhat_luu);
document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.isComposing || e.target.closest('input,textarea,select,[contenteditable="true"]') || khung?.chon()?.isEditing) return;
    const phim = e.key.toLowerCase();
    if (phim === 'z' || phim === 'y') { e.preventDefault(); hoan_tac(phim === 'y' || e.shiftKey ? 1 : -1); }
});
window.addEventListener('beforeunload', e => {
    if (dang_doi_dang) return;
    if (dang_xoa_ban || dang_them_gio || dang_luu || chua_luu() || ban_luu.khong_ro) { e.preventDefault(); e.returnValue = ''; }
});
window.addEventListener('pageshow', function(e) {
    if (e.persisted) { dang_doi_dang = false; cap_nhat_luu(); }
});

function doc_so_luong() {
    try {
        let tong = 0;
        for (const d of doc_cac_size_dat()) tong += d.so_luong;
        return Number.isSafeInteger(tong) ? tong : null;
    } catch { return null; }
}
function dau_them_gio() {
    let cac_size;
    try { cac_size = doc_cac_size_dat().map(function(d) { return [d.bien_the.ma_bien_the,d.so_luong]; }); }
    catch { cac_size = null; }
    return JSON.stringify([ban_luu.ma,dau_nhap(),cac_size]);
}
async function them_vao_gio() {
    if (muc('them-gio').disabled || dang_them_gio) return;
    khung?.chon()?.exitEditing?.(); ghi_lich_su();
    dang_them_gio = true; cap_nhat_luu();
    muc('ket-qua-gio').textContent = 'Đang kiểm tra tồn kho từng size và lưu thiết kế…';
    muc('sau-them-gio').hidden = true;
    const da_them = []; let dang_gui = null, tong_tien_da_them = 0n;
    try {
        if (!await yeu_cau_vai_tro('khach_hang')) return;
        const cac_size = doc_cac_size_dat();
        if (!cac_size.length) throw new Error('Nhập số lượng cho ít nhất một size.');
        const [cac_bien_the, gio] = await Promise.all([
            doc('/san-pham/' + du_lieu_thiet_ke.ma_san_pham + '/bien-the'), tai_gio_hang()
        ]);
        for (const d of cac_size) {
            const b = d.bien_the;
            const moi = cac_bien_the.find(function(x) { return x.ma_bien_the === b.ma_bien_the && x.ma_san_pham === du_lieu_thiet_ke.ma_san_pham && x.ma_mau === b.ma_mau && x.ma_kich_thuoc === b.ma_kich_thuoc && x.trang_thai; });
            if (!moi) throw new Error('Size đã chọn không còn mở bán: #' + b.ma_kich_thuoc + '.');
            Object.assign(b,moi);
            const da_co = gio.chi_tiet.filter(function(x) { return x.ma_bien_the === b.ma_bien_the; }).reduce(function(tong,x) { return tong + BigInt(x.so_luong); },0n);
            if (da_co + BigInt(d.so_luong) > BigInt(b.so_luong_ton)) throw new Error('Size #' + b.ma_kich_thuoc + ': số lượng thêm và số áo đã có trong giỏ vượt tồn ' + b.so_luong_ton + '.');
        }
        ve_bang_size(); ve_gia();
        if (!gia_hop_le) throw new Error('Biến thể hoặc vùng in đang dùng chưa đủ giá.');
        const mat_loi_mau = du_lieu_thiet_ke.thanh_phan.find(d => cac_anh_nen[d.mat_thiet_ke]?.loi_mau);
        if (mat_loi_mau) throw new Error(cac_goc[mat_loi_mau.mat_thiet_ke].ten + ': ' + cac_anh_nen[mat_loi_mau.mat_thiet_ke].loi_mau + ' Có thể lưu nháp và đặt áo sau khi cập nhật ảnh nền.');
        // Một lần lưu duy nhất cho cả nhóm size; không sao chép bản theo từng biến thể.
        if (ban_luu.khoa || ban_luu.ma && !chua_luu()) {
            if (!ban_luu.ma || ban_luu.khoa && (!ban_da_mo || chua_luu())) throw new Error('Cần mở lại đúng bản đã lưu trước khi thêm giỏ.');
            await kiem_tra_toan_ban();
            const ban = await goi_api('/thiet-ke/' + ban_luu.ma);
            if (dau_vet(ban) !== ban_luu.dau_vet) throw new Error('Bản thiết kế đã thay đổi. Tải lại trước khi thêm giỏ.');
        } else if (!await luu_thiet_ke(true)) throw new Error(loi_luu || 'Thiết kế chưa lưu đầy đủ, chưa thêm size nào vào giỏ.');
        if (ban_luu.khong_ro || !ban_luu.ma || chua_luu()) throw new Error('Chưa xác nhận được thiết kế đã lưu đầy đủ.');
        const dau_lan_gui = dau_them_gio();
        for (const d of cac_size) {
            const b = d.bien_the, co = kich_thuoc.find(function(x) { return x.ma_kich_thuoc === b.ma_kich_thuoc; });
            const ten = co?.ten_kich_thuoc || 'Cỡ #' + b.ma_kich_thuoc;
            muc('ket-qua-gio').textContent = 'Đang thêm size ' + ten + '… Đã xác nhận ' + da_them.length + '/' + cac_size.length + ' size.';
            dang_gui = {ten,so_luong:d.so_luong};
            const kq = await goi_api('/gio-hang/chi-tiet',{phuong_thuc:'POST',du_lieu:{ma_ban_thiet_ke:ban_luu.ma,ma_bien_the:b.ma_bien_the,so_luong:d.so_luong}});
            if (!Number.isInteger(kq?.ma_chi_tiet_gio_hang) || kq.ma_ban_thiet_ke !== ban_luu.ma || kq.ma_bien_the !== b.ma_bien_the || so_tien_le(kq.don_gia) === null) throw new Error('Phản hồi thêm size ' + ten + ' chưa hợp lệ.');
            tong_tien_da_them += so_tien_le(kq.don_gia) * BigInt(d.so_luong);
            da_them.push(ten + ' × ' + d.so_luong);
            // Chỉ bỏ số lượng đã được API xác nhận, để lần gửi tiếp không cộng lại size thành công.
            so_luong_theo_bien_the.set(b.ma_bien_the,'0'); dang_gui = null;
        }
        lan_da_them = dau_lan_gui;
        const da_dem = await cap_nhat_dem_gio();
        const tien = tien_viet(`${tong_tien_da_them / 100n}.${String(tong_tien_da_them % 100n).padStart(2,'0')}`);
        muc('ket-qua-gio').textContent = 'Đã thêm đủ các size: ' + da_them.join(', ') + '. Cùng bản thiết kế #' + ban_luu.ma + '. Tổng theo đơn giá Backend: ' + tien + '.' + (da_dem ? '' : ' Chưa đọc lại số lượng Header; mở giỏ để kiểm tra.');
        bao_trang_thai('Đã thêm đầy đủ áo thiết kế theo các size đã chọn.');
        muc('sau-them-gio').hidden = false;
    } catch (loi) {
        gio_chua_ro = !!dang_gui && (!loi.ma || loi.ma >= 500);
        const chu = (da_them.length ? 'Đã thêm: ' + da_them.join(', ') + '. ' : '') + 'Chưa thêm đủ các size. ' + loi.message +
            (gio_chua_ro ? ' Chưa rõ kết quả size ' + dang_gui.ten + '. Đã khóa gửi lại; kiểm tra giỏ trước khi tiếp tục.' : ' Các số lượng chưa được xác nhận vẫn giữ trong bảng; không gửi lại size đã thành công.');
        muc('ket-qua-gio').textContent = chu; bao_trang_thai(chu,true);
        muc('sau-them-gio').hidden = !(da_them.length || gio_chua_ro);
        if (da_them.length || dang_gui) await cap_nhat_dem_gio();
    } finally {
        dang_them_gio = false; ve_bang_size(); ve_gia(); cap_nhat_luu();
    }
}
muc('them-gio').onclick = them_vao_gio;

muc('tiep-tuc-thiet-ke').onclick = () => {
    muc('sau-them-gio').hidden = true;
    muc('vung-lam-viec').focus();
};

ve_bieu_tuong();
khoi_tao().finally(cap_nhat_luu);
