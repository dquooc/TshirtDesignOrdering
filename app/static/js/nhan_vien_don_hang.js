import {goi_api} from './api.js';
import {trang_thai} from './giao_dien.js';
import {phan_tu, tien_viet, so_tien_le} from './san_pham.js';
import {khoi_tao_layout_nhan_vien} from './nhan_vien_layout.js';
import {tao_xem_san_xuat} from './xem_san_xuat.js';

const muc = id => document.getElementById(id);
const trang_yeu_cau_huy = document.body.dataset.trangNhanVien === 'yeu-cau-huy';
const trang_thai_cho_huy = new Set(['da_xac_nhan','dang_xu_ly']);
// Các giá trị này đối chiếu TrangThaiDonHang và quy trình trong service don_hang.
const ten_trang_thai = {cho_xac_nhan:'Chờ xác nhận', da_xac_nhan:'Đã xác nhận', dang_xu_ly:'Đang xử lý', dang_in:'Đang in', dang_giao:'Đang giao', da_giao:'Đã giao', da_huy:'Đã hủy'};
const trang_thai_tiep = {cho_xac_nhan:'da_xac_nhan', da_xac_nhan:'dang_xu_ly', dang_xu_ly:'dang_in', dang_in:'dang_giao', dang_giao:'da_giao'};
const ten_thao_tac = {cho_xac_nhan:'Xác nhận đơn', da_xac_nhan:'Bắt đầu xử lý', dang_xu_ly:'Chuyển sang đang in', dang_in:'Bắt đầu giao hàng', dang_giao:'Xác nhận đã giao'};
const ten_thanh_toan = {cod:'Thanh toán khi nhận hàng (COD)', chuyen_khoan:'Chuyển khoản', vnpay:'VNPAY', momo:'MoMo'};
const dinh_dang_ngay = new Intl.DateTimeFormat('vi-VN', {dateStyle:'short', timeStyle:'short', timeZone:'Asia/Ho_Chi_Minh'});
const thong_tin_dong = new Map();
let danh_sach = null, chi_tiet = null, ma_chon = null, trang = 1, tong_trang = 1;
let dang_doc_ds = false, dang_doc_ct = false, dang_ghi = false, can_doi_chieu = false;
let luot_ds = 0, luot_ct = 0, huy_cac_khung = [], loi_doc_ds = '';
let dich_xac_nhan = null, da_xac_thuc = false, can_lam_moi = false;
let quyet_dinh_huy = null;

