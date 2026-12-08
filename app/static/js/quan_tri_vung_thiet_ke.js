import {goi_api} from './api.js';
import {tao_tai_anh_san_pham} from './quan_tri_tai_anh.js';
import {trang_thai} from './giao_dien.js';
import {phan_tu, dia_chi_anh, tien_viet} from './san_pham.js';
import {khoi_tao_layout_quan_tri} from './quan_tri_layout.js';
import {doc_cac_bien_the, tien_chuan} from './quan_tri_bien_the.js';

// Cùng bộ điều khiển cho trang cấu hình cũ và hai tab trong chi tiết sản phẩm.
export function tao_quan_ly_anh_vung({nhung = false, khi_khoa = function() {}, khi_cap_nhat = function() {}, duoc_ghi_ngoai = function() { return true; }} = {}) {
    let khoa_da_bao = false;
    const ten_goc = {mat_truoc:'Mặt trước', mat_sau:'Mặt sau', tay_trai:'Tay trái', tay_phai:'Tay phải'};
    const ten_loai_anh = {...ten_goc, ben_hong:'Bên hông', chi_tiet:'Chi tiết', khac:'Khác'};
    const ten_vi_tri = {...ten_goc, nguc_trai:'Ngực trái', nguc_phai:'Ngực phải'};
    const truong_hinh_hoc = ['toa_do_x','toa_do_y','chieu_rong','chieu_cao'];
    const o_hinh_hoc = ['vi-x','vi-y','vi-rong','vi-cao'];
    let san_pham = [], bien_the = [], mau_sac = [], danh_sach_anh = null, danh_sach_vung = null;
    let ma_san_pham = null, dang_tai = false, dang_ghi = false, can_doi_chieu = false, da_xac_thuc = false;
    let luot_doc = 0, luot_xem = 0, luot_form = 0, luot_thu = 0;
    let anh_dang_sua = null, vung_dang_sua = null, anh_dai_dien = null, chi_sua_gia = false;
    const kich_thuoc_da_doc = new Map();
    const tai_anh = tao_tai_anh_san_pham(document.getElementById('vi-tai-anh'));

    function muc(id) { return document.getElementById(id); }
    function goc_cua_vung(vi_tri) {
        if (vi_tri === 'nguc_trai' || vi_tri === 'nguc_phai') return 'mat_truoc';
        return vi_tri;
    }
    function bao_tin(chu, loi = false) {
        muc('vi-thong-diep').textContent = chu;
        muc('vi-thong-diep').classList.toggle('loi', loi);
    }
    function duoc_ghi() {
        return da_xac_thuc && ma_san_pham && danh_sach_anh !== null && danh_sach_vung !== null && !dang_tai && !dang_ghi && !can_doi_chieu && duoc_ghi_ngoai();
    }
    function cap_nhat_nut() {
        if (khoa_da_bao !== dang_ghi) { khoa_da_bao = dang_ghi; khi_khoa(dang_ghi); }
        muc('vi-san-pham').disabled = dang_tai || dang_ghi;
        muc('vi-tim-san-pham').disabled = dang_tai || dang_ghi;
        muc('vi-lam-moi').disabled = dang_tai || dang_ghi;
        muc('vi-them-anh').disabled = !duoc_ghi();
        muc('vi-mo-tai-anh').disabled = !duoc_ghi();
        muc('vi-gui-tai-anh').disabled = !duoc_ghi();
        muc('vi-dong-tai-anh').disabled = dang_ghi;
        tai_anh.khoa(dang_ghi);
        muc('vi-gui-tai-anh').textContent = dang_ghi ? 'Đang tải ảnh…' : 'Lưu ảnh đã chọn';
        muc('vi-them-vung').disabled = !duoc_ghi();
        for (const nut of document.querySelectorAll('[data-vi-ghi]')) nut.disabled = !duoc_ghi();
        for (const id of ['vi-form-anh','vi-form-vung']) {
            for (const o of muc(id).querySelectorAll('input,select')) o.disabled = dang_ghi;
            muc(id).setAttribute('aria-busy', String(dang_ghi));
        }
        for (const id of ['vi-dong-anh','vi-dong-vung','vi-dong-chinh','vi-xem-thu-anh']) muc(id).disabled = dang_ghi;
        for (const id of ['vi-luu-anh','vi-luu-vung','vi-luu-chinh']) muc(id).disabled = !duoc_ghi();
        muc('vi-luu-anh').textContent = dang_ghi ? 'Đang lưu…' : 'Lưu ảnh';
        muc('vi-luu-vung').textContent = dang_ghi ? 'Đang lưu…' : 'Lưu vùng in';
        muc('vi-luu-chinh').textContent = dang_ghi ? 'Đang xử lý…' : 'Xác nhận';
    }
    function duong_dan_hop_le(chu) {
        const duong_dan = String(chu || '').trim();
        if (!duong_dan || duong_dan.length > 500) throw new Error('Đường dẫn ảnh phải có từ 1 đến 500 ký tự.');
        if (duong_dan.startsWith('//') || duong_dan.includes('\\')) throw new Error('Dùng đường dẫn web hợp lệ, không dùng đường dẫn máy tính.');
        if (/^[a-z][a-z0-9+.-]*:/i.test(duong_dan) && !/^https?:\/\//i.test(duong_dan)) throw new Error('Chỉ nhận đường dẫn tệp web hoặc URL HTTP(S).');
        const url = dia_chi_anh(duong_dan);
        if (!url) throw new Error('Đường dẫn ảnh không hợp lệ.');
        return url;
    }
    function doc_anh_thuc(duong_dan) {
        const url = duong_dan_hop_le(duong_dan);
        return new Promise(function(resolve, reject) {
            const anh = new Image();
            anh.referrerPolicy = 'no-referrer';
            const hen_gio = setTimeout(function() {
                anh.onload = null;
                anh.onerror = null;
                anh.src = '';
                reject(new Error('Ảnh tải quá lâu. Kiểm tra đường dẫn và thử lại.'));
            }, 15000);
            anh.onload = function() {
                clearTimeout(hen_gio);
                if (!anh.naturalWidth || !anh.naturalHeight) {
                    reject(new Error('Không đọc được kích thước ảnh.'));
                    return;
                }
                kich_thuoc_da_doc.set(url, {rong:anh.naturalWidth, cao:anh.naturalHeight});
                resolve(anh);
            };
            anh.onerror = function() {
                clearTimeout(hen_gio);
                reject(new Error('Không tải được ảnh thật. Kiểm tra tệp, URL và quyền truy cập.'));
            };
            anh.src = url;
        });
    }
    async function doc_anh_san_pham(ma) {
        const ds = await goi_api('/san-pham/quan-tri/' + ma + '/hinh-anh');
        if (!Array.isArray(ds)) throw new Error('Danh sách ảnh chưa đúng cấu trúc.');
        for (const anh of ds) {
            if (anh.ma_san_pham !== ma || !Number.isInteger(anh.ma_hinh_anh) || typeof anh.duong_dan_anh !== 'string' || typeof anh.la_anh_chinh !== 'boolean') throw new Error('Thông tin ảnh sản phẩm chưa đầy đủ.');
        }
        return ds;
    }
    async function doc_vung_san_pham(ma) {
        const ds = await goi_api('/san-pham/quan-tri/' + ma + '/vung-thiet-ke');
        if (!Array.isArray(ds)) throw new Error('Danh sách vùng chưa đúng cấu trúc.');
        for (const vung of ds) {
            if (vung.ma_san_pham !== ma || !Number.isInteger(vung.ma_vung_thiet_ke) || !Object.hasOwn(ten_vi_tri, vung.vi_tri)) throw new Error('Thông tin vùng in chưa đầy đủ.');
        }
        return ds;
    }
    function nhan_bien_the(ma) {
        if (ma === null) return 'Ảnh chung sản phẩm';
        const bt = bien_the.find(function(d) { return d.ma_bien_the === ma; });
        if (!bt) return 'Biến thể #' + ma;
        const mau = mau_sac.find(function(d) { return d.ma_mau === bt.ma_mau; });
        return (mau ? mau.ten_mau : 'Màu #' + bt.ma_mau) + ' · ' + bt.ma_sku + (bt.trang_thai ? '' : ' · ngừng bán');
    }
    function ve_chon_san_pham() {
        const tim = muc('vi-tim-san-pham').value.trim().toLocaleLowerCase('vi-VN');
        const chon = muc('vi-san-pham');
        chon.replaceChildren(new Option('Chọn sản phẩm', ''));
        for (const sp of san_pham) {
            const khop = (sp.ten_san_pham + ' ' + sp.ma_san_pham).toLocaleLowerCase('vi-VN').includes(tim);
            if (khop || sp.ma_san_pham === ma_san_pham) chon.add(new Option(sp.ten_san_pham + ' · #' + sp.ma_san_pham + (sp.trang_thai ? '' : ' · ngừng bán'), sp.ma_san_pham));
        }
        chon.value = ma_san_pham || '';
    }
    async function tai_cau_hinh() {
        const lan = ++luot_doc;
        luot_xem++;
        dang_tai = true;
        danh_sach_anh = null;
        danh_sach_vung = null;
        kich_thuoc_da_doc.clear();
        cap_nhat_nut();
        muc('vi-khung-xem').replaceChildren(phan_tu('p', '', 'Chưa tải ảnh đối chiếu.'));
        muc('vi-kich-thuoc-anh').textContent = '';
        if (!ma_san_pham) {
            muc('vi-thong-tin-san-pham').textContent = 'Chọn sản phẩm để đọc hình ảnh và vùng in.';
            for (const id of ['vi-danh-sach-anh','vi-danh-sach-vung']) muc(id).replaceChildren(phan_tu('p', 'vi-ghi-chu', 'Chưa chọn sản phẩm.'));
            dang_tai = false;
            cap_nhat_nut();
            return true;
        }
        const ma = ma_san_pham;
        for (const id of ['vi-danh-sach-anh','vi-danh-sach-vung']) {
            muc(id).setAttribute('aria-busy', 'true');
            trang_thai(muc(id), 'tai', 'Đang đọc cấu hình sản phẩm…');
        }
        try {
            const ket_qua = await Promise.allSettled([doc_anh_san_pham(ma), doc_vung_san_pham(ma)]);
            if (lan !== luot_doc) return false;
            const cac_loi = [];
            if (ket_qua[0].status === 'fulfilled') danh_sach_anh = ket_qua[0].value;
            else cac_loi.push(ket_qua[0].reason.message);
            if (ket_qua[1].status === 'fulfilled') danh_sach_vung = ket_qua[1].value;
            else cac_loi.push(ket_qua[1].reason.message);
            if (!cac_loi.length) can_doi_chieu = false;
            const sp = san_pham.find(function(d) { return d.ma_san_pham === ma; });
            muc('vi-thong-tin-san-pham').textContent = (sp ? sp.ten_san_pham : 'Sản phẩm #' + ma) + ' · ' + (danh_sach_anh === null ? 'chưa tải ảnh' : danh_sach_anh.length + ' ảnh') + ' · ' + (danh_sach_vung === null ? 'chưa tải vùng' : danh_sach_vung.length + ' vùng');
            const ghi_chu = [];
            if (!bien_the.some(function(b) { return b.ma_san_pham === ma && b.trang_thai; })) ghi_chu.push('Chưa có biến thể mở bán; tạo màu/size, giá và tồn ở tab Biến thể.');
            if (danh_sach_anh) {
                const thieu_anh = Object.keys(ten_goc).filter(function(g) { return !danh_sach_anh.some(function(a) { return a.loai_anh === g; }); });
                if (thieu_anh.length) ghi_chu.push('Thiếu ảnh góc: ' + thieu_anh.map(function(g) { return ten_goc[g]; }).join(', ') + '.');
                if (danh_sach_anh.some(function(a) { return a.ma_bien_the == null; })) ghi_chu.push('Bộ ảnh áo trắng dùng chung có thể mô phỏng mọi màu trong Studio khi nền đã trong suốt. Không cần tải ảnh lặp theo màu hoặc size.');
            }
            if (danh_sach_vung) {
                const thieu_vung = Object.keys(ten_vi_tri).filter(function(vt) { return !danh_sach_vung.some(function(v) { return v.vi_tri === vt; }); });
                if (thieu_vung.length) ghi_chu.push('Chưa cấu hình vùng: ' + thieu_vung.map(function(vt) { return ten_vi_tri[vt]; }).join(', ') + '.');
            }
            muc('vi-thong-tin-san-pham').textContent += ' ' + ghi_chu.join(' ');
            ve_danh_sach_anh();
            ve_danh_sach_vung();
            cap_nhat_anh_xem(false);
            if (!cac_loi.length) khi_cap_nhat(ma_san_pham);
            if (cac_loi.length) bao_tin('Chưa tải đủ cấu hình, tạm khóa ghi. ' + cac_loi.join(' '), true);
            return cac_loi.length === 0;
        } catch (loi) {
            if (lan === luot_doc) {
                can_doi_chieu = true;
                bao_tin('Chưa thể hiển thị đủ cấu hình. ' + loi.message, true);
            }
            return false;
        } finally {
            if (lan === luot_doc) {
                dang_tai = false;
                for (const id of ['vi-danh-sach-anh','vi-danh-sach-vung']) muc(id).setAttribute('aria-busy', 'false');
                cap_nhat_nut();
            }
        }
    }
    function tao_nut(chu, lam) {
        const nut = phan_tu('button', 'nut nut-vien', chu);
        nut.type = 'button';
        nut.dataset.viGhi = '';
        nut.onclick = lam;
        return nut;
    }
    function ve_danh_sach_anh() {
        const cho = muc('vi-danh-sach-anh');
        if (danh_sach_anh === null) {
            trang_thai(cho, 'loi', 'Chưa đọc được ảnh sản phẩm.', tai_cau_hinh);
            return;
        }
        cho.replaceChildren();
        let so_anh = 0;
        for (const anh of danh_sach_anh) {
            const goc = muc('vi-loc-goc').value;
            const mau = muc('vi-loc-mau').value;
            const bt = bien_the.find(function(d) { return d.ma_bien_the === anh.ma_bien_the; });
            if (goc && anh.loai_anh !== goc) continue;
            if (mau === 'chung' && anh.ma_bien_the !== null) continue;
            if (mau && mau !== 'chung' && (!bt || bt.ma_mau !== Number(mau))) continue;
            so_anh++;
            const the = phan_tu('article', 'vi-the-anh');
            const khung = phan_tu('div', 'vi-anh-nho');
            try {
                const img = document.createElement('img');
                img.alt = (ten_loai_anh[anh.loai_anh] || anh.loai_anh) + ' · ' + nhan_bien_the(anh.ma_bien_the);
                img.loading = 'lazy';
                img.referrerPolicy = 'no-referrer';
                img.onerror = function() { khung.replaceChildren(phan_tu('span', '', 'Không tải được ảnh.')); };
                img.src = duong_dan_hop_le(anh.duong_dan_anh);
                khung.append(img);
            } catch { khung.textContent = 'Đường dẫn ảnh chưa hợp lệ.'; }
            const nd = phan_tu('div', 'vi-the-noi-dung');
            nd.append(phan_tu('h3', '', '#' + anh.ma_hinh_anh + ' · ' + (ten_loai_anh[anh.loai_anh] || anh.loai_anh)));
            if (anh.la_anh_chinh) nd.append(phan_tu('span', 'nhan', 'Ảnh đại diện'));
            nd.append(phan_tu('p', '', nhan_bien_the(anh.ma_bien_the)), phan_tu('p', '', anh.duong_dan_anh));
            const hang = phan_tu('div', 'hang');
            hang.append(tao_nut('Sửa / xem trước', function() { mo_form_anh(anh); }));
            if (!anh.la_anh_chinh) hang.append(tao_nut('Đặt đại diện', function() { mo_anh_dai_dien(anh); }));
            nd.append(hang);
            the.append(khung, nd);
            cho.append(the);
        }
        if (!so_anh) trang_thai(cho, 'rong', 'Chưa có ảnh trong nhóm này. Thêm đường dẫn ảnh áo thực tế để cấu hình.');
        cap_nhat_nut();
    }
    function ve_danh_sach_vung() {
        const cho = muc('vi-danh-sach-vung');
        if (danh_sach_vung === null) { trang_thai(cho, 'loi', 'Chưa đọc được vùng thiết kế.', tai_cau_hinh); return; }
        if (!danh_sach_vung.length) { trang_thai(cho, 'rong', 'Sản phẩm chưa có vùng thiết kế.'); return; }
        const bang = document.createElement('table');
        bang.append(phan_tu('caption', 'qt-caption', 'Vị trí, tọa độ pixel và giá in hiện tại'));
        const dau = document.createElement('thead'), dong_dau = document.createElement('tr');
        for (const chu of ['Mã / vị trí','X / Y (px)','Rộng × Cao (px)','Giá in / áo','Thao tác']) {
            const o = phan_tu('th', '', chu); o.scope = 'col'; dong_dau.append(o);
        }
        dau.append(dong_dau);
        const than = document.createElement('tbody');
        for (const vung of danh_sach_vung) {
            const dong = document.createElement('tr');
            const gia = phan_tu('td', '', vung.gia_in === null ? 'Chưa cấu hình' : tien_viet(vung.gia_in));
            if (vung.gia_in === null) gia.className = 'vi-chua-gia';
            const tac_vu = document.createElement('td'), hang = phan_tu('div', 'vi-tac-vu');
            hang.append(tao_nut('Sửa vùng', function() { mo_form_vung(vung, false); }), tao_nut('Sửa giá', function() { mo_form_vung(vung, true); }));
            tac_vu.append(hang);
            dong.append(phan_tu('td', '', '#' + vung.ma_vung_thiet_ke + ' · ' + ten_vi_tri[vung.vi_tri]), phan_tu('td', '', vung.toa_do_x + ' / ' + vung.toa_do_y), phan_tu('td', '', vung.chieu_rong + ' × ' + vung.chieu_cao), gia, tac_vu);
            than.append(dong);
        }
        bang.append(dau, than); cho.replaceChildren(bang); cap_nhat_nut();
    }
    function cap_nhat_anh_xem(trong_form) {
        const chon = muc(trong_form ? 'vi-anh-form' : 'vi-anh-xem');
        const goc = trong_form ? goc_cua_vung(muc('vi-vi-tri').value) : muc('vi-goc-xem').value;
        const ma_cu = chon.value;
        chon.replaceChildren(new Option('Chọn ảnh cùng góc', ''));
        for (const anh of danh_sach_anh || []) {
            if (anh.loai_anh === goc) chon.add(new Option('#' + anh.ma_hinh_anh + ' · ' + nhan_bien_the(anh.ma_bien_the), anh.ma_hinh_anh));
        }
        if ([...chon.options].some(function(o) { return o.value === ma_cu && ma_cu !== ''; })) chon.value = ma_cu;
        else if (chon.options.length > 1) chon.selectedIndex = 1;
        ve_anh_va_vung(trong_form);
    }
    function vung_tu_form() {
        return {vi_tri:muc('vi-vi-tri').value, toa_do_x:muc('vi-x').value, toa_do_y:muc('vi-y').value, chieu_rong:muc('vi-rong').value, chieu_cao:muc('vi-cao').value};
    }
    function ve_cac_khung(boc, anh, ds, la_form) {
        const rong = anh.naturalWidth, cao = anh.naturalHeight;
        let so_loi = 0;
        for (const vung of ds) {
            const x = Number(vung.toa_do_x), y = Number(vung.toa_do_y), w = Number(vung.chieu_rong), h = Number(vung.chieu_cao);
            if (![x,y,w,h].every(Number.isFinite) || x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > rong || y + h > cao) { so_loi++; continue; }
            const khung = phan_tu('div', 'vi-vung');
            khung.style.left = x / rong * 100 + '%'; khung.style.top = y / cao * 100 + '%';
            khung.style.width = w / rong * 100 + '%'; khung.style.height = h / cao * 100 + '%';
            khung.append(phan_tu('span', '', (la_form ? 'Nháp' : '#' + vung.ma_vung_thiet_ke) + ' · ' + ten_vi_tri[vung.vi_tri]));
            boc.append(khung);
        }
        return so_loi;
    }
    async function ve_anh_va_vung(trong_form) {
        let lan;
        if (trong_form) lan = ++luot_form;
        else lan = ++luot_xem;
        const cho = muc(trong_form ? 'vi-khung-form' : 'vi-khung-xem');
        const thong_tin = muc(trong_form ? 'vi-kich-thuoc-form' : 'vi-kich-thuoc-anh');
        const ma = Number(muc(trong_form ? 'vi-anh-form' : 'vi-anh-xem').value);
        const ban_anh = (danh_sach_anh || []).find(function(a) { return a.ma_hinh_anh === ma; });
        cho.replaceChildren(phan_tu('p', '', 'Đang tải ảnh thật…'));
        thong_tin.textContent = '';
        if (!ban_anh) { cho.replaceChildren(phan_tu('p', '', 'Chưa có ảnh áo thật của góc này. Hãy bổ sung ảnh, không dùng ảnh phụ hoặc góc khác thay thế.')); return; }
        try {
            const anh = await doc_anh_thuc(ban_anh.duong_dan_anh);
            if (trong_form && lan !== luot_form || !trong_form && lan !== luot_xem) return;
            anh.alt = 'Ảnh áo thật ' + (ten_goc[ban_anh.loai_anh] || ban_anh.loai_anh);
            const boc = phan_tu('div', 'vi-anh-goc'), cac_khung = phan_tu('div', 'vi-cac-khung');
            const ds = [];
            if (trong_form) ds.push(vung_tu_form());
            else for (const vung of danh_sach_vung || []) if (goc_cua_vung(vung.vi_tri) === ban_anh.loai_anh) ds.push(vung);
            const so_loi = ve_cac_khung(cac_khung, anh, ds, trong_form);
            boc.append(anh, cac_khung); cho.replaceChildren(boc);
            thong_tin.textContent = anh.naturalWidth + ' × ' + anh.naturalHeight + ' px ảnh gốc.' + (so_loi ? ' Có ' + so_loi + ' vùng chưa hợp lệ hoặc vượt ảnh nên chưa vẽ; không tự sửa dữ liệu.' : ' Khung xanh chỉ là chỉ dẫn vùng in.');
        } catch (loi) {
            if (trong_form && lan !== luot_form || !trong_form && lan !== luot_xem) return;
            cho.replaceChildren(phan_tu('p', '', loi.message));
        }
    }
    function mo_form_anh(anh = null) {
        if (!duoc_ghi()) return;
        anh_dang_sua = anh;
        muc('vi-tieu-de-anh').textContent = anh ? 'Sửa ảnh #' + anh.ma_hinh_anh : 'Thêm ảnh sản phẩm';
        muc('vi-duong-dan').value = anh ? anh.duong_dan_anh : '';
        muc('vi-loai-anh').value = anh ? anh.loai_anh : 'mat_truoc';
        const chon = muc('vi-bien-the');
        chon.replaceChildren(new Option('Ảnh chung sản phẩm', ''));
        for (const bt of bien_the) if (bt.ma_san_pham === ma_san_pham) chon.add(new Option(nhan_bien_the(bt.ma_bien_the), bt.ma_bien_the));
        if (anh && anh.ma_bien_the !== null && !bien_the.some(function(b) { return b.ma_bien_the === anh.ma_bien_the; })) chon.add(new Option('Biến thể #' + anh.ma_bien_the, anh.ma_bien_the));
        chon.value = anh && anh.ma_bien_the !== null ? anh.ma_bien_the : '';
        muc('vi-loi-anh').textContent = ''; muc('vi-xem-thu').replaceChildren();
        muc('vi-hop-anh').showModal(); cap_nhat_nut();
        if (anh) xem_thu_anh();
    }
    async function xem_thu_anh() {
        const lan = ++luot_thu;
        muc('vi-xem-thu').textContent = 'Đang đọc ảnh…';
        try {
            const anh = await doc_anh_thuc(muc('vi-duong-dan').value);
            if (lan !== luot_thu) return;
            anh.alt = 'Xem trước ảnh sẽ lưu';
            muc('vi-xem-thu').replaceChildren(anh, phan_tu('p', '', anh.naturalWidth + ' × ' + anh.naturalHeight + ' px'));
        } catch (loi) { if (lan === luot_thu) muc('vi-xem-thu').textContent = loi.message; }
    }
    function so_hinh_hoc(chu, duong = false) {
        const khop = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(String(chu).trim());
        if (!khop) throw new Error('Tọa độ/kích thước phải không âm và có tối đa 2 chữ số thập phân.');
        const nguyen = khop[1].replace(/^0+(?=\d)/, '');
        if (nguyen.length > 8) throw new Error('Tọa độ/kích thước vượt giới hạn 8 chữ số phần nguyên.');
        const so = nguyen + '.' + (khop[2] || '').padEnd(2, '0');
        if (duong && Number(so) <= 0) throw new Error('Chiều rộng và chiều cao phải lớn hơn 0.');
        return so;
    }
    function kiem_tra_gioi_han(vung, rong_anh, cao_anh, nhan_anh) {
        // Quy về phần trăm pixel nguyên để cộng kích thước không bị sai số số thực.
        const x = Math.round(Number(vung.toa_do_x) * 100);
        const y = Math.round(Number(vung.toa_do_y) * 100);
        const rong = Math.round(Number(vung.chieu_rong) * 100);
        const cao = Math.round(Number(vung.chieu_cao) * 100);
        if (![x,y,rong,cao].every(Number.isSafeInteger) || x < 0 || y < 0 || rong <= 0 || cao <= 0 || x + rong > rong_anh * 100 || y + cao > cao_anh * 100) {
            throw new Error('Vùng ' + (vung.ma_vung_thiet_ke ? '#' + vung.ma_vung_thiet_ke : 'đang nhập') + ' chưa hợp lệ hoặc vượt ảnh ' + nhan_anh + ' (' + rong_anh + ' × ' + cao_anh + ' px). Không tự đổi tọa độ vùng cũ.');
        }
    }
    function mo_form_vung(vung = null, sua_gia = false) {
        if (!duoc_ghi()) return;
        vung_dang_sua = vung; chi_sua_gia = sua_gia;
        muc('vi-tieu-de-vung').textContent = vung ? (sua_gia ? 'Sửa giá in vùng #' : 'Sửa vùng #') + vung.ma_vung_thiet_ke : 'Thêm vùng thiết kế';
        muc('vi-hinh-hoc').hidden = sua_gia; muc('vi-xem-vung-form').hidden = sua_gia;
        muc('vi-vi-tri').value = vung ? vung.vi_tri : 'mat_truoc';
        for (let i = 0; i < truong_hinh_hoc.length; i++) {
            muc(o_hinh_hoc[i]).value = vung ? vung[truong_hinh_hoc[i]] : (i < 2 ? '0' : '');
            muc(o_hinh_hoc[i]).required = !sua_gia;
        }
        muc('vi-vi-tri').required = !sua_gia;
        muc('vi-anh-phu').value = vung ? vung.anh_phu || '' : '';
        muc('vi-gia-in').value = vung && vung.gia_in !== null ? vung.gia_in : '';
        muc('vi-ghi-chu-gia').textContent = sua_gia ? 'Chỉ cập nhật GiaIn. Không đổi tọa độ, ảnh phụ, đơn giá hoặc dữ liệu sản xuất của đơn cũ.' : 'Nhập hình học theo ảnh thật. Không tự quy đổi vùng cũ từ cm/phần trăm. Giá 0 chỉ dùng khi thực sự miễn phí in.';
        muc('vi-loi-vung').textContent = '';
        muc('vi-hop-vung').showModal();
        if (!sua_gia) cap_nhat_anh_xem(true);
        cap_nhat_nut();
    }
    function mo_anh_dai_dien(anh) {
        if (!duoc_ghi()) return;
        anh_dai_dien = anh;
        muc('vi-mo-ta-chinh').textContent = 'Đặt ảnh #' + anh.ma_hinh_anh + ' · ' + (ten_loai_anh[anh.loai_anh] || anh.loai_anh) + ' làm đại diện sản phẩm?';
        muc('vi-loi-chinh').textContent = ''; muc('vi-hop-chinh').showModal(); cap_nhat_nut();
    }
    function ban_anh_khong_doi(moi, cu) {
        if (!moi) return false;
        for (const k of ['duong_dan_anh','loai_anh','ma_bien_the','la_anh_chinh']) if (moi[k] !== cu[k]) return false;
        return true;
    }
    function ban_vung_khong_doi(moi, cu) {
        if (!moi || moi.vi_tri !== cu.vi_tri || moi.anh_phu !== cu.anh_phu) return false;
        for (const k of [...truong_hinh_hoc, 'gia_in']) {
            if (moi[k] === null || cu[k] === null) { if (moi[k] !== cu[k]) return false; }
            else if (String(moi[k]) !== String(cu[k])) return false;
        }
        return true;
    }
    function bao_loi_ghi(id, loi, da_gui) {
        if (da_gui || loi.ma === 0 || loi.ma >= 500) can_doi_chieu = true;
        muc(id).textContent = loi.message + (can_doi_chieu ? ' Đóng hộp thoại và làm mới để đối chiếu trước khi ghi tiếp. Không tự gửi lại khi chưa rõ kết quả.' : '');
    }
    async function luu_anh(e) {
        e.preventDefault();
        if (!duoc_ghi()) return;
        const du_lieu = {duong_dan_anh:muc('vi-duong-dan').value.trim(), loai_anh:muc('vi-loai-anh').value, ma_bien_the:muc('vi-bien-the').value ? Number(muc('vi-bien-the').value) : null};
        try {
            duong_dan_hop_le(du_lieu.duong_dan_anh);
            if (!Object.hasOwn(ten_loai_anh, du_lieu.loai_anh)) throw new Error('Chọn loại ảnh hợp lệ.');
            if (anh_dang_sua) for (const k of Object.keys(du_lieu)) if (du_lieu[k] === anh_dang_sua[k]) delete du_lieu[k];
            if (!Object.keys(du_lieu).length) throw new Error('Chưa có thay đổi để lưu.');
        } catch (loi) { muc('vi-loi-anh').textContent = loi.message; return; }
        dang_ghi = true; cap_nhat_nut(); muc('vi-loi-anh').textContent = ''; let da_gui = false;
        try {
            const moi = await doc_anh_san_pham(ma_san_pham);
            if (anh_dang_sua && !ban_anh_khong_doi(moi.find(function(a) { return a.ma_hinh_anh === anh_dang_sua.ma_hinh_anh; }), anh_dang_sua)) { can_doi_chieu = true; throw new Error('Ảnh đã thay đổi ở nơi khác.'); }
            // Ảnh mới/đổi URL hoặc góc phải phù hợp các vùng hiện tại, không sửa vùng theo ảnh.
            if (!anh_dang_sua || Object.hasOwn(du_lieu, 'duong_dan_anh') || Object.hasOwn(du_lieu, 'loai_anh')) {
                const ban_moi = {...anh_dang_sua, ...du_lieu};
                const anh_thuc = await doc_anh_thuc(ban_moi.duong_dan_anh);
                const cac_vung_moi = await doc_vung_san_pham(ma_san_pham);
                for (const v of cac_vung_moi) {
                    if (goc_cua_vung(v.vi_tri) !== ban_moi.loai_anh) continue;
                    kiem_tra_gioi_han(v, anh_thuc.naturalWidth, anh_thuc.naturalHeight, 'mới');
                }
            }
            let url = '/hinh-anh'; let phuong_thuc = 'POST';
            if (anh_dang_sua) { url += '/' + anh_dang_sua.ma_hinh_anh; phuong_thuc = 'PATCH'; }
            else du_lieu.ma_san_pham = ma_san_pham;
            da_gui = true;
            const kq = await goi_api(url, {phuong_thuc, du_lieu});
            if (!Number.isInteger(kq?.ma_hinh_anh) || kq.ma_san_pham !== ma_san_pham || anh_dang_sua && kq.ma_hinh_anh !== anh_dang_sua.ma_hinh_anh) throw new Error('Phản hồi lưu ảnh chưa rõ kết quả.');
            muc('vi-hop-anh').close();
            const da_doc = await tai_cau_hinh();
            bao_tin('Đã lưu ảnh #' + kq.ma_hinh_anh + '.' + (da_doc ? '' : ' Chưa đọc lại đủ cấu hình, hãy làm mới.'), !da_doc);
        } catch (loi) { bao_loi_ghi('vi-loi-anh', loi, da_gui); }
        finally { dang_ghi = false; cap_nhat_nut(); }
    }
    async function luu_vung(e) {
        e.preventDefault();
        if (!duoc_ghi()) return;
        let du_lieu;
        try {
            du_lieu = {gia_in:tien_chuan(muc('vi-gia-in').value)};
            if (!chi_sua_gia) {
                du_lieu.vi_tri = muc('vi-vi-tri').value;
                if (!Object.hasOwn(ten_vi_tri, du_lieu.vi_tri)) throw new Error('Chọn một trong sáu vị trí in.');
                for (let i = 0; i < truong_hinh_hoc.length; i++) du_lieu[truong_hinh_hoc[i]] = so_hinh_hoc(muc(o_hinh_hoc[i]).value, i >= 2);
                const anh_phu = muc('vi-anh-phu').value;
                du_lieu.anh_phu = anh_phu.trim() || null;
                if (du_lieu.anh_phu) duong_dan_hop_le(du_lieu.anh_phu);
            }
            if (vung_dang_sua) {
                for (const k of Object.keys(du_lieu)) {
                    const cu = vung_dang_sua[k];
                    if (k === 'vi_tri' || k === 'anh_phu') { if (du_lieu[k] === cu || k === 'anh_phu' && muc('vi-anh-phu').value === (cu || '')) delete du_lieu[k]; }
                    else if (k === 'gia_in') { if (cu !== null && du_lieu[k] === tien_chuan(cu)) delete du_lieu[k]; }
                    else if (cu !== null && Number(du_lieu[k]) === Number(cu)) delete du_lieu[k];
                }
            }
            if (!Object.keys(du_lieu).length) throw new Error('Chưa có thay đổi để lưu.');
        } catch (loi) { muc('vi-loi-vung').textContent = loi.message; return; }
        dang_ghi = true; cap_nhat_nut(); muc('vi-loi-vung').textContent = ''; let da_gui = false;
        try {
            const moi = await doc_vung_san_pham(ma_san_pham);
            if (vung_dang_sua && !ban_vung_khong_doi(moi.find(function(v) { return v.ma_vung_thiet_ke === vung_dang_sua.ma_vung_thiet_ke; }), vung_dang_sua)) { can_doi_chieu = true; throw new Error('Vùng in đã thay đổi ở nơi khác.'); }
            let doi_hinh_hoc = !vung_dang_sua || Object.hasOwn(du_lieu, 'vi_tri');
            for (const k of truong_hinh_hoc) if (Object.hasOwn(du_lieu, k)) doi_hinh_hoc = true;
            if (doi_hinh_hoc) {
                const vung = {...vung_dang_sua, ...du_lieu};
                for (const v of moi) {
                    if (v.ma_vung_thiet_ke === vung_dang_sua?.ma_vung_thiet_ke || v.vi_tri !== vung.vi_tri) continue;
                    let trung = true;
                    for (const k of truong_hinh_hoc) if (Number(v[k]) !== Number(vung[k])) trung = false;
                    if (trung) throw new Error('Đã có vùng cùng vị trí và hình học này. Hãy sửa vùng hiện có thay vì tạo trùng.');
                }
                // Vùng chung cho sản phẩm: kiểm tra giới hạn trên mọi ảnh thật cùng góc.
                const cac_anh_moi = await doc_anh_san_pham(ma_san_pham);
                const cac_anh_goc = cac_anh_moi.filter(function(a) { return a.loai_anh === goc_cua_vung(vung.vi_tri); });
                const ma_xem = Number(muc('vi-anh-form').value);
                if (!cac_anh_goc.some(function(a) { return a.ma_hinh_anh === ma_xem; })) throw new Error('Chưa có ảnh áo thật cùng góc để kiểm tra hình học.');
                for (const a of cac_anh_goc) {
                    const url = duong_dan_hop_le(a.duong_dan_anh);
                    let kt = kich_thuoc_da_doc.get(url);
                    if (!kt) { await doc_anh_thuc(a.duong_dan_anh); kt = kich_thuoc_da_doc.get(url); }
                    kiem_tra_gioi_han(vung, kt.rong, kt.cao, '#' + a.ma_hinh_anh);
                }
            }
            let url = '/vung-thiet-ke'; let phuong_thuc = 'POST';
            if (vung_dang_sua) { url += '/' + vung_dang_sua.ma_vung_thiet_ke; phuong_thuc = 'PATCH'; }
            else du_lieu.ma_san_pham = ma_san_pham;
            da_gui = true;
            const kq = await goi_api(url, {phuong_thuc, du_lieu});
            if (!Number.isInteger(kq?.ma_vung_thiet_ke) || kq.ma_san_pham !== ma_san_pham || vung_dang_sua && kq.ma_vung_thiet_ke !== vung_dang_sua.ma_vung_thiet_ke) throw new Error('Phản hồi lưu vùng chưa rõ kết quả.');
            muc('vi-hop-vung').close();
            const da_doc = await tai_cau_hinh();
            bao_tin('Đã lưu vùng #' + kq.ma_vung_thiet_ke + '. Giá và dữ liệu đơn cũ được giữ nguyên.' + (da_doc ? '' : ' Chưa đọc lại đủ cấu hình, hãy làm mới.'), !da_doc);
        } catch (loi) { bao_loi_ghi('vi-loi-vung', loi, da_gui); }
        finally { dang_ghi = false; cap_nhat_nut(); }
    }
    async function dat_anh_dai_dien() {
        if (!duoc_ghi() || !anh_dai_dien) return;
        dang_ghi = true; cap_nhat_nut(); muc('vi-loi-chinh').textContent = ''; let da_gui = false;
        try {
            const moi = await doc_anh_san_pham(ma_san_pham);
            const cu = danh_sach_anh.find(function(a) { return a.la_anh_chinh; });
            const chinh_moi = moi.find(function(a) { return a.la_anh_chinh; });
            if (!ban_anh_khong_doi(moi.find(function(a) { return a.ma_hinh_anh === anh_dai_dien.ma_hinh_anh; }), anh_dai_dien) || cu?.ma_hinh_anh !== chinh_moi?.ma_hinh_anh) { can_doi_chieu = true; throw new Error('Ảnh hoặc ảnh đại diện đã thay đổi ở nơi khác.'); }
            da_gui = true;
            const kq = await goi_api('/hinh-anh/' + anh_dai_dien.ma_hinh_anh + '/anh-chinh', {phuong_thuc:'PATCH'});
            if (kq?.ma_hinh_anh !== anh_dai_dien.ma_hinh_anh || kq.ma_san_pham !== ma_san_pham || kq.la_anh_chinh !== true) throw new Error('Phản hồi đặt ảnh đại diện chưa rõ kết quả.');
            muc('vi-hop-chinh').close(); const da_doc = await tai_cau_hinh();
            bao_tin('Đã đặt ảnh đại diện.' + (da_doc ? '' : ' Chưa đọc lại đủ cấu hình, hãy làm mới.'), !da_doc);
        } catch (loi) { bao_loi_ghi('vi-loi-chinh', loi, da_gui); }
        finally { dang_ghi = false; cap_nhat_nut(); }
    }
    async function gui_anh_tu_may(e) {
        e.preventDefault();
        if (!duoc_ghi()) return;
        try {
            tai_anh.kiem_tra();
            if (!tai_anh.co_tep_cho()) throw new Error('Chưa có ảnh mới để tải.');
        } catch (loi) { muc('vi-loi-tai-anh').textContent = loi.message; return; }
        dang_ghi = true; cap_nhat_nut(); muc('vi-loi-tai-anh').textContent = '';
        try {
            await tai_anh.gui(ma_san_pham);
            tai_anh.khoa(true);
            muc('vi-hop-tai-anh').close();
            const da_doc = await tai_cau_hinh();
            bao_tin('Đã lưu toàn bộ ảnh đã chọn.' + (da_doc ? '' : ' Chưa đọc lại đủ cấu hình; hãy làm mới.'), !da_doc);
        } catch (loi) {
            muc('vi-loi-tai-anh').textContent = loi.message;
            bao_tin(loi.message, true);
            tai_anh.khoa(true);
            await tai_cau_hinh();
        } finally { dang_ghi = false; cap_nhat_nut(); }
    }
    function doi_tab(la_vung) {
        muc('vi-panel-anh').hidden = la_vung; muc('vi-panel-vung').hidden = !la_vung;
        muc('vi-tab-anh').setAttribute('aria-selected', String(!la_vung)); muc('vi-tab-vung').setAttribute('aria-selected', String(la_vung));
        muc('vi-tab-anh').tabIndex = la_vung ? -1 : 0; muc('vi-tab-vung').tabIndex = la_vung ? 0 : -1;
    }
    async function khoi_tao() {
        try {
            if (!await khoi_tao_layout_quan_tri()) return;
            const ket_qua = await Promise.all([goi_api('/san-pham/quan-tri/danh-sach'), doc_cac_bien_the(), goi_api('/mau-sac/quan-tri/danh-sach')]);
            if (!Array.isArray(ket_qua[0]) || !Array.isArray(ket_qua[2])) throw new Error('Danh sách sản phẩm hoặc màu sắc chưa đúng cấu trúc.');
            san_pham = ket_qua[0]; bien_the = ket_qua[1]; mau_sac = ket_qua[2];
            for (const sp of san_pham) if (!Number.isInteger(sp.ma_san_pham) || typeof sp.ten_san_pham !== 'string') throw new Error('Sản phẩm chưa đúng cấu trúc.');
            for (const mau of mau_sac) if (!Number.isInteger(mau.ma_mau) || typeof mau.ten_mau !== 'string') throw new Error('Màu sắc chưa đúng cấu trúc.');
            for (const mau of mau_sac) muc('vi-loc-mau').add(new Option(mau.ten_mau, mau.ma_mau));
            const ma = new URLSearchParams(location.search).get('san_pham');
            if (ma && san_pham.some(function(s) { return s.ma_san_pham === Number(ma); })) ma_san_pham = Number(ma);
            da_xac_thuc = true; ve_chon_san_pham(); await tai_cau_hinh();
        } catch (loi) {
            bao_tin(loi.message, true);
            trang_thai(muc('vi-danh-sach-anh'), 'loi', 'Chưa tải đủ dữ liệu để cấu hình.', function() { location.reload(); });
        }
    }
    for (const [k, chu] of Object.entries(ten_loai_anh)) {
        muc('vi-loai-anh').add(new Option(chu, k)); muc('vi-loc-goc').add(new Option(chu, k));
    }
    for (const [k, chu] of Object.entries(ten_goc)) muc('vi-goc-xem').add(new Option(chu, k));
    for (const [k, chu] of Object.entries(ten_vi_tri)) muc('vi-vi-tri').add(new Option(chu, k));
    muc('vi-tim-san-pham').oninput = ve_chon_san_pham;
    muc('vi-san-pham').onchange = async function() {
        if (dang_ghi || dang_tai) return;
        ma_san_pham = muc('vi-san-pham').value ? Number(muc('vi-san-pham').value) : null;
        const url = new URL(location.href);
        if (ma_san_pham) url.searchParams.set('san_pham', ma_san_pham);
        else url.searchParams.delete('san_pham');
        history.replaceState(null, '', url); bao_tin(''); await tai_cau_hinh();
    };
    muc('vi-lam-moi').onclick = function() { if (!dang_ghi && !dang_tai) { if (nhung) tai_cau_hinh(); else location.reload(); } };
    muc('vi-tab-anh').onclick = function() { doi_tab(false); };
    muc('vi-tab-vung').onclick = function() { doi_tab(true); };
    for (const id of ['vi-tab-anh','vi-tab-vung']) muc(id).onkeydown = function(e) {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const la_vung = e.key === 'End' || e.key !== 'Home' && id === 'vi-tab-anh';
        doi_tab(la_vung); muc(la_vung ? 'vi-tab-vung' : 'vi-tab-anh').focus();
    };
    muc('vi-loc-goc').onchange = ve_danh_sach_anh; muc('vi-loc-mau').onchange = ve_danh_sach_anh;
    muc('vi-them-anh').onclick = function() { mo_form_anh(); };
    muc('vi-mo-tai-anh').onclick = function() {
        if (!duoc_ghi()) return;
        muc('vi-loi-tai-anh').textContent = '';
        tai_anh.mo(ma_san_pham, bien_the, mau_sac);
        muc('vi-hop-tai-anh').showModal();
    };
    muc('vi-form-tai-anh').onsubmit = gui_anh_tu_may;
    muc('vi-dong-tai-anh').onclick = function() {
        if (!dang_ghi && (!tai_anh.co_tep_cho() || window.confirm('Ảnh chưa tải đủ. Đóng hộp thoại? Các ảnh đã lưu vẫn được giữ.'))) muc('vi-hop-tai-anh').close();
    };
    muc('vi-hop-tai-anh').addEventListener('cancel', function(e) {
        if (dang_ghi || tai_anh.co_tep_cho() && !window.confirm('Đóng và bỏ hàng đợi ảnh chưa tải?')) e.preventDefault();
    });
    muc('vi-them-vung').onclick = function() { mo_form_vung(); };
    muc('vi-goc-xem').onchange = function() { cap_nhat_anh_xem(false); };
    muc('vi-anh-xem').onchange = function() { ve_anh_va_vung(false); };
    muc('vi-vi-tri').onchange = function() { cap_nhat_anh_xem(true); };
    muc('vi-anh-form').onchange = function() { ve_anh_va_vung(true); };
    for (const id of o_hinh_hoc) muc(id).onchange = function() { ve_anh_va_vung(true); };
    muc('vi-xem-thu-anh').onclick = xem_thu_anh;
    muc('vi-form-anh').onsubmit = luu_anh; muc('vi-form-vung').onsubmit = luu_vung;
    muc('vi-luu-chinh').onclick = dat_anh_dai_dien;
    for (const [nut, hop] of [['vi-dong-anh','vi-hop-anh'],['vi-dong-vung','vi-hop-vung'],['vi-dong-chinh','vi-hop-chinh']]) {
        muc(nut).onclick = function() { if (!dang_ghi) muc(hop).close(); };
        muc(hop).addEventListener('cancel', function(e) { if (dang_ghi) e.preventDefault(); });
    }
    muc('vi-hop-vung').addEventListener('close', function() { luot_form++; });
    muc('vi-hop-anh').addEventListener('close', function() { luot_thu++; });
    window.addEventListener('beforeunload', function(e) { if (dang_ghi || muc('vi-hop-tai-anh').open && tai_anh.co_tep_cho()) { e.preventDefault(); e.returnValue = ''; } });
    window.addEventListener('pageshow', function(e) { if (!nhung && e.persisted && da_xac_thuc && !dang_ghi && !muc('vi-hop-anh').open && !muc('vi-hop-vung').open && !muc('vi-hop-chinh').open && !muc('vi-hop-tai-anh').open) location.reload(); });
    function bo_chon_san_pham() {
        if (dang_ghi) return false;
        // Vô hiệu hóa cả API và ảnh xem trước đang tải cho sản phẩm cũ.
        luot_doc++; luot_xem++; luot_form++; luot_thu++;
        ma_san_pham = null; dang_tai = false; can_doi_chieu = false;
        danh_sach_anh = null; danh_sach_vung = null;
        anh_dang_sua = null; vung_dang_sua = null; anh_dai_dien = null;
        kich_thuoc_da_doc.clear(); bao_tin('');
        muc('vi-san-pham').value = '';
        muc('vi-loc-goc').value = ''; muc('vi-loc-mau').value = '';
        muc('vi-goc-xem').value = 'mat_truoc';
        for (const id of ['vi-anh-xem','vi-anh-form']) muc(id).replaceChildren(new Option('Chọn ảnh cùng góc',''));
        for (const id of ['vi-danh-sach-anh','vi-danh-sach-vung','vi-khung-xem','vi-khung-form','vi-xem-thu']) {
            muc(id).replaceChildren(); muc(id).setAttribute('aria-busy','false');
        }
        muc('vi-thong-tin-san-pham').textContent = '';
        muc('vi-kich-thuoc-anh').textContent = '';
        cap_nhat_nut();
        return true;
    }
    async function mo_san_pham(ma, du_lieu) {
        if (!bo_chon_san_pham()) return false;
        san_pham = du_lieu.san_pham || []; bien_the = du_lieu.bien_the || []; mau_sac = du_lieu.mau_sac || [];
        ma_san_pham = ma; da_xac_thuc = true;
        muc('vi-loc-mau').replaceChildren(new Option('Tất cả màu',''), new Option('Ảnh chung sản phẩm','chung'));
        for (const mau of mau_sac) muc('vi-loc-mau').add(new Option(mau.ten_mau,mau.ma_mau));
        ve_chon_san_pham();
        return await tai_cau_hinh();
    }
    if (!nhung) khoi_tao();
    return {mo_san_pham, bo_chon_san_pham, doi_tab, lam_moi_nut:cap_nhat_nut, dang_ban:function() { return dang_ghi || dang_tai || ['vi-hop-anh','vi-hop-vung','vi-hop-chinh','vi-hop-tai-anh'].some(function(id) { return muc(id).open; }); }};
}
if (document.body.dataset.trangQuanTri === 'vung-thiet-ke') tao_quan_ly_anh_vung();
