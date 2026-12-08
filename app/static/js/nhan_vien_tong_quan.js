import {goi_api} from './api.js';
import {trang_thai} from './giao_dien.js';
import {phan_tu, tien_viet} from './san_pham.js';
import {khoi_tao_layout_nhan_vien} from './nhan_vien_layout.js';

const muc = id => document.getElementById(id);
// Nhãn và nhóm chỉ dùng các giá trị hiện có trong Schema TrangThaiDonHang.
const ten_trang_thai = {cho_xac_nhan:'Chờ xác nhận', da_xac_nhan:'Đã xác nhận', dang_xu_ly:'Đang xử lý', dang_in:'Đang in', dang_giao:'Đang giao', da_giao:'Đã giao', da_huy:'Đã hủy'};
const nhom_san_xuat = new Set(['dang_xu_ly','dang_in']);
const cac_trang_thai_can_xu_ly = new Set(['cho_xac_nhan','da_xac_nhan','dang_xu_ly','dang_in','dang_giao']);
const dinh_dang_ngay = new Intl.DateTimeFormat('vi-VN', {dateStyle:'short', timeStyle:'short', timeZone:'Asia/Ho_Chi_Minh'});
let dang_tai = false, danh_sach = null, yeu_cau_huy = null, da_xac_thuc = false, can_lam_moi = false;

