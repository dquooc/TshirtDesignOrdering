import {goi_api, lay_token} from './api.js';

export const DUONG_DAN_GIO_HANG = '/trang/khach_hang/gio_hang.html';
let luot_doc = 0, la_khach_hang = false;

export function tao_nut_gio_hang() {
    const nut = document.createElement('a'); nut.className = 'nut nut-phu nut-gio-hang';
    nut.id = 'lien-ket-gio'; nut.href = DUONG_DAN_GIO_HANG; nut.dataset.gioHang = '';
    nut.innerHTML = '<i data-lucide="shopping-bag" aria-hidden="true"></i><span>Giỏ hàng</span><output id="dem-gio" data-dem-gio aria-live="polite">…</output>';
    nut.setAttribute('aria-label','Giỏ hàng, đang tải số áo');
    if (location.pathname === DUONG_DAN_GIO_HANG) nut.setAttribute('aria-current','page');
    return nut;
}
function hien_so_ao(so, nhan, tieu_de = '') {
    for (const o of document.querySelectorAll('[data-dem-gio],#dem-gio')) o.textContent = so;
    for (const nut of document.querySelectorAll('[data-gio-hang],#lien-ket-gio')) {
        nut.setAttribute('href',DUONG_DAN_GIO_HANG); nut.setAttribute('aria-label',nhan);
        if (tieu_de) nut.title = tieu_de;
        else nut.removeAttribute('title');
    }
}
export function ve_dem_gio(gio) {
    if (!Number.isSafeInteger(gio?.tong_so_luong) || gio.tong_so_luong < 0) throw new Error('Chưa đọc được tổng số áo trong giỏ.');
    const so = gio.tong_so_luong.toLocaleString('vi-VN');
    hien_so_ao(so,'Giỏ hàng, ' + so + ' áo');
}
export function bao_loi_dem_gio() {
    hien_so_ao('?','Giỏ hàng, chưa tải được số áo','Chưa tải được số áo. Mở giỏ hàng để kiểm tra.');
}
// Đọc toàn bộ giỏ dùng chung: lấy tổng số áo từ Backend, không đếm số dòng hoặc tự cộng.
export async function tai_gio_hang() {
    const lan = ++luot_doc;
    try {
        const gio = await goi_api('/gio-hang');
        if (lan === luot_doc) ve_dem_gio(gio);
        return gio;
    } catch (loi) {
        if (lan === luot_doc) bao_loi_dem_gio();
        throw loi;
    }
}
export async function cap_nhat_dem_gio() {
    if (!lay_token()) { luot_doc++; hien_so_ao('0','Giỏ hàng, đăng nhập để xem'); return true; }
    try { await tai_gio_hang(); return true; }
    catch { return false; }
}
export async function khoi_tao_gio_header(nguoi) {
    la_khach_hang = nguoi?.vai_tro === 'khach_hang';
    // Studio giữ Header riêng nhưng dùng cùng nhãn, icon và bộ đếm.
    for (const nut of document.querySelectorAll('[data-gio-hang],#lien-ket-gio')) {
        nut.href = DUONG_DAN_GIO_HANG;
        if (location.pathname === DUONG_DAN_GIO_HANG) nut.setAttribute('aria-current','page');
    }
    if (!la_khach_hang) { hien_so_ao('0','Giỏ hàng, đăng nhập tài khoản khách hàng để xem'); return true; }
    return cap_nhat_dem_gio();
}
window.addEventListener('pageshow',function(e) { if (e.persisted && la_khach_hang) cap_nhat_dem_gio(); });
window.addEventListener('het-phien',function() { la_khach_hang = false; luot_doc++; hien_so_ao('0','Giỏ hàng, đăng nhập để xem'); });
