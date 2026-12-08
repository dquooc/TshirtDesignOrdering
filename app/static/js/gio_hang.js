import {tai_gio_hang, ve_dem_gio, bao_loi_dem_gio} from './gio_hang_chung.js';
import {goi_api} from './api.js';
import {yeu_cau_vai_tro} from './xac_thuc.js';
import {bo_cuc_khach_hang, trang_thai} from './giao_dien.js';
import {phan_tu, tien_viet, hien_anh, anh_theo_mau, anh_chung_theo_goc} from './san_pham.js';

const muc = id => document.getElementById(id);
const ten_vung = {mat_truoc:'Mặt trước', mat_sau:'Mặt sau', nguc_trai:'Ngực trái', nguc_phai:'Ngực phải', tay_trai:'Tay trái', tay_phai:'Tay phải'};
let dang_tai = false, dang_ghi = false, can_doi_chieu = false, gio_hien_tai = null;
let mau = [], kich_thuoc = [], thieu_thong_tin = false;
const san_pham = new Map();

function thong_diep(chu, loi = false) {
    muc('thong-diep-gio').textContent = chu;
    muc('thong-diep-gio').classList.toggle('loi', loi);
}
function cap_nhat_dieu_khien() {
    const ban = dang_tai || dang_ghi || can_doi_chieu;
    muc('tai-gio').disabled = dang_tai || dang_ghi;
    muc('dat-hang').disabled = ban || !gio_hien_tai?.chi_tiet.length;
    muc('du-lieu-gio').setAttribute('aria-busy', String(dang_tai || dang_ghi));
    document.querySelectorAll('[data-thao-tac-gio]').forEach(nut => {
        nut.disabled = ban || nut.dataset.da_cham_gioi_han === 'true';
    });
}
function cap_nhat_tong(gio) {
    const so_luong = gio ? String(gio.tong_so_luong) : '?';
    if (gio) ve_dem_gio(gio); else bao_loi_dem_gio();
    muc('tong-so-ao').textContent = gio ? so_luong + ' áo' : '—';
    muc('tong-tien-gio').textContent = gio ? tien_viet(gio.tien_hang) : '—';
}
async function tai_thong_tin(gio) {
    const [ds_mau, ds_co] = await Promise.allSettled([
        goi_api('/mau-sac', {xac_thuc:false}), goi_api('/kich-thuoc', {xac_thuc:false})
    ]);
    if (ds_mau.status === 'fulfilled') mau = ds_mau.value;
    if (ds_co.status === 'fulfilled') kich_thuoc = ds_co.value;
    const cac_ma = [...new Set(gio.chi_tiet.map(d => d.bien_the.ma_san_pham))];
    let du_thong_tin = ds_mau.status === 'fulfilled' && ds_co.status === 'fulfilled';
    for (let i = 0; i < cac_ma.length; i += 4) {
        const ket_qua = await Promise.all(cac_ma.slice(i, i + 4).map(async ma => {
            const [sp, anh, bien_the] = await Promise.allSettled([
                goi_api('/san-pham/' + ma, {xac_thuc:false}),
                goi_api('/san-pham/' + ma + '/hinh-anh', {xac_thuc:false}),
                goi_api('/san-pham/' + ma + '/bien-the', {xac_thuc:false})
            ]);
            san_pham.set(ma, {thong_tin: sp.status === 'fulfilled' ? sp.value : null, anh: anh.status === 'fulfilled' ? anh.value : [], bien_the: bien_the.status === 'fulfilled' ? bien_the.value : []});
            return sp.status === 'fulfilled' && anh.status === 'fulfilled' && bien_the.status === 'fulfilled';
        }));
        if (ket_qua.some(du => !du)) du_thong_tin = false;
    }
    return du_thong_tin;
}
function ve_dong(dong) {
    const b = dong.bien_the, sp = san_pham.get(b.ma_san_pham);
    const ten_ao = sp?.thong_tin?.ten_san_pham || 'Sản phẩm #' + b.ma_san_pham;
    const the = phan_tu('article', 'dong-gio');
    const anh = phan_tu('div', 'anh-dong-gio');
    const anh_dong = anh_theo_mau(sp?.anh || [],b,sp?.bien_the || [],'mat_truoc') || anh_chung_theo_goc(sp?.anh || [],b.ma_san_pham,'mat_truoc');
    hien_anh(anh,anh_dong?.duong_dan_anh,ten_ao);
    const noi_dung = phan_tu('div', 'noi-dung-dong-gio');
    noi_dung.append(phan_tu('span', 'nhan', dong.ma_ban_thiet_ke ? 'Áo thiết kế' : 'Áo trơn'), phan_tu('h2', '', ten_ao));
    if (anh_dong && anh_dong.ma_bien_the == null) noi_dung.append(phan_tu('p','chu-phu','Ảnh chung tham khảo, chưa xác định màu; màu đặt theo biến thể bên dưới.'));
    const ten_mau = mau.find(m => m.ma_mau === b.ma_mau)?.ten_mau || 'Màu #' + b.ma_mau;
    const ten_co = kich_thuoc.find(k => k.ma_kich_thuoc === b.ma_kich_thuoc)?.ten_kich_thuoc || 'Cỡ #' + b.ma_kich_thuoc;
    noi_dung.append(phan_tu('p', 'thong-tin-bien-the', ten_mau + ' · ' + ten_co + ' · SKU ' + b.ma_sku));
    if (dong.ma_ban_thiet_ke) {
        const link = phan_tu('a', 'lien-ket thong-tin-ban', 'Xem thiết kế · ' + (dong.ban_thiet_ke?.ten_ban_thiet_ke || '#' + dong.ma_ban_thiet_ke));
        link.href = '/trang/khach_hang/thiet_ke.html?ban=' + dong.ma_ban_thiet_ke;
        noi_dung.append(link);
    }
    const gia = phan_tu('div', 'gia-dong-gio');
    for (const [nhan, so] of [['Giá áo / áo', dong.gia_ao], ['Đơn giá', dong.don_gia], ['Thành tiền', dong.thanh_tien]]) {
        const hang = phan_tu('div'); hang.append(phan_tu('span', '', nhan), phan_tu('strong', '', tien_viet(so))); gia.append(hang);
    }
    const phi = phan_tu('details', 'phi-in-gio'), tom_tat = document.createElement('summary');
    tom_tat.append(phan_tu('span', '', 'Phí in / áo'), phan_tu('strong', '', tien_viet(dong.phi_in)));
    phi.append(tom_tat);
    for (const v of dong.cac_vung_in) phi.append(phan_tu('p', '', (ten_vung[v.vi_tri] || v.vi_tri) + ' #' + v.ma_vung_thiet_ke + ' · ' + tien_viet(v.gia_in)));
    if (!dong.cac_vung_in.length) phi.append(phan_tu('p', '', 'Không sử dụng vùng in.'));
    gia.insertBefore(phi, gia.children[1]);
    noi_dung.append(gia);
    if (dong.gia_da_thay_doi) noi_dung.append(phan_tu('p', 'canh-bao-gia', 'Giá đã thay đổi. Đơn giá lúc thêm ' + tien_viet(dong.don_gia_luc_them) + ', giá hiện tại ' + tien_viet(dong.don_gia) + '.'));
    const thao_tac = phan_tu('div', 'thao-tac-dong-gio'), nhom = phan_tu('div');
    const id = 'so-luong-' + dong.ma_chi_tiet_gio_hang;
    const nhan = phan_tu('label', '', 'Số lượng'); nhan.htmlFor = id;
    const chon = phan_tu('div', 'chon-so-luong');
    const giam = phan_tu('button', '', '−'), tang = phan_tu('button', '', '+');
    giam.type = tang.type = 'button';
    giam.setAttribute('aria-label', 'Giảm số lượng ' + ten_ao);
    tang.setAttribute('aria-label', 'Tăng số lượng ' + ten_ao);
    giam.dataset.da_cham_gioi_han = String(dong.so_luong <= 1);
    tang.dataset.da_cham_gioi_han = String(dong.so_luong >= 2147483647);
    const so = document.createElement('input');
    so.id = id; so.className = 'o-nhap'; so.type = 'number'; so.min = '1'; so.max = '2147483647'; so.step = '1'; so.value = dong.so_luong;
    so.setAttribute('inputmode', 'numeric');
    so.onchange = () => ghi_gio(dong, so.value);
    giam.onclick = () => ghi_gio(dong, dong.so_luong - 1);
    tang.onclick = () => ghi_gio(dong, dong.so_luong + 1);
    const xoa = phan_tu('button', 'xoa-dong-gio', 'Xóa');
    xoa.type = 'button'; xoa.setAttribute('aria-label', 'Xóa ' + ten_ao + ' khỏi giỏ');
    xoa.onclick = () => ghi_gio(dong, null);
    for (const dieu_khien of [giam, tang, so, xoa]) dieu_khien.dataset.thao_tac_gio = '';
    chon.append(giam, so, tang); nhom.append(nhan, chon); thao_tac.append(nhom, xoa);
    noi_dung.append(thao_tac, phan_tu('p', 'ton-dong-gio', 'Tồn kho biến thể ' + b.so_luong_ton + ' áo.'));
    const tong_bien_the = gio_hien_tai.chi_tiet.filter(d => d.ma_bien_the === dong.ma_bien_the).reduce((tong, d) => tong + BigInt(d.so_luong), 0n);
    if (tong_bien_the > BigInt(b.so_luong_ton)) noi_dung.append(phan_tu('p', 'canh-bao-gia', 'Tổng số áo cùng biến thể vượt tồn kho hiện tại. Hãy giảm số lượng hoặc xóa bớt.'));
    the.append(anh, noi_dung);
    return the;
}
function ve_gio() {
    const cho = muc('du-lieu-gio'); cho.replaceChildren();
    if (!gio_hien_tai.chi_tiet.length) trang_thai(cho, 'rong', 'Giỏ hàng đang trống.');
    else for (const dong of gio_hien_tai.chi_tiet) cho.append(ve_dong(dong));
    cap_nhat_tong(gio_hien_tai);
    cap_nhat_dieu_khien();
}
async function tai_gio() {
    if (dang_tai) return false;
    dang_tai = true; cap_nhat_dieu_khien();
    thong_diep('Đang đọc giá và giỏ hàng…');
    if (!gio_hien_tai) trang_thai(muc('du-lieu-gio'), 'tai', 'Đang tải giỏ hàng…');
    try {
        const gio = await tai_gio_hang();
        const du_thong_tin = gio.chi_tiet.length ? await tai_thong_tin(gio) : true;
        gio_hien_tai = gio; can_doi_chieu = false; thieu_thong_tin = !du_thong_tin;
        ve_gio();
        thong_diep(du_thong_tin ? '' : 'Đã đọc giá chính thức. Một số ảnh hoặc thông tin sản phẩm chưa tải được, hãy tải lại để cập nhật.');
        return true;
    } catch (loi) {
        can_doi_chieu = true; cap_nhat_tong(null);
        thong_diep(loi.message + ' Tải lại giỏ để đối chiếu trước khi thao tác tiếp.', true);
        if (!gio_hien_tai) trang_thai(muc('du-lieu-gio'), 'loi', loi.message);
        return false;
    } finally { dang_tai = false; cap_nhat_dieu_khien(); }
}
async function ghi_gio(dong, gia_tri) {
    if (dang_tai || dang_ghi || can_doi_chieu) return;
    const so_luong = gia_tri === null ? null : Number(gia_tri);
    if (so_luong !== null && (!/^\d+$/.test(String(gia_tri)) || !Number.isInteger(so_luong) || so_luong < 1 || so_luong > 2147483647)) {
        thong_diep('Số lượng phải là số nguyên từ 1 đến 2147483647. Dùng Xóa để bỏ sản phẩm.', true); ve_gio(); return;
    }
    if (so_luong === dong.so_luong) return;
    dang_ghi = true; cap_nhat_dieu_khien();
    thong_diep(so_luong === null ? 'Đang xóa sản phẩm…' : 'Đang cập nhật số lượng…');
    try {
        await goi_api('/gio-hang/chi-tiet/' + dong.ma_chi_tiet_gio_hang, {
            phuong_thuc: so_luong === null ? 'DELETE' : 'PATCH',
            du_lieu: so_luong === null ? undefined : {so_luong}
        });
        if (await tai_gio()) thong_diep((so_luong === null ? 'Đã xóa sản phẩm khỏi giỏ.' : 'Đã cập nhật số lượng và giá hiện tại.') + (thieu_thong_tin ? ' Một số ảnh/thông tin sản phẩm chưa tải được.' : ''));
        else thong_diep('Thao tác đã thành công, nhưng chưa đọc lại được giá và giỏ hàng. Tải lại để đối chiếu.', true);
    } catch (loi) {
        can_doi_chieu = !loi.ma || loi.ma >= 500 || loi.ma === 404;
        if (can_doi_chieu) cap_nhat_tong(null);
        else ve_gio();
        thong_diep(loi.message + (can_doi_chieu ? ' Kết quả cần được đối chiếu. Tải lại giỏ trước khi gửi tiếp.' : ''), true);
    } finally { dang_ghi = false; cap_nhat_dieu_khien(); }
}
async function khoi_tao() {
    try {
        if (!await yeu_cau_vai_tro('khach_hang')) return;
        await bo_cuc_khach_hang();

        const ma = new URLSearchParams(location.search).get('ban');
        if (ma && /^\d+$/.test(ma) && Number(ma) > 0 && Number(ma) <= 2147483647) muc('ve-studio').href = '/trang/khach_hang/thiet_ke.html?ban=' + ma;
        muc('tai-gio').onclick = () => tai_gio();
        await tai_gio();
    } catch (loi) { trang_thai(muc('du-lieu-gio'), 'loi', loi.message, khoi_tao); }
}
muc('dat-hang').onclick = () => {
    if (!muc('dat-hang').disabled) location.assign('/trang/khach_hang/dat_hang.html');
};
window.addEventListener('pageshow', e => { if (e.persisted) tai_gio(); });
khoi_tao();
