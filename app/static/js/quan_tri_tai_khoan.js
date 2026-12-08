import {goi_api} from './api.js';
import {trang_thai} from './giao_dien.js';
import {phan_tu} from './san_pham.js';
import {khoi_tao_layout_quan_tri} from './quan_tri_layout.js';

const la_nhan_vien = document.body.dataset.trangQuanTri === 'nhan-vien';
const vai_tro_can_doc = la_nhan_vien ? 'nhan_vien' : 'khach_hang';
const duong_dan = la_nhan_vien ? '/admin/nhan-vien' : '/admin/khach-hang';
const dinh_dang_ngay = new Intl.DateTimeFormat('vi-VN', {dateStyle:'short', timeStyle:'short', timeZone:'Asia/Ho_Chi_Minh'});
let danh_sach = null, chi_tiet = null, ma_chon = null, ban_sua = null, ban_trang_thai = null;
let dang_tai = false, dang_doc_chi_tiet = false, dang_ghi = false, can_doi_chieu = false, da_xac_thuc = false;
let luot_danh_sach = 0, luot_chi_tiet = 0, trang = 1, tong_trang = 1, can_lam_moi = false;

function muc(id) { return document.getElementById(id); }
function ngay(chu) {
    const d = new Date(chu);
    if (!chu || Number.isNaN(d.getTime())) return 'Chưa có ngày hợp lệ';
    return dinh_dang_ngay.format(d);
}
function khoa_tim(chu) { return String(chu || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi-VN').trim(); }
function bao_tin(chu, loi = false) {
    muc('tk-thong-diep').textContent = chu;
    muc('tk-thong-diep').classList.toggle('loi', loi);
}
function duoc_ghi() { return da_xac_thuc && danh_sach !== null && !dang_tai && !dang_doc_chi_tiet && !dang_ghi && !can_doi_chieu; }
function cap_nhat_nut() {
    muc('tk-lam-moi').disabled = dang_tai || dang_doc_chi_tiet || dang_ghi;
    muc('tk-them').disabled = !la_nhan_vien || !duoc_ghi();
    for (const id of ['tk-tim','tk-trang-thai','tk-moi-trang']) muc(id).disabled = dang_ghi;
    for (const n of document.querySelectorAll('[data-tk-ghi]')) n.disabled = !duoc_ghi();
    for (const n of document.querySelectorAll('[data-tk-xem]')) n.disabled = dang_ghi;
    muc('tk-truoc').disabled = dang_ghi || danh_sach === null || trang <= 1;
    muc('tk-sau').disabled = dang_ghi || danh_sach === null || trang >= tong_trang;
    for (const o of muc('tk-form').querySelectorAll('input')) o.disabled = dang_ghi;
    muc('tk-luu').disabled = !duoc_ghi(); muc('tk-gui-trang-thai').disabled = !duoc_ghi();
    muc('tk-dong-sua').disabled = dang_ghi; muc('tk-dong-trang-thai').disabled = dang_ghi;
    muc('tk-luu').textContent = dang_ghi ? 'Đang lưu…' : 'Lưu nhân viên';
    muc('tk-gui-trang-thai').textContent = dang_ghi ? 'Đang xử lý…' : 'Xác nhận';
    muc('tk-form').setAttribute('aria-busy', String(dang_ghi));
    muc('tk-chi-tiet').setAttribute('aria-busy', String(dang_doc_chi_tiet));
}
function thong_tin_hop_le(d, can_ngay = true) {
    if (!d || !Number.isInteger(d.ma_nguoi_dung) || d.ma_nguoi_dung < 1 || d.vai_tro !== vai_tro_can_doc || typeof d.ho_ten !== 'string' || typeof d.email !== 'string' || typeof d.trang_thai !== 'boolean') return false;
    if (d.so_dien_thoai !== null && typeof d.so_dien_thoai !== 'string') return false;
    if (can_ngay && (typeof d.ngay_tao !== 'string' || typeof d.ngay_cap_nhat !== 'string')) return false;
    return true;
}
async function doc_danh_sach() {
    const ds = await goi_api(duong_dan);
    if (!Array.isArray(ds)) throw new Error('Danh sách tài khoản chưa đúng cấu trúc.');
    for (const d of ds) if (!thong_tin_hop_le(d)) throw new Error('Thông tin hoặc vai trò tài khoản không đúng nhóm đang quản lý.');
    return ds;
}
async function doc_chi_tiet(ma) {
    const d = await goi_api(duong_dan + '/' + ma);
    if (!thong_tin_hop_le(d) || d.ma_nguoi_dung !== ma) throw new Error('Chi tiết tài khoản không đúng mã hoặc vai trò.');
    return d;
}
function huy_hieu(d) {
    return phan_tu('span', d.trang_thai ? 'nhan' : 'nhan tk-da-khoa', d.trang_thai ? 'Đang hoạt động' : 'Đã khóa');
}
function tao_nut(chu, lam, ghi = true) {
    const nut = phan_tu('button', 'nut nut-vien', chu); nut.type = 'button';
    if (ghi) nut.dataset.tkGhi = '';
    else nut.dataset.tkXem = '';
    nut.onclick = lam;
    return nut;
}
function ve_danh_sach() {
    if (danh_sach === null) return;
    const tim = khoa_tim(muc('tk-tim').value), loc = muc('tk-trang-thai').value;
    const ds = [];
    for (const d of danh_sach) {
        const chu = d.ma_nguoi_dung + ' ' + d.ho_ten + ' ' + d.email + ' ' + (d.so_dien_thoai || '');
        if (loc !== 'tat_ca' && d.trang_thai !== (loc === 'hoat_dong')) continue;
        if (!khoa_tim(chu).includes(tim)) continue;
        ds.push(d);
    }
    const moi_trang = Number(muc('tk-moi-trang').value);
    tong_trang = Math.max(1, Math.ceil(ds.length / moi_trang)); trang = Math.min(trang, tong_trang);
    muc('tk-so-dong').textContent = ds.length + ' kết quả / ' + danh_sach.length + ' tài khoản';
    muc('tk-trang').textContent = trang + ' / ' + tong_trang;
    const cho = muc('tk-danh-sach');
    if (!ds.length) { trang_thai(cho, 'rong', danh_sach.length ? 'Không có tài khoản khớp tìm kiếm/bộ lọc.' : 'Chưa có tài khoản trong nhóm này.'); cap_nhat_nut(); return; }
    const bang = document.createElement('table'), dau = document.createElement('thead'), dong_dau = document.createElement('tr');
    bang.append(phan_tu('caption', 'qt-caption', la_nhan_vien ? 'Danh sách nhân viên' : 'Danh sách khách hàng'));
    for (const chu of ['Mã','Họ tên','Email','Điện thoại','Ngày tạo','Trạng thái','Thao tác']) { const o = phan_tu('th', '', chu); o.scope = 'col'; dong_dau.append(o); }
    dau.append(dong_dau); const than = document.createElement('tbody');
    for (const d of ds.slice((trang - 1) * moi_trang, trang * moi_trang)) {
        const dong = document.createElement('tr'), tt = document.createElement('td'), tac_vu = document.createElement('td'), hang = phan_tu('div', 'tk-tac-vu');
        tt.append(huy_hieu(d));
        hang.append(tao_nut('Chi tiết', function() { if (!dang_ghi) tai_chi_tiet(d.ma_nguoi_dung, true); }, false));
        if (la_nhan_vien) hang.append(tao_nut('Sửa', function() { mo_form(d); }));
        hang.append(tao_nut(d.trang_thai ? 'Khóa' : 'Mở khóa', function() { mo_trang_thai(d); }));
        tac_vu.append(hang);
        dong.append(phan_tu('td', '', d.ma_nguoi_dung), phan_tu('td', 'tk-van-ban', d.ho_ten), phan_tu('td', 'tk-van-ban', d.email), phan_tu('td', '', d.so_dien_thoai || '—'), phan_tu('td', '', ngay(d.ngay_tao)), tt, tac_vu);
        than.append(dong);
    }
    bang.append(dau, than); cho.replaceChildren(bang); cap_nhat_nut();
}
function ve_chi_tiet() {
    if (!chi_tiet) return;
    const d = chi_tiet, the = phan_tu('article', 'tk-the-chi-tiet'), dau = phan_tu('div', 'tk-dau-chi-tiet');
    const trai = document.createElement('div'), tieu_de = phan_tu('h2', '', d.ho_ten); tieu_de.tabIndex = -1;
    trai.append(tieu_de, huy_hieu(d));
    const hang = phan_tu('div', 'tk-tac-vu');
    hang.append(tao_nut('Tải lại chi tiết', function() { if (!dang_ghi) tai_chi_tiet(d.ma_nguoi_dung); }, false));
    if (la_nhan_vien) hang.append(tao_nut('Sửa thông tin', function() { mo_form(d); }));
    hang.append(tao_nut(d.trang_thai ? 'Khóa tài khoản' : 'Mở khóa tài khoản', function() { mo_trang_thai(d); }));
    dau.append(trai, hang); the.append(dau);
    const thong_tin = phan_tu('dl', 'tk-thuoc-tinh');
    for (const [nhan, chu] of [['Mã tài khoản','#' + d.ma_nguoi_dung],['Họ tên',d.ho_ten],['Email',d.email],['Số điện thoại',d.so_dien_thoai || '—'],['Vai trò',la_nhan_vien ? 'Nhân viên' : 'Khách hàng'],['Ngày tạo',ngay(d.ngay_tao)],['Cập nhật gần nhất',ngay(d.ngay_cap_nhat)]]) thong_tin.append(phan_tu('dt', '', nhan), phan_tu('dd', '', chu));
    the.append(thong_tin); muc('tk-chi-tiet').replaceChildren(the); cap_nhat_nut();
}
async function tai_danh_sach() {
    const lan = ++luot_danh_sach; dang_tai = true; danh_sach = null; cap_nhat_nut();
    muc('tk-so-dong').textContent = 'Đang đọc danh sách'; muc('tk-trang').textContent = '—';
    muc('tk-danh-sach').setAttribute('aria-busy', 'true'); trang_thai(muc('tk-danh-sach'), 'tai', 'Đang đọc tài khoản…');
    try {
        const ds = await doc_danh_sach();
        if (lan !== luot_danh_sach) return false;
        danh_sach = ds; can_doi_chieu = false; ve_danh_sach(); return true;
    } catch (loi) {
        if (lan === luot_danh_sach) { muc('tk-so-dong').textContent = 'Chưa đọc được danh sách'; trang_thai(muc('tk-danh-sach'), 'loi', loi.message, function() { if (!dang_ghi) lam_moi(); }); }
        return false;
    } finally {
        if (lan === luot_danh_sach) { dang_tai = false; muc('tk-danh-sach').setAttribute('aria-busy', 'false'); cap_nhat_nut(); lam_moi_dang_cho(); }
    }
}
async function tai_chi_tiet(ma, dua_toi = false) {
    const lan = ++luot_chi_tiet; ma_chon = ma; chi_tiet = null; dang_doc_chi_tiet = true;
    const url = new URL(location.href); url.searchParams.set('tai_khoan', ma); history.replaceState(null, '', url);
    trang_thai(muc('tk-chi-tiet'), 'tai', 'Đang đọc chi tiết tài khoản…'); cap_nhat_nut();
    try {
        const d = await doc_chi_tiet(ma);
        if (lan !== luot_chi_tiet) return false;
        chi_tiet = d; ve_chi_tiet();
        if (dua_toi) muc('tk-chi-tiet').querySelector('h2')?.focus();
        return true;
    } catch (loi) {
        if (lan === luot_chi_tiet) trang_thai(muc('tk-chi-tiet'), 'loi', loi.message, function() { if (!dang_ghi) tai_chi_tiet(ma); });
        return false;
    } finally { if (lan === luot_chi_tiet) { dang_doc_chi_tiet = false; cap_nhat_nut(); lam_moi_dang_cho(); } }
}
function xoa_mat_khau() { muc('tk-mat-khau').value = ''; muc('tk-xac-nhan-mat-khau').value = ''; }
function mo_form(d = null) {
    if (!la_nhan_vien || !duoc_ghi()) return;
    ban_sua = d; xoa_mat_khau();
    muc('tk-tieu-de-sua').textContent = d ? 'Sửa nhân viên #' + d.ma_nguoi_dung : 'Tạo tài khoản nhân viên';
    muc('tk-ho-ten').value = d ? d.ho_ten : '';
    muc('tk-email').value = d ? d.email : ''; muc('tk-email').readOnly = !!d;
    muc('tk-ghi-chu-email').textContent = d ? 'API hiện chỉ cho sửa họ tên và số điện thoại; email được giữ nguyên.' : 'Email dùng để đăng nhập, không được trùng tài khoản hiện có.';
    muc('tk-dien-thoai').value = d ? d.so_dien_thoai || '' : '';
    muc('tk-mat-khau-moi').hidden = !!d;
    muc('tk-mat-khau').required = !d; muc('tk-xac-nhan-mat-khau').required = !d;
    muc('tk-loi-sua').textContent = ''; muc('tk-hop-sua').showModal(); cap_nhat_nut(); muc('tk-ho-ten').focus();
}
function mo_trang_thai(d) {
    if (!duoc_ghi() || d.vai_tro !== vai_tro_can_doc) return;
    ban_trang_thai = d;
    muc('tk-tieu-de-trang-thai').textContent = d.trang_thai ? 'Khóa tài khoản' : 'Mở khóa tài khoản';
    muc('tk-mo-ta-trang-thai').textContent = (d.trang_thai ? 'Khóa' : 'Mở khóa') + ' tài khoản #' + d.ma_nguoi_dung + ' · ' + d.ho_ten + '\n' + d.email + '?';
    muc('tk-loi-trang-thai').textContent = ''; muc('tk-hop-trang-thai').showModal(); cap_nhat_nut();
}
function chua_bi_doi(moi, cu) {
    return moi.ma_nguoi_dung === cu.ma_nguoi_dung && moi.vai_tro === cu.vai_tro && moi.trang_thai === cu.trang_thai && moi.ho_ten === cu.ho_ten && moi.email === cu.email && moi.so_dien_thoai === cu.so_dien_thoai && moi.ngay_cap_nhat === cu.ngay_cap_nhat;
}
function loi_ghi(id, loi, da_gui) {
    if (da_gui || loi.ma === 0 || loi.ma >= 500) can_doi_chieu = true;
    muc(id).textContent = loi.message + (can_doi_chieu ? ' Đóng hộp thoại và làm mới để đối chiếu trước khi gửi tiếp. Không tự gửi lại nếu chưa rõ kết quả.' : '');
}
async function luu_nhan_vien(e) {
    e.preventDefault();
    if (!la_nhan_vien || !duoc_ghi()) return;
    let du_lieu;
    try {
        const ho_ten = muc('tk-ho-ten').value.trim(), dien_thoai = muc('tk-dien-thoai').value;
        if (!ho_ten || ho_ten.length > 150 || dien_thoai.length > 20) throw new Error('Kiểm tra họ tên (1–150 ký tự) và số điện thoại (tối đa 20).');
        if (ban_sua) {
            du_lieu = {};
            if (muc('tk-ho-ten').value !== ban_sua.ho_ten) du_lieu.ho_ten = ho_ten;
            if (dien_thoai !== (ban_sua.so_dien_thoai || '')) du_lieu.so_dien_thoai = dien_thoai.trim() || null;
            if (!Object.keys(du_lieu).length) throw new Error('Chưa có thay đổi để lưu.');
        } else {
            const email = muc('tk-email').value.trim();
            const mat_khau = muc('tk-mat-khau').value;
            if (!email || email.length > 255 || !muc('tk-email').checkValidity()) throw new Error('Email chưa hợp lệ.');
            if (Array.from(mat_khau).length < 8 || Array.from(mat_khau).length > 255) throw new Error('Mật khẩu phải từ 8 đến 255 ký tự.');
            if (mat_khau !== muc('tk-xac-nhan-mat-khau').value) throw new Error('Hai mật khẩu chưa khớp.');
            du_lieu = {ho_ten, email, so_dien_thoai:dien_thoai.trim() || null, mat_khau};
        }
    } catch (loi) { muc('tk-loi-sua').textContent = loi.message; return; }
    dang_ghi = true; cap_nhat_nut(); muc('tk-loi-sua').textContent = ''; let da_gui = false;
    try {
        if (ban_sua) {
            const moi = await doc_chi_tiet(ban_sua.ma_nguoi_dung);
            if (!chua_bi_doi(moi, ban_sua)) { can_doi_chieu = true; throw new Error('Nhân viên đã thay đổi ở nơi khác.'); }
        } else {
            const moi = await doc_danh_sach();
            for (const d of moi) if (d.email.toLocaleLowerCase('vi-VN') === du_lieu.email.toLocaleLowerCase('vi-VN')) throw new Error('Email đã được dùng cho nhân viên khác.');
        }
        // Chỉ gửi đúng trường Schema; vai trò luôn do Backend gán, không gửi từ form.
        da_gui = true;
        const kq = await goi_api('/admin/nhan-vien' + (ban_sua ? '/' + ban_sua.ma_nguoi_dung : ''), {phuong_thuc:ban_sua ? 'PATCH' : 'POST', du_lieu});
        if (!thong_tin_hop_le(kq, false) || ban_sua && kq.ma_nguoi_dung !== ban_sua.ma_nguoi_dung) throw new Error('Phản hồi lưu nhân viên chưa rõ kết quả.');
        ma_chon = kq.ma_nguoi_dung; muc('tk-hop-sua').close();
        const ket_qua_doc = await Promise.all([tai_danh_sach(), tai_chi_tiet(ma_chon)]);
        bao_tin('Đã lưu nhân viên #' + ma_chon + '.' + (ket_qua_doc.every(Boolean) ? '' : ' Chưa đọc lại đủ dữ liệu. Hãy làm mới, không gửi tạo lại.'), !ket_qua_doc.every(Boolean));
        thong_bao_cap_nhat(ma_chon);
    } catch (loi) { loi_ghi('tk-loi-sua', loi, da_gui); }
    finally {
        // Mật khẩu chỉ tồn tại trong lần gửi, không lưu vào storage hoặc danh sách.
        delete du_lieu.mat_khau; xoa_mat_khau();
        dang_ghi = false; cap_nhat_nut(); lam_moi_dang_cho();
    }
}
async function gui_trang_thai() {
    if (!duoc_ghi() || !ban_trang_thai) return;
    const ban = ban_trang_thai, dich = !ban.trang_thai;
    dang_ghi = true; cap_nhat_nut(); muc('tk-loi-trang-thai').textContent = ''; let da_gui = false;
    try {
        const moi = await doc_chi_tiet(ban.ma_nguoi_dung);
        if (!chua_bi_doi(moi, ban)) { can_doi_chieu = true; throw new Error('Tài khoản đã thay đổi ở nơi khác.'); }
        da_gui = true;
        const kq = await goi_api(duong_dan + '/' + ban.ma_nguoi_dung + '/trang-thai', {phuong_thuc:'PATCH', du_lieu:{trang_thai:dich}});
        if (!thong_tin_hop_le(kq, false) || kq.ma_nguoi_dung !== ban.ma_nguoi_dung || kq.trang_thai !== dich) throw new Error('Phản hồi trạng thái chưa rõ kết quả.');
        muc('tk-hop-trang-thai').close();
        const ket_qua_doc = await Promise.all([tai_danh_sach(), ma_chon ? tai_chi_tiet(ma_chon) : Promise.resolve(true)]);
        bao_tin('Đã ' + (dich ? 'mở khóa' : 'khóa') + ' tài khoản #' + ban.ma_nguoi_dung + '.' + (ket_qua_doc.every(Boolean) ? '' : ' Chưa đọc lại đủ dữ liệu, hãy làm mới.'), !ket_qua_doc.every(Boolean));
        thong_bao_cap_nhat(ban.ma_nguoi_dung);
    } catch (loi) { loi_ghi('tk-loi-trang-thai', loi, da_gui); }
    finally { dang_ghi = false; cap_nhat_nut(); lam_moi_dang_cho(); }
}
function thong_bao_cap_nhat(ma) {
    try { localStorage.setItem('tdo_quan_tri_tai_khoan_cap_nhat', JSON.stringify({ma_nguoi_dung:ma, luc_cap_nhat:Date.now()})); } catch {}
}
function lam_moi_dang_cho() {
    if (can_lam_moi && !dang_tai && !dang_doc_chi_tiet && !dang_ghi && !muc('tk-hop-sua').open && !muc('tk-hop-trang-thai').open) lam_moi();
}
async function lam_moi() {
    if (!da_xac_thuc) return;
    if (dang_tai || dang_doc_chi_tiet || dang_ghi || muc('tk-hop-sua').open || muc('tk-hop-trang-thai').open) { can_lam_moi = true; return; }
    can_lam_moi = false;
    const kq = await Promise.all([tai_danh_sach(), ma_chon ? tai_chi_tiet(ma_chon) : Promise.resolve(true)]);
    if (kq.every(Boolean)) bao_tin('Đã cập nhật dữ liệu tài khoản.');
}
async function khoi_tao() {
    try {
        if (!await khoi_tao_layout_quan_tri()) return;
        da_xac_thuc = true;
        const ma = new URLSearchParams(location.search).get('tai_khoan');
        let loi_ma = false;
        if (ma !== null) {
            if (!/^\d+$/.test(ma) || Number(ma) < 1 || Number(ma) > 2147483647) loi_ma = true;
            else ma_chon = Number(ma);
        }
        await lam_moi();
        if (loi_ma) bao_tin('Mã tài khoản trên URL chưa hợp lệ. Vẫn có thể chọn tài khoản từ danh sách.', true);
    } catch (loi) { if (muc('qt-khung').hidden) trang_thai(muc('qt-cho'), 'loi', loi.message, khoi_tao); else bao_tin(loi.message, true); }
}
for (const id of ['tk-tim','tk-trang-thai','tk-moi-trang']) muc(id).addEventListener(id === 'tk-tim' ? 'input' : 'change', function() { trang = 1; ve_danh_sach(); });
muc('tk-truoc').onclick = function() { if (!dang_ghi && trang > 1) { trang--; ve_danh_sach(); } };
muc('tk-sau').onclick = function() { if (!dang_ghi && trang < tong_trang) { trang++; ve_danh_sach(); } };
muc('tk-them').onclick = function() { mo_form(); };
muc('tk-lam-moi').onclick = lam_moi;
muc('tk-form').onsubmit = luu_nhan_vien; muc('tk-gui-trang-thai').onclick = gui_trang_thai;
muc('tk-dong-sua').onclick = function() { if (!dang_ghi) muc('tk-hop-sua').close(); };
muc('tk-dong-trang-thai').onclick = function() { if (!dang_ghi) muc('tk-hop-trang-thai').close(); };
for (const id of ['tk-hop-sua','tk-hop-trang-thai']) {
    muc(id).addEventListener('cancel', function(e) { if (dang_ghi) e.preventDefault(); });
    muc(id).addEventListener('close', lam_moi_dang_cho);
}
muc('tk-hop-sua').addEventListener('close', xoa_mat_khau);
window.addEventListener('storage', function(e) { if (e.key === 'tdo_quan_tri_tai_khoan_cap_nhat') lam_moi(); });
window.addEventListener('pageshow', function(e) { if (e.persisted) lam_moi(); });
window.addEventListener('pagehide', function() { xoa_mat_khau(); });
window.addEventListener('beforeunload', function(e) { if (dang_ghi) { e.preventDefault(); e.returnValue = ''; } });
khoi_tao();
