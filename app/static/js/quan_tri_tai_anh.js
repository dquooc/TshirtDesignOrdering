import {goi_api} from './api.js';
import {phan_tu, hien_anh, dia_chi_anh} from './san_pham.js';

// Dùng chung cho form sản phẩm và trang cấu hình ảnh/vùng in.
export function tao_tai_anh_san_pham(vung) {
    let cac_tep = [], dang_khoa = false, dang_doc = false, loi_doc = '', loi_chon = '', anh_cu = [];
    let cac_bien_the = [], cac_mau = [], cac_co = [], luot_mo = 0, da_xac_nhan = false;
    const nhom_chinh = 'anh-chinh-' + crypto.randomUUID();
    vung.classList.add('ta-len');
    vung.innerHTML = `<h3>Ảnh từ máy tính</h3>
        <p>JPG, JPEG, PNG, WEBP · tối đa 5MB/ảnh · ảnh tĩnh.</p>
        <label class="ta-chon">Chọn nhiều ảnh hoặc kéo thả vào đây
            <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp">
        </label>
        <p class="ta-huong-dan">Studio chỉ cần một bộ ảnh áo trắng cho bốn góc, chọn Ảnh dùng chung để các màu và size cùng sử dụng. Bật Tự động xóa nền để giữ áo và tạo PNG trong suốt; ảnh đại diện có thể giữ nền. Xem ảnh kết quả sau khi tải lên, kiểm tra mép áo trước khi dùng.</p>
        <div class="ta-tep"></div><p class="ta-loi" role="alert"></p>
        <button class="nut nut-vien ta-bo-loi" type="button" hidden>Bỏ các tệp không hợp lệ vừa chọn</button>
        <p class="ta-tin" role="status" aria-live="polite"></p>
        <details><summary>Ảnh đã lưu của sản phẩm</summary><div class="ta-anh-cu"></div></details>`;
    const o_tep = vung.querySelector('input[type=file]'), cho_tep = vung.querySelector('.ta-tep');
    const tin = vung.querySelector('.ta-tin'), cho_cu = vung.querySelector('.ta-anh-cu');
    const cho_loi = vung.querySelector('.ta-loi'), nut_bo_loi = vung.querySelector('.ta-bo-loi');

    function khoa(gia_tri) {
        dang_khoa = gia_tri;
        for (const o of vung.querySelectorAll('input,select,button')) o.disabled = gia_tri || dang_doc;
        for (const d of cac_tep) {
            // Mất phản hồi: giữ nguyên nội dung và mã lượt tải để gửi lại an toàn.
            if (d.da_gui || d.da_luu) for (const o of d.hang.querySelectorAll('input,select')) o.disabled = true;
            d.nut_bo.disabled = gia_tri || dang_doc;
        }
        vung.setAttribute('aria-busy', String(gia_tri || dang_doc));
    }
    function thong_bao() {
        cho_loi.textContent = loi_chon; nut_bo_loi.hidden = !loi_chon;
        const da_luu = cac_tep.filter(function(d) { return d.da_luu; }).length;
        tin.textContent = loi_doc || (dang_doc ? 'Đang đọc ảnh đã lưu…' : cac_tep.length ? da_luu + '/' + cac_tep.length + ' ảnh đã tải. Chỉ ảnh chưa thành công được gửi ở lần lưu tiếp theo.' : 'Chưa chọn tệp mới.');
    }
    function chon_nhan(chu, o) {
        const nhan = phan_tu('label', '', chu);
        nhan.append(o);
        return nhan;
    }
    function bo_tep(d) {
        if (dang_khoa || dang_doc) return;
        if (d.da_gui && !d.da_luu && !window.confirm('Chưa xác định được ảnh đã lưu hay chưa. Bỏ khỏi hàng đợi và kiểm tra ảnh đã lưu trước khi tải lại?')) return;
        URL.revokeObjectURL(d.url);
        cac_tep = cac_tep.filter(function(t) { return t !== d; });
        d.hang.remove(); da_xac_nhan = false; thong_bao();
    }
    function them_tep(ds) {
        if (dang_khoa || dang_doc || loi_doc) return;
        let thong_diep = '';
        for (const tep of ds) {
            if (!/\.(jpe?g|png|webp)$/i.test(tep.name) || !tep.size || tep.size > 5 * 1024 * 1024) {
                loi_chon += tep.name + ': cần ảnh JPG/PNG/WEBP từ 1 byte đến 5MB. '; continue;
            }
            if (cac_tep.some(function(d) { return d.tep.name === tep.name && d.tep.size === tep.size && d.tep.lastModified === tep.lastModified; })) {
                thong_diep += tep.name + ': đã có trong hàng đợi. '; continue;
            }
            const d = {tep, ma_luot:crypto.randomUUID(), url:URL.createObjectURL(tep), da_luu:false, da_gui:false, san_sang:false};
            d.hang = phan_tu('article', 'ta-dong');
            const anh = document.createElement('img'); anh.alt = 'Xem trước ' + tep.name;
            d.anh = anh;
            anh.onload = function() {
                d.san_sang = anh.naturalWidth * anh.naturalHeight <= 25000000;
                d.tinh_trang.textContent = d.san_sang ? 'Sẵn sàng · ' + anh.naturalWidth + ' × ' + anh.naturalHeight + ' px' : 'Ảnh vượt 25 triệu điểm ảnh. Hãy bỏ tệp này.';
            };
            anh.onerror = function() { d.san_sang = false; d.tinh_trang.textContent = 'Không xem trước được ảnh. Hãy bỏ tệp này.'; };
            const thong_tin = phan_tu('div', 'ta-thong-tin');
            thong_tin.append(phan_tu('strong', '', tep.name));
            d.goc = document.createElement('select'); d.goc.className = 'o-nhap';
            for (const [ma, chu] of [['mat_truoc','Mặt trước'],['mat_sau','Mặt sau'],['tay_trai','Tay trái'],['tay_phai','Tay phải']]) d.goc.add(new Option(chu, ma));
            d.mau = document.createElement('select'); d.mau.className = 'o-nhap'; d.mau.add(new Option('Ảnh dùng chung', ''));
            const cac_ma = new Set(cac_bien_the.map(function(b) { return b.ma_mau; }));
            for (const ma of cac_ma) d.mau.add(new Option(cac_mau.find(function(m) { return m.ma_mau === ma; })?.ten_mau || 'Màu #' + ma, ma));
            d.bien_the = document.createElement('select'); d.bien_the.className = 'o-nhap';
            function doi_mau() {
                d.bien_the.replaceChildren(new Option('Dùng chung sản phẩm', ''));
                if (d.mau.value) {
                    d.bien_the.replaceChildren(new Option('Chọn biến thể / cỡ', ''));
                    for (const b of cac_bien_the) if (b.ma_mau === Number(d.mau.value)) {
                        const co = cac_co.find(function(c) { return c.ma_kich_thuoc === b.ma_kich_thuoc; });
                        d.bien_the.add(new Option((co?.ten_kich_thuoc || 'Cỡ #' + b.ma_kich_thuoc) + ' · ' + b.ma_sku + (b.trang_thai ? '' : ' (ngừng bán)'), b.ma_bien_the));
                    }
                }
            }
            d.mau.onchange = doi_mau; doi_mau();
            d.chinh = document.createElement('input'); d.chinh.type = 'radio'; d.chinh.name = nhom_chinh;
            d.xoa_nen = document.createElement('input'); d.xoa_nen.type = 'checkbox'; d.xoa_nen.checked = true;
            d.xoa_nen.onchange = function() { d.da_chon_xoa_nen = true; };
            d.chinh.onchange = function() {
                da_xac_nhan = false;
                for (const t of cac_tep) {
                    if (!t.da_chon_xoa_nen && !t.da_gui && !t.da_luu) t.xoa_nen.checked = !t.chinh.checked;
                }
            };
            const luoi = phan_tu('div', 'ta-thuoc-tinh');
            luoi.append(chon_nhan('Góc nhìn', d.goc), chon_nhan('Màu sắc', d.mau), chon_nhan('Biến thể / kích thước', d.bien_the));
            d.tinh_trang = phan_tu('p', 'ta-tinh-trang', 'Đang đọc ảnh…'); d.tinh_trang.setAttribute('role','status');
            d.nut_bo = phan_tu('button', 'nut nut-vien', 'Bỏ khỏi hàng đợi'); d.nut_bo.type = 'button'; d.nut_bo.onclick = function() { bo_tep(d); };
            thong_tin.append(luoi, chon_nhan('Đặt làm ảnh đại diện ', d.chinh), chon_nhan('Tự động xóa nền ', d.xoa_nen), d.tinh_trang, d.nut_bo);
            d.hang.append(anh, thong_tin); cho_tep.append(d.hang); cac_tep.push(d); anh.src = d.url;
        }
        thong_bao(); if (thong_diep) tin.textContent = thong_diep;
    }
    async function mo(ma, bien_the, mau, co = []) {
        const luot = ++luot_mo;
        for (const d of cac_tep) URL.revokeObjectURL(d.url);
        cac_tep = []; anh_cu = []; loi_doc = ''; loi_chon = ''; da_xac_nhan = false; cho_tep.replaceChildren(); cho_cu.replaceChildren(); o_tep.value = '';
        cac_bien_the = bien_the.filter(function(b) { return b.ma_san_pham === ma; }); cac_mau = mau; cac_co = co;
        dang_doc = Boolean(ma); khoa(false); thong_bao();
        if (!ma) return;
        try {
            const ds = await goi_api('/san-pham/quan-tri/' + ma + '/hinh-anh');
            if (!Array.isArray(ds) || ds.some(function(a) { return a.ma_san_pham !== ma; })) throw new Error('Danh sách ảnh không đúng sản phẩm.');
            if (luot !== luot_mo) return;
            anh_cu = ds;
            for (const a of ds) {
                const khung = phan_tu('figure'), anh = phan_tu('div'); hien_anh(anh, a.duong_dan_anh, 'Ảnh #' + a.ma_hinh_anh);
                khung.append(anh, phan_tu('figcaption', '', '#' + a.ma_hinh_anh + ' · ' + a.loai_anh + (a.la_anh_chinh ? ' · Đại diện' : ''))); cho_cu.append(khung);
            }
            if (!ds.length) cho_cu.textContent = 'Chưa có ảnh đã lưu.';
            const lien = phan_tu('a', 'lien-ket', 'Sửa ảnh đã lưu tại Vùng thiết kế'); lien.href = '/trang/quan_tri/vung_thiet_ke.html?san_pham=' + ma; cho_cu.append(lien);
        } catch (loi) { if (luot === luot_mo) loi_doc = 'Chưa đọc được ảnh hiện tại: ' + loi.message + ' Hãy đóng và mở lại form.'; }
        finally { if (luot === luot_mo) { dang_doc = false; khoa(false); thong_bao(); } }
    }
    function kiem_tra() {
        if (dang_doc || loi_doc) throw new Error(loi_doc || 'Chờ đọc ảnh đã lưu.');
        if (loi_chon) throw new Error('Có tệp không hợp lệ. Hãy bỏ các tệp được báo lỗi trước khi lưu.');
        for (const d of cac_tep) if (!d.da_luu) {
            if (!d.san_sang) throw new Error('Ảnh chưa sẵn sàng: ' + d.tep.name);
            if (d.mau.value && !d.bien_the.value) throw new Error('Chọn biến thể cho ảnh màu riêng: ' + d.tep.name);
        }
        if (!da_xac_nhan && anh_cu.some(function(a) { return a.la_anh_chinh; }) && cac_tep.some(function(d) { return d.chinh.checked && !d.da_luu; })) {
            if (!window.confirm('Thay ảnh đại diện hiện tại bằng ảnh vừa chọn? Ảnh cũ vẫn được giữ.')) throw new Error('Chưa xác nhận thay ảnh đại diện.');
            da_xac_nhan = true;
        }
    }
    async function gui(ma) {
        kiem_tra(); khoa(true);
        try {
            for (const d of cac_tep) {
                if (d.da_luu) continue;
                const du_lieu = new FormData();
                du_lieu.append('tep', d.tep); du_lieu.append('ma_san_pham', ma); du_lieu.append('loai_anh', d.goc.value);
                if (d.bien_the.value) du_lieu.append('ma_bien_the', d.bien_the.value);
                du_lieu.append('la_anh_chinh', String(d.chinh.checked)); du_lieu.append('ma_luot_tai', d.ma_luot);
                du_lieu.append('tu_dong_xoa_nen', String(d.xoa_nen.checked));
                d.tinh_trang.textContent = d.xoa_nen.checked ? 'Đang tải và xử lý nền ảnh…' : 'Đang tải…'; d.da_gui = true;
                try {
                    const kq = await goi_api('/hinh-anh/tai-len', {phuong_thuc:'POST', du_lieu, thoi_gian_cho:180000});
                    if (!Number.isInteger(kq?.ma_hinh_anh) || kq.ma_san_pham !== ma || kq.loai_anh !== d.goc.value || kq.ma_bien_the !== (Number(d.bien_the.value) || null)) throw new Error('Phản hồi upload chưa đúng cấu trúc.');
                    d.da_luu = true; d.tinh_trang.textContent = 'Đã lưu ảnh #' + kq.ma_hinh_anh;
                    // Hiển thị tệp thật từ Backend sau xử lý, không tiếp tục xem tệp cũ trong máy.
                    d.anh.onload = function() {
                        d.tinh_trang.textContent = d.chinh.checked && !kq.la_anh_chinh
                            ? 'Ảnh đã lưu nhưng ảnh đại diện đã đổi ở nơi khác. Kiểm tra tại Vùng thiết kế.'
                            : 'Đã lưu ảnh #' + kq.ma_hinh_anh + ' · Đang xem ảnh kết quả.';
                    };
                    d.anh.onerror = function() { d.tinh_trang.textContent = 'Ảnh #' + kq.ma_hinh_anh + ' đã lưu nhưng chưa tải được xem trước. Kiểm tra ảnh đã lưu trước khi tải lại.'; };
                    d.anh.src = dia_chi_anh(kq.duong_dan_anh);
                    if (d.chinh.checked && !kq.la_anh_chinh) throw new Error('Ảnh đã lưu nhưng ảnh đại diện đã đổi ở nơi khác. Kiểm tra tại Vùng thiết kế.');
                } catch (loi) {
                    // Không tự gửi lại cả lô: các ảnh thành công giữ mã riêng, ảnh lỗi dùng lại mã lượt tải.
                    d.tinh_trang.textContent = loi.message;
                    if (loi.ma >= 400 && loi.ma < 500 && loi.ma !== 409) d.da_gui = false;
                    throw new Error('Chưa tải đủ ảnh: ' + d.tep.name + '. ' + loi.message + ' Sản phẩm và các ảnh đã lưu được giữ; bấm Lưu để gửi phần còn lại.');
                }
            }
        } finally { khoa(false); thong_bao(); }
    }
    nut_bo_loi.onclick = function() { if (!dang_khoa && !dang_doc) { loi_chon = ''; thong_bao(); } };
    o_tep.onchange = function() { them_tep(o_tep.files); o_tep.value = ''; };
    const cho_keo = vung.querySelector('.ta-chon');
    cho_keo.ondragover = function(e) { e.preventDefault(); if (!dang_khoa && !dang_doc) cho_keo.classList.add('ta-keo'); };
    cho_keo.ondragleave = function() { cho_keo.classList.remove('ta-keo'); };
    cho_keo.ondrop = function(e) { e.preventDefault(); cho_keo.classList.remove('ta-keo'); them_tep(e.dataTransfer.files); };
    return {mo, khoa, kiem_tra, gui, co_tep_cho:function() { return Boolean(loi_chon) || cac_tep.some(function(d) { return !d.da_luu; }); }};
}
