import {tai_gio_hang, cap_nhat_dem_gio} from './gio_hang_chung.js';
import {goi_api} from './api.js';
import {yeu_cau_vai_tro} from './xac_thuc.js';
import {bo_cuc_khach_hang, trang_thai} from './giao_dien.js';
import {phan_tu, tien_viet} from './san_pham.js';
import {tao_xem_san_xuat} from './xem_san_xuat.js';

const muc = id => document.getElementById(id);
const ten_trang_thai = {cho_xac_nhan:'Chờ xác nhận', da_xac_nhan:'Đã xác nhận', dang_xu_ly:'Đang xử lý', dang_in:'Đang in', dang_giao:'Đang giao', da_giao:'Đã giao', da_huy:'Đã hủy'};
const ten_thanh_toan = {cod:'Thanh toán khi nhận hàng (COD)', chuyen_khoan:'Chuyển khoản', vnpay:'VNPAY', momo:'MoMo'};
const ngay = chu => new Date(chu).toLocaleString('vi-VN');
let danh_sach = [], du_lieu = null, ma_don = null, dang_doc_ds = false, dang_doc_ct = false, dang_ghi = false;
let can_doi_chieu = false, can_doi_chieu_gio = false, loai_huy = null, huy_cac_khung = [];
const da_them = new Set();
let luot_danh_sach = 0;

function thong_diep(chu, loi = false) {
    muc('thong-diep-don').textContent = chu;
    muc('thong-diep-don').classList.toggle('loi', loi);
}
function doc_so_luong(chu) {
    const so = Number(chu);
    return /^\d+$/.test(chu) && Number.isInteger(so) && so >= 1 && so <= 2147483647 ? so : null;
}
function duoc_thao_tac_huy(loai) {
    const don = du_lieu?.don_hang;
    if (!don) return false;
    return loai === 'huy' ? don.trang_thai === 'cho_xac_nhan' : ['da_xac_nhan','dang_xu_ly'].includes(don.trang_thai) && !don.ly_do_yeu_cau_huy;
}
function dieu_khien() {
    const ban = dang_doc_ct || dang_ghi || can_doi_chieu;
    muc('tai-danh-sach').disabled = dang_doc_ds || dang_ghi;
    muc('loc-trang-thai').disabled = dang_ghi;
    document.querySelectorAll('[data-doc-don]').forEach(nut => nut.disabled = dang_doc_ct || dang_ghi);
    muc('chi-tiet-don').setAttribute('aria-busy', String(dang_doc_ct));
    document.querySelectorAll('[data-ghi-don]').forEach(nut => nut.disabled = ban);
    document.querySelectorAll('[data-loai-huy]').forEach(nut => nut.disabled = ban || !duoc_thao_tac_huy(nut.dataset.loaiHuy));
    document.querySelectorAll('[data-dat-lai]').forEach(nut => {
        const so = doc_so_luong(muc(nut.dataset.oSoLuong).value);
        const khoa = nut.dataset.datLai + ':' + so;
        nut.disabled = ban || can_doi_chieu_gio || so === null || da_them.has(khoa);
    });
    muc('xac-nhan-huy').disabled = ban || !loai_huy || !duoc_thao_tac_huy(loai_huy);
    muc('dong-hop-huy').disabled = dang_ghi;
    muc('ly-do-huy').disabled = dang_ghi;
}
function ve_danh_sach() {
    const cho = muc('cac-don'), loc = muc('loc-trang-thai').value;
    cho.replaceChildren();
    const ds = danh_sach.filter(d => !loc || d.trang_thai === loc);
    if (!ds.length) { trang_thai(cho, 'rong', danh_sach.length ? 'Không có đơn ở trạng thái đã chọn.' : 'Bạn chưa có đơn hàng.'); return; }
    for (const don of ds) {
        const link = phan_tu('a', 'the-don');
        const params = new URLSearchParams(); params.set('don', don.ma_don_hang);
        if (loc) params.set('trang_thai', loc);
        link.href = '?' + params;
        link.setAttribute('aria-current', String(don.ma_don_hang === ma_don));
        link.append(phan_tu('strong', '', don.ma_don), phan_tu('p', '', ten_trang_thai[don.trang_thai] || don.trang_thai), phan_tu('p', 'ghi-chu-don', ngay(don.ngay_dat)), phan_tu('p', '', tien_viet(don.tong_thanh_toan)));
        cho.append(link);
    }
}
async function tai_danh_sach(bat_buoc = false) {
    if (dang_doc_ds && !bat_buoc) return false;
    const luot = ++luot_danh_sach;
    dang_doc_ds = true; dieu_khien(); trang_thai(muc('cac-don'), 'tai', 'Đang tải đơn hàng…');
    try {
        const ds = await goi_api('/don-hang/cua-toi');
        if (luot !== luot_danh_sach) return false;
        danh_sach = ds; ve_danh_sach(); return true;
    } catch (loi) {
        if (luot === luot_danh_sach) trang_thai(muc('cac-don'), 'loi', loi.message, () => tai_danh_sach());
        return false;
    } finally { if (luot === luot_danh_sach) { dang_doc_ds = false; dieu_khien(); } }
}