function ngay(chu) {
    const gia_tri = new Date(chu);
    return Number.isNaN(gia_tri.getTime()) ? 'Chưa có ngày hợp lệ' : dinh_dang_ngay.format(gia_tri);
}
function chu_tim(chu) { return String(chu || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi-VN').trim(); }
function thong_diep(chu, loi = false) { muc('nv-thong-diep-don').textContent = chu; muc('nv-thong-diep-don').classList.toggle('loi', loi); }
function co_the_xac_nhan() { return !trang_yeu_cau_huy && !!trang_thai_tiep[chi_tiet?.don_hang.trang_thai] && chi_tiet.don_hang.ly_do_yeu_cau_huy == null; }
function co_yeu_cau_huy() { return trang_thai_cho_huy.has(chi_tiet?.don_hang.trang_thai) && typeof chi_tiet.don_hang.ly_do_yeu_cau_huy === 'string'; }
function xu_ly_lam_moi_cho() {
    if (can_lam_moi && !dang_ghi && !dang_doc_ds && !dang_doc_ct && !muc('nv-hop-xac-nhan').open && !muc('nv-hop-huy').open) lam_moi();
}
function dieu_khien() {
    muc('nv-tai-don').disabled = dang_doc_ds || dang_doc_ct || dang_ghi;
    for (const id of ['nv-tim-don','nv-trang-thai-don','nv-sap-don','nv-kich-thuoc-trang']) muc(id).disabled = dang_ghi;
    muc('nv-trang-truoc').disabled = dang_ghi || danh_sach === null || trang <= 1;
    muc('nv-trang-sau').disabled = dang_ghi || danh_sach === null || trang >= tong_trang;
    document.querySelectorAll('[data-mo-don]').forEach(nut => nut.disabled = dang_ghi);
    document.querySelectorAll('[data-doc-chi-tiet]').forEach(nut => nut.disabled = dang_ghi || dang_doc_ct);
    document.querySelectorAll('[data-mo-xac-nhan]').forEach(nut => nut.disabled = dang_ghi || dang_doc_ct || can_doi_chieu || !co_the_xac_nhan());
    muc('nv-gui-xac-nhan').disabled = dang_ghi || dang_doc_ct || can_doi_chieu || !co_the_xac_nhan();
    muc('nv-dong-xac-nhan').disabled = dang_ghi;
    muc('nv-gui-xac-nhan').textContent = dang_ghi ? 'Đang cập nhật…' : 'Xác nhận chuyển trạng thái';
    muc('nv-gui-xac-nhan').setAttribute('aria-busy', String(dang_ghi));
    muc('nv-chi-tiet-don').setAttribute('aria-busy', String(dang_doc_ct));
    document.querySelectorAll('[data-xu-ly-huy]').forEach(nut => nut.disabled = dang_ghi || dang_doc_ct || can_doi_chieu || !co_yeu_cau_huy());
    muc('nv-gui-huy').disabled = dang_ghi || dang_doc_ct || can_doi_chieu || !co_yeu_cau_huy();
    muc('nv-gui-huy').textContent = dang_ghi ? 'Đang xử lý…' : 'Xác nhận quyết định';
    muc('nv-gui-huy').setAttribute('aria-busy', String(dang_ghi));
    muc('nv-dong-huy').disabled = dang_ghi; muc('nv-ly-do-xu-ly').disabled = dang_ghi;
}
function doc_thong_tin_dong(du_lieu) {
    const don = du_lieu.don_hang;
    if (!don || !Number.isInteger(don.ma_nguoi_dung) || !Array.isArray(du_lieu.chi_tiet) || du_lieu.chi_tiet.some(d => !Number.isInteger(d.so_luong) || d.so_luong < 1)) throw new Error('Chi tiết đơn chưa đủ thông tin để hiển thị.');
    const so_ao = du_lieu.chi_tiet.reduce((tong, d) => tong + BigInt(d.so_luong), 0n);
    return {ma_nguoi_dung:don.ma_nguoi_dung, ten_nguoi_nhan:don.ten_nguoi_nhan, so_ao};
}
function cac_don_hien_thi() {
    const tim = chu_tim(muc('nv-tim-don').value), loc = muc('nv-trang-thai-don').value;
    const ds = (danh_sach || []).filter(d => (!loc || d.trang_thai === loc) &&
        (!tim || chu_tim(d.ma_don).includes(tim) || chu_tim(thong_tin_dong.get(d.ma_don_hang)?.ten_nguoi_nhan).includes(tim)));
    const sap = muc('nv-sap-don').value;
    ds.sort((a,b) => {
        if (sap === 'moi-nhat' || sap === 'cu-nhat') {
            const so = new Date(a.ngay_dat) - new Date(b.ngay_dat) || a.ma_don_hang - b.ma_don_hang;
            return sap === 'moi-nhat' ? -so : so;
        }
        const gia_a = so_tien_le(a.tong_thanh_toan), gia_b = so_tien_le(b.tong_thanh_toan);
        if (gia_a === null || gia_b === null) return gia_a === gia_b ? 0 : gia_a === null ? 1 : -1;
        const so = gia_a < gia_b ? -1 : gia_a > gia_b ? 1 : a.ma_don_hang - b.ma_don_hang;
        return sap === 'tien-tang' ? so : -so;
    });
    return ds;
}
function ve_danh_sach() {
    const cho = muc('nv-bang-don'); cho.replaceChildren();
    const ds = cac_don_hien_thi(), kich_thuoc = Number(muc('nv-kich-thuoc-trang').value);
    tong_trang = Math.max(1, Math.ceil(ds.length / kich_thuoc)); trang = Math.min(trang, tong_trang);
    muc('nv-so-don').textContent = ds.length + ' kết quả' + (danh_sach ? ' / ' + danh_sach.length + ' đơn' : '');
    muc('nv-trang-hien-tai').textContent = danh_sach === null ? '—' : trang + ' / ' + tong_trang;
    if (danh_sach === null) {
        muc('nv-so-don').textContent = 'Chưa tải danh sách';
        if (loi_doc_ds) trang_thai(cho, 'loi', loi_doc_ds, () => tai_danh_sach());
        else trang_thai(cho, 'tai', 'Đang đọc danh sách đơn…');
        dieu_khien(); return;
    }
    if (!ds.length) {
        const thieu_ten = danh_sach.some(d => !thong_tin_dong.has(d.ma_don_hang)) && muc('nv-tim-don').value.trim();
        trang_thai(cho, 'rong', thieu_ten ? 'Chưa thấy mã đơn khớp. Dữ liệu người nhận chưa đầy đủ để kết luận tìm kiếm theo tên.' : danh_sach.length ? 'Không có đơn khớp bộ lọc.' : trang_yeu_cau_huy ? 'Không có yêu cầu hủy đang chờ xử lý.' : 'Chưa có đơn hàng.');
        dieu_khien(); return;
    }
    const bang = document.createElement('table'), caption = phan_tu('caption', 'nv-caption', trang_yeu_cau_huy ? 'Yêu cầu hủy đang chờ xử lý' : 'Danh sách đơn hàng nhân viên');
    const dau = document.createElement('thead'), hang_dau = document.createElement('tr');
    const cac_cot = trang_yeu_cau_huy ? ['Mã đơn','Khách hàng','Trạng thái','Lý do yêu cầu','Thời gian yêu cầu','Tổng tiền','Chi tiết'] : ['Mã đơn','Khách hàng','Ngày đặt','Số áo','Tổng tiền','Trạng thái','Chi tiết'];
    for (const ten of cac_cot) { const cot = phan_tu('th', '', ten); cot.scope = 'col'; hang_dau.append(cot); }
    dau.append(hang_dau); const than = document.createElement('tbody');
    for (const don of ds.slice((trang - 1)*kich_thuoc, trang*kich_thuoc)) {
        const hang = document.createElement('tr'); hang.setAttribute('aria-selected', String(don.ma_don_hang === ma_chon)); hang.dataset.maDon = don.ma_don_hang;
        const khach = phan_tu('td', 'nv-khach-hang'); khach.dataset.nvKhach = don.ma_don_hang;
        const so = document.createElement('td'); so.dataset.nvSoAo = don.ma_don_hang;
        const tac_vu = document.createElement('td'), mo = phan_tu('button', 'nut nut-vien', 'Xem chi tiết'); mo.type = 'button'; mo.dataset.moDon = '';
        mo.onclick = () => { if (!dang_ghi) tai_chi_tiet(don.ma_don_hang, true); };
        tac_vu.append(mo);
        if (trang_yeu_cau_huy) hang.append(phan_tu('td', '', don.ma_don), khach, phan_tu('td', '', ten_trang_thai[don.trang_thai]), phan_tu('td', 'nv-ly-do-huy', don.ly_do_yeu_cau_huy), phan_tu('td', 'nv-thoi-gian-huy', 'Chưa có dữ liệu riêng'), phan_tu('td', '', tien_viet(don.tong_thanh_toan)), tac_vu);
        else hang.append(phan_tu('td', '', don.ma_don), khach, phan_tu('td', '', ngay(don.ngay_dat)), so, phan_tu('td', '', tien_viet(don.tong_thanh_toan)), phan_tu('td', '', ten_trang_thai[don.trang_thai] || don.trang_thai), tac_vu);
        than.append(hang);
    }
    bang.append(caption, dau, than); cho.append(bang); cap_nhat_cac_o(); dieu_khien();
}
function cap_nhat_cac_o() {
    document.querySelectorAll('[data-nv-khach]').forEach(o => {
        const du_lieu = thong_tin_dong.get(Number(o.dataset.nvKhach)); o.replaceChildren();
        if (du_lieu) o.append(phan_tu('span', '', 'Tài khoản #' + du_lieu.ma_nguoi_dung), phan_tu('small', '', 'Người nhận ' + du_lieu.ten_nguoi_nhan));
        else o.textContent = dang_doc_ds ? 'Đang tải…' : 'Chưa tải được thông tin';
    });
    document.querySelectorAll('[data-nv-so-ao]').forEach(o => {
        const du_lieu = thong_tin_dong.get(Number(o.dataset.nvSoAo)); o.textContent = du_lieu ? du_lieu.so_ao.toLocaleString('vi-VN') : '—';
    });
}
async function tai_danh_sach() {
    const lan = ++luot_ds; dang_doc_ds = true; danh_sach = null; loi_doc_ds = ''; thong_tin_dong.clear();
    dieu_khien(); ve_danh_sach(); muc('nv-bang-don').setAttribute('aria-busy', 'true');
    muc('nv-tien-do-doc').textContent = 'Đang đọc danh sách và thông tin người nhận…';
    try {
        const ds = await goi_api(trang_yeu_cau_huy ? '/don-hang/nhan-vien/yeu-cau-huy' : '/don-hang/nhan-vien/danh-sach');
        if (lan !== luot_ds) return;
        if (!Array.isArray(ds) || ds.some(d => !Number.isInteger(d.ma_don_hang) || !ten_trang_thai[d.trang_thai])) throw new Error('Danh sách đơn trả về chưa đúng cấu trúc.');
        if (trang_yeu_cau_huy) {
            if (ds.some(d => !trang_thai_cho_huy.has(d.trang_thai) || typeof d.ly_do_yeu_cau_huy !== 'string' || !Number.isInteger(d.ma_nguoi_dung) || typeof d.ten_nguoi_nhan !== 'string')) throw new Error('Danh sách yêu cầu hủy chưa đúng cấu trúc.');
            for (const d of ds) thong_tin_dong.set(d.ma_don_hang, {ma_nguoi_dung:d.ma_nguoi_dung, ten_nguoi_nhan:d.ten_nguoi_nhan});
            danh_sach = ds; ve_danh_sach();
            muc('nv-tien-do-doc').textContent = 'Đã tải ' + ds.length + ' yêu cầu đang chờ. Tìm kiếm và phân trang tại trình duyệt.';
            return;
        }
        danh_sach = ds; ve_danh_sach();
        let da_doc = 0;
        for (let i = 0; i < ds.length; i += 4) {
            const nhom = ds.slice(i, i + 4);
            const ket_qua = await Promise.allSettled(nhom.map(async d => {
                const ct = await goi_api('/don-hang/nhan-vien/' + d.ma_don_hang);
                if (ct.don_hang?.ma_don_hang !== d.ma_don_hang) throw new Error('Chi tiết đơn không đúng mã.');
                return doc_thong_tin_dong(ct);
            }));
            if (lan !== luot_ds) return;
            ket_qua.forEach((r, j) => { if (r.status === 'fulfilled') thong_tin_dong.set(nhom[j].ma_don_hang, r.value); });
            da_doc += nhom.length; cap_nhat_cac_o();
            muc('nv-tien-do-doc').textContent = 'Đã đọc ' + da_doc + ' / ' + ds.length + ' đơn. Tìm kiếm người nhận đang được bổ sung.';
        }
        const so_loi = ds.filter(d => !thong_tin_dong.has(d.ma_don_hang)).length;
        muc('nv-tien-do-doc').textContent = so_loi ? 'Có ' + so_loi + ' đơn chưa đọc được người nhận/số áo. Kết quả tìm theo tên có thể chưa đầy đủ, hãy làm mới để thử lại.' : 'Đã tải đủ thông tin ' + ds.length + ' đơn. Sắp xếp và phân trang tại trình duyệt.';
    } catch (loi) {
        if (lan !== luot_ds) return;
        loi_doc_ds = loi.message;
        muc('nv-tien-do-doc').textContent = loi.message;
        trang_thai(muc('nv-bang-don'), 'loi', loi.message, () => tai_danh_sach());
    } finally {
        if (lan === luot_ds) { dang_doc_ds = false; if (danh_sach !== null) ve_danh_sach(); muc('nv-bang-don').setAttribute('aria-busy', 'false'); dieu_khien(); xu_ly_lam_moi_cho(); }
    }
}
function ve_chi_tiet() {
    for (const huy of huy_cac_khung) huy(); huy_cac_khung = [];
    const cho = muc('nv-chi-tiet-don'); cho.replaceChildren();
    const don = chi_tiet.don_hang, the = phan_tu('article', 'nv-don-chi-tiet'), dau = phan_tu('div', 'nv-dau-chi-tiet');
    const ten = document.createElement('div'), tieu_de = phan_tu('h2', '', don.ma_don); tieu_de.tabIndex = -1; ten.append(tieu_de, phan_tu('span', 'nhan', ten_trang_thai[don.trang_thai] || don.trang_thai));
    const tac_vu = phan_tu('div', 'hang'), doc = phan_tu('button', 'nut nut-vien', 'Tải lại chi tiết'); doc.type = 'button'; doc.dataset.docChiTiet = ''; doc.onclick = () => tai_chi_tiet(ma_chon); tac_vu.append(doc);
    if (!trang_yeu_cau_huy && trang_thai_tiep[don.trang_thai]) {
        const xac_nhan = phan_tu('button', 'nut nut-chinh', ten_thao_tac[don.trang_thai]); xac_nhan.type = 'button'; xac_nhan.dataset.moXacNhan = ''; xac_nhan.onclick = mo_xac_nhan; tac_vu.append(xac_nhan);
    }
    if (co_yeu_cau_huy()) {
        for (const [chap_nhan, chu] of [[true,'Chấp nhận hủy'],[false,'Từ chối yêu cầu']]) {
            const nut = phan_tu('button', chap_nhan ? 'nut nut-chinh' : 'nut nut-vien', chu); nut.type = 'button'; nut.dataset.xuLyHuy = ''; nut.onclick = () => mo_xu_ly_huy(chap_nhan); tac_vu.append(nut);
        }
    }
    dau.append(ten, tac_vu); the.append(dau);
    const ds = phan_tu('dl', 'nv-don-thuoc-tinh');
    const phuong_thuc = chi_tiet.cac_phuong_thuc_thanh_toan.map(p => ten_thanh_toan[p] || p).join(', ') || 'Chưa có thông tin';
    for (const [nhan, gia_tri] of [['Tài khoản khách hàng','#' + don.ma_nguoi_dung],['Người nhận',don.ten_nguoi_nhan],['Số điện thoại',don.so_dien_thoai_nhan],['Địa chỉ',don.dia_chi_giao_hang],['Ngày đặt',ngay(don.ngay_dat)],['Thanh toán',phuong_thuc],['Ghi chú',don.ghi_chu || '—'],['Tiền hàng',tien_viet(don.tien_hang)],['Phí vận chuyển',tien_viet(don.phi_van_chuyen)],['Khoản giảm đã lưu',tien_viet(don.tien_giam)],['Tổng tiền',tien_viet(don.tong_thanh_toan)]]) ds.append(phan_tu('dt', '', nhan), phan_tu('dd', '', gia_tri));
    the.append(ds);
    if (don.ly_do_yeu_cau_huy != null) the.append(phan_tu('p', 'nv-don-canh-bao', 'Đơn có yêu cầu hủy đang chờ xử lý, chưa thể chuyển trạng thái. Lý do: ' + don.ly_do_yeu_cau_huy));
    if (trang_yeu_cau_huy && !co_yeu_cau_huy()) the.append(phan_tu('p', 'ghi-chu-don', 'Đơn này không còn yêu cầu hủy đủ điều kiện xử lý.'));
    the.append(phan_tu('p', 'ghi-chu-don', 'Quy trình: Chờ xác nhận → Đã xác nhận → Đang xử lý → Đang in → Đang giao → Đã giao. Mỗi lần chỉ chuyển sang bước kế tiếp.'));
    if (don.trang_thai === 'da_giao' || don.trang_thai === 'da_huy') the.append(phan_tu('p', 'ghi-chu-don', 'Đơn đã kết thúc, chỉ xem thông tin đã lưu.'));
    for (const dong of chi_tiet.chi_tiet) {
        const sp = phan_tu('section', 'nv-dong-san-pham');
        sp.append(phan_tu('h3', '', dong.ten_san_pham || 'Biến thể #' + dong.ma_bien_the), phan_tu('p', '', (dong.ten_mau || 'Chưa có tên màu') + ' · ' + (dong.ten_kich_thuoc || 'Chưa có tên cỡ') + ' · ' + dong.so_luong + ' áo'), phan_tu('p', '', 'Đơn giá đã lưu ' + tien_viet(dong.don_gia) + ' · Thành tiền ' + tien_viet(dong.thanh_tien)));
        if (dong.ma_ban_thiet_ke) {
            sp.append(phan_tu('p', '', 'Bản thiết kế #' + dong.ma_ban_thiet_ke));
            if (dong.du_lieu_san_xuat) {
                const xem = document.createElement('details'), khung = phan_tu('div', 'noi-dung-san-xuat'); let da_mo = false;
                xem.append(phan_tu('summary', '', 'Xem thiết kế đã bảo toàn · 4 góc nhìn, 6 vị trí in'), khung);
                xem.ontoggle = () => {
                    if (!xem.open || da_mo) return;
                    da_mo = true;
                    try { huy_cac_khung.push(tao_xem_san_xuat(khung, dong.du_lieu_san_xuat, {cong_cu:true})); }
                    catch { trang_thai(khung, 'loi', 'Không đọc được thiết kế đã bảo toàn. Không dùng bản hiện tại để thay thế.'); }
                };
                sp.append(xem);
            } else sp.append(phan_tu('p', 'ghi-chu-don', 'Bản cũ chưa có dữ liệu sản xuất được bảo toàn.'));
        } else sp.append(phan_tu('p', 'ghi-chu-don', 'Áo trơn'));
        the.append(sp);
    }
    cho.append(the); dieu_khien();
}
async function tai_chi_tiet(ma, dua_toi = false) {
    const lan = ++luot_ct; ma_chon = ma; dang_doc_ct = true; can_doi_chieu = true; chi_tiet = null;
    for (const huy of huy_cac_khung) huy(); huy_cac_khung = [];
    const url = new URL(location.href); url.searchParams.set('don', ma); history.replaceState(null, '', url);
    document.querySelectorAll('[data-ma-don]').forEach(hang => hang.setAttribute('aria-selected', String(Number(hang.dataset.maDon) === ma)));
    trang_thai(muc('nv-chi-tiet-don'), 'tai', 'Đang đọc chi tiết đơn…'); dieu_khien();
    try {
        const ct = await goi_api('/don-hang/nhan-vien/' + ma);
        if (lan !== luot_ct) return false;
        if (ct.don_hang?.ma_don_hang !== ma) throw new Error('Chi tiết đơn trả về không đúng mã.');
        thong_tin_dong.set(ma, doc_thong_tin_dong(ct)); chi_tiet = ct; can_doi_chieu = false;
        ve_chi_tiet(); cap_nhat_cac_o();
        if (dua_toi) muc('nv-chi-tiet-don').querySelector('h2')?.focus();
        return true;
    } catch (loi) {
        if (lan === luot_ct) { can_doi_chieu = true; trang_thai(muc('nv-chi-tiet-don'), 'loi', loi.message, () => tai_chi_tiet(ma)); }
        return false;
    } finally { if (lan === luot_ct) { dang_doc_ct = false; dieu_khien(); xu_ly_lam_moi_cho(); } }
}
function mo_xac_nhan() {
    if (dang_ghi || dang_doc_ct || can_doi_chieu || !co_the_xac_nhan()) return;
    dich_xac_nhan = trang_thai_tiep[chi_tiet.don_hang.trang_thai];
    muc('nv-mo-ta-xac-nhan').textContent = 'Đơn ' + chi_tiet.don_hang.ma_don + ': chuyển từ ' + ten_trang_thai[chi_tiet.don_hang.trang_thai] + ' sang ' + ten_trang_thai[dich_xac_nhan] + '? Hãy đối chiếu thông tin và thiết kế trước khi xác nhận.';
    muc('nv-loi-xac-nhan').textContent = ''; muc('nv-hop-xac-nhan').showModal(); dieu_khien();
}
async function gui_xac_nhan() {
    if (dang_ghi || dang_doc_ct || can_doi_chieu || !co_the_xac_nhan() || dich_xac_nhan !== trang_thai_tiep[chi_tiet.don_hang.trang_thai]) return;
    const ma = ma_chon, cu = chi_tiet.don_hang.trang_thai, dich = dich_xac_nhan;
    dang_ghi = true; dieu_khien(); muc('nv-loi-xac-nhan').textContent = '';
    try {
        const moi = await goi_api('/don-hang/nhan-vien/' + ma);
        if (moi.don_hang?.ma_don_hang !== ma || moi.don_hang.trang_thai !== cu || moi.don_hang.ly_do_yeu_cau_huy != null) throw new Error('Đơn đã thay đổi hoặc có yêu cầu hủy đang chờ. Hãy tải lại chi tiết để đối chiếu.');
        const ket_qua = await goi_api('/don-hang/nhan-vien/' + ma + '/trang-thai', {phuong_thuc:'PATCH', du_lieu:{trang_thai:dich}});
        if (ket_qua?.ma_don_hang !== ma || ket_qua.trang_thai !== dich) throw new Error('Phản hồi cập nhật chưa rõ kết quả.');
        can_doi_chieu = true; muc('nv-hop-xac-nhan').close();
        try { localStorage.setItem('tdo_nhan_vien_don_cap_nhat', JSON.stringify({ma_don_hang:ma, luc_cap_nhat:Date.now()})); } catch {}
        tai_danh_sach();
        const da_doc = await tai_chi_tiet(ma);
        thong_diep('API đã cập nhật đơn ' + ket_qua.ma_don + ' sang ' + ten_trang_thai[dich] + '.' + (da_doc ? ' Danh sách đang được cập nhật.' : ' Chưa đọc lại được chi tiết. Hãy tải lại để đối chiếu.'), !da_doc);
    } catch (loi) {
        can_doi_chieu = true;
        const chu = loi.message + ' Đóng hộp thoại và tải lại chi tiết trước khi thao tác tiếp.';
        muc('nv-loi-xac-nhan').textContent = chu; thong_diep(chu, true);
    } finally { dang_ghi = false; dich_xac_nhan = null; dieu_khien(); xu_ly_lam_moi_cho(); }
}
function mo_xu_ly_huy(chap_nhan) {
    if (dang_ghi || dang_doc_ct || can_doi_chieu || !co_yeu_cau_huy()) return;
    const don = chi_tiet.don_hang;
    quyet_dinh_huy = {ma:ma_chon, trang_thai:don.trang_thai, ly_do_yeu_cau_huy:don.ly_do_yeu_cau_huy, ngay_cap_nhat:don.ngay_cap_nhat, chap_nhan};
    muc('nv-tieu-de-huy').textContent = chap_nhan ? 'Chấp nhận yêu cầu hủy' : 'Từ chối yêu cầu hủy';
    muc('nv-mo-ta-huy').textContent = 'Đơn ' + don.ma_don + '. ' + (chap_nhan ? 'Xác nhận hủy đơn? Hệ thống sẽ hủy đơn và hoàn tồn kho theo quy trình hiện có.' : 'Xác nhận từ chối yêu cầu? Đơn giữ trạng thái ' + ten_trang_thai[don.trang_thai] + '.');
    muc('nv-yeu-cau-goc').textContent = 'Khách yêu cầu: ' + don.ly_do_yeu_cau_huy;
    muc('nv-ly-do-xu-ly').value = ''; muc('nv-loi-huy').textContent = '';
    muc('nv-hop-huy').showModal(); dieu_khien(); muc('nv-ly-do-xu-ly').focus();
}
async function gui_xu_ly_huy(e) {
    e.preventDefault();
    if (dang_ghi || dang_doc_ct || can_doi_chieu || !co_yeu_cau_huy() || !quyet_dinh_huy || quyet_dinh_huy.ma !== ma_chon) return;
    const ly_do = muc('nv-ly-do-xu-ly').value.trim();
    if (!ly_do || ly_do.length > 450) { muc('nv-loi-huy').textContent = 'Nhập lý do xử lý từ 1 đến 450 ký tự theo giới hạn hệ thống, không chỉ khoảng trắng.'; muc('nv-ly-do-xu-ly').focus(); return; }
    const qd = quyet_dinh_huy; dang_ghi = true; dieu_khien(); muc('nv-loi-huy').textContent = '';
    try {
        const ct = await goi_api('/don-hang/nhan-vien/' + qd.ma), don = ct.don_hang;
        if (don?.ma_don_hang !== qd.ma || don.trang_thai !== qd.trang_thai || !trang_thai_cho_huy.has(don.trang_thai) || don.ly_do_yeu_cau_huy !== qd.ly_do_yeu_cau_huy || don.ngay_cap_nhat !== qd.ngay_cap_nhat) throw new Error('Yêu cầu hủy đã thay đổi hoặc được xử lý. Cần đọc lại chi tiết trước khi quyết định.');
        const duong_dan = '/don-hang/nhan-vien/' + qd.ma + (qd.chap_nhan ? '/huy' : '/tu-choi-huy');
        const kq = await goi_api(duong_dan, {phuong_thuc:'POST', du_lieu:{ly_do}});
        const hop_le = kq?.ma_don_hang === qd.ma && (qd.chap_nhan ? kq.trang_thai === 'da_huy' : kq.trang_thai === qd.trang_thai && kq.ly_do_yeu_cau_huy === null);
        if (!hop_le) throw new Error('Phản hồi xử lý chưa rõ kết quả.');
        can_doi_chieu = true; muc('nv-hop-huy').close();
        try { localStorage.setItem('tdo_nhan_vien_don_cap_nhat', JSON.stringify({ma_don_hang:qd.ma, luc_cap_nhat:Date.now()})); } catch {}
        tai_danh_sach();
        const da_doc = await tai_chi_tiet(qd.ma);
        thong_diep((qd.chap_nhan ? 'Đã chấp nhận yêu cầu và hủy đơn ' : 'Đã từ chối yêu cầu hủy của đơn ') + kq.ma_don + '.' + (da_doc ? ' Danh sách đang được cập nhật.' : ' Chưa đọc lại được chi tiết. Hãy tải lại để đối chiếu.'), !da_doc);
    } catch (loi) {
        can_doi_chieu = true;
        const chu = loi.message + ' Đóng hộp thoại và tải lại chi tiết trước khi thao tác tiếp; không gửi lại khi chưa rõ kết quả.';
        muc('nv-loi-huy').textContent = chu; thong_diep(chu, true);
    } finally { dang_ghi = false; quyet_dinh_huy = null; dieu_khien(); xu_ly_lam_moi_cho(); }
}
async function lam_moi() {
    if (!da_xac_thuc) return;
    if (dang_ghi || dang_doc_ds || dang_doc_ct || muc('nv-hop-xac-nhan').open || muc('nv-hop-huy').open) { can_lam_moi = true; return; }
    can_lam_moi = false;
    await Promise.all([tai_danh_sach(), ma_chon ? tai_chi_tiet(ma_chon) : Promise.resolve()]);
}
async function khoi_tao() {
    try {
        if (!await khoi_tao_layout_nhan_vien()) return;
        da_xac_thuc = true;
        for (const [gia_tri, ten] of Object.entries(ten_trang_thai)) if (!trang_yeu_cau_huy || trang_thai_cho_huy.has(gia_tri)) muc('nv-trang-thai-don').add(new Option(ten, gia_tri));
        const chu_ma = new URLSearchParams(location.search).get('don');
        tai_danh_sach();
        if (chu_ma !== null) {
            if (!/^\d+$/.test(chu_ma) || Number(chu_ma) < 1 || Number(chu_ma) > 2147483647) throw new Error('Mã đơn trên URL chưa hợp lệ.');
            await tai_chi_tiet(Number(chu_ma), true);
        }
    } catch (loi) { if (muc('nv-khung').hidden) trang_thai(muc('nv-cho'), 'loi', loi.message, khoi_tao); else thong_diep(loi.message, true); }
}
for (const id of ['nv-tim-don','nv-trang-thai-don','nv-sap-don','nv-kich-thuoc-trang']) muc(id).addEventListener(id === 'nv-tim-don' ? 'input' : 'change', () => { trang = 1; ve_danh_sach(); });
muc('nv-trang-truoc').onclick = () => { if (trang > 1) { trang--; ve_danh_sach(); } };
muc('nv-trang-sau').onclick = () => { if (trang < tong_trang) { trang++; ve_danh_sach(); } };
muc('nv-tai-don').onclick = lam_moi;
muc('nv-gui-xac-nhan').onclick = gui_xac_nhan;
muc('nv-dong-xac-nhan').onclick = () => { if (!dang_ghi) muc('nv-hop-xac-nhan').close(); };
muc('nv-hop-xac-nhan').addEventListener('cancel', e => { if (dang_ghi) e.preventDefault(); });
muc('nv-hop-xac-nhan').addEventListener('close', xu_ly_lam_moi_cho);
muc('nv-form-huy').addEventListener('submit', gui_xu_ly_huy);
muc('nv-dong-huy').onclick = () => { if (!dang_ghi) muc('nv-hop-huy').close(); };
muc('nv-hop-huy').addEventListener('cancel', e => { if (dang_ghi) e.preventDefault(); });
muc('nv-hop-huy').addEventListener('close', xu_ly_lam_moi_cho);
window.addEventListener('storage', e => { if (e.key === 'tdo_nhan_vien_don_cap_nhat') lam_moi(); });
window.addEventListener('pageshow', e => { if (e.persisted) lam_moi(); });
window.addEventListener('beforeunload', e => { if (dang_ghi) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('pagehide', e => { if (!e.persisted) { for (const huy of huy_cac_khung) huy(); huy_cac_khung = []; } });
khoi_tao();
