import { goi_api, lay_token, luu_token, xoa_token, LoiApi } from './api.js';
const TRANG_VAI_TRO = { khach_hang: '/trang/khach_hang/tai_khoan.html', nhan_vien: '/trang/nhan_vien/tong_quan.html', quan_tri: '/trang/quan_tri/tong_quan.html' };
export function trang_vai_tro(vai_tro) { return TRANG_VAI_TRO[vai_tro] || '/'; }
export function dia_chi_dang_nhap() {
    if (location.pathname === '/trang/khach_hang/thiet_ke.html') return '/dang_nhap.html?tiep_tuc=' + encodeURIComponent(location.pathname + location.search);
    return '/dang_nhap.html';
}
export function trang_sau_dang_nhap(vai_tro) {
    // Chỉ nhận lại đường dẫn editor cùng origin, không tạo chuyển hướng ra ngoài.
    const tiep_tuc = new URLSearchParams(location.search).get('tiep_tuc');
    if (vai_tro === 'khach_hang' && tiep_tuc) {
        try {
            const url = new URL(tiep_tuc, location.origin);
            if (url.origin === location.origin && url.pathname === '/trang/khach_hang/thiet_ke.html' && !url.username && !url.password) return url.pathname + url.search;
        } catch {}
    }
    return trang_vai_tro(vai_tro);
}
export async function nguoi_dung_hien_tai() {
    if (!lay_token()) return null;
    try { return await goi_api('/auth/me'); }
    catch (loi) {
        if ([401,403].includes(loi.ma)) { xoa_token(); return null; }
        throw loi;
    }
}
export async function dang_nhap(email, mat_khau) {
    const ket_qua = await goi_api('/auth/login', { phuong_thuc:'POST', du_lieu:{email,mat_khau}, xac_thuc:false });
    if (typeof ket_qua.access_token !== 'string' || ket_qua.token_type !== 'bearer') throw new LoiApi('Phản hồi đăng nhập không hợp lệ.',502);
    luu_token(ket_qua.access_token);
    const nguoi_dung = await nguoi_dung_hien_tai();
    if (!nguoi_dung) throw new LoiApi('Không thể xác thực tài khoản.',401);
    return nguoi_dung;
}
export function dang_xuat() { xoa_token(); location.assign('/dang_nhap.html'); }
export async function yeu_cau_vai_tro(vai_tro) {
    const nguoi_dung = await nguoi_dung_hien_tai();
    if (!nguoi_dung) { location.replace(dia_chi_dang_nhap()); return null; }
    if (nguoi_dung.vai_tro !== vai_tro) { location.replace(trang_vai_tro(nguoi_dung.vai_tro)); return null; }
    return nguoi_dung;
}
