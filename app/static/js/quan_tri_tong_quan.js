import {goi_api} from './api.js';
import {trang_thai} from './giao_dien.js';
import {phan_tu, tien_viet, so_tien_le} from './san_pham.js';
import {khoi_tao_layout_quan_tri} from './quan_tri_layout.js';

const muc = id => document.getElementById(id);
const la_bao_cao = document.body.dataset.trangQuanTri === 'thong-ke';
const ten_trang_thai = {cho_xac_nhan:'Chờ xác nhận', da_xac_nhan:'Đã xác nhận', dang_xu_ly:'Đang xử lý', dang_in:'Đang in', dang_giao:'Đang giao', da_giao:'Đã giao', da_huy:'Đã hủy'};
const so_hop_le = so => Number.isSafeInteger(so) && so >= 0;
let tong_quan = null, gia_tri = null, ton_kho = null, loi_nguon = {};
let dang_tai = false, da_xac_thuc = false, nhom_da_doc = 'thang';
let trang_ky = 1, tong_trang_ky = 1, trang_ton = 1, tong_trang_ton = 1;
let trang_ton_chi_tiet = 1, tong_trang_ton_chi_tiet = 1, nguong_da_doc = 5;

function chu_tien(so) { return (so / 100n).toString() + '.' + String(so % 100n).padStart(2, '0'); }
function ngay_viet(chu) {
    if (!chu) return '';
    const phan = chu.split('-');
    return phan[2] + '/' + phan[1] + '/' + phan[0];
}
function ve_bieu_do_trang_thai() {
    const cho = muc('bc-bieu-do-trang-thai');
    if (!tong_quan || !tong_quan.don_theo_trang_thai.length || tong_quan.tong_so_don === 0) {
        loi_hay_rong('bc-bieu-do-trang-thai', 'tong_quan', 'Không có đơn để vẽ biểu đồ trạng thái.');
        return;
    }
    cho.replaceChildren();
    // Thanh thể hiện tỷ trọng trên tổng đơn; nhãn và bảng bên dưới giữ số lượng chính xác.
    for (const dong of tong_quan.don_theo_trang_thai) {
        const hang = phan_tu('div', 'bc-dong-trang-thai');
        const nhan = phan_tu('div', 'bc-nhan-trang-thai');
        const ti_le = dong.so_don / tong_quan.tong_so_don * 100;
        nhan.append(phan_tu('span', '', ten_trang_thai[dong.trang_thai] || dong.trang_thai), phan_tu('strong', '', dong.so_don.toLocaleString('vi-VN') + ' đơn · ' + ti_le.toLocaleString('vi-VN', {maximumFractionDigits:1}) + '%'));
        const nen = phan_tu('div', 'bc-nen-thanh');
        const thanh = phan_tu('div', dong.trang_thai === 'da_huy' ? 'bc-thanh bc-thanh-huy' : 'bc-thanh');
        thanh.style.width = Math.min(100, ti_le) + '%';
        nen.setAttribute('aria-hidden', 'true'); nen.append(thanh); hang.append(nhan, nen); cho.append(hang);
    }
}
function ve_bao_cao_ton() {
    const cho = muc('bc-bang-ton');
    if (!ton_kho) {
        loi_hay_rong('bc-tom-tat-ton', 'ton_kho', 'Chưa có dữ liệu tồn kho.');
        loi_hay_rong('bc-bang-ton', 'ton_kho', 'Chưa có dữ liệu tồn kho.');
        muc('bc-co-so-ton').textContent = 'Chưa đọc được tồn kho; không coi số liệu thiếu là 0.';
        muc('bc-so-dong').textContent = 'Chưa tải dữ liệu'; muc('bc-trang').textContent = '—';
        tong_trang_ton_chi_tiet = 1;
        return;
    }
    const so_bt_theo_sp = new Map();
    for (const bt of ton_kho.cac_bien_the) {
        const so_cu = so_bt_theo_sp.get(bt.ma_san_pham) || 0;
        so_bt_theo_sp.set(bt.ma_san_pham, so_cu + 1);
    }
    let tong_ton = 0n, het_ton = 0, sap_het = 0, chua_co_bt = 0;
    for (const sp of ton_kho.theo_san_pham) {
        tong_ton += BigInt(sp.so_luong_ton);
        if (!so_bt_theo_sp.has(sp.ma_san_pham)) chua_co_bt++;
        if (sp.so_luong_ton === 0) het_ton++;
        else if (sp.so_luong_ton <= nguong_da_doc) sap_het++;
    }
    const tom_tat = muc('bc-tom-tat-ton'); tom_tat.replaceChildren();
    for (const [nhan, so] of [['Tổng số áo tồn hiện tại', tong_ton],['Tổng số biến thể', ton_kho.cac_bien_the.length],['Sản phẩm tồn tổng bằng 0', het_ton],['Sản phẩm tồn tổng sắp hết', sap_het]]) {
        const the = phan_tu('dl', 'bc-chi-so');
        the.append(phan_tu('dt', '', nhan), phan_tu('dd', '', so.toLocaleString('vi-VN'))); tom_tat.append(the);
    }
    muc('bc-co-so-ton').textContent = 'Sản phẩm: tồn tổng là tổng tất cả biến thể; sắp hết khi 0 < tồn tổng ≤ ' + nguong_da_doc + '. Có ' + chua_co_bt.toLocaleString('vi-VN') + ' sản phẩm chưa có biến thể (tồn tổng = 0). Biến thể hết/sắp hết dùng danh sách API. Bộ lọc ngày không áp dụng tồn kho.';
    const theo_sp = muc('bc-pham-vi-ton').value === 'san_pham';
    const loc = muc('bc-nhom-ton').value;
    const tim = muc('bc-tim-ton').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi-VN').trim();
    let nguon = theo_sp ? ton_kho.theo_san_pham : ton_kho.cac_bien_the;
    // Cảnh báo biến thể lấy nguyên nguồn API, không suy từ tổng sản phẩm.
    if (!theo_sp && loc === 'sap') nguon = ton_kho.sap_het_hang;
    if (!theo_sp && loc === 'het') nguon = ton_kho.het_hang;
    const ds = [];
    for (const d of nguon) {
        const chu = (d.ten_san_pham + ' ' + d.ma_san_pham + ' ' + (d.ma_sku || '') + ' ' + (d.ma_bien_the || '')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi-VN');
        if (!chu.includes(tim)) continue;
        if (loc === 'con' && d.so_luong_ton <= 0) continue;
        if (theo_sp && loc === 'sap' && (d.so_luong_ton === 0 || d.so_luong_ton > nguong_da_doc)) continue;
        if (theo_sp && loc === 'het' && d.so_luong_ton !== 0) continue;
        ds.push(d);
    }
    const moi_trang = Number(muc('bc-moi-trang').value);
    tong_trang_ton_chi_tiet = Math.max(1, Math.ceil(ds.length / moi_trang));
    trang_ton_chi_tiet = Math.min(trang_ton_chi_tiet, tong_trang_ton_chi_tiet);
    muc('bc-so-dong').textContent = ds.length.toLocaleString('vi-VN') + (theo_sp ? ' sản phẩm' : ' biến thể');
    muc('bc-trang').textContent = trang_ton_chi_tiet + ' / ' + tong_trang_ton_chi_tiet;
    if (!ds.length) { trang_thai(cho, 'rong', 'Không có dữ liệu khớp nhóm tồn và tìm kiếm.'); return; }
    const cac_hang = [];
    for (const d of ds.slice((trang_ton_chi_tiet - 1) * moi_trang, trang_ton_chi_tiet * moi_trang)) {
        if (theo_sp) cac_hang.push(['#' + d.ma_san_pham, d.ten_san_pham, (so_bt_theo_sp.get(d.ma_san_pham) || 0).toLocaleString('vi-VN'), d.so_luong_ton.toLocaleString('vi-VN'), so_bt_theo_sp.has(d.ma_san_pham) ? 'Tồn tổng mọi biến thể' : 'Chưa có biến thể']);
        else cac_hang.push(['#' + d.ma_bien_the, d.ten_san_pham + ' (#' + d.ma_san_pham + ')', d.ma_sku, 'Màu #' + d.ma_mau + ' · Cỡ #' + d.ma_kich_thuoc, d.so_luong_ton.toLocaleString('vi-VN'), d.trang_thai ? 'Đang kinh doanh' : 'Ngừng kinh doanh']);
    }
    tao_bang(cho, theo_sp ? 'Tồn tổng theo sản phẩm' : 'Tồn theo biến thể', theo_sp ? ['Mã sản phẩm','Sản phẩm','Số biến thể','Tổng áo tồn','Ghi chú'] : ['Mã biến thể','Sản phẩm','SKU','Màu / cỡ','Áo tồn','Trạng thái'], cac_hang);
}
function kiem_tra_nguon(ten, d, nhom) {
    let hop_le = false;
    if (ten === 'tong_quan') hop_le = d && [d.tong_so_don,d.tong_so_khach_hang,d.tong_so_luong_da_ban].every(so_hop_le) &&
        Array.isArray(d.don_theo_trang_thai) && d.don_theo_trang_thai.every(r => typeof r.trang_thai === 'string' && so_hop_le(r.so_don)) &&
        Array.isArray(d.top_5_san_pham) && d.top_5_san_pham.every(r => typeof r.ten_san_pham === 'string' && so_hop_le(r.so_luong_da_ban) && so_tien_le(r.gia_tri_dong_hang) !== null);
    if (ten === 'gia_tri') hop_le = d && Array.isArray(d.cac_ky) && d.cac_ky.every(r => Number.isInteger(r.nam) && r.nam > 0 &&
        (nhom === 'nam' || Number.isInteger(r.thang) && r.thang >= 1 && r.thang <= 12) &&
        (nhom !== 'ngay' || Number.isInteger(r.ngay) && r.ngay >= 1 && r.ngay <= 31) && so_hop_le(r.so_don) && so_tien_le(r.gia_tri_don_da_giao) !== null);
    if (ten === 'ton_kho') hop_le = d && ['theo_san_pham','cac_bien_the','het_hang','sap_het_hang'].every(k => Array.isArray(d[k]) && d[k].every(r => typeof r.ten_san_pham === 'string' && so_hop_le(r.so_luong_ton)));
    if (!hop_le) throw new Error('Dữ liệu thống kê trả về chưa đủ hoặc vượt giới hạn hiển thị.');
    return d;
}
function tao_bang(cho, nhan, cac_cot, cac_hang) {
    const bang = document.createElement('table'), dau = document.createElement('thead'), hang_dau = document.createElement('tr');
    bang.append(phan_tu('caption', 'qt-caption', nhan));
    for (const ten of cac_cot) { const o = phan_tu('th', '', ten); o.scope = 'col'; hang_dau.append(o); }
    dau.append(hang_dau); const than = document.createElement('tbody');
    for (const hang of cac_hang) { const dong = document.createElement('tr'); for (const chu of hang) dong.append(phan_tu('td', '', String(chu))); than.append(dong); }
    bang.append(dau, than); cho.replaceChildren(bang);
}
function loi_hay_rong(id, ten, chu_rong) {
    const loi = loi_nguon[ten]; trang_thai(muc(id), loi ? 'loi' : 'rong', loi || chu_rong, loi ? tai_du_lieu : undefined);
}
function chi_so(id, id_mo_ta, so, mo_ta) { muc(id).textContent = so; muc(id_mo_ta).textContent = mo_ta; }
function ve_tong_quan() {
    chi_so('qt-so-don','qt-mo-ta-don', tong_quan ? tong_quan.tong_so_don.toLocaleString('vi-VN') : '—', tong_quan ? 'Theo ngày đặt trong phạm vi chọn' : 'Chưa đọc được tổng quan');
    chi_so('qt-so-khach','qt-mo-ta-khach', tong_quan ? tong_quan.tong_so_khach_hang.toLocaleString('vi-VN') : '—', tong_quan ? 'Tài khoản khách theo ngày tạo' : 'Chưa đọc được tổng quan');
    muc('qt-co-so-tong-quan').textContent = tong_quan?.co_so_thong_ke || '';
    muc('qt-so-ao').textContent = tong_quan ? 'Tổng số áo thuộc đơn đã giao: ' + tong_quan.tong_so_luong_da_ban.toLocaleString('vi-VN') : 'Chưa tải được số áo đã giao.';
    if (tong_quan?.don_theo_trang_thai.length) tao_bang(muc('qt-trang-thai-don'), 'Số đơn theo trạng thái', ['Trạng thái','Số đơn'], tong_quan.don_theo_trang_thai.map(r => [ten_trang_thai[r.trang_thai] || r.trang_thai, r.so_don.toLocaleString('vi-VN')]));
    else loi_hay_rong('qt-trang-thai-don','tong_quan','Không có đơn hàng trong phạm vi chọn.');
    if (tong_quan?.top_5_san_pham.length) tao_bang(muc('qt-top-san-pham'), 'Sản phẩm thuộc đơn đã giao', ['Sản phẩm','Số áo','Giá trị dòng hàng'], tong_quan.top_5_san_pham.map(r => [r.ten_san_pham, r.so_luong_da_ban.toLocaleString('vi-VN'), tien_viet(r.gia_tri_dong_hang)]));
    else loi_hay_rong('qt-top-san-pham','tong_quan','Chưa có sản phẩm trong đơn đã giao ở phạm vi này.');
    if (la_bao_cao) ve_bieu_do_trang_thai();
}
function ten_ky(r) {
    if (nhom_da_doc === 'nam') return String(r.nam);
    const thang = String(r.thang).padStart(2,'0');
    return (nhom_da_doc === 'ngay' ? String(r.ngay).padStart(2,'0') + '/' : '') + thang + '/' + r.nam;
}
function tao_svg(the, thuoc_tinh = {}, chu) {
    const o = document.createElementNS('http://www.w3.org/2000/svg', the);
    for (const [k,v] of Object.entries(thuoc_tinh)) o.setAttribute(k,String(v));
    if (chu !== undefined) o.textContent = chu;
    return o;
}
function ve_gia_tri() {
    const tong = gia_tri ? gia_tri.cac_ky.reduce((t,r) => t + so_tien_le(r.gia_tri_don_da_giao),0n) : null;
    chi_so('qt-gia-tri-don','qt-mo-ta-gia-tri', tong === null ? '—' : tien_viet(chu_tien(tong)), tong === null ? 'Chưa đọc được giá trị đơn đã giao' : 'Tổng thanh toán đã lưu, chưa phải thực thu');
    const ghi_chu = muc('qt-co-so-gia-tri'); ghi_chu.replaceChildren();
    if (gia_tri) ghi_chu.append(phan_tu('p','',gia_tri.co_so_thong_ke), phan_tu('p','',gia_tri.ghi_chu), phan_tu('p','','Chỉ hiển thị kỳ có đơn đã giao; mỗi trang tối đa 12 kỳ.'));
    muc('qt-bang-ky').replaceChildren();
    tong_trang_ky = Math.max(1, Math.ceil((gia_tri?.cac_ky.length || 0)/12)); trang_ky = Math.min(trang_ky,tong_trang_ky);
    muc('qt-pham-vi-ky').textContent = gia_tri?.cac_ky.length ? 'Trang ' + trang_ky + ' / ' + tong_trang_ky + ' · ' + gia_tri.cac_ky.length + ' kỳ có dữ liệu' : '—';
    if (!gia_tri?.cac_ky.length) { loi_hay_rong('qt-bieu-do','gia_tri','Chưa có đơn đã giao trong phạm vi chọn.'); return; }
    const ds = gia_tri.cac_ky.slice((trang_ky-1)*12, trang_ky*12);
    const lon_nhat = gia_tri.cac_ky.reduce((t,r) => { const so = so_tien_le(r.gia_tri_don_da_giao); return so > t ? so : t; },0n);
    const rong = Math.max(640, ds.length*84 + 48), svg = tao_svg('svg', {viewBox:'0 0 ' + rong + ' 280', role:'img', 'aria-label':'Giá trị đơn đã giao theo kỳ, đơn vị đồng. Số liệu chi tiết ở bảng bên dưới.'});
    svg.style.minWidth = rong + 'px';
    svg.append(tao_svg('text',{x:24,y:20},'Mức cao nhất: ' + tien_viet(chu_tien(lon_nhat))), tao_svg('line',{x1:24,y1:220,x2:rong-24,y2:220,stroke:'#DDDDD8'}));
    ds.forEach((r,i) => {
        const so = so_tien_le(r.gia_tri_don_da_giao), cao = lon_nhat ? Number(so*10000n/lon_nhat)/10000*176 : 0;
        const x = 24 + (i+.5)*(rong-48)/ds.length, cot = tao_svg('rect',{x:x-18,y:220-cao,width:36,height:cao,rx:4,fill:'#7CFF4F',stroke:'#287A16','stroke-width':1});
        cot.append(tao_svg('title',{},ten_ky(r) + ': ' + tien_viet(r.gia_tri_don_da_giao) + ', ' + r.so_don + ' đơn'));
        svg.append(cot, tao_svg('text',{x,y:246,'text-anchor':'middle'},ten_ky(r)));
    });
    muc('qt-bieu-do').replaceChildren(svg);
    tao_bang(muc('qt-bang-ky'),'Giá trị và số đơn đã giao theo kỳ',['Kỳ theo ngày đặt','Số đơn','Giá trị đơn đã giao'],ds.map(r => [ten_ky(r),r.so_don.toLocaleString('vi-VN'),tien_viet(r.gia_tri_don_da_giao)]));
}
function ve_ton_kho() {
    if (la_bao_cao) ve_bao_cao_ton();
    chi_so('qt-so-san-pham','qt-mo-ta-san-pham',ton_kho ? ton_kho.theo_san_pham.length.toLocaleString('vi-VN') : '—', ton_kho ? 'Tổng hiện tại, gồm cả sản phẩm chưa có biến thể' : 'Chưa đọc được danh sách sản phẩm');
    muc('qt-co-so-ton').textContent = ton_kho?.ghi_chu || '';
    muc('qt-tom-tat-ton').textContent = ton_kho ? ton_kho.het_hang.length + ' biến thể hết hàng · ' + ton_kho.sap_het_hang.length + ' biến thể sắp hết.' : 'Chưa đọc được cảnh báo tồn kho.';
    const ds = ton_kho?.[muc('qt-loc-ton').value] || [];
    tong_trang_ton = Math.max(1,Math.ceil(ds.length/10)); trang_ton = Math.min(trang_ton,tong_trang_ton);
    muc('qt-trang-ton').textContent = ton_kho ? 'Trang ' + trang_ton + ' / ' + tong_trang_ton + ' · ' + ds.length + ' biến thể' : '—';
    if (!ds.length) { loi_hay_rong('qt-canh-bao-ton','ton_kho','Không có biến thể trong nhóm cảnh báo này.'); return; }
    tao_bang(muc('qt-canh-bao-ton'),'Biến thể cần theo dõi tồn kho',['Sản phẩm / SKU','Màu / cỡ','Tồn','Biến thể'],ds.slice((trang_ton-1)*10,trang_ton*10).map(r => [r.ten_san_pham + ' · ' + r.ma_sku + ' (#' + r.ma_bien_the + ')','Màu #' + r.ma_mau + ' · Cỡ #' + r.ma_kich_thuoc,r.so_luong_ton.toLocaleString('vi-VN'),r.trang_thai ? 'Mở' : 'Ẩn']));
}
function dieu_khien() {
    for (const id of ['qt-tai-lai','qt-ap-dung','qt-tu-ngay','qt-den-ngay','qt-nhom','qt-nguong','qt-loc-ton']) muc(id).disabled = dang_tai;
    muc('qt-ky-truoc').disabled = dang_tai || !gia_tri?.cac_ky.length || trang_ky <= 1;
    muc('qt-ky-sau').disabled = dang_tai || !gia_tri?.cac_ky.length || trang_ky >= tong_trang_ky;
    muc('qt-ton-truoc').disabled = dang_tai || !ton_kho || trang_ton <= 1;
    muc('qt-ton-sau').disabled = dang_tai || !ton_kho || trang_ton >= tong_trang_ton;
    if (la_bao_cao) {
        for (const id of ['bc-pham-vi-ton','bc-nhom-ton','bc-tim-ton','bc-moi-trang']) muc(id).disabled = dang_tai;
        muc('bc-truoc').disabled = dang_tai || !ton_kho || trang_ton_chi_tiet <= 1;
        muc('bc-sau').disabled = dang_tai || !ton_kho || trang_ton_chi_tiet >= tong_trang_ton_chi_tiet;
    }
}
async function tai_du_lieu() {
    if (!da_xac_thuc || dang_tai) return;
    const tu = muc('qt-tu-ngay').value, den = muc('qt-den-ngay').value, nhom = muc('qt-nhom').value, nguong = Number(muc('qt-nguong').value);
    if (!muc('qt-bo-loc-form').reportValidity()) return;
    if (tu && den && tu > den || !so_hop_le(nguong) || nguong > 2147483647) { muc('qt-thong-diep').textContent = 'Kiểm tra thứ tự từ ngày/đến ngày và ngưỡng tồn kho.'; muc('qt-thong-diep').classList.add('loi'); return; }
    dang_tai = true; tong_quan = null; gia_tri = null; ton_kho = null; loi_nguon = {}; dieu_khien();
    muc('qt-thong-diep').textContent = 'Đang cập nhật ba nguồn thống kê…'; muc('qt-thong-diep').classList.remove('loi');
    muc('qt-pham-vi').textContent = 'Phạm vi đang đọc: ' + (tu || den ? (ngay_viet(tu) || 'từ đầu') + ' đến ' + (ngay_viet(den) || 'hiện tại') : 'toàn bộ thời gian') + '. Đơn theo ngày đặt; khách theo ngày tạo. Sản phẩm và tồn kho luôn là hiện tại; ngưỡng sắp hết ' + nguong + ' áo.';
    for (const id of ['qt-so-don','qt-so-khach','qt-so-san-pham','qt-gia-tri-don']) muc(id).textContent = '—';
    for (const id of ['qt-mo-ta-don','qt-mo-ta-khach','qt-mo-ta-san-pham','qt-mo-ta-gia-tri']) muc(id).textContent = 'Đang đọc dữ liệu';
    for (const id of ['qt-trang-thai-don','qt-top-san-pham','qt-bieu-do','qt-canh-bao-ton']) { muc(id).setAttribute('aria-busy','true'); trang_thai(muc(id),'tai','Đang đọc thống kê…'); }
    muc('qt-cac-chi-so').setAttribute('aria-busy','true'); muc('qt-bang-ky').replaceChildren();
    for (const id of ['qt-co-so-tong-quan','qt-co-so-gia-tri','qt-co-so-ton','qt-so-ao','qt-tom-tat-ton','qt-pham-vi-ky','qt-trang-ton']) muc(id).textContent = 'Đang đọc dữ liệu';
    if (la_bao_cao) {
        for (const id of ['bc-bieu-do-trang-thai','bc-tom-tat-ton','bc-bang-ton']) { muc(id).setAttribute('aria-busy', 'true'); trang_thai(muc(id), 'tai', 'Đang đọc báo cáo…'); }
        for (const id of ['bc-co-so-ton','bc-so-dong','bc-trang']) muc(id).textContent = 'Đang đọc dữ liệu';
    }
    const ngay_loc = new URLSearchParams(); if (tu) ngay_loc.set('tu_ngay',tu); if (den) ngay_loc.set('den_ngay',den);
    const loc_gia_tri = new URLSearchParams(ngay_loc); loc_gia_tri.set('nhom_theo',nhom);
    const cac_nguon = [['tong_quan','/thong-ke/tong-quan' + (ngay_loc.size ? '?' + ngay_loc : '')],['gia_tri','/thong-ke/gia-tri-don-da-giao?' + loc_gia_tri],['ton_kho','/thong-ke/ton-kho?nguong_sap_het=' + nguong]];
    try {
        const ket_qua = await Promise.allSettled(cac_nguon.map(async ([ten,url]) => kiem_tra_nguon(ten,await goi_api(url),nhom)));
        const nguon = {};
        ket_qua.forEach((r,i) => { const ten = cac_nguon[i][0]; if (r.status === 'fulfilled') nguon[ten] = r.value; else loi_nguon[ten] = r.reason.message; });
        tong_quan = nguon.tong_quan || null; gia_tri = nguon.gia_tri || null; ton_kho = nguon.ton_kho || null; nhom_da_doc = nhom;
        nguong_da_doc = nguong; trang_ton_chi_tiet = 1;
        trang_ky = Math.max(1,Math.ceil((gia_tri?.cac_ky.length || 0)/12)); trang_ton = 1;
        ve_tong_quan(); ve_gia_tri(); ve_ton_kho();
        const cac_loi = Object.values(loi_nguon);
        muc('qt-thong-diep').textContent = cac_loi.length ? 'Báo cáo chưa đầy đủ. ' + [...new Set(cac_loi)].join(' ') : 'Đã cập nhật ba nguồn thống kê. Các nguồn được đọc độc lập.';
        muc('qt-thong-diep').classList.toggle('loi',cac_loi.length > 0);
    } catch (loi) {
        muc('qt-thong-diep').textContent = 'Chưa thể hiển thị đủ báo cáo. ' + loi.message; muc('qt-thong-diep').classList.add('loi');
        for (const id of ['qt-trang-thai-don','qt-top-san-pham','qt-bieu-do','qt-canh-bao-ton']) if (muc(id).querySelector('.dang-tai')) trang_thai(muc(id),'loi','Chưa thể hiển thị báo cáo này.',tai_du_lieu);
        for (const id of ['qt-mo-ta-don','qt-mo-ta-khach','qt-mo-ta-san-pham','qt-mo-ta-gia-tri']) if (muc(id).textContent === 'Đang đọc dữ liệu') muc(id).textContent = 'Chưa hiển thị được dữ liệu';
        if (la_bao_cao) for (const id of ['bc-bieu-do-trang-thai','bc-tom-tat-ton','bc-bang-ton']) if (muc(id).querySelector('.dang-tai')) trang_thai(muc(id), 'loi', 'Chưa thể hiển thị báo cáo này.', tai_du_lieu);
    }
    finally {
        dang_tai = false; dieu_khien(); muc('qt-cac-chi-so').setAttribute('aria-busy','false');
        for (const id of ['qt-trang-thai-don','qt-top-san-pham','qt-bieu-do','qt-canh-bao-ton']) muc(id).setAttribute('aria-busy','false');
        if (la_bao_cao) for (const id of ['bc-bieu-do-trang-thai','bc-tom-tat-ton','bc-bang-ton']) muc(id).setAttribute('aria-busy', 'false');
    }
}
async function khoi_tao() {
    try { if (!await khoi_tao_layout_quan_tri()) return; da_xac_thuc = true; await tai_du_lieu(); }
    catch (loi) { trang_thai(muc('qt-cho'),'loi',loi.message,khoi_tao); }
}
muc('qt-bo-loc-form').onsubmit = e => { e.preventDefault(); tai_du_lieu(); };
muc('qt-tai-lai').onclick = tai_du_lieu;
muc('qt-ky-truoc').onclick = () => { if (!dang_tai && trang_ky > 1) { trang_ky--; ve_gia_tri(); dieu_khien(); } };
muc('qt-ky-sau').onclick = () => { if (!dang_tai && trang_ky < tong_trang_ky) { trang_ky++; ve_gia_tri(); dieu_khien(); } };
muc('qt-ton-truoc').onclick = () => { if (!dang_tai && trang_ton > 1) { trang_ton--; ve_ton_kho(); dieu_khien(); } };
muc('qt-ton-sau').onclick = () => { if (!dang_tai && trang_ton < tong_trang_ton) { trang_ton++; ve_ton_kho(); dieu_khien(); } };
muc('qt-loc-ton').onchange = () => { trang_ton = 1; ve_ton_kho(); dieu_khien(); };
window.addEventListener('pageshow',e => { if (e.persisted) tai_du_lieu(); });
if (la_bao_cao) {
    for (const id of ['bc-pham-vi-ton','bc-nhom-ton','bc-tim-ton','bc-moi-trang']) {
        muc(id).addEventListener(id === 'bc-tim-ton' ? 'input' : 'change', function() {
            if (dang_tai) return;
            trang_ton_chi_tiet = 1; ve_bao_cao_ton(); dieu_khien();
        });
    }
    muc('bc-truoc').onclick = function() { if (!dang_tai && trang_ton_chi_tiet > 1) { trang_ton_chi_tiet--; ve_bao_cao_ton(); dieu_khien(); } };
    muc('bc-sau').onclick = function() { if (!dang_tai && trang_ton_chi_tiet < tong_trang_ton_chi_tiet) { trang_ton_chi_tiet++; ve_bao_cao_ton(); dieu_khien(); } };
}
khoi_tao();
