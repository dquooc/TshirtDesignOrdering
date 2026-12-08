import {goi_api} from './api.js';

export function tien_chuan(chu) {
    const k = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(String(chu).trim());
    if (!k) throw new Error('Giá phải không âm và có tối đa 2 chữ số thập phân.');
    const nguyen = k[1].replace(/^0+(?=\d)/,'');
    if (nguyen.length > 16) throw new Error('Giá vượt giới hạn lưu trữ.');
    return nguyen + '.' + (k[2] || '').padEnd(2,'0');
}
export function ton_chuan(chu) {
    if (!/^\d+$/.test(String(chu).trim()) || BigInt(String(chu).trim()) > 2147483647n) throw new Error('Tồn kho phải là số nguyên từ 0 đến 2147483647.');
    return Number(chu);
}
export async function doc_cac_bien_the() {
    const ds = await goi_api('/bien-the/quan-tri/danh-sach');
    if (!Array.isArray(ds) || ds.some(d => !Number.isInteger(d.ma_bien_the) || !Number.isInteger(d.ma_san_pham) || typeof d.ma_sku !== 'string' || typeof d.trang_thai !== 'boolean' || !Number.isInteger(d.so_luong_ton) || d.so_luong_ton < 0 || d.so_luong_ton > 2147483647)) throw new Error('Danh sách biến thể chưa đúng cấu trúc.');
    for (const d of ds) tien_chuan(d.gia_ban);
    return ds;
}