function mo_hop_huy(loai) {
    if (dang_ghi || can_doi_chieu || !duoc_thao_tac_huy(loai)) return;
    loai_huy = loai;
    muc('tieu-de-huy').textContent = loai === 'huy' ? 'Xác nhận hủy đơn' : 'Xác nhận gửi yêu cầu hủy';
    muc('mo-ta-huy').textContent = (loai === 'huy' ? 'Hủy đơn ' : 'Gửi yêu cầu hủy đơn ') + du_lieu.don_hang.ma_don + (loai === 'huy' ? '? Hệ thống sẽ xử lý hoàn tồn theo điều kiện của đơn.' : '? Nhân viên sẽ xem xét yêu cầu trước khi in.');
    muc('ly-do-huy').value = ''; muc('ly-do-huy').setCustomValidity(''); muc('loi-huy').textContent = '';
    dieu_khien(); muc('hop-huy-don').showModal();
}
function them_dong_don(dong) {
    const the = phan_tu('article', 'dong-san-pham-don');
    the.append(phan_tu('h3', '', dong.ten_san_pham || 'Biến thể #' + dong.ma_bien_the));
    the.append(phan_tu('p', '', (dong.ten_mau || 'Chưa có tên màu') + ' · ' + (dong.ten_kich_thuoc || 'Chưa có tên cỡ') + ' · ' + dong.so_luong + ' áo'));
    the.append(phan_tu('p', '', 'Đơn giá đã lưu ' + tien_viet(dong.don_gia) + ' · Thành tiền ' + tien_viet(dong.thanh_tien)));
    if (!dong.ma_ban_thiet_ke) { the.append(phan_tu('p', 'ghi-chu-don', 'Áo trơn')); return the; }
    const san_xuat = dong.du_lieu_san_xuat;
    if (san_xuat) {
        const xem = phan_tu('details', 'xem-san-xuat'), cho = phan_tu('div', 'noi-dung-san-xuat');
        xem.append(phan_tu('summary', '', 'Xem thiết kế đã bảo toàn · #' + dong.ma_ban_thiet_ke), cho);
        let da_mo = false;
        xem.ontoggle = () => {
            if (xem.open && !da_mo) { da_mo = true; huy_cac_khung.push(tao_xem_san_xuat(cho, san_xuat)); }
        };
        the.append(xem);
        const nhom = phan_tu('div', 'tac-vu-don'), boc = phan_tu('div');
        const id = 'dat-lai-' + dong.ma_chi_tiet_don_hang, nhan = phan_tu('label', '', 'Số lượng đặt lại'); nhan.htmlFor = id;
        const so = document.createElement('input'); so.id = id; so.className = 'o-nhap'; so.type = 'number'; so.min = '1'; so.max = '2147483647'; so.step = '1'; so.value = dong.so_luong; so.dataset.ghiDon = '';
        const nut = phan_tu('button', 'nut nut-chinh', 'Thêm thiết kế vào giỏ'); nut.type = 'button';
        nut.dataset.ghiDon = ''; nut.dataset.datLai = dong.ma_ban_thiet_ke + ':' + dong.ma_bien_the; nut.dataset.oSoLuong = id;
        so.oninput = dieu_khien; nut.onclick = () => dat_lai(dong, doc_so_luong(so.value));
        boc.append(nhan, so); nhom.append(boc, nut);
        the.append(nhom, phan_tu('p', 'ghi-chu-don', 'Đặt lại dùng giá và tồn kho hiện tại. Bản thiết kế đã đặt tiếp tục được giữ nguyên.'));
    } else {
        the.append(phan_tu('p', 'canh-bao-don', 'Đơn cũ chưa có dữ liệu sản xuất được bảo toàn. Cần làm rõ dữ liệu lịch sử trước khi đặt lại bản này.'));
    }
    const link = phan_tu('a', 'lien-ket', san_xuat ? 'Mở bản hiện tại trong Studio' : 'Xem bản hiện tại hoặc sao chép để thiết kế tiếp');
    link.href = '/trang/khach_hang/thiet_ke.html?ban=' + dong.ma_ban_thiet_ke;
    the.append(phan_tu('p', 'ghi-chu-don', 'Studio sử dụng cấu hình hiện tại của sản phẩm.'), link);
    return the;
}
function ve_chi_tiet() {
    for (const huy of huy_cac_khung) huy(); huy_cac_khung = [];
    const cho = muc('chi-tiet-don'), don = du_lieu.don_hang; cho.replaceChildren();
    cho.append(phan_tu('h2', '', don.ma_don), phan_tu('span', 'nhan', ten_trang_thai[don.trang_thai] || don.trang_thai));
    const tai_lai = phan_tu('button', 'nut nut-vien', 'Tải lại chi tiết'); tai_lai.type = 'button'; tai_lai.dataset.docDon = ''; tai_lai.onclick = tai_chi_tiet;
    cho.append(tai_lai);
    const thong_tin = phan_tu('dl', 'thong-tin-don');
    const phuong_thuc = du_lieu.cac_phuong_thuc_thanh_toan.map(p => ten_thanh_toan[p] || p).join(', ') || 'Chưa có thông tin';
    for (const [nhan, gia_tri] of [
        ['Người nhận',don.ten_nguoi_nhan], ['Số điện thoại',don.so_dien_thoai_nhan], ['Địa chỉ giao hàng',don.dia_chi_giao_hang],
        ['Thanh toán',phuong_thuc], ['Ghi chú',don.ghi_chu || '—'], ['Tiền hàng',tien_viet(don.tien_hang)],
        ['Phí vận chuyển',tien_viet(don.phi_van_chuyen)], ['Khoản giảm đã lưu',tien_viet(don.tien_giam)], ['Tổng tiền',tien_viet(don.tong_thanh_toan)]
    ]) thong_tin.append(phan_tu('dt', '', nhan), phan_tu('dd', '', gia_tri));
    cho.append(thong_tin, phan_tu('p', 'ghi-chu-don', 'API chưa cung cấp trường phương thức nhận hàng riêng. Địa chỉ ở trên là địa chỉ giao hàng đã lưu trong đơn.'));
    const dien_bien = phan_tu('ol', 'dien-bien-don');
    dien_bien.append(phan_tu('li', '', 'Đặt đơn · ' + ngay(don.ngay_dat)), phan_tu('li', '', 'Cập nhật gần nhất · ' + ngay(don.ngay_cap_nhat) + ' · Trạng thái hiện tại ' + (ten_trang_thai[don.trang_thai] || don.trang_thai)));
    cho.append(dien_bien, phan_tu('p', 'ghi-chu-don', 'API chưa cung cấp lịch sử từng lần chuyển trạng thái.'));
    if (don.ly_do_yeu_cau_huy) cho.append(phan_tu('p', 'canh-bao-don', 'Đang chờ nhân viên xem xét yêu cầu hủy. Lý do ' + don.ly_do_yeu_cau_huy));
    if (duoc_thao_tac_huy('huy') || duoc_thao_tac_huy('yeu-cau-huy')) {
        const loai = duoc_thao_tac_huy('huy') ? 'huy' : 'yeu-cau-huy';
        const nut = phan_tu('button', 'nut nut-phu', loai === 'huy' ? 'Hủy đơn hàng' : 'Gửi yêu cầu hủy');
        nut.type = 'button'; nut.dataset.ghiDon = ''; nut.dataset.loaiHuy = loai; nut.onclick = () => mo_hop_huy(loai); cho.append(nut);
    }
    for (const dong of du_lieu.chi_tiet) cho.append(them_dong_don(dong));
    dieu_khien();
}
async function tai_chi_tiet() {
    if (!ma_don || dang_doc_ct) return false;
    dang_doc_ct = true; dieu_khien();
    if (!du_lieu) trang_thai(muc('chi-tiet-don'), 'tai', 'Đang tải chi tiết đơn…');
    try {
        du_lieu = await goi_api('/don-hang/' + ma_don); can_doi_chieu = false; ve_chi_tiet(); return true;
    } catch (loi) {
        can_doi_chieu = true;
        if (!du_lieu) trang_thai(muc('chi-tiet-don'), 'loi', loi.message, tai_chi_tiet);
        thong_diep(loi.message + ' Tải lại chi tiết để đối chiếu trước khi thao tác tiếp.', true); return false;
    } finally { dang_doc_ct = false; dieu_khien(); }
}
async function gui_huy(e) {
    e.preventDefault();
    if (dang_ghi || dang_doc_ct || can_doi_chieu || !duoc_thao_tac_huy(loai_huy)) return;
    const ly_do = muc('ly-do-huy').value.trim();
    muc('ly-do-huy').setCustomValidity(!ly_do || ly_do.length > 450 ? 'Nhập lý do từ 1 đến 450 ký tự.' : '');
    if (!muc('form-huy-don').reportValidity()) return;
    dang_ghi = true; dieu_khien(); muc('loi-huy').textContent = '';
    try {
        const ket_qua = await goi_api('/don-hang/' + ma_don + '/' + loai_huy, {phuong_thuc:'POST', du_lieu:{ly_do}});
        if (ket_qua?.ma_don_hang !== ma_don || (loai_huy === 'huy' ? ket_qua.trang_thai !== 'da_huy' : !ket_qua.ly_do_yeu_cau_huy)) throw new Error('Phản hồi hủy đơn chưa rõ kết quả.');
        muc('hop-huy-don').close();
        const da_doc = await tai_chi_tiet();
        const da_doc_ds = await tai_danh_sach(true);
        thong_diep((loai_huy === 'huy' ? 'API đã xác nhận hủy đơn.' : 'Đã gửi yêu cầu hủy, chờ nhân viên xem xét.') +
            (!da_doc || !da_doc_ds ? ' Chưa đọc lại được đầy đủ dữ liệu. Hãy tải lại để đối chiếu.' : ''), !da_doc || !da_doc_ds);
    } catch (loi) {
        can_doi_chieu = !loi.ma || loi.ma >= 500 || loi.ma === 409 || loi.ma === 404;
        const chu = loi.message + (can_doi_chieu ? ' Đóng hộp thoại và tải lại chi tiết để đối chiếu.' : '');
        muc('loi-huy').textContent = chu; thong_diep(chu, true);
    } finally { dang_ghi = false; dieu_khien(); }
}
async function dat_lai(dong, so_luong) {
    const khoa = dong.ma_ban_thiet_ke + ':' + dong.ma_bien_the + ':' + so_luong;
    if (dang_ghi || dang_doc_ct || can_doi_chieu || can_doi_chieu_gio || so_luong === null || da_them.has(khoa) || !dong.du_lieu_san_xuat) return;
    dang_ghi = true; dieu_khien(); thong_diep('Đang kiểm tra tồn và thêm thiết kế vào giỏ…');
    let da_gui = false;
    try {
        const [cac_bien_the, gio] = await Promise.all([
            goi_api('/san-pham/' + dong.du_lieu_san_xuat.ma_san_pham + '/bien-the', {xac_thuc:false}), tai_gio_hang()
        ]);
        const b = cac_bien_the.find(b => b.ma_bien_the === dong.ma_bien_the && b.trang_thai);
        if (!b) throw new Error('Biến thể cũ không còn mở bán. Có thể sao chép thiết kế trong Studio để chọn phương án mới.');
        const da_co = gio.chi_tiet.filter(d => d.ma_bien_the === b.ma_bien_the).reduce((tong,d) => tong + BigInt(d.so_luong), 0n);
        if (da_co + BigInt(so_luong) > BigInt(b.so_luong_ton)) throw new Error('Tồn kho không đủ cho số đặt lại và số cùng biến thể trong giỏ.');
        da_gui = true;
        const ket_qua = await goi_api('/gio-hang/chi-tiet', {phuong_thuc:'POST', du_lieu:{ma_ban_thiet_ke:dong.ma_ban_thiet_ke, ma_bien_the:dong.ma_bien_the, so_luong}});
        if (!Number.isInteger(ket_qua?.ma_chi_tiet_gio_hang) || ket_qua.ma_ban_thiet_ke !== dong.ma_ban_thiet_ke || ket_qua.ma_bien_the !== dong.ma_bien_the) throw new Error('Phản hồi thêm giỏ chưa xác định đúng bản thiết kế.');
        da_them.add(khoa);
        const da_dem = await cap_nhat_dem_gio();
        thong_diep('Đã thêm ' + so_luong + ' áo thiết kế vào giỏ. Đơn giá hiện tại ' + tien_viet(ket_qua.don_gia) + '.' + (da_dem ? '' : ' Chưa tải lại được số giỏ trên Header.'));
    } catch (loi) {
        can_doi_chieu_gio = da_gui && (!loi.ma || loi.ma >= 500);
        thong_diep(loi.message + (can_doi_chieu_gio ? ' Kết quả chưa rõ. Mở giỏ kiểm tra trước khi đặt lại, thao tác thêm bị khóa trong trang này.' : ''), true);
    } finally { dang_ghi = false; dieu_khien(); }
}
async function khoi_tao() {
    try {
        if (!await yeu_cau_vai_tro('khach_hang')) return;
        await bo_cuc_khach_hang();

        for (const [gia_tri, ten] of Object.entries(ten_trang_thai)) muc('loc-trang-thai').add(new Option(ten, gia_tri));
        const params = new URLSearchParams(location.search), chu_ma = params.get('don'), loc = params.get('trang_thai');
        if (loc && ten_trang_thai[loc]) muc('loc-trang-thai').value = loc;
        if (chu_ma !== null) {
            if (!/^\d+$/.test(chu_ma) || Number(chu_ma) < 1 || Number(chu_ma) > 2147483647) throw new Error('Mã đơn trên URL chưa hợp lệ.');
            ma_don = Number(chu_ma);
        }
        await Promise.all([tai_danh_sach(), ma_don ? tai_chi_tiet() : Promise.resolve()]);
    } catch (loi) { thong_diep(loi.message, true); }
}
muc('loc-trang-thai').onchange = () => {
    const url = new URL(location.href), loc = muc('loc-trang-thai').value;
    if (loc) url.searchParams.set('trang_thai', loc); else url.searchParams.delete('trang_thai');
    history.replaceState(null, '', url); ve_danh_sach();
};
muc('tai-danh-sach').onclick = () => tai_danh_sach();
muc('form-huy-don').onsubmit = gui_huy;
muc('ly-do-huy').oninput = () => muc('ly-do-huy').setCustomValidity('');
muc('dong-hop-huy').onclick = () => { if (!dang_ghi) muc('hop-huy-don').close(); };
muc('hop-huy-don').addEventListener('cancel', e => { if (dang_ghi) e.preventDefault(); });
window.addEventListener('beforeunload', e => { if (dang_ghi) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('pagehide', e => { if (!e.persisted) { for (const huy of huy_cac_khung) huy(); huy_cac_khung = []; } });
window.addEventListener('pageshow', e => { if (e.persisted && !dang_ghi) { tai_danh_sach(true); if (ma_don) tai_chi_tiet(); } });
khoi_tao();
