import {tai_gio_hang, ve_dem_gio, cap_nhat_dem_gio, bao_loi_dem_gio} from './gio_hang_chung.js';
import {goi_api} from './api.js';
import {yeu_cau_vai_tro} from './xac_thuc.js';
import {bo_cuc_khach_hang, trang_thai} from './giao_dien.js';
import {phan_tu, tien_viet} from './san_pham.js';

const muc = id => document.getElementById(id);
const ten_vung = {mat_truoc:'Mặt trước', mat_sau:'Mặt sau', nguc_trai:'Ngực trái', nguc_phai:'Ngực phải', tay_trai:'Tay trái', tay_phai:'Tay phải'};
const ten_trang_thai = {cho_xac_nhan:'Chờ xác nhận', da_xac_nhan:'Đã xác nhận', dang_xu_ly:'Đang xử lý', dang_in:'Đang in', dang_giao:'Đang giao', da_giao:'Đã giao', da_huy:'Đã hủy'};
let nguoi_dung = null, gio_hien_tai = null, dang_tai = false, dang_gui = false, loi_doc_gio = false;
let ket_qua_chua_ro = false, ma_don_da_tao = null, khoa_phien = '';
let mau = [], kich_thuoc = [];
const ten_san_pham = new Map();

function thong_diep(chu, loi = false) {
    muc('thong-diep-dat-hang').textContent = chu;
    muc('thong-diep-dat-hang').classList.toggle('loi', loi);
}
function ghi_dau_gui(du_lieu) {
    try {
        if (du_lieu) sessionStorage.setItem(khoa_phien, JSON.stringify(du_lieu));
        else sessionStorage.removeItem(khoa_phien);
    } catch { /* Trạng thái bận trong trang vẫn ngăn gửi lặp khi bộ nhớ phiên bị chặn. */ }
}
function loi_gio(gio) {
    if (!gio?.chi_tiet.length) return 'Giỏ hàng đang trống. Hãy quay lại chọn áo.';
    const tong = new Map();
    for (const dong of gio.chi_tiet) {
        if (!Number.isInteger(dong.so_luong) || dong.so_luong < 1 || dong.so_luong > 2147483647) return 'Giỏ có số lượng chưa hợp lệ. Hãy cập nhật lại giỏ.';
        if (!dong.bien_the.trang_thai) return 'Có biến thể đã ngừng bán. Hãy cập nhật lại giỏ.';
        tong.set(dong.ma_bien_the, (tong.get(dong.ma_bien_the) || 0n) + BigInt(dong.so_luong));
    }
    for (const dong of gio.chi_tiet) {
        if (tong.get(dong.ma_bien_the) > BigInt(dong.bien_the.so_luong_ton)) return 'Tồn kho không đủ cho tổng số áo biến thể ' + dong.bien_the.ma_sku + '. Hãy cập nhật giỏ.';
    }
    return '';
}
function dieu_khien() {
    muc('truong-giao-hang').disabled = !nguoi_dung || dang_gui || !!ma_don_da_tao;
    muc('xac-nhan-dat-hang').disabled = !nguoi_dung || dang_tai || dang_gui || ket_qua_chua_ro || !!ma_don_da_tao || loi_doc_gio || !!loi_gio(gio_hien_tai);
    muc('xac-nhan-dat-hang').textContent = dang_gui ? 'Đang gửi đơn hàng…' : 'Xác nhận đặt hàng';
    muc('xac-nhan-dat-hang').setAttribute('aria-busy', String(dang_gui));
    muc('tai-lai-gio').disabled = !nguoi_dung || dang_tai || dang_gui;
    muc('da-doi-chieu').disabled = dang_tai || dang_gui;
    muc('doi-chieu-don').hidden = !ket_qua_chua_ro;
    muc('cac-ao-dat-hang').setAttribute('aria-busy', String(dang_tai));
}