// Cùng modal và luồng ghi cho chi tiết sản phẩm lẫn trang tồn kho.
export function tao_quan_ly_bien_the({lay_du_lieu, duoc_ghi, khoa, tai_lai, bao_tin}) {
    const hop = document.createElement('dialog'), hop_tt = document.createElement('dialog');
    hop.id = 'bt-hop'; hop.setAttribute('aria-labelledby','bt-tieu-de');
    hop.innerHTML = `<form id="bt-form"><h2 id="bt-tieu-de">Biến thể</h2><p id="bt-thong-tin"></p>
        <div id="bt-tao-moi"><div class="truong"><label for="bt-mau">Màu sắc</label><select id="bt-mau" class="o-nhap" required></select></div><div class="truong"><label for="bt-co">Kích thước</label><select id="bt-co" class="o-nhap" required></select></div><div class="truong"><label for="bt-sku">SKU</label><input id="bt-sku" class="o-nhap" maxlength="100" required></div></div>
        <div id="bt-truong-gia" class="truong"><label for="bt-gia">Giá bán một áo (₫)</label><input id="bt-gia" class="o-nhap" inputmode="decimal" required></div>
        <div class="truong"><label for="bt-ton">Số lượng tồn mới</label><input id="bt-ton" class="o-nhap" type="number" min="0" max="2147483647" step="1" required><small>Đây là số tồn tuyệt đối. Đối chiếu hàng thực tế trước khi lưu.</small></div><p class="sp-ghi-chu">API tạo mới mặc định đang kinh doanh; ngừng/khôi phục qua nút trạng thái trong bảng. Khi sửa, API chỉ nhận giá và tồn kho, không thay màu, cỡ hoặc SKU.</p><p id="bt-loi" role="alert"></p><div class="hang"><button id="bt-dong" class="nut nut-vien" type="button">Quay lại</button><button id="bt-luu" class="nut nut-chinh" type="submit">Lưu biến thể</button></div></form>`;
    hop_tt.setAttribute('aria-labelledby','bt-tieu-de-tt');
    hop_tt.innerHTML = `<h2 id="bt-tieu-de-tt">Đổi trạng thái biến thể</h2><p id="bt-mo-ta-tt"></p><p class="sp-ghi-chu">Giữ nguyên giá đã lưu của đơn hàng, tồn kho và dữ liệu liên quan.</p><p id="bt-loi-tt" role="alert"></p><div class="hang"><button id="bt-dong-tt" class="nut nut-vien" type="button">Quay lại</button><button id="bt-gui-tt" class="nut nut-chinh" type="button">Xác nhận</button></div>`;
    document.body.append(hop,hop_tt);
    const muc = id => document.getElementById(id);
    let ban_goc = null, ma_sp = null, chi_ton = false, ban_tt = null, dang_ghi = false;
    function cap_nhat() {
        for (const o of hop.querySelectorAll('input,select')) o.disabled = dang_ghi;
        muc('bt-dong').disabled = dang_ghi; muc('bt-dong-tt').disabled = dang_ghi;
        muc('bt-luu').disabled = dang_ghi || !duoc_ghi(); muc('bt-gui-tt').disabled = dang_ghi || !duoc_ghi();
        muc('bt-luu').textContent = dang_ghi ? 'Đang lưu…' : 'Lưu biến thể'; muc('bt-gui-tt').textContent = dang_ghi ? 'Đang xử lý…' : 'Xác nhận';
    }
    function mo_sua(d, ton = false) {
        if (!duoc_ghi()) return;
        ban_goc = d; ma_sp = d.ma_san_pham; chi_ton = ton;
        muc('bt-tieu-de').textContent = ton ? 'Cập nhật tồn kho' : 'Sửa giá và tồn kho';
        const ds = lay_du_lieu();
        const mau = ds.mau_sac.find(function(m) { return m.ma_mau === d.ma_mau; });
        const co = ds.kich_thuoc.find(function(k) { return k.ma_kich_thuoc === d.ma_kich_thuoc; });
        muc('bt-thong-tin').textContent = 'Biến thể #' + d.ma_bien_the + ' · ' + (mau?.ten_mau || 'Màu #' + d.ma_mau) + ' / ' + (co?.ten_kich_thuoc || 'Cỡ #' + d.ma_kich_thuoc) + ' · SKU ' + d.ma_sku + ' · ' + (d.trang_thai ? 'Đang kinh doanh' : 'Ngừng kinh doanh');
        muc('bt-tao-moi').hidden = true; muc('bt-truong-gia').hidden = ton;
        for (const id of ['bt-mau','bt-co','bt-sku']) muc(id).required = false;
        muc('bt-gia').required = !ton; muc('bt-gia').value = d.gia_ban; muc('bt-ton').value = d.so_luong_ton;
        muc('bt-loi').textContent = ''; cap_nhat(); hop.showModal(); (ton ? muc('bt-ton') : muc('bt-gia')).focus();
    }
    function mo_them(ma) {
        if (!duoc_ghi()) return;
        const ds = lay_du_lieu(), sp = ds.san_pham.find(s => s.ma_san_pham === ma);
        if (!sp?.trang_thai) { bao_tin('Khôi phục kinh doanh sản phẩm trước khi thêm biến thể.',true); return; }
        ban_goc = null; ma_sp = ma; chi_ton = false;
        muc('bt-tieu-de').textContent = 'Thêm biến thể'; muc('bt-thong-tin').textContent = sp.ten_san_pham;
        muc('bt-tao-moi').hidden = false; muc('bt-truong-gia').hidden = false;
        for (const [id,du_lieu,ma_k,ten_k] of [['bt-mau',ds.mau_sac,'ma_mau','ten_mau'],['bt-co',ds.kich_thuoc,'ma_kich_thuoc','ten_kich_thuoc']]) {
            muc(id).replaceChildren(new Option('Chọn danh mục đang hiện',''));
            for (const d of du_lieu.filter(d => d.trang_thai)) muc(id).add(new Option(d[ten_k],d[ma_k])); muc(id).required = true;
        }
        muc('bt-sku').required = true; muc('bt-gia').required = true;
        muc('bt-sku').value = ''; muc('bt-gia').value = ''; muc('bt-ton').value = '0'; muc('bt-loi').textContent = ''; cap_nhat(); hop.showModal();
    }
    function mo_trang_thai(d) {
        if (!duoc_ghi()) return; ban_tt = d;
        muc('bt-mo-ta-tt').textContent = (d.trang_thai ? 'Ngừng kinh doanh' : 'Khôi phục kinh doanh') + ' biến thể #' + d.ma_bien_the + ' (SKU ' + d.ma_sku + ')?';
        muc('bt-loi-tt').textContent = ''; cap_nhat(); hop_tt.showModal();
    }
    async function gui_form(e) {
        e.preventDefault(); if (dang_ghi || !duoc_ghi()) return;
        let du_lieu;
        try {
            const ton = ton_chuan(muc('bt-ton').value), gia = chi_ton ? null : tien_chuan(muc('bt-gia').value);
            if (ban_goc) {
                du_lieu = {}; if (ton !== ban_goc.so_luong_ton) du_lieu.so_luong_ton = ton;
                if (!chi_ton && gia !== tien_chuan(ban_goc.gia_ban)) du_lieu.gia_ban = gia;
                if (!Object.keys(du_lieu).length) throw new Error('Chưa có thay đổi để lưu.');
            } else {
                const sku = muc('bt-sku').value.trim(), mau = Number(muc('bt-mau').value), co = Number(muc('bt-co').value);
                if (!sku || sku.length > 100 || !mau || !co) throw new Error('Chọn màu, kích thước và nhập SKU từ 1 đến 100 ký tự.');
                du_lieu = {ma_san_pham:ma_sp,ma_mau:mau,ma_kich_thuoc:co,ma_sku:sku,gia_ban:gia,so_luong_ton:ton};
            }
        } catch (loi) { muc('bt-loi').textContent = loi.message; return; }
        dang_ghi = true; khoa(true); cap_nhat(); let can_doc = false;
        try {
            const ds = await doc_cac_bien_the();
            if (ban_goc) {
                const moi = ds.find(d => d.ma_bien_the === ban_goc.ma_bien_the);
                if (!moi || moi.ngay_cap_nhat !== ban_goc.ngay_cap_nhat || moi.so_luong_ton !== ban_goc.so_luong_ton || moi.trang_thai !== ban_goc.trang_thai || tien_chuan(moi.gia_ban) !== tien_chuan(ban_goc.gia_ban)) { can_doc = true; throw new Error('Biến thể đã thay đổi. Đóng hộp thoại và làm mới trước khi cập nhật.'); }
            } else {
                if (ds.some(d => d.ma_sku.toLocaleLowerCase('vi-VN') === du_lieu.ma_sku.toLocaleLowerCase('vi-VN'))) throw new Error('SKU đã được dùng, kể cả biến thể ngừng kinh doanh.');
                if (ds.some(d => d.ma_san_pham === ma_sp && d.ma_mau === du_lieu.ma_mau && d.ma_kich_thuoc === du_lieu.ma_kich_thuoc)) throw new Error('Tổ hợp màu và kích thước đã có; hãy sửa hoặc khôi phục biến thể đó.');
            }
            const kq = await goi_api('/bien-the' + (ban_goc ? '/' + ban_goc.ma_bien_the : ''),{phuong_thuc:ban_goc ? 'PATCH' : 'POST',du_lieu});
            if (!Number.isInteger(kq?.ma_bien_the) || kq.ma_san_pham !== ma_sp || (ban_goc && kq.ma_bien_the !== ban_goc.ma_bien_the)) { can_doc = true; throw new Error('Phản hồi lưu chưa rõ kết quả.'); }
            hop.close(); const da_doc = await tai_lai(); bao_tin('Đã lưu biến thể #' + kq.ma_bien_the + '.' + (da_doc ? '' : ' Chưa đọc lại đủ dữ liệu, hãy làm mới; không gửi lưu lại.'),!da_doc);
        } catch (loi) { can_doc ||= loi.ma === 0 || loi.ma >= 500; muc('bt-loi').textContent = loi.message + (can_doc ? ' Cần đọc lại dữ liệu trước khi gửi tiếp.' : ''); }
        finally { dang_ghi = false; khoa(false,can_doc); cap_nhat(); }
    }
    async function gui_trang_thai() {
        if (dang_ghi || !duoc_ghi() || !ban_tt) return;
        const dich = !ban_tt.trang_thai; dang_ghi = true; khoa(true); cap_nhat(); let can_doc = false;
        try {
            const ds = await doc_cac_bien_the(), moi = ds.find(d => d.ma_bien_the === ban_tt.ma_bien_the);
            if (!moi || moi.trang_thai !== ban_tt.trang_thai || moi.ngay_cap_nhat !== ban_tt.ngay_cap_nhat) { can_doc = true; throw new Error('Biến thể đã thay đổi. Hãy đóng hộp thoại và làm mới.'); }
            const kq = await goi_api('/bien-the/' + ban_tt.ma_bien_the + '/trang-thai',{phuong_thuc:'PATCH',du_lieu:{trang_thai:dich}});
            if (kq?.ma_bien_the !== ban_tt.ma_bien_the || kq.trang_thai !== dich) { can_doc = true; throw new Error('Phản hồi trạng thái chưa rõ kết quả.'); }
            hop_tt.close(); const da_doc = await tai_lai(); bao_tin('Đã ' + (dich ? 'khôi phục' : 'ngừng') + ' kinh doanh biến thể.' + (da_doc ? '' : ' Chưa đọc lại đủ dữ liệu, hãy làm mới.'),!da_doc);
        } catch (loi) { can_doc ||= loi.ma === 0 || loi.ma >= 500; muc('bt-loi-tt').textContent = loi.message + (can_doc ? ' Cần đọc lại dữ liệu trước khi gửi tiếp.' : ''); }
        finally { dang_ghi = false; khoa(false,can_doc); cap_nhat(); }
    }
    muc('bt-form').onsubmit = gui_form; muc('bt-gui-tt').onclick = gui_trang_thai;
    muc('bt-dong').onclick = () => { if (!dang_ghi) hop.close(); }; muc('bt-dong-tt').onclick = () => { if (!dang_ghi) hop_tt.close(); };
    for (const h of [hop,hop_tt]) h.addEventListener('cancel',e => { if (dang_ghi) e.preventDefault(); });
    return {mo_them,mo_sua,mo_trang_thai, dang_mo:() => hop.open || hop_tt.open};
}