function hien_ngay(chu) {
    const ngay = new Date(chu);
    return Number.isNaN(ngay.getTime()) ? 'Chưa có ngày hợp lệ' : dinh_dang_ngay.format(ngay);
}
async function doc_danh_sach(duong_dan) {
    const ds = await goi_api(duong_dan);
    if (!Array.isArray(ds) || ds.some(d => !Number.isInteger(d.ma_don_hang) || !d.ma_don || !ten_trang_thai[d.trang_thai])) throw new Error('Dữ liệu đơn hàng trả về chưa đúng cấu trúc.');
    return ds;
}
function cac_don_can_xu_ly() {
    const cac_don = new Map((danh_sach || []).map(d => [d.ma_don_hang, d]));
    for (const don of yeu_cau_huy || []) cac_don.set(don.ma_don_hang, {...cac_don.get(don.ma_don_hang), ...don});
    return [...cac_don.values()].filter(d => cac_trang_thai_can_xu_ly.has(d.trang_thai));
}
function chi_so(id, id_mo_ta, so, mo_ta) {
    muc(id).textContent = so === null ? '—' : so.toLocaleString('vi-VN');
    muc(id_mo_ta).textContent = mo_ta;
}
function ve_chi_so() {
    const ds = cac_don_can_xu_ly();
    chi_so('nv-so-cho-xac-nhan', 'nv-mo-ta-xac-nhan', danh_sach === null ? null : ds.filter(d => d.trang_thai === 'cho_xac_nhan').length,
        danh_sach === null ? 'Chưa tải được danh sách đơn' : 'Đơn ở trạng thái chờ xác nhận');
    chi_so('nv-so-san-xuat', 'nv-mo-ta-san-xuat', danh_sach === null ? null : ds.filter(d => nhom_san_xuat.has(d.trang_thai)).length,
        danh_sach === null ? 'Chưa tải được danh sách đơn' : 'Đang xử lý và đang in');
    chi_so('nv-so-giao', 'nv-mo-ta-giao', danh_sach === null ? null : ds.filter(d => d.trang_thai === 'dang_giao').length,
        danh_sach === null ? 'Chưa tải được danh sách đơn' : 'Đơn ở trạng thái đang giao');
    chi_so('nv-so-yeu-cau-huy', 'nv-mo-ta-huy', yeu_cau_huy === null ? null : yeu_cau_huy.length,
        yeu_cau_huy === null ? 'Chưa tải được yêu cầu hủy' : 'Yêu cầu đang chờ nhân viên xem xét');
}
function ve_danh_sach() {
    const cho = muc('nv-danh-sach'), loc = muc('nv-loc-cong-viec').value;
    cho.replaceChildren();
    if (danh_sach === null && yeu_cau_huy === null) {
        muc('nv-so-dong').textContent = 'Chưa tải danh sách';
        trang_thai(cho, 'loi', 'Chưa đọc được công việc cần xử lý.', tai_du_lieu); return;
    }
    if (loc === 'yeu-cau-huy' && yeu_cau_huy === null) {
        muc('nv-so-dong').textContent = 'Chưa tải yêu cầu hủy';
        trang_thai(cho, 'loi', 'Chưa đọc được yêu cầu hủy.', tai_du_lieu); return;
    }
    const cac_ma_huy = new Set((yeu_cau_huy || []).map(d => d.ma_don_hang));
    const cac_don = cac_don_can_xu_ly();
    const ds = cac_don.filter(d => loc === 'tat-ca' ||
        loc === 'xac-nhan' && d.trang_thai === 'cho_xac_nhan' ||
        loc === 'san-xuat' && nhom_san_xuat.has(d.trang_thai) ||
        loc === 'giao-hang' && d.trang_thai === 'dang_giao' ||
        loc === 'yeu-cau-huy' && cac_ma_huy.has(d.ma_don_hang));
    ds.sort((a,b) => new Date(a.ngay_dat) - new Date(b.ngay_dat) || a.ma_don_hang - b.ma_don_hang);
    const mot_phan = danh_sach === null || yeu_cau_huy === null;
    muc('nv-so-dong').textContent = ds.length.toLocaleString('vi-VN') + ' đơn hiển thị' + (mot_phan ? ' · dữ liệu chưa đầy đủ' : '');
    if (!ds.length) {
        trang_thai(cho, mot_phan ? 'loi' : 'rong', mot_phan ? 'Dữ liệu chưa đầy đủ để xác định công việc ở nhóm này.' : 'Không có đơn hàng cần xử lý trong nhóm đã chọn.'); return;
    }
    const bang = document.createElement('table');
    const caption = phan_tu('caption', 'nv-caption', 'Danh sách đơn hàng cần xử lý');
    const dau = document.createElement('thead'), hang_dau = document.createElement('tr');
    for (const ten of ['Mã đơn hàng','Ngày đặt','Trạng thái','Tổng tiền','Yêu cầu hủy']) {
        const cot = phan_tu('th', '', ten); cot.scope = 'col'; hang_dau.append(cot);
    }
    dau.append(hang_dau); const than = document.createElement('tbody');
    for (const don of ds) {
        const hang = document.createElement('tr'), trang_thai_don = document.createElement('td');
        trang_thai_don.append(phan_tu('span', 'nv-trang-thai', ten_trang_thai[don.trang_thai]));
        const huy = phan_tu('td', cac_ma_huy.has(don.ma_don_hang) ? 'nv-yeu-cau-huy' : '', yeu_cau_huy === null ? 'Chưa tải dữ liệu' : cac_ma_huy.has(don.ma_don_hang) ? 'Đang chờ xem xét' : '—');
        const ma = document.createElement('td'), lien_ket = phan_tu('a', 'lien-ket', don.ma_don);
        lien_ket.href = '/trang/nhan_vien/' + (cac_ma_huy.has(don.ma_don_hang) ? 'yeu_cau_huy' : 'don_hang') + '.html?don=' + don.ma_don_hang; ma.append(lien_ket);
        hang.append(ma, phan_tu('td', '', hien_ngay(don.ngay_dat)), trang_thai_don,
            phan_tu('td', '', tien_viet(don.tong_thanh_toan)), huy);
        than.append(hang);
    }
    bang.append(caption, dau, than); cho.append(bang);
}
async function tai_du_lieu() {
    if (dang_tai) return;
    dang_tai = true;
    danh_sach = null; yeu_cau_huy = null;
    muc('nv-tai-lai').disabled = true; muc('nv-loc-cong-viec').disabled = true;
    muc('nv-cac-chi-so').setAttribute('aria-busy', 'true'); muc('nv-danh-sach').setAttribute('aria-busy', 'true');
    for (const id of ['nv-so-cho-xac-nhan','nv-so-san-xuat','nv-so-giao','nv-so-yeu-cau-huy']) muc(id).textContent = '—';
    for (const id of ['nv-mo-ta-xac-nhan','nv-mo-ta-san-xuat','nv-mo-ta-giao','nv-mo-ta-huy']) muc(id).textContent = 'Đang tải dữ liệu';
    muc('nv-thong-diep').textContent = 'Đang cập nhật đơn hàng…'; muc('nv-thong-diep').classList.remove('loi');
    trang_thai(muc('nv-danh-sach'), 'tai', 'Đang tải công việc cần xử lý…');
    try {
        const [don, huy] = await Promise.allSettled([
            doc_danh_sach('/don-hang/nhan-vien/danh-sach'), doc_danh_sach('/don-hang/nhan-vien/yeu-cau-huy')
        ]);
        if (don.status === 'fulfilled') danh_sach = don.value;
        if (huy.status === 'fulfilled') yeu_cau_huy = huy.value;
        ve_chi_so(); ve_danh_sach();
        const loi = [don, huy].filter(r => r.status === 'rejected').map(r => r.reason.message);
        muc('nv-thong-diep').textContent = loi.length ? 'Dữ liệu chưa đầy đủ. ' + [...new Set(loi)].join(' ') : 'Cập nhật lúc ' + hien_ngay(new Date()) + '.';
        muc('nv-thong-diep').classList.toggle('loi', loi.length > 0);
    } catch (loi) {
        muc('nv-thong-diep').textContent = loi.message; muc('nv-thong-diep').classList.add('loi');
        trang_thai(muc('nv-danh-sach'), 'loi', 'Chưa thể hiển thị dữ liệu tổng quan.', tai_du_lieu);
    } finally {
        dang_tai = false; muc('nv-tai-lai').disabled = false;
        muc('nv-loc-cong-viec').disabled = danh_sach === null && yeu_cau_huy === null;
        muc('nv-cac-chi-so').setAttribute('aria-busy', 'false'); muc('nv-danh-sach').setAttribute('aria-busy', 'false');
        if (can_lam_moi) { can_lam_moi = false; tai_du_lieu(); }
    }
}
async function khoi_tao() {
    try {
        if (!await khoi_tao_layout_nhan_vien()) return;
        da_xac_thuc = true;
        muc('nv-tai-lai').onclick = tai_du_lieu;
        muc('nv-loc-cong-viec').onchange = ve_danh_sach;
        await tai_du_lieu();
    } catch (loi) { trang_thai(muc('nv-cho'), 'loi', loi.message, khoi_tao); }
}
function nhan_cap_nhat() {
    if (!da_xac_thuc) return;
    if (dang_tai) can_lam_moi = true;
    else tai_du_lieu();
}
window.addEventListener('storage', e => { if (e.key === 'tdo_nhan_vien_don_cap_nhat') nhan_cap_nhat(); });
window.addEventListener('pageshow', e => { if (e.persisted) nhan_cap_nhat(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) nhan_cap_nhat(); });
khoi_tao();