async function tai_ten_ao(gio) {
    const [ds_mau, ds_co] = await Promise.allSettled([
        goi_api('/mau-sac', {xac_thuc:false}), goi_api('/kich-thuoc', {xac_thuc:false})
    ]);
    if (ds_mau.status === 'fulfilled') mau = ds_mau.value;
    if (ds_co.status === 'fulfilled') kich_thuoc = ds_co.value;
    let day_du = ds_mau.status === 'fulfilled' && ds_co.status === 'fulfilled';
    const cac_ma = [...new Set(gio.chi_tiet.map(d => d.bien_the.ma_san_pham))];
    for (let i = 0; i < cac_ma.length; i += 4) {
        const ket_qua = await Promise.allSettled(cac_ma.slice(i, i + 4).map(async ma => {
            const sp = await goi_api('/san-pham/' + ma, {xac_thuc:false});
            ten_san_pham.set(ma, sp.ten_san_pham);
        }));
        if (ket_qua.some(d => d.status === 'rejected')) day_du = false;
    }
    return day_du;
}
function ve_gio(gio) {
    const cho = muc('cac-ao-dat-hang'); cho.replaceChildren();
    for (const dong of gio.chi_tiet) {
        const b = dong.bien_the, the = phan_tu('article', 'ao-dat-hang');
        the.append(phan_tu('h3', '', ten_san_pham.get(b.ma_san_pham) || 'Sản phẩm #' + b.ma_san_pham));
        const ten_mau = mau.find(m => m.ma_mau === b.ma_mau)?.ten_mau || 'Màu #' + b.ma_mau;
        const ten_co = kich_thuoc.find(k => k.ma_kich_thuoc === b.ma_kich_thuoc)?.ten_kich_thuoc || 'Cỡ #' + b.ma_kich_thuoc;
        the.append(phan_tu('p', 'chu-phu-dat-hang', ten_mau + ' · ' + ten_co + ' · ' + dong.so_luong + ' áo · SKU ' + b.ma_sku));
        if (dong.ban_thiet_ke) the.append(phan_tu('p', '', 'Thiết kế ' + dong.ban_thiet_ke.ten_ban_thiet_ke));
        else the.append(phan_tu('p', '', 'Áo trơn'));
        the.append(phan_tu('p', '', 'Giá áo / áo ' + tien_viet(dong.gia_ao)));
        const phi = document.createElement('details');
        phi.append(phan_tu('summary', '', 'Phí in / áo ' + tien_viet(dong.phi_in)));
        for (const v of dong.cac_vung_in) phi.append(phan_tu('p', '', (ten_vung[v.vi_tri] || v.vi_tri) + ' #' + v.ma_vung_thiet_ke + ' · ' + tien_viet(v.gia_in)));
        if (!dong.cac_vung_in.length) phi.append(phan_tu('p', '', 'Không sử dụng vùng in.'));
        the.append(phi, phan_tu('p', '', 'Đơn giá ' + tien_viet(dong.don_gia)), phan_tu('p', '', 'Thành tiền ' + tien_viet(dong.thanh_tien)));
        if (dong.gia_da_thay_doi) the.append(phan_tu('p', 'canh-bao-dat-hang', 'Giá lúc thêm ' + tien_viet(dong.don_gia_luc_them) + ', giá hiện tại ' + tien_viet(dong.don_gia) + '.'));
        cho.append(the);
    }
    if (!gio.chi_tiet.length) trang_thai(cho, 'rong', 'Giỏ hàng đang trống.');
    ve_dem_gio(gio);
    muc('so-ao-dat-hang').textContent = gio.tong_so_luong + ' áo';
    muc('tien-hang').textContent = tien_viet(gio.tien_hang);
    // Backend hiện có phí vận chuyển 0.00; tổng chính thức lấy từ response đặt hàng.
    muc('phi-van-chuyen').textContent = tien_viet('0.00');
    muc('tong-dat-hang').textContent = tien_viet(gio.tien_hang);
}
async function hien_gio(gio) {
    const day_du = gio.chi_tiet.length ? await tai_ten_ao(gio) : true;
    gio_hien_tai = gio; loi_doc_gio = false; ve_gio(gio);
    return day_du;
}
async function tai_gio() {
    if (dang_tai || dang_gui || ma_don_da_tao) return;
    dang_tai = true; dieu_khien(); thong_diep('Đang cập nhật giỏ hàng và giá…');
    try {
        const gio = await tai_gio_hang();
        const day_du = await hien_gio(gio);
        thong_diep(loi_gio(gio) || (day_du ? '' : 'Một số tên áo, màu hoặc kích thước chưa tải được. Bạn có thể cập nhật lại giỏ.'), !!loi_gio(gio));
    } catch (loi) {
        loi_doc_gio = true;
        bao_loi_dem_gio();
        for (const id of ['so-ao-dat-hang','tien-hang','phi-van-chuyen','tong-dat-hang']) muc(id).textContent = '—';
        thong_diep(loi.message + ' Thông tin giao hàng đã nhập vẫn được giữ.', true);
    } finally { dang_tai = false; dieu_khien(); }
}
function dau_gio(gio) {
    const dong = [...gio.chi_tiet].sort((a, b) => a.ma_chi_tiet_gio_hang - b.ma_chi_tiet_gio_hang);
    return JSON.stringify([gio.gio_hang?.ma_gio_hang, gio.tien_hang, dong.map(d => [d.ma_chi_tiet_gio_hang, d.ma_bien_the, d.ma_ban_thiet_ke, d.so_luong, d.gia_ao, d.phi_in, d.don_gia, d.cac_vung_in])]);
}
function doc_form() {
    const du_lieu = {};
    for (const [id, ten, gioi_han] of [
        ['ten-nguoi-nhan','ten_nguoi_nhan',150], ['so-dien-thoai-nhan','so_dien_thoai_nhan',20],
        ['dia-chi-giao-hang','dia_chi_giao_hang',500], ['ghi-chu','ghi_chu',1000]
    ]) {
        const o = muc(id), chu = o.value.trim();
        const loi = !chu && o.required ? 'Vui lòng nhập thông tin này.' : chu.length > gioi_han ? 'Thông tin vượt độ dài cho phép.' : '';
        o.setCustomValidity(loi); du_lieu[ten] = chu;
    }
    if (du_lieu.so_dien_thoai_nhan && !/^\+?[0-9]+$/.test(du_lieu.so_dien_thoai_nhan)) muc('so-dien-thoai-nhan').setCustomValidity('Số điện thoại chỉ gồm chữ số 0–9, có thể bắt đầu bằng +.');
    if (!muc('form-dat-hang').reportValidity()) return null;
    return {...du_lieu, ghi_chu: du_lieu.ghi_chu || null, phuong_thuc_thanh_toan:'cod'};
}
function ve_don(don) {
    muc('bo-cuc-dat-hang').hidden = true; muc('don-da-dat').hidden = false;
    muc('tieu-de-trang').textContent = 'Đơn hàng của bạn';
    muc('tieu-de-don').textContent = 'Đơn hàng ' + don.ma_don;
    muc('xem-don-hang').href = '/trang/khach_hang/don_hang.html?don=' + don.ma_don_hang;
    const thong_tin = muc('thong-tin-don'); thong_tin.replaceChildren();
    const ds = phan_tu('dl', 'thuoc-tinh-don');
    for (const [nhan, gia_tri] of [
        ['Trạng thái', ten_trang_thai[don.trang_thai] || don.trang_thai],
        ['Ngày đặt', new Date(don.ngay_dat).toLocaleString('vi-VN')], ['Người nhận', don.ten_nguoi_nhan],
        ['Số điện thoại', don.so_dien_thoai_nhan], ['Địa chỉ', don.dia_chi_giao_hang], ['Ghi chú', don.ghi_chu || '—'],
        ['Tiền hàng', tien_viet(don.tien_hang)], ['Phí vận chuyển', tien_viet(don.phi_van_chuyen)], ['Tổng tiền', tien_viet(don.tong_thanh_toan)]
    ]) ds.append(phan_tu('dt', '', nhan), phan_tu('dd', '', gia_tri));
    thong_tin.append(ds);
}
async function tai_chi_tiet_don(ma) {
    muc('tai-lai-don').disabled = true;
    try {
        const du_lieu = await goi_api('/don-hang/' + ma);
        ve_don(du_lieu.don_hang);
        const cho = muc('chi-tiet-don'); cho.replaceChildren();
        for (const dong of du_lieu.chi_tiet) {
            const the = phan_tu('article', 'ao-dat-hang');
            the.append(phan_tu('h3', '', dong.ten_san_pham || 'Biến thể #' + dong.ma_bien_the));
            the.append(phan_tu('p', '', (dong.ten_mau || 'Chưa có tên màu') + ' · ' + (dong.ten_kich_thuoc || 'Chưa có tên cỡ') + ' · ' + dong.so_luong + ' áo'));
            the.append(phan_tu('p', '', (dong.ma_ban_thiet_ke ? 'Áo thiết kế #' + dong.ma_ban_thiet_ke : 'Áo trơn') + ' · Đơn giá ' + tien_viet(dong.don_gia) + ' · Thành tiền ' + tien_viet(dong.thanh_tien)));
            cho.append(the);
        }
        muc('tai-lai-don').hidden = true;
        try {
            const dau_gui = JSON.parse(sessionStorage.getItem(khoa_phien));
            if (dau_gui?.ma_don_hang === ma) ghi_dau_gui(null);
        } catch {}
        return true;
    } catch (loi) {
        muc('chi-tiet-don').textContent = 'Chưa tải được chi tiết đơn. ' + loi.message;
        muc('tai-lai-don').hidden = false;
        return false;
    } finally { muc('tai-lai-don').disabled = false; }
}
async function gui_don(e) {
    e.preventDefault();
    if (muc('xac-nhan-dat-hang').disabled || dang_gui || ma_don_da_tao || ket_qua_chua_ro) return;
    const du_lieu = doc_form(); if (!du_lieu) return;
    dang_gui = true; dieu_khien(); thong_diep('Đang kiểm tra giỏ và gửi đơn hàng…');
    let da_gui = false;
    try {
        const gio_moi = await tai_gio_hang();
        if (dau_gio(gio_moi) !== dau_gio(gio_hien_tai)) {
            await hien_gio(gio_moi);
            thong_diep(loi_gio(gio_moi) || 'Giỏ hoặc giá đã thay đổi. Hãy kiểm tra tóm tắt rồi xác nhận lại.', !!loi_gio(gio_moi));
            return;
        }
        const loi_ton = loi_gio(gio_moi);
        if (loi_ton) { await hien_gio(gio_moi); throw new Error(loi_ton); }
        ghi_dau_gui({dang_gui:true, ma_gio_hang:gio_moi.gio_hang?.ma_gio_hang});
        da_gui = true;
        const don = await goi_api('/don-hang', {phuong_thuc:'POST', du_lieu});
        if (!Number.isInteger(don?.ma_don_hang) || don.ma_don_hang < 1 || !don.ma_don) throw new Error('Phản hồi đặt hàng chưa có mã đơn hợp lệ.');
        ma_don_da_tao = don.ma_don_hang;
        ghi_dau_gui({ma_don_hang:ma_don_da_tao});
        history.replaceState(null, '', '?don=' + ma_don_da_tao);
        ghi_dau_gui(null);
        ve_don(don);
        thong_diep('Đặt hàng thành công. Mã đơn ' + don.ma_don + '.');
        muc('tieu-de-don').focus();
        await tai_chi_tiet_don(ma_don_da_tao);
        if (!await cap_nhat_dem_gio()) thong_diep('Đã tạo đơn ' + don.ma_don + '. Chưa tải được số áo trên Header, hãy mở giỏ để kiểm tra.');
    } catch (loi) {
        if (ma_don_da_tao) {
            thong_diep('Đã nhận mã đơn #' + ma_don_da_tao + ', nhưng chưa hiển thị đủ thông tin. Mở Xem đơn hàng để cập nhật.', true);
        } else {
            ket_qua_chua_ro = da_gui && (!loi.ma || loi.ma >= 500);
            if (!ket_qua_chua_ro && da_gui) ghi_dau_gui(null);
            thong_diep(loi.message + (ket_qua_chua_ro ? ' Kết quả chưa rõ, cần đối chiếu đơn trước khi đặt lại.' : ' Thông tin giao hàng đã nhập vẫn được giữ.'), true);
        }
    } finally { dang_gui = false; dieu_khien(); }
}
async function khoi_tao() {
    try {
        nguoi_dung = await yeu_cau_vai_tro('khach_hang'); if (!nguoi_dung) return;
        await bo_cuc_khach_hang();

        khoa_phien = 'tdo_gui_don_' + nguoi_dung.ma_nguoi_dung;
        const params = new URLSearchParams(location.search), chu_ma = params.get('don');
        let dau_gui = null; try { dau_gui = JSON.parse(sessionStorage.getItem(khoa_phien)); } catch {}
        if (chu_ma !== null) {
            if (!/^\d+$/.test(chu_ma) || Number(chu_ma) < 1 || Number(chu_ma) > 2147483647) throw new Error('Mã đơn trên URL chưa hợp lệ.');
            ma_don_da_tao = Number(chu_ma);
            muc('bo-cuc-dat-hang').hidden = true; muc('don-da-dat').hidden = false;
            muc('xem-don-hang').href = '/trang/khach_hang/don_hang.html?don=' + ma_don_da_tao;
            thong_diep('Đang tải đơn hàng…');
            const da_tai = await tai_chi_tiet_don(ma_don_da_tao);
            thong_diep(da_tai ? '' : 'Chưa đọc được đơn hàng. Bạn có thể tải lại chi tiết.', !da_tai);
            await cap_nhat_dem_gio();
        } else if (Number.isInteger(dau_gui?.ma_don_hang) && dau_gui.ma_don_hang > 0) {
            location.replace('?don=' + dau_gui.ma_don_hang); return;
        } else {
            ket_qua_chua_ro = !!dau_gui?.dang_gui;
            muc('ten-nguoi-nhan').value = nguoi_dung.ho_ten || '';
            muc('so-dien-thoai-nhan').value = nguoi_dung.so_dien_thoai || '';
            await tai_gio();
        }
        dieu_khien();
    } catch (loi) { thong_diep(loi.message, true); }
}
muc('form-dat-hang').addEventListener('submit', gui_don);
muc('form-dat-hang').addEventListener('input', e => e.target.setCustomValidity?.(''));
muc('tai-lai-gio').onclick = tai_gio;
muc('tai-lai-don').onclick = () => tai_chi_tiet_don(ma_don_da_tao);
muc('da-doi-chieu').onclick = async () => {
    if (dang_gui || dang_tai) return;
    ghi_dau_gui(null); ket_qua_chua_ro = false;
    await tai_gio();
};
window.addEventListener('beforeunload', e => {
    if (dang_gui && !ma_don_da_tao) { e.preventDefault(); e.returnValue = ''; }
});
window.addEventListener('pageshow', e => {
    if (e.persisted && nguoi_dung && !ma_don_da_tao) tai_gio();
});
khoi_tao();
