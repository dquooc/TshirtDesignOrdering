import {tao_nut_gio_hang, khoi_tao_gio_header, bao_loi_dem_gio} from './gio_hang_chung.js';
import { nguoi_dung_hien_tai, trang_vai_tro, dang_xuat, dia_chi_dang_nhap } from './xac_thuc.js';
export function ve_bieu_tuong() { window.lucide?.createIcons({ attrs: { class:'bieu-tuong', 'aria-hidden':'true' } }); }
export function thong_bao(noi_dung, la_loi = false) {
    let vung = document.querySelector('.thong-bao');
    if (!vung) { vung = document.createElement('div'); vung.className='thong-bao'; vung.setAttribute('aria-live','polite'); document.body.append(vung); }
    const muc = document.createElement('div'); muc.className='thong-bao-item' + (la_loi ? ' loi' : ''); muc.textContent=noi_dung;
    vung.append(muc); setTimeout(() => muc.remove(), 6000);
}
export function trang_thai(vung, loai, noi_dung, thu_lai) {
    vung.replaceChildren(); const khung=document.createElement('div'); khung.className='trang-thai';
    khung.setAttribute('role',loai==='loi' ? 'alert' : 'status');
    const chu=document.createElement('p'); chu.textContent=noi_dung;
    if(loai==='tai') chu.className='dang-tai'; khung.append(chu);
    if(thu_lai) {const nut=document.createElement('button');nut.className='nut nut-phu';nut.textContent='Thử lại';nut.onclick=thu_lai;khung.append(nut);}
    vung.append(khung);
}
export function mo_hop_thoai(tieu_de, noi_dung) {
    const hop=document.createElement('dialog'); const ten=document.createElement('h2');ten.id='tieu-de-hop';ten.textContent=tieu_de;
    hop.setAttribute('aria-labelledby',ten.id);const chu=document.createElement('p');chu.textContent=noi_dung;
    const hang=document.createElement('div');hang.className='hang';const dong=document.createElement('button');dong.className='nut nut-chinh';dong.textContent='Đã hiểu';dong.onclick=()=>hop.close();hang.append(dong);
    hop.append(ten,chu,hang);document.body.append(hop);hop.addEventListener('close',()=>hop.remove());hop.showModal();
}
export async function bo_cuc_khach_hang() {
    document.querySelector('[data-header]').innerHTML=`<div class="dau-trang"><div class="khung"><a class="thuong-hieu" href="/"><img src="/hinh_anh/logo_lam_net.png" width="1824" height="862" alt="TDO"></a><nav class="dieu-huong" aria-label="Điều hướng chính"><a href="/#dang-ao">Dáng áo</a><a href="/#quy-trinh">Cách đặt áo</a><a href="/#dang-ao">Thiết kế ngay</a></nav><div class="tai-khoan"><a class="nut nut-chinh" href="/dang_nhap.html">Đăng nhập <i data-lucide="arrow-up-right"></i></a></div></div></div>`;
    document.querySelector('[data-footer]').innerHTML=`<div class="chan-trang"><div class="khung"><div class="hang giua"><div><a class="thuong-hieu" href="/"><img src="/hinh_anh/logo_lam_net.png" width="1824" height="862" alt="TDO"></a><p>Áo của bạn. Dấu ấn của bạn.<br>Không gian dành cho phong cách riêng.</p></div><a href="/#dang-ao" class="nut nut-phu">Khám phá dáng áo <i data-lucide="arrow-up-right"></i></a></div><p class="ban-quyen">TshirtDesignOrdering · Thiết kế theo cách của bạn.</p></div></div>`;
    // Giữ vị trí/nền của Header; nút giỏ là liên kết thật trên mọi trang khách hàng.
    const tai_khoan=document.querySelector('.tai-khoan');
    const tac_vu=document.createElement('div'); tac_vu.className='tac-vu-header';
    tai_khoan.before(tac_vu); tac_vu.append(tai_khoan,tao_nut_gio_hang());
    // Phần Footer riêng của trang chủ giữ nguyên.

    if(document.body.dataset.trang==='trang-chu') {
        const chan=document.querySelector('.chan-trang .hang');
        chan.lastElementChild.remove();
        const menu=document.createElement('nav');menu.className='menu-chan-trang';menu.setAttribute('aria-label','Liên kết cuối trang');
        menu.innerHTML='<a href="/#dang-ao">Dáng áo</a><a href="/#quy-trinh">Cách đặt áo</a><a href="/#dang-ao">Thiết kế ngay</a><a href="/trang/khach_hang/tai_khoan.html">Tài khoản</a>';
        chan.append(menu);
    }
    ve_bieu_tuong();
    try {
        const nguoi=await nguoi_dung_hien_tai();
        if (!nguoi) { await khoi_tao_gio_header(null); return; }
        const vung=document.querySelector('.tai-khoan');vung.replaceChildren();
        const lien_ket=document.createElement('a');lien_ket.className='nut nut-chinh';lien_ket.href=trang_vai_tro(nguoi.vai_tro);lien_ket.textContent='Tài khoản';
        const nut=document.createElement('button');nut.className='nut nut-phu';nut.textContent='Đăng xuất';nut.onclick=dang_xuat;vung.append(lien_ket,nut);
        await khoi_tao_gio_header(nguoi);
    } catch(loi) {bao_loi_dem_gio();thong_bao(loi.message,true);}
}
export function bo_cuc_noi_bo(nguoi) {
    const ten=nguoi.vai_tro==='quan_tri'?'Quản trị viên':'Nhân viên';
    document.querySelector('[data-sidebar]').innerHTML=`<a href="/" class="thuong-hieu"><img src="/hinh_anh/logo_lam_net.png" width="1824" height="862" alt="TDO"></a><nav aria-label="Điều hướng nội bộ"><a href="${trang_vai_tro(nguoi.vai_tro)}" aria-current="page"><i data-lucide="layout-dashboard"></i>Tổng quan</a><a href="/"><i data-lucide="arrow-up-right"></i>Trang khách hàng</a></nav>`;
    const tren=document.querySelector('[data-topbar]');tren.innerHTML=`<div class="hang giua"><div class="hang"><button class="nut nut-phu nut-menu" aria-label="Mở hoặc đóng menu" aria-controls="sidebar" aria-expanded="false"><i data-lucide="menu"></i></button><span>${ten}</span></div><div class="hang"><span data-ten></span><button class="nut nut-phu" data-dang-xuat>Đăng xuất</button></div></div>`;
    tren.querySelector('[data-ten]').textContent=nguoi.ho_ten;tren.querySelector('[data-dang-xuat]').onclick=dang_xuat;
    tren.querySelector('.nut-menu').onclick=(su_kien)=>{const mo=document.querySelector('[data-sidebar]').classList.toggle('mo');su_kien.currentTarget.setAttribute('aria-expanded',String(mo));};ve_bieu_tuong();
}
window.addEventListener('het-phien',()=>location.replace(dia_chi_dang_nhap()));

window.addEventListener("load", ve_bieu_tuong);
