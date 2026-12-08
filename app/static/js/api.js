// Cùng origin qua máy chủ phát triển; không gửi JWT đến URL bên ngoài.
const KHOA_TOKEN = 'tshirt_access_token';
export const lay_token = () => sessionStorage.getItem(KHOA_TOKEN);
export function luu_token(token) { sessionStorage.setItem(KHOA_TOKEN, token); }
export function xoa_token() { sessionStorage.removeItem(KHOA_TOKEN); }
export class LoiApi extends Error {
    constructor(thong_diep, ma) { super(thong_diep); this.ma = ma; }
}
export async function goi_api(duong_dan, { phuong_thuc = 'GET', du_lieu, xac_thuc = true, kieu_phan_hoi = 'json', thoi_gian_cho = 15000 } = {}) {
    if (!duong_dan.startsWith('/') || duong_dan.startsWith('//')) throw new Error('Đường dẫn API không hợp lệ');
    const tieu_de = { Accept: 'application/json' };
    const token = xac_thuc ? lay_token() : null;
    if (token) tieu_de.Authorization = `Bearer ${token}`;
    const la_tep = du_lieu instanceof FormData;
    if (du_lieu !== undefined && !la_tep) tieu_de['Content-Type'] = 'application/json';
    const dieu_khien = new AbortController();
    const hen_gio = setTimeout(() => dieu_khien.abort(), thoi_gian_cho);
    try {
        const phan_hoi = await fetch('/api' + duong_dan, { method: phuong_thuc, headers: tieu_de,
            body: du_lieu === undefined ? undefined : la_tep ? du_lieu : JSON.stringify(du_lieu),
            signal: dieu_khien.signal, credentials: 'omit', cache: 'no-store', redirect: 'error' });
        const noi_dung = phan_hoi.status === 204 ? null : phan_hoi.ok && kieu_phan_hoi === 'blob' ? await phan_hoi.blob() : await phan_hoi.json().catch(() => null);
        if (!phan_hoi.ok) {
            let thong_diep = typeof noi_dung?.detail === 'string' ? noi_dung.detail : null;
            if (Array.isArray(noi_dung?.detail)) {
                const ten_truong={email:'Email',mat_khau:'Mật khẩu',ho_ten:'Họ tên',so_dien_thoai:'Số điện thoại',so_luong:'Số lượng',ma_bien_the:'Biến thể'};
                thong_diep=noi_dung.detail.map(loi=>{
                    const ten=ten_truong[loi.loc?.at(-1)] || 'Thông tin gửi lên';
                    const mo_ta={missing:'không được bỏ trống',string_too_short:'quá ngắn',string_too_long:'quá dài',greater_than:'phải lớn hơn giới hạn tối thiểu',less_than_equal:'vượt giới hạn cho phép',int_type:'phải là số nguyên'}[loi.type] || 'không hợp lệ. Vui lòng kiểm tra định dạng và độ dài';
                    return ten+' '+mo_ta;
                }).join('. ');
            }
            if (phan_hoi.status === 401 && token) {
                // Không xóa token mới nếu response của phiên cũ về muộn.
                if (lay_token() === token) { xoa_token(); window.dispatchEvent(new Event('het-phien')); }
            }
            throw new LoiApi(thong_diep || ({403:'Bạn không có quyền truy cập.',404:'Không tìm thấy dữ liệu.',409:'Dữ liệu đã thay đổi. Vui lòng kiểm tra lại.',422:'Thông tin chưa hợp lệ.'}[phan_hoi.status]) || 'Dịch vụ tạm thời không khả dụng.', phan_hoi.status);
        }
        if (phan_hoi.status !== 204 && noi_dung === null) throw new LoiApi('Phản hồi máy chủ không hợp lệ.', 502);
        return noi_dung;
    } catch (loi) {
        if (loi instanceof LoiApi) throw loi;
        throw new LoiApi(loi.name === 'AbortError' ? 'Máy chủ phản hồi chậm. Vui lòng thử lại.' : 'Không thể kết nối máy chủ. Vui lòng thử lại.', 0);
    } finally { clearTimeout(hen_gio); }
}
