import {tao_nut_xoa_ban} from './ban_thiet_ke_chung.js';
import {ve_bieu_tuong} from './giao_dien.js';
import {goi_api} from './api.js';
import {phan_tu} from './san_pham.js';

const muc = id => document.getElementById(id);
// Chỉ điều khiển cách mở panel; dữ liệu và thao tác Canvas vẫn ở module hiện có.
export function khoi_tao_bo_cuc(khung, xoa_ban) {
    let nut_mo = null, khoa_chon = null, dang_tai_ban = false;
    function dong_panel() {
        muc('panel-cong-cu').hidden = true;
        for (const n of document.querySelectorAll('[data-mo-panel]')) n.setAttribute('aria-expanded','false');
    }
    async function tai_ban() {
        if (dang_tai_ban) return;
        dang_tai_ban = true; muc('tai-ban-cua-toi').disabled = true;
        const cho = muc('cac-ban-cua-toi'); cho.textContent = 'Đang tải thiết kế của bạn…';
        try {
            const ds = await goi_api('/thiet-ke/cua-toi'); cho.replaceChildren();
            if (!ds.length) cho.textContent = 'Bạn chưa lưu thiết kế nào.';
            for (const ban of ds) {
                const a = phan_tu('a','',ban.ten_ban_thiet_ke + ' · #' + ban.ma_ban_thiet_ke);
                a.href = '/trang/khach_hang/thiet_ke.html?ban=' + ban.ma_ban_thiet_ke;
                const dong = phan_tu('div','dong-ban-ca-nhan');
                const nut = tao_nut_xoa_ban(ban.ten_ban_thiet_ke);
                nut.onclick = async function() {
                    if (await xoa_ban(ban.ma_ban_thiet_ke,nut)) await tai_ban();
                };
                dong.append(a,nut); cho.append(dong);
            }
            ve_bieu_tuong();
        } catch (loi) { cho.textContent = loi.message; }
        finally { dang_tai_ban = false; muc('tai-ban-cua-toi').disabled = false; }
    }
    const cac_ten = {'thong-tin':'Thông tin sản phẩm','kich-thuoc':'Bảng kích thước','san-pham':'Chọn sản phẩm','art':'Thêm Art','tai-anh':'Tải ảnh lên','ban-cua-toi':'Thiết kế của tôi','lop':'Quản lý lớp'};
    function mo_panel(ten,nut) {
        const dang_mo = !muc('panel-cong-cu').hidden && nut?.getAttribute('aria-expanded') === 'true';
        dong_panel();
        if (dang_mo) return;
        nut_mo = nut; muc('panel-doi-tuong').hidden = true;
        muc('tieu-de-panel').textContent = cac_ten[ten];
        for (const p of document.querySelectorAll('[data-panel]')) p.hidden = p.dataset.panel !== ten;
        muc('panel-cong-cu').hidden = false;
        nut?.setAttribute('aria-expanded','true');
        muc('dong-panel').focus({preventScroll:true});
        if (ten === 'ban-cua-toi') tai_ban();
    }
    for (const nut of document.querySelectorAll('[data-mo-panel]')) nut.onclick = function() { mo_panel(nut.dataset.moPanel,nut); };
    muc('dong-panel').onclick = function() { dong_panel(); nut_mo?.focus({preventScroll:true}); };
    muc('dong-thuoc-tinh').onclick = function() { muc('panel-doi-tuong').hidden = true; muc('vung-lam-viec').focus({preventScroll:true}); };
    muc('mo-thuoc-tinh').onclick = function() { if (khung.chon()) { dong_panel(); muc('panel-doi-tuong').hidden = false; } };
    muc('tai-ban-cua-toi').onclick = tai_ban;
    document.addEventListener('keydown',function(e) {
        if (e.key !== 'Escape' || muc('hop-xem-truoc').open) return;
        if (!muc('panel-cong-cu').hidden) { dong_panel(); nut_mo?.focus({preventScroll:true}); }
        else if (!muc('panel-doi-tuong').hidden) { muc('panel-doi-tuong').hidden = true; muc('vung-lam-viec').focus({preventScroll:true}); }
    });
    khung.khi_chon = function(d) {
        muc('mo-thuoc-tinh').disabled = !d || khung.chi_xem || khung.ban || khung.tam_khoa;
        if (!d) { khoa_chon = null; muc('panel-doi-tuong').hidden = true; return; }
        muc('tieu-de-doi-tuong').textContent = d.loai_thanh_phan === 'chu' ? 'Chỉnh sửa văn bản' : 'Chỉnh sửa ảnh';
        if (d.khoa !== khoa_chon) { khoa_chon = d.khoa; dong_panel(); muc('panel-doi-tuong').hidden = false; }
    };
    document.addEventListener('lua-chon-san-pham',function() {
        const cho = muc('cac-san-pham-studio'); cho.replaceChildren();
        for (const o of muc('san-pham').options) {
            if (!o.value || o.disabled) continue;
            const nut = phan_tu('button','',o.textContent); nut.type = 'button';
            nut.setAttribute('aria-pressed',String(o.value === muc('san-pham').value));
            nut.onclick = function() {
                if (muc('san-pham').disabled) return;
                muc('san-pham').value = o.value; muc('san-pham').dispatchEvent(new Event('change'));
            };
            cho.append(nut);
        }
        if (!cho.children.length) cho.textContent = 'Chọn dáng áo để xem sản phẩm đang kinh doanh.';
    });
    return {
        mo_chon_san_pham:function() { mo_panel('san-pham',document.querySelector('[data-mo-panel="san-pham"]')); },
        cap_nhat_san_pham:function(sp,cac_size) {
            muc('ten-san-pham-studio').textContent = sp.ten_san_pham;
            const cho = muc('thong-tin-san-pham'); cho.replaceChildren();
            cho.append(phan_tu('h3','',sp.ten_san_pham),phan_tu('p','','Chất liệu: ' + (sp.chat_lieu || 'Chưa cập nhật')),phan_tu('p','',sp.mo_ta || 'Chưa có mô tả sản phẩm.'));
            const bang = muc('bang-kich-thuoc'); bang.replaceChildren();
            if (!cac_size.length) { bang.textContent = 'Sản phẩm chưa có biến thể để xác định size. Không tự gán bảng size từ sản phẩm khác.'; return; }
            const t = document.createElement('table'), dau = document.createElement('thead'), hang = document.createElement('tr'), than = document.createElement('tbody');
            for (const ten of ['Size','Rộng (cm)','Dài (cm)']) hang.append(phan_tu('th','',ten)); dau.append(hang); t.append(dau,than);
            for (const c of cac_size) { const r = document.createElement('tr'); for (const v of [c.ten_kich_thuoc,c.chieu_rong_cm ?? '—',c.chieu_dai_cm ?? '—']) r.append(phan_tu('td','',String(v))); than.append(r); }
            bang.append(t,phan_tu('p','chu-phu-studio','Dấu — là số đo chưa được quản trị cung cấp.'));
        }
    };
}
