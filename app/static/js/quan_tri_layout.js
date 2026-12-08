import {yeu_cau_vai_tro, dang_xuat} from './xac_thuc.js';
import {ve_bieu_tuong} from './giao_dien.js';
import {phan_tu} from './san_pham.js';

// Mỗi trang quản trị viên nạp module này sau khi có các khung data-qt-sidebar/header.
export async function khoi_tao_layout_quan_tri() {
    const nguoi = await yeu_cau_vai_tro('quan_tri');
    if (!nguoi) return null;
    const sidebar = document.querySelector('[data-qt-sidebar]');
    const header = document.querySelector('[data-qt-header]');
    const noi_dung = document.getElementById('qt-noi-dung');
    const nen = document.getElementById('qt-nen-menu');
    const trang_hien_tai = document.body.dataset.trangQuanTri || 'tong-quan';
    const menu = [
        {ma:'tong-quan', ten:'Tổng quan', icon:'layout-dashboard', href:'/trang/quan_tri/tong_quan.html'},
        {ma:'danh-muc', ten:'Danh mục', icon:'layers', href:'/trang/quan_tri/danh_muc.html'},
        {ma:'san-pham', ten:'Sản phẩm', icon:'shirt', href:'/trang/quan_tri/san_pham.html'},
        {ma:'ton-kho', ten:'Tồn kho', icon:'boxes', href:'/trang/quan_tri/ton_kho.html'},
        {ma:'khach-hang', ten:'Khách hàng', icon:'users', href:'/trang/quan_tri/khach_hang.html'},
        {ma:'nhan-vien', ten:'Nhân viên', icon:'contact-round', href:'/trang/quan_tri/nhan_vien.html'},
        {ma:'thong-ke', ten:'Thống kê', icon:'chart-no-axes-combined', href:'/trang/quan_tri/thong_ke.html'}
    ];
    sidebar.replaceChildren(); header.replaceChildren();
    const thuong_hieu = phan_tu('div', 'qt-thuong-hieu');
    const logo = document.createElement('a'); logo.href = '/trang/quan_tri/tong_quan.html'; logo.setAttribute('aria-label', 'TDO · Tổng quan quản trị viên');
    const anh = document.createElement('img'); anh.src = '/hinh_anh/logo_lam_net.png'; anh.alt = 'TDO'; anh.width = 1824; anh.height = 862; logo.append(anh);
    const dong_menu = phan_tu('button', 'qt-dong-menu'); dong_menu.type = 'button'; dong_menu.setAttribute('aria-label', 'Đóng menu');
    dong_menu.innerHTML = '<i data-lucide="x" aria-hidden="true"></i>';
    thuong_hieu.append(logo, dong_menu);
    sidebar.append(thuong_hieu, phan_tu('p', 'qt-vai-tro', 'Không gian quản trị viên'));
    const nav = phan_tu('nav', 'qt-menu'); nav.setAttribute('aria-label', 'Các mục công việc');
    for (const muc of menu) {
        const nut = document.createElement(muc.href ? 'a' : 'button');
        const icon = document.createElement('i'); icon.dataset.lucide = muc.icon; icon.setAttribute('aria-hidden', 'true');
        nut.append(icon, phan_tu('span', '', muc.ten));
        if (muc.href) {
            nut.href = muc.href;
            if (muc.ma === trang_hien_tai) nut.setAttribute('aria-current', 'page');
        } else {
            nut.type = 'button'; nut.disabled = true; nut.title = muc.ten + ' chưa triển khai ở giai đoạn này';
            nut.append(phan_tu('small', '', 'Chưa mở'));
        }
        nav.append(nut);
    }
    sidebar.append(nav);
    const cuoi = phan_tu('div', 'qt-sidebar-cuoi'), thoat = phan_tu('button', 'qt-dang-xuat'); thoat.type = 'button';
    thoat.innerHTML = '<i data-lucide="log-out" aria-hidden="true"></i><span>Đăng xuất</span>'; thoat.onclick = dang_xuat; cuoi.append(thoat); sidebar.append(cuoi);
    const trai = phan_tu('div', 'qt-header-trai'), mo_menu = phan_tu('button', 'qt-nut-menu'); mo_menu.type = 'button';
    mo_menu.setAttribute('aria-label', 'Mở menu'); mo_menu.setAttribute('aria-controls', sidebar.id); mo_menu.setAttribute('aria-expanded', 'false');
    mo_menu.innerHTML = '<i data-lucide="menu" aria-hidden="true"></i>';
    trai.append(mo_menu, phan_tu('span', 'qt-vi-tri', 'Quản trị viên / ' + (menu.find(m => m.ma === trang_hien_tai)?.ten || 'Không gian làm việc')));
    const tai_khoan = phan_tu('button', 'qt-tai-khoan'); tai_khoan.type = 'button'; tai_khoan.setAttribute('aria-haspopup', 'dialog');
    tai_khoan.setAttribute('aria-label', 'Xem tài khoản ' + nguoi.ho_ten);
    const chu_dau = Array.from(nguoi.ho_ten.trim())[0]?.toLocaleUpperCase('vi-VN') || '';
    const ten = document.createElement('span'); ten.append(phan_tu('strong', '', nguoi.ho_ten), phan_tu('small', '', nguoi.email));
    tai_khoan.append(phan_tu('span', 'qt-anh-dai-dien', chu_dau), ten); header.append(trai, tai_khoan);
    const hop = document.createElement('dialog'); hop.setAttribute('aria-labelledby', 'qt-tieu-de-tai-khoan');
    const tieu_de = phan_tu('h2', '', 'Thông tin tài khoản'); tieu_de.id = 'qt-tieu-de-tai-khoan';
    const thong_tin = phan_tu('dl', 'qt-thong-tin-tai-khoan');
    for (const [nhan, chu] of [['Họ tên',nguoi.ho_ten],['Email',nguoi.email],['Điện thoại',nguoi.so_dien_thoai || 'Chưa cập nhật'],['Vai trò','Quản trị viên'],['Trạng thái',nguoi.trang_thai ? 'Đang hoạt động' : 'Tạm khóa']]) thong_tin.append(phan_tu('dt', '', nhan), phan_tu('dd', '', chu));
    const hang = phan_tu('div', 'hang'), dong_hop = phan_tu('button', 'nut nut-chinh', 'Đóng'); dong_hop.type = 'button'; dong_hop.onclick = () => hop.close(); hang.append(dong_hop);
    hop.append(tieu_de, thong_tin, hang); document.body.append(hop);
    const nho = window.matchMedia('(max-width: 960px)');
    let dang_mo_menu = false;
    function cap_nhat_menu(mo) {
        const truoc = dang_mo_menu;
        dang_mo_menu = nho.matches && mo;
        sidebar.hidden = nho.matches && !dang_mo_menu;
        nen.hidden = !dang_mo_menu; noi_dung.inert = dang_mo_menu;
        document.body.style.overflow = dang_mo_menu ? 'hidden' : '';
        if (dang_mo_menu) { sidebar.setAttribute('role', 'dialog'); sidebar.setAttribute('aria-modal', 'true'); }
        else { sidebar.removeAttribute('role'); sidebar.removeAttribute('aria-modal'); }
        mo_menu.setAttribute('aria-expanded', String(dang_mo_menu));
        if (dang_mo_menu) dong_menu.focus();
        else if (truoc && nho.matches) mo_menu.focus();
    }
    mo_menu.onclick = () => cap_nhat_menu(true); dong_menu.onclick = () => cap_nhat_menu(false); nen.onclick = () => cap_nhat_menu(false);
    nho.addEventListener('change', () => cap_nhat_menu(false));
    document.addEventListener('keydown', e => {
        if (!dang_mo_menu) return;
        if (e.key === 'Escape') { e.preventDefault(); cap_nhat_menu(false); }
        if (e.key === 'Tab') {
            const cac_nut = [...sidebar.querySelectorAll('a[href],button:not(:disabled)')].filter(n => n.getClientRects().length);
            const dau = cac_nut[0], cuoi_cung = cac_nut.at(-1);
            if (e.shiftKey && document.activeElement === dau) { e.preventDefault(); cuoi_cung.focus(); }
            else if (!e.shiftKey && document.activeElement === cuoi_cung) { e.preventDefault(); dau.focus(); }
        }
    });
    function mo_tai_khoan() { cap_nhat_menu(false); hop.showModal(); }
    tai_khoan.onclick = mo_tai_khoan;
    cap_nhat_menu(false); ve_bieu_tuong();
    document.getElementById('qt-cho').hidden = true;
    document.getElementById('qt-khung').hidden = false;
    return nguoi;
}
