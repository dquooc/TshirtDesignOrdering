import {goi_api} from './api.js';
import {trang_thai} from './giao_dien.js';
import {phan_tu} from './san_pham.js';
import {khoi_tao_layout_quan_tri} from './quan_tri_layout.js';

const muc = id => document.getElementById(id);
const cac_nhom = {
    loai_ao:{nhan:'Loại áo', duong_dan:'/loai-ao', ma:'ma_loai_ao', ten:'ten_loai_ao', truong:[
        {ma:'ten_loai_ao', nhan:'Tên loại áo', dai:100, bat_buoc:true},
        {ma:'mo_ta', nhan:'Mô tả', dai:1000, nhieu_dong:true},
        {ma:'hinh_anh', nhan:'Đường dẫn hình ảnh', dai:500, goi_y:'Đường dẫn ảnh có sẵn; chưa có tải ảnh loại áo ở trang này.'}]},
    mau_sac:{nhan:'Màu sắc', duong_dan:'/mau-sac', ma:'ma_mau', ten:'ten_mau', truong:[
        {ma:'ten_mau', nhan:'Tên màu', dai:100, bat_buoc:true},
        {ma:'ma_hex', nhan:'Mã màu', dai:20, goi_y:'Ví dụ #7CFF4F. Có thể để trống nếu chưa có mã màu.'}]},
    kich_thuoc:{nhan:'Kích thước', duong_dan:'/kich-thuoc', ma:'ma_kich_thuoc', ten:'ten_kich_thuoc', truong:[
        {ma:'ten_kich_thuoc', nhan:'Tên kích thước', dai:20, bat_buoc:true},
        {ma:'chieu_rong_cm', nhan:'Chiều rộng (cm)', so_do:true},
        {ma:'chieu_dai_cm', nhan:'Chiều dài (cm)', so_do:true},
        {ma:'can_nang_goi_y', nhan:'Gợi ý cân nặng', dai:100}]}
};
let nhom = 'loai_ao', danh_sach = null, dang_tai = false, dang_ghi = false, da_xac_thuc = false, can_doi_chieu = false;
let luot_doc = 0, trang = 1, tong_trang = 1, ban_goc = null, ban_trang_thai = null;
const cau_hinh = () => cac_nhom[nhom];
const khoa_ten = chu => String(chu).normalize('NFC').trim().toLocaleLowerCase('vi-VN');
const khoa_tim = chu => khoa_ten(chu).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function thong_diep(chu, loi = false) { muc('dm-thong-diep').textContent = chu; muc('dm-thong-diep').classList.toggle('loi',loi); }
function dieu_khien() {
    muc('dm-them').disabled = dang_tai || dang_ghi || can_doi_chieu || danh_sach === null;
    muc('dm-tai-lai').disabled = dang_tai || dang_ghi;
    muc('dm-tim').disabled = dang_ghi; muc('dm-moi-trang').disabled = dang_ghi; muc('dm-loc-trang-thai').disabled = dang_ghi;
    for (const nut of document.querySelectorAll('[data-tab]')) nut.disabled = dang_ghi;
    for (const nut of document.querySelectorAll('[data-dm-thao-tac]')) nut.disabled = dang_ghi || dang_tai || can_doi_chieu;
    muc('dm-truoc').disabled = dang_ghi || danh_sach === null || trang <= 1;
    muc('dm-sau').disabled = dang_ghi || danh_sach === null || trang >= tong_trang;
    for (const o of muc('dm-cac-truong').querySelectorAll('input,textarea')) o.disabled = dang_ghi;
    muc('dm-luu').disabled = dang_ghi || can_doi_chieu;
    muc('dm-xac-nhan-an').disabled = dang_ghi || can_doi_chieu;
    muc('dm-dong-sua').disabled = dang_ghi; muc('dm-dong-an').disabled = dang_ghi;
    muc('dm-luu').textContent = dang_ghi ? 'Đang lưu…' : 'Lưu danh mục';
    muc('dm-xac-nhan-an').textContent = dang_ghi ? 'Đang xử lý…' : ban_trang_thai?.trang_thai === false ? 'Xác nhận khôi phục' : 'Xác nhận ẩn';
    muc('dm-form-sua').setAttribute('aria-busy',String(dang_ghi));
}
function ban_hop_le(d, cfg) { return d && Number.isInteger(d[cfg.ma]) && d[cfg.ma] > 0 && typeof d[cfg.ten] === 'string' && typeof d.trang_thai === 'boolean' && cfg.truong.every(t => Object.hasOwn(d,t.ma)); }
async function doc_danh_sach(cfg) {
    const ds = await goi_api(cfg.duong_dan + '/quan-tri/danh-sach');
    if (!Array.isArray(ds) || ds.some(d => !ban_hop_le(d,cfg))) throw new Error('Danh sách danh mục trả về chưa đúng cấu trúc.');
    return ds;
}
function ve_o_mau(cho, gia_tri) {
    cho.replaceChildren();
    if (typeof gia_tri === 'string' && /^#(?:[a-f\d]{3}|[a-f\d]{4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(gia_tri)) {
        const o = phan_tu('span','dm-o-mau'); o.style.backgroundColor = gia_tri; o.setAttribute('aria-hidden','true'); cho.append(o,phan_tu('span','',gia_tri));
    } else cho.textContent = gia_tri ? gia_tri + ' · Chưa hiển thị được ô màu' : 'Chưa có mã màu';
}
function khop_trang_thai(d) {
    const loc = muc('dm-loc-trang-thai').value;
    return loc === 'tat_ca' || d.trang_thai === (loc === 'dang_hien');
}
function ve_danh_sach() {
    if (danh_sach === null) return;
    const cfg = cau_hinh(), tim = khoa_tim(muc('dm-tim').value);
    const ds = danh_sach.filter(d => khop_trang_thai(d) && (khoa_tim(d[cfg.ten]).includes(tim) || String(d[cfg.ma]).includes(tim)));
    const moi_trang = Number(muc('dm-moi-trang').value); tong_trang = Math.max(1,Math.ceil(ds.length/moi_trang)); trang = Math.min(trang,tong_trang);
    muc('dm-so-dong').textContent = ds.length + ' kết quả / ' + danh_sach.length + ' mục trong nhóm'; muc('dm-trang').textContent = trang + ' / ' + tong_trang;
    if (!ds.length) { trang_thai(muc('dm-danh-sach'),'rong',danh_sach.length ? 'Không tìm thấy danh mục khớp tìm kiếm hoặc bộ lọc trạng thái.' : 'Chưa có danh mục trong nhóm này.'); dieu_khien(); return; }
    const bang = document.createElement('table'), dau = document.createElement('thead'), hang_dau = document.createElement('tr');
    bang.append(phan_tu('caption','qt-caption','Danh sách ' + cfg.nhan.toLocaleLowerCase('vi-VN')));
    const cac_cot = nhom === 'loai_ao' ? ['Mã','Tên loại áo','Mô tả','Đường dẫn ảnh','Trạng thái','Thao tác'] : nhom === 'mau_sac' ? ['Mã','Tên màu','Mã màu','Trạng thái','Thao tác'] : ['Mã','Tên kích thước','Rộng (cm)','Dài (cm)','Gợi ý cân nặng','Trạng thái','Thao tác'];
    for (const ten of cac_cot) { const o = phan_tu('th','',ten); o.scope = 'col'; hang_dau.append(o); } dau.append(hang_dau);
    const than = document.createElement('tbody');
    for (const d of ds.slice((trang-1)*moi_trang,trang*moi_trang)) {
        const hang = document.createElement('tr'); hang.append(phan_tu('td','',d[cfg.ma]),phan_tu('td','dm-van-ban',d[cfg.ten]));
        if (nhom === 'loai_ao') hang.append(phan_tu('td','dm-van-ban',d.mo_ta ?? '—'),phan_tu('td','dm-van-ban',d.hinh_anh ?? '—'));
        if (nhom === 'mau_sac') { const o = document.createElement('td'), mau = phan_tu('span','dm-mau'); ve_o_mau(mau,d.ma_hex); o.append(mau); hang.append(o); }
        if (nhom === 'kich_thuoc') for (const k of ['chieu_rong_cm','chieu_dai_cm','can_nang_goi_y']) hang.append(phan_tu('td',k === 'can_nang_goi_y' ? 'dm-van-ban' : '',d[k] ?? '—'));
        const trang_thai_o = document.createElement('td'); trang_thai_o.append(phan_tu('span',d.trang_thai ? 'nhan' : 'nhan dm-trang-thai-an',d.trang_thai ? 'Đang hiện' : 'Đã ẩn')); hang.append(trang_thai_o);
        const o = document.createElement('td'), hang_nut = phan_tu('div','dm-tac-vu');
        for (const [ten,lam] of [['Sửa',() => mo_sua(d)],[d.trang_thai ? 'Ẩn' : 'Khôi phục',() => mo_doi_trang_thai(d)]]) { const nut = phan_tu('button','nut nut-vien',ten); nut.type = 'button'; nut.dataset.dmThaoTac = ''; nut.onclick = lam; hang_nut.append(nut); }
        o.append(hang_nut); hang.append(o); than.append(hang);
    }
    bang.append(dau,than); muc('dm-danh-sach').replaceChildren(bang); dieu_khien();
}
async function tai_danh_sach() {
    if (!da_xac_thuc) return false;
    const cfg = cau_hinh(), lan = ++luot_doc; dang_tai = true; danh_sach = null; dieu_khien();
    muc('dm-so-dong').textContent = 'Đang tải danh sách'; muc('dm-trang').textContent = '—';
    muc('dm-danh-sach').setAttribute('aria-busy','true'); trang_thai(muc('dm-danh-sach'),'tai','Đang đọc ' + cfg.nhan.toLocaleLowerCase('vi-VN') + '…');
    try {
        const ds = await doc_danh_sach(cfg); if (lan !== luot_doc) return false;
        danh_sach = ds; can_doi_chieu = false; ve_danh_sach(); return true;
    } catch (loi) { if (lan === luot_doc) { muc('dm-so-dong').textContent = 'Chưa đọc được danh sách'; trang_thai(muc('dm-danh-sach'),'loi',loi.message,() => { if (!dang_ghi) tai_danh_sach(); }); } return false; }
    finally { if (lan === luot_doc) { dang_tai = false; muc('dm-danh-sach').setAttribute('aria-busy','false'); dieu_khien(); } }
}
function mo_sua(d = null) {
    if (dang_ghi || dang_tai || can_doi_chieu || danh_sach === null) return;
    ban_goc = d; const cfg = cau_hinh(); muc('dm-tieu-de-sua').textContent = (d ? 'Sửa ' : 'Thêm ') + cfg.nhan.toLocaleLowerCase('vi-VN');
    muc('dm-loi-sua').textContent = ''; const cho = muc('dm-cac-truong'); cho.replaceChildren();
    for (const t of cfg.truong) {
        const hang = phan_tu('div','truong'), nhan = phan_tu('label','',t.nhan + (t.bat_buoc ? ' *' : ''));
        const o = document.createElement(t.nhieu_dong ? 'textarea' : 'input'); o.id = 'dm-truong-' + t.ma; o.className = 'o-nhap'; o.value = d?.[t.ma] ?? '';
        if (o.tagName === 'INPUT') o.type = 'text'; if (t.dai) o.maxLength = t.dai; if (t.so_do) o.inputMode = 'decimal'; o.required = !!t.bat_buoc;
        nhan.htmlFor = o.id; hang.append(nhan,o);
        if (t.goi_y || t.so_do) { const goi_y = phan_tu('small','',t.goi_y || 'Tối đa 4 chữ số phần nguyên và 2 chữ số thập phân; có thể để trống.'); goi_y.id = o.id + '-goi-y'; o.setAttribute('aria-describedby',goi_y.id); hang.append(goi_y); }
        if (t.ma === 'ma_hex') { const mau = phan_tu('div','dm-mau dm-mau-nhap'); ve_o_mau(mau,o.value); o.addEventListener('input',() => ve_o_mau(mau,o.value.trim())); hang.append(mau); }
        cho.append(hang);
    }
    muc('dm-hop-sua').showModal(); dieu_khien(); cho.querySelector('input')?.focus();
}
function chuan_so(chu) {
    const khop = /^(-?)(\d+)(?:[.,](\d{1,2}))?$/.exec(String(chu).trim());
    if (!khop) throw new Error('Số đo phải là số thập phân với tối đa 2 chữ số sau dấu phẩy.');
    const nguyen = khop[2].replace(/^0+(?=\d)/,'');
    if (nguyen.length > 4) throw new Error('Số đo vượt giới hạn 4 chữ số phần nguyên.');
    return khop[1] + nguyen + '.' + (khop[3] || '').padEnd(2,'0');
}
function gia_tri_so_sanh(t,v) { return t.so_do && v !== null ? chuan_so(v) : v; }
function doc_form() {
    const du_lieu = {};
    for (const t of cau_hinh().truong) {
        const chu = muc('dm-truong-' + t.ma).value;
        if (ban_goc && chu === String(ban_goc[t.ma] ?? '')) continue;
        const gon = chu.trim();
        if (t.bat_buoc && !gon) throw new Error(t.nhan + ' không được bỏ trống.');
        if (t.dai && gon.length > t.dai) throw new Error(t.nhan + ' vượt giới hạn ' + t.dai + ' ký tự.');
        du_lieu[t.ma] = t.so_do ? (gon ? chuan_so(gon) : null) : (gon || null);
    }
    return du_lieu;
}
function loi_ghi(chu, loi) {
    if (loi.ma === 0 || loi.ma >= 500) can_doi_chieu = true;
    return chu + (can_doi_chieu ? ' Đóng hộp thoại và làm mới danh sách để đối chiếu trước khi thao tác tiếp. Không tự gửi lại khi chưa rõ kết quả.' : '');
}
async function luu_danh_muc(e) {
    e.preventDefault(); if (dang_ghi || can_doi_chieu) return;
    const cfg = cau_hinh(); let du_lieu;
    try { du_lieu = doc_form(); if (!Object.keys(du_lieu).length) { muc('dm-loi-sua').textContent = 'Chưa có thay đổi để lưu.'; return; } }
    catch (loi) { muc('dm-loi-sua').textContent = loi.message; return; }
    dang_ghi = true; dieu_khien(); muc('dm-loi-sua').textContent = '';
    try {
        const moi = await doc_danh_sach(cfg), ma = ban_goc?.[cfg.ma], ten = du_lieu[cfg.ten] ?? ban_goc?.[cfg.ten];
        if (ban_goc) {
            const hien_tai = moi.find(d => d[cfg.ma] === ma);
            if (!hien_tai || hien_tai.trang_thai !== ban_goc.trang_thai || cfg.truong.some(t => Object.hasOwn(du_lieu,t.ma) && gia_tri_so_sanh(t,hien_tai[t.ma]) !== gia_tri_so_sanh(t,ban_goc[t.ma]))) { can_doi_chieu = true; throw new Error('Danh mục đã thay đổi ở nơi khác.'); }
        }
        if (moi.some(d => d[cfg.ma] !== ma && khoa_ten(d[cfg.ten]) === khoa_ten(ten))) throw new Error('Tên danh mục đã tồn tại, bao gồm cả mục đã ẩn.');
        const kq = await goi_api(cfg.duong_dan + (ma ? '/' + ma : ''), {phuong_thuc:ma ? 'PATCH' : 'POST', du_lieu});
        if (!ban_hop_le(kq,cfg) || (ma && kq[cfg.ma] !== ma)) { can_doi_chieu = true; throw new Error('Phản hồi lưu chưa rõ kết quả.'); }
        muc('dm-hop-sua').close(); const da_doc = await tai_danh_sach();
        thong_diep('Đã lưu ' + cfg.nhan.toLocaleLowerCase('vi-VN') + ' #' + kq[cfg.ma] + '.' + (!khop_trang_thai(kq) ? ' Mục nằm ngoài bộ lọc trạng thái hiện tại.' : '') + (da_doc ? '' : ' Chưa đọc lại được danh sách, hãy làm mới; không gửi lưu lần nữa.'),!da_doc);
    } catch (loi) { muc('dm-loi-sua').textContent = loi_ghi(loi.message,loi); }
    finally { dang_ghi = false; dieu_khien(); }
}
function mo_doi_trang_thai(d) {
    if (dang_ghi || dang_tai || can_doi_chieu) return; ban_trang_thai = d;
    const ten_thao_tac = d.trang_thai ? 'Ẩn' : 'Khôi phục';
    muc('dm-tieu-de-an').textContent = ten_thao_tac + ' danh mục';
    muc('dm-mo-ta-an').textContent = ten_thao_tac + ' ' + cau_hinh().nhan.toLocaleLowerCase('vi-VN') + ' “' + d[cau_hinh().ten] + '” (#' + d[cau_hinh().ma] + ')?';
    muc('dm-loi-an').textContent = ''; muc('dm-hop-an').showModal(); dieu_khien();
}
async function doi_trang_thai_danh_muc() {
    if (dang_ghi || can_doi_chieu || !ban_trang_thai) return;
    const cfg = cau_hinh(), ma = ban_trang_thai[cfg.ma], dich = !ban_trang_thai.trang_thai; dang_ghi = true; dieu_khien(); muc('dm-loi-an').textContent = '';
    try {
        const moi = await doc_danh_sach(cfg), hien_tai = moi.find(d => d[cfg.ma] === ma);
        if (!hien_tai || hien_tai[cfg.ten] !== ban_trang_thai[cfg.ten] || hien_tai.trang_thai !== ban_trang_thai.trang_thai) { can_doi_chieu = true; throw new Error('Danh mục hoặc trạng thái đã thay đổi ở nơi khác.'); }
        const kq = await goi_api(cfg.duong_dan + '/' + ma + '/trang-thai',{phuong_thuc:'PATCH',du_lieu:{trang_thai:dich}});
        if (!ban_hop_le(kq,cfg) || kq[cfg.ma] !== ma || kq.trang_thai !== dich) { can_doi_chieu = true; throw new Error('Phản hồi đổi trạng thái chưa rõ kết quả.'); }
        muc('dm-hop-an').close(); const da_doc = await tai_danh_sach();
        thong_diep('Đã ' + (dich ? 'khôi phục' : 'ẩn') + ' danh mục #' + ma + ', giữ nguyên dữ liệu liên quan.' + (!khop_trang_thai(kq) ? ' Mục nằm ngoài bộ lọc trạng thái hiện tại.' : '') + (da_doc ? '' : ' Chưa đọc lại được danh sách, hãy làm mới.'),!da_doc);
    } catch (loi) { muc('dm-loi-an').textContent = loi_ghi(loi.message,loi); }
    finally { dang_ghi = false; dieu_khien(); }
}
function doi_tab(ma) {
    if (dang_ghi || !Object.hasOwn(cac_nhom,ma)) return;
    nhom = ma; trang = 1; muc('dm-tim').value = ''; thong_diep('');
    for (const nut of document.querySelectorAll('[data-tab]')) { const chon = nut.dataset.tab === ma; nut.setAttribute('aria-selected',String(chon)); nut.tabIndex = chon ? 0 : -1; }
    muc('dm-panel').setAttribute('aria-labelledby','dm-tab-' + ma);
    const url = new URL(location.href); url.searchParams.set('tab',ma); history.replaceState(null,'',url); tai_danh_sach();
}
async function khoi_tao() {
    try { if (!await khoi_tao_layout_quan_tri()) return; da_xac_thuc = true; const ma = new URLSearchParams(location.search).get('tab'); doi_tab(Object.hasOwn(cac_nhom,ma) ? ma : 'loai_ao'); }
    catch (loi) { trang_thai(muc('qt-cho'),'loi',loi.message,khoi_tao); }
}
for (const nut of document.querySelectorAll('[data-tab]')) {
    nut.onclick = () => doi_tab(nut.dataset.tab);
    nut.onkeydown = e => {
        if (dang_ghi || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return; e.preventDefault();
        const ds = Object.keys(cac_nhom), i = ds.indexOf(nhom), j = e.key === 'Home' ? 0 : e.key === 'End' ? ds.length-1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + ds.length)%ds.length;
        muc('dm-tab-' + ds[j]).focus(); doi_tab(ds[j]);
    };
}
muc('dm-them').onclick = () => mo_sua(); muc('dm-tai-lai').onclick = () => { if (!dang_ghi) tai_danh_sach(); };
muc('dm-tim').oninput = () => { trang = 1; ve_danh_sach(); }; muc('dm-moi-trang').onchange = () => { trang = 1; ve_danh_sach(); };
muc('dm-loc-trang-thai').onchange = () => { trang = 1; ve_danh_sach(); };
muc('dm-truoc').onclick = () => { if (!dang_ghi && trang > 1) { trang--; ve_danh_sach(); } }; muc('dm-sau').onclick = () => { if (!dang_ghi && trang < tong_trang) { trang++; ve_danh_sach(); } };
muc('dm-form-sua').onsubmit = luu_danh_muc; muc('dm-xac-nhan-an').onclick = doi_trang_thai_danh_muc;
muc('dm-dong-sua').onclick = () => { if (!dang_ghi) muc('dm-hop-sua').close(); }; muc('dm-dong-an').onclick = () => { if (!dang_ghi) muc('dm-hop-an').close(); };
for (const id of ['dm-hop-sua','dm-hop-an']) muc(id).addEventListener('cancel',e => { if (dang_ghi) e.preventDefault(); });
window.addEventListener('beforeunload',e => { if (dang_ghi) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('pageshow',e => { if (e.persisted && da_xac_thuc && !dang_ghi && !muc('dm-hop-sua').open && !muc('dm-hop-an').open) tai_danh_sach(); });
khoi_tao();
