import {phan_tu} from './san_pham.js';
import {khoa_kieu_chu, thuoc_tinh_chu} from './thiet_ke_du_lieu.js';
import {tai_anh, khung_cat_vung} from './thiet_ke_canvas.js';

const ten_goc = {mat_truoc:'Mặt trước', mat_sau:'Mặt sau', tay_trai:'Tay trái', tay_phai:'Tay phải'};
const ten_vung = {...ten_goc, nguc_trai:'Ngực trái', nguc_phai:'Ngực phải'};
const goc_cua_vung = vi_tri => ['nguc_trai','nguc_phai'].includes(vi_tri) ? 'mat_truoc' : vi_tri;
const anh_nhung = chu => typeof chu === 'string' && /^data:image\/[a-z0-9.+-]+;base64,/i.test(chu) ? chu : null;

export function tao_xem_san_xuat(cho, du_lieu, {cong_cu = false} = {}) {
    let canvas = null, luot = 0;
    cho.replaceChildren();
    // Công cụ sản xuất chỉ dùng ảnh nhúng trong snapshot, không đọc thiết kế hiện tại.
    let hop_anh = null, anh_lon = null;
    if (cong_cu) {
        hop_anh = document.createElement('dialog'); hop_anh.className = 'sx-hop-anh'; hop_anh.setAttribute('aria-label', 'Ảnh thiết kế đã bảo toàn');
        const ten = phan_tu('h2', '', 'Ảnh thiết kế đã bảo toàn'), ghi_chu = phan_tu('p', 'ghi-chu-don', 'Ảnh ở kích thước gốc, cuộn để xem toàn bộ.');
        const loi_anh = phan_tu('p', 'ghi-chu-don'); loi_anh.setAttribute('role', 'alert');
        const cuon = phan_tu('div', 'sx-anh-cuon'); cuon.tabIndex = 0; cuon.setAttribute('aria-label', 'Cuộn ảnh ở kích thước gốc'); anh_lon = document.createElement('img'); cuon.append(anh_lon);
        anh_lon.onerror = () => { loi_anh.textContent = 'Không đọc được nội dung ảnh đã bảo toàn.'; };
        const dong = phan_tu('button', 'nut nut-chinh', 'Đóng ảnh'); dong.type = 'button'; dong.onclick = () => hop_anh.close();
        hop_anh.append(ten, ghi_chu, loi_anh, cuon, dong); cho.append(hop_anh);
        hop_anh.addEventListener('close', () => { anh_lon.removeAttribute('src'); loi_anh.textContent = ''; });
    }
    function cong_cu_anh(vung, url, ten_anh) {
        if (!cong_cu) return;
        const hang = phan_tu('div', 'sx-cong-cu'), mo = phan_tu('button', 'nut nut-vien', 'Phóng to ảnh'); mo.type = 'button';
        mo.onclick = () => { anh_lon.alt = ten_anh; anh_lon.src = url; hop_anh.showModal(); };
        const tai = phan_tu('a', 'nut nut-vien', 'Tải ảnh đã bảo toàn'); tai.href = url;
        const loai = url.match(/^data:image\/([^;]+)/i)?.[1], duoi = {jpeg:'jpg', 'svg+xml':'svg'}[loai] || loai || 'png';
        tai.download = 'ban-' + du_lieu.ma_ban_thiet_ke + '-' + ten_anh.replace(/[^a-z0-9-]/gi, '-') + '.' + duoi;
        hang.append(mo, tai); vung.append(hang);
    }
    cho.append(phan_tu('p', 'ghi-chu-don', 'Dữ liệu sản xuất được bảo toàn của bản #' + du_lieu.ma_ban_thiet_ke + '. Bố cục bên dưới dùng tọa độ, vùng và thành phần đã lưu. Ảnh nền áo không nằm trong dữ liệu này.'));
    let meta = null;
    for (const chu of [du_lieu.du_lieu_mat_truoc, du_lieu.du_lieu_mat_sau]) {
        try { const gia_tri = JSON.parse(chu); if (gia_tri?.he_toa_do === 'pixel_anh_goc_v1' && gia_tri.khung) { meta = gia_tri; break; } } catch {}
    }
    // Bản in phần giao dùng bố cục snapshot, tránh ảnh preview cũ được sao chép từ mẫu.
    const preview = meta?.quy_tac_vung_in === 'phan_giao_v1' ? null : anh_nhung(du_lieu.anh_xem_truoc);
    if (preview) {
        const anh = phan_tu('img', 'anh-bao-toan'); anh.alt = 'Ảnh xem trước đã bảo toàn'; anh.src = preview;
        anh.onerror = () => anh.replaceWith(phan_tu('p', 'ghi-chu-don', 'Không đọc được ảnh xem trước đã bảo toàn.'));
        cho.append(anh);
        cong_cu_anh(cho, preview, 'xem-truoc');
    }
    const nhan = phan_tu('label', '', 'Góc nhìn '), chon = document.createElement('select');
    chon.className = 'o-nhap';
    for (const [goc, ten] of Object.entries(ten_goc)) chon.add(new Option(ten, goc));
    chon.value = du_lieu.chi_tiet.find(d => ten_goc[d.mat_thiet_ke])?.mat_thiet_ke || 'mat_truoc';
    nhan.append(chon); cho.append(nhan);
    const phong_to = document.createElement('select'); phong_to.className = 'o-nhap';
    for (const [ti_le, ten] of [['1','100%'],['1.5','150%'],['2','200%']]) phong_to.add(new Option(ten, ti_le));
    if (cong_cu) {
        const hang = phan_tu('div', 'sx-cong-cu'), nhan_phong = phan_tu('label', '', 'Phóng bố cục '); nhan_phong.append(phong_to); hang.append(nhan_phong); cho.append(hang);
        cho.append(phan_tu('p', 'ghi-chu-don', 'Phóng to chỉ đổi hiển thị. Tải ảnh giữ nguyên tệp nhúng đã bảo toàn; kích thước vật lý và tệp in dàn trang chưa có trong dữ liệu.'));
        if (!preview && !du_lieu.anh_tai_len.some(a => anh_nhung(a.noi_dung_anh))) cho.append(phan_tu('p', 'ghi-chu-don', 'Dữ liệu này chưa có ảnh nhúng để tải. Có thể đối chiếu nội dung và bố cục thành phần bên dưới.'));
    }
    const trang_thai = phan_tu('p', 'ghi-chu-don'); trang_thai.setAttribute('role', 'status');
    const khung = phan_tu('div', 'khung-san-xuat'), the_canvas = document.createElement('canvas');
    if (cong_cu) { khung.classList.add('sx-phong-to'); khung.tabIndex = 0; khung.setAttribute('role', 'region'); khung.setAttribute('aria-label', 'Bố cục in phóng to, cuộn để xem toàn bộ'); }
    the_canvas.setAttribute('aria-label', 'Bố cục in được bảo toàn, chỉ xem'); khung.append(the_canvas); cho.append(trang_thai, khung);
    const boc = phan_tu('div', 'bang-cuon'), bang = document.createElement('table');
    bang.append(phan_tu('caption', '', 'Thành phần sản xuất của tất cả các góc'));
    const dau = document.createElement('thead'), hang = document.createElement('tr');
    for (const ten of ['Mặt / vùng', 'Nội dung', 'Tọa độ / kích thước', 'Chữ / lớp']) {
        const cot = phan_tu('th', '', ten); cot.scope = 'col'; hang.append(cot);
    }
    dau.append(hang); bang.append(dau);
    const than = document.createElement('tbody');
    for (const d of du_lieu.chi_tiet) {
        const dong = document.createElement('tr'), noi_dung = document.createElement('td');
        if (d.loai_thanh_phan === 'hinh_anh') {
            const url = anh_nhung(du_lieu.anh_tai_len.find(a => a.ma_anh_tai_len === d.ma_anh_tai_len)?.noi_dung_anh);
            noi_dung.append(phan_tu('span', '', 'Ảnh #' + d.ma_anh_tai_len));
            if (url) { const img = phan_tu('img', 'anh-thanh-phan'); img.src = url; img.alt = 'Ảnh thành phần #' + d.ma_anh_tai_len; noi_dung.append(img); cong_cu_anh(noi_dung, url, 'anh-' + d.ma_anh_tai_len); }
            else noi_dung.append(phan_tu('p', '', 'Thiếu nội dung ảnh đã bảo toàn.'));
        } else noi_dung.textContent = d.noi_dung || 'Chưa có nội dung';
        const vung = cong_cu ? du_lieu.vung_in.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke) : null;
        const vi_tri = cong_cu && vung ? ' · ' + (ten_vung[vung.vi_tri] || vung.vi_tri) : '';
        dong.append(phan_tu('td', '', (ten_goc[d.mat_thiet_ke] || d.mat_thiet_ke) + vi_tri + ' · vùng #' + d.ma_vung_thiet_ke), noi_dung,
            phan_tu('td', '', 'X ' + d.toa_do_x + ' · Y ' + d.toa_do_y + '\n' + d.chieu_rong + ' × ' + d.chieu_cao + ' · ' + d.goc_xoay + '°'),
            phan_tu('td', '', (d.phong_chu || '—') + ' · ' + (d.co_chu || '—') + ' · ' + (d.mau_sac || '—') + '\nLớp ' + d.thu_tu_lop));
        than.append(dong);
    }
    bang.append(than); boc.append(bang); cho.append(boc);
    async function ve() {
        const lan = ++luot, goc = chon.value;
        trang_thai.textContent = 'Đang đọc bố cục ' + ten_goc[goc] + '…';
        try {
            if (!window.fabric || fabric.version !== '5.3.0') throw new Error('Chưa tải được Fabric.js 5.3.0. Bảng thành phần vẫn thể hiện dữ liệu đã lưu.');
            const khung_goc = meta?.khung[goc], rong = Number(khung_goc?.rong), cao = Number(khung_goc?.cao);
            if (!Number.isFinite(rong) || !Number.isFinite(cao) || rong <= 0 || cao <= 0) throw new Error('Góc này chưa có metadata pixel ảnh gốc. Xem bảng thành phần hoặc ảnh xem trước đã bảo toàn.');
            const cac_o = [];
            for (const v of du_lieu.vung_in.filter(v => goc_cua_vung(v.vi_tri) === goc)) {
                const x = Number(v.toa_do_x), y = Number(v.toa_do_y), w = Number(v.chieu_rong), h = Number(v.chieu_cao);
                if (![x,y,w,h].every(Number.isFinite) || w <= 0 || h <= 0) throw new Error('Cấu hình vùng đã lưu chưa đủ để vẽ.');
                cac_o.push(new fabric.Rect({left:x, top:y, width:w, height:h, fill:'transparent', stroke:'#287A16', strokeWidth:1, strokeDashArray:[6,4]}));
            }
            const ds = du_lieu.chi_tiet.filter(d => d.mat_thiet_ke === goc).sort((a,b) => a.thu_tu_lop - b.thu_tu_lop);
            for (const d of ds) {
                let o;
                if (d.loai_thanh_phan === 'hinh_anh') {
                    const url = anh_nhung(du_lieu.anh_tai_len.find(a => a.ma_anh_tai_len === d.ma_anh_tai_len)?.noi_dung_anh);
                    if (!url) throw new Error('Thiếu ảnh đã bảo toàn của thành phần #' + d.ma_chi_tiet + '.');
                    o = new fabric.Image(await tai_anh(url));
                } else if (['chu','bieu_tuong'].includes(d.loai_thanh_phan)) {
                    if (!d.phong_chu || !d.co_chu || !d.mau_sac || !d.noi_dung) throw new Error('Thuộc tính chữ cũ chưa đầy đủ, hãy xem bảng dữ liệu đã lưu.');
                    const font = d.phong_chu.replace(/["\\]/g, '');
                    const kieu = thuoc_tinh_chu(meta?.kieu_chu_theo_lop?.[khoa_kieu_chu(d)]);
                    await document.fonts.load(kieu.fontStyle + ' ' + kieu.fontWeight + ' ' + Number(d.co_chu) + 'px "' + font + '"');
                    o = new fabric.IText(d.noi_dung, {fontFamily:d.phong_chu, fontSize:Number(d.co_chu), fill:d.mau_sac, ...kieu, strokeWidth:0});
                } else throw new Error('Loại thành phần chưa có cách hiển thị trong bố cục.');
                if (lan !== luot) return;
                const [x,y,w,h,g] = [d.toa_do_x,d.toa_do_y,d.chieu_rong,d.chieu_cao,d.goc_xoay].map(Number);
                if (![x,y,w,h,g].every(Number.isFinite) || w <= 0 || h <= 0 || !o.width || !o.height) throw new Error('Kích thước thành phần cũ chưa đủ để vẽ.');
                o.set({left:x, top:y, originX:'left', originY:'top', scaleX:w/o.width, scaleY:h/o.height, angle:g, strokeWidth:0, selectable:false, evented:false});
                if (meta?.gioi_han_hien_thi === 'vung_in_v1') {
                    const vung = du_lieu.vung_in.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke && goc_cua_vung(v.vi_tri) === goc);
                    if (!vung) throw new Error('Thiếu vùng in đã bảo toàn của thành phần #' + d.ma_chi_tiet + '.');
                    o.set('clipPath',khung_cat_vung(vung));
                }
                cac_o.push(o);
            }
            if (lan !== luot) return;
            if (!canvas) canvas = new fabric.StaticCanvas(the_canvas, {backgroundColor:'#FFFFFF', renderOnAddRemove:false});
            canvas.clear(); canvas.backgroundColor = '#FFFFFF';
            const ti_le = Math.min(720/rong, 480/cao) * (cong_cu ? Number(phong_to.value) : 1);
            canvas.setDimensions({width:Math.max(1, Math.round(rong*ti_le)), height:Math.max(1, Math.round(cao*ti_le))});
            canvas.setViewportTransform([ti_le,0,0,ti_le,0,0]);
            for (const o of cac_o) canvas.add(o);
            canvas.requestRenderAll();
            trang_thai.textContent = ten_goc[goc] + ' · ' + rong + ' × ' + cao + ' px ảnh gốc · ' + ds.length + ' thành phần.';
        } catch (loi) {
            if (lan !== luot) return;
            canvas?.clear(); trang_thai.textContent = loi.message;
        }
    }
    chon.onchange = ve;
    phong_to.onchange = ve;
    ve();
    return () => { luot++; canvas?.dispose(); canvas = null; if (hop_anh?.open) hop_anh.close(); hop_anh?.remove(); };
}