// API hiện có nhận từng biến thể. Giữ kết quả từng dòng, không gửi lại dòng đã có.
export function tao_bien_the_hang_loat({lay_du_lieu, duoc_ghi, khoa, tai_lai, bao_tin}) {
    const hop = document.createElement('dialog'); hop.id = 'bt-hop-hang-loat';
    hop.setAttribute('aria-labelledby','bt-hl-tieu-de');
    hop.innerHTML = `<h2 id="bt-hl-tieu-de">Tạo nhiều biến thể</h2><p id="bt-hl-san-pham"></p>
        <div class="bt-hl-luoi"><label>Màu sắc đang hiện<select id="bt-hl-mau" class="o-nhap" multiple size="6"></select></label>
        <label>Kích thước đang hiện<select id="bt-hl-co" class="o-nhap" multiple size="6"></select></label>
        <label>Tiền tố SKU<input id="bt-hl-tien-to" class="o-nhap" maxlength="60" placeholder="Ví dụ: CT"></label>
        <label>Giá bán ban đầu (₫)<input id="bt-hl-gia" class="o-nhap" inputmode="decimal"></label>
        <label>Tồn kho ban đầu<input id="bt-hl-ton" class="o-nhap" type="number" min="0" max="2147483647" step="1" value="0"></label></div>
        <p class="sp-ghi-chu">Giữ Ctrl/Command để chọn nhiều mục. SKU gợi ý dùng tiền tố và mã sản phẩm/màu/cỡ thật; có thể sửa từng SKU ở bảng trước khi tạo. Tổ hợp đã có, gồm ngừng kinh doanh, sẽ được bỏ qua.</p>
        <div class="hang"><button id="bt-hl-xem" class="nut nut-vien" type="button">Xem trước biến thể</button><button id="bt-hl-chon-lai" class="nut nut-vien" type="button">Chọn lại màu/cỡ/giá</button></div>
        <div id="bt-hl-bang" class="qt-vung-danh-sach" tabindex="0"></div>
        <p class="sp-ghi-chu">Biến thể mới mặc định đang kinh doanh theo API. Cả lô không nguyên tử; lỗi giữa chừng giữ các dòng đã tạo. Không tự ghi đè giá/tồn hoặc khôi phục dòng đã có.</p>
        <p id="bt-hl-loi" role="alert"></p><p id="bt-hl-ket-qua" role="status"></p>
        <div class="hang"><button id="bt-hl-dong" class="nut nut-vien" type="button">Đóng</button><button id="bt-hl-gui" class="nut nut-chinh" type="button">Tạo các dòng còn thiếu</button></div>`;
    document.body.append(hop);
    const muc = function(id) { return document.getElementById(id); };
    let ma_sp = null, cac_dong = [], dang_ghi = false;
    function cap_nhat() {
        for (const o of hop.querySelectorAll('input,select,button')) o.disabled = dang_ghi;
        for (const o of hop.querySelectorAll('.bt-hl-luoi input,.bt-hl-luoi select')) o.disabled = dang_ghi || cac_dong.length > 0;
        for (const d of cac_dong) d.o_sku.disabled = dang_ghi || d.da_co || !!d.ma_bien_the || d.chua_ro;
        muc('bt-hl-gui').disabled = dang_ghi || !duoc_ghi() || !cac_dong.some(function(d) { return !d.da_co && !d.ma_bien_the; });
        muc('bt-hl-gui').textContent = dang_ghi ? 'Đang xử lý…' : 'Tạo các dòng còn thiếu';
        hop.setAttribute('aria-busy',String(dang_ghi));
    }
    function mo(ma) {
        if (!duoc_ghi()) return;
        const ds = lay_du_lieu(), sp = ds.san_pham.find(function(d) { return d.ma_san_pham === ma; });
        if (!sp?.trang_thai) { bao_tin('Mở kinh doanh sản phẩm trước khi tạo biến thể theo API hiện tại.',true); return; }
        ma_sp = ma; cac_dong = [];
        muc('bt-hl-san-pham').textContent = sp.ten_san_pham + ' · #' + ma;
        for (const [id,ds_dm,khoa_ma,khoa_ten] of [['bt-hl-mau',ds.mau_sac,'ma_mau','ten_mau'],['bt-hl-co',ds.kich_thuoc,'ma_kich_thuoc','ten_kich_thuoc']]) {
            muc(id).replaceChildren();
            for (const d of ds_dm) if (d.trang_thai) muc(id).add(new Option(d[khoa_ten],d[khoa_ma]));
        }
        for (const id of ['bt-hl-tien-to','bt-hl-gia','bt-hl-loi','bt-hl-ket-qua']) {
            if (muc(id).tagName === 'INPUT') muc(id).value = ''; else muc(id).textContent = '';
        }
        muc('bt-hl-ton').value = '0'; muc('bt-hl-bang').replaceChildren(); cap_nhat(); hop.showModal();
    }
    function danh_dau_co(d, cu) {
        d.da_co = true;
        d.trang_thai.textContent = 'Đã có #' + cu.ma_bien_the + (cu.trang_thai ? ' · đang kinh doanh' : ' · ngừng kinh doanh') + ' · giữ nguyên dữ liệu';
    }
    async function xem_truoc() {
        if (dang_ghi || !duoc_ghi()) return;
        let gia, ton, tien_to, cac_mau, cac_co;
        try {
            gia = tien_chuan(muc('bt-hl-gia').value); ton = ton_chuan(muc('bt-hl-ton').value);
            tien_to = muc('bt-hl-tien-to').value.trim();
            if (!/^[A-Za-z0-9._-]{1,60}$/.test(tien_to)) throw new Error('Tiền tố SKU cần 1–60 ký tự chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.');
            cac_mau = [...muc('bt-hl-mau').selectedOptions]; cac_co = [...muc('bt-hl-co').selectedOptions];
            if (!cac_mau.length || !cac_co.length) throw new Error('Chọn ít nhất một màu và một kích thước.');
            if (cac_dong.some(function(d) { return d.ma_bien_the || d.chua_ro; }) && !window.confirm('Đọc lại tổ hợp để tạo bảng mới? Các dòng đã tạo vẫn được giữ, kết quả chưa rõ sẽ được đối chiếu từ server.')) return;
        } catch (loi) { muc('bt-hl-loi').textContent = loi.message; return; }
        dang_ghi = true; khoa(true); cap_nhat();
        try {
            const ds = await doc_cac_bien_the(); cac_dong = [];
            const bang = document.createElement('table'), dau = document.createElement('thead'), than = document.createElement('tbody');
            const hang = document.createElement('tr');
            for (const chu of ['Màu / cỡ','SKU','Giá bán','Tồn ban đầu','Kết quả']) { const o = document.createElement('th'); o.textContent = chu; o.scope = 'col'; hang.append(o); }
            dau.append(hang); bang.append(dau,than);
            for (const mau of cac_mau) for (const co of cac_co) {
                const d = {ma_mau:Number(mau.value),ma_kich_thuoc:Number(co.value),gia_ban:gia,so_luong_ton:ton,da_co:false,chua_ro:false};
                const hang = document.createElement('tr');
                const nhan = document.createElement('td'); nhan.textContent = mau.textContent + ' / ' + co.textContent;
                const sku = document.createElement('td'); d.o_sku = document.createElement('input'); d.o_sku.className = 'o-nhap'; d.o_sku.maxLength = 100;
                d.o_sku.setAttribute('aria-label','SKU ' + nhan.textContent); d.o_sku.value = tien_to + '-' + ma_sp + '-' + d.ma_mau + '-' + d.ma_kich_thuoc; sku.append(d.o_sku);
                const o_gia = document.createElement('td'); o_gia.textContent = gia;
                const o_ton = document.createElement('td'); o_ton.textContent = String(ton);
                d.trang_thai = document.createElement('td'); d.trang_thai.textContent = 'Chưa tạo';
                const cu = ds.find(function(b) { return b.ma_san_pham === ma_sp && b.ma_mau === d.ma_mau && b.ma_kich_thuoc === d.ma_kich_thuoc; });
                if (cu) { d.o_sku.value = cu.ma_sku; danh_dau_co(d,cu); }
                hang.append(nhan,sku,o_gia,o_ton,d.trang_thai); than.append(hang); cac_dong.push(d);
            }
            muc('bt-hl-bang').replaceChildren(bang); muc('bt-hl-loi').textContent = '';
            muc('bt-hl-ket-qua').textContent = cac_dong.length + ' tổ hợp; ' + cac_dong.filter(function(d) { return d.da_co; }).length + ' đã có, không tạo lại.';
        } catch (loi) { muc('bt-hl-loi').textContent = loi.message; }
        finally { dang_ghi = false; khoa(false); cap_nhat(); }
    }
    async function gui() {
        if (dang_ghi || !duoc_ghi() || !cac_dong.length) return;
        dang_ghi = true; khoa(true); cap_nhat(); muc('bt-hl-loi').textContent = '';
        let co_loi = false;
        try {
            const ds = await doc_cac_bien_the(), sku_da_dung = new Set();
            for (const d of cac_dong) {
                if (d.da_co || d.ma_bien_the) continue;
                // Đối chiếu cả dòng mất phản hồi trước đó, không cộng tồn hoặc cập nhật dòng đã có.
                const cu = ds.find(function(b) { return b.ma_san_pham === ma_sp && b.ma_mau === d.ma_mau && b.ma_kich_thuoc === d.ma_kich_thuoc; });
                if (cu) { danh_dau_co(d,cu); continue; }
                const sku = d.o_sku.value.trim(), khoa_sku = sku.toLowerCase();
                if (!/^[A-Za-z0-9._-]{1,100}$/.test(sku)) throw new Error('Kiểm tra SKU: 1–100 ký tự không dấu, số, dấu chấm/gạch ngang/gạch dưới.');
                if (sku_da_dung.has(khoa_sku) || ds.some(function(b) { return b.ma_sku.toLowerCase() === khoa_sku; })) throw new Error('SKU đã trùng: ' + sku);
                sku_da_dung.add(khoa_sku);
            }
            for (const d of cac_dong) {
                if (d.da_co || d.ma_bien_the) continue;
                d.trang_thai.textContent = 'Đang tạo…'; d.chua_ro = true;
                try {
                    const kq = await goi_api('/bien-the',{phuong_thuc:'POST',du_lieu:{ma_san_pham:ma_sp,ma_mau:d.ma_mau,ma_kich_thuoc:d.ma_kich_thuoc,ma_sku:d.o_sku.value.trim(),gia_ban:d.gia_ban,so_luong_ton:d.so_luong_ton}});
                    if (!Number.isInteger(kq?.ma_bien_the) || kq.ma_san_pham !== ma_sp || kq.ma_mau !== d.ma_mau || kq.ma_kich_thuoc !== d.ma_kich_thuoc || kq.ma_sku !== d.o_sku.value.trim() || tien_chuan(kq.gia_ban) !== d.gia_ban || kq.so_luong_ton !== d.so_luong_ton || kq.trang_thai !== true) throw new Error('Phản hồi tạo biến thể chưa đúng cấu trúc hoặc giá/tồn/trạng thái đã thay đổi. Cần đối chiếu.');
                    d.ma_bien_the = kq.ma_bien_the; d.chua_ro = false; d.trang_thai.textContent = 'Đã tạo #' + kq.ma_bien_the;
                } catch (loi) {
                    if (loi.ma >= 400 && loi.ma < 500) d.chua_ro = false;
                    d.trang_thai.textContent = loi.message; throw loi;
                }
            }
        } catch (loi) { co_loi = true; muc('bt-hl-loi').textContent = loi.message + ' Chưa tạo đủ lô. Các dòng thành công được giữ; lần gửi tiếp sẽ đọc đối chiếu trước khi tạo phần còn lại.'; }
        finally {
            const da_doc = await tai_lai();
            if (!da_doc) { co_loi = true; muc('bt-hl-loi').textContent += ' Chưa đọc lại đủ dữ liệu. Đóng và làm mới trước khi gửi tiếp.'; }
            const chu = 'Đã tạo ' + cac_dong.filter(function(d) { return d.ma_bien_the; }).length + ' dòng; bỏ qua ' + cac_dong.filter(function(d) { return d.da_co; }).length + ' tổ hợp đã có; còn ' + cac_dong.filter(function(d) { return !d.da_co && !d.ma_bien_the; }).length + ' dòng chưa xác nhận.';
            muc('bt-hl-ket-qua').textContent = chu; bao_tin(chu + (co_loi ? ' Chưa hoàn tất lô.' : ''),co_loi);
            dang_ghi = false; khoa(false); cap_nhat();
        }
    }
    muc('bt-hl-xem').onclick = xem_truoc; muc('bt-hl-gui').onclick = gui;
    muc('bt-hl-chon-lai').onclick = function() {
        if (dang_ghi) return;
        if (cac_dong.some(function(d) { return d.ma_bien_the || d.chua_ro; }) && !window.confirm('Bỏ bảng nháp để chọn lại? Dòng đã tạo vẫn được giữ; cần đọc lại dữ liệu khi xem trước lô mới.')) return;
        cac_dong = []; muc('bt-hl-bang').replaceChildren(); muc('bt-hl-loi').textContent = ''; muc('bt-hl-ket-qua').textContent = 'Chọn lại thông số rồi nhấn Xem trước.'; cap_nhat();
    };
    muc('bt-hl-dong').onclick = function() { if (!dang_ghi) hop.close(); };
    hop.addEventListener('cancel',function(e) { if (dang_ghi) e.preventDefault(); });
    return {mo, dang_mo:function() { return hop.open; }};
}
