import {goi_api} from './api.js';
import {dang_nhap, yeu_cau_vai_tro, trang_vai_tro, trang_sau_dang_nhap} from './xac_thuc.js';
import {bo_cuc_khach_hang,bo_cuc_noi_bo,ve_bieu_tuong,trang_thai,thong_bao,mo_hop_thoai} from './giao_dien.js';
const trang=document.body.dataset.trang;
if(document.querySelector('[data-header]')) bo_cuc_khach_hang();
if(['trang-chu','san-pham','chi-tiet','tai-khoan','dang-ky'].includes(trang)) import('./khach_hang.js').catch(()=>thong_bao('Không tải được giao diện. Vui lòng tải lại trang.',true));
if(trang==='dang-nhap') {
    const form=document.querySelector('form');
    if(new URLSearchParams(location.search).get('da_dang_ky')==='1')document.querySelector('[data-loi]').textContent='Tạo tài khoản thành công. Vui lòng đăng nhập.';
    document.querySelector('[data-hien-mat-khau]').onclick=(e)=>{const hien=form.elements.mat_khau.type==='password';form.elements.mat_khau.type=hien?'text':'password';e.currentTarget.textContent=hien?'Ẩn mật khẩu':'Hiện mật khẩu';e.currentTarget.setAttribute('aria-pressed',String(hien));};
    form.addEventListener('submit',async(su_kien)=>{
        su_kien.preventDefault();const nut=form.querySelector('[type=submit]');if(nut.disabled)return;const loi_vung=document.querySelector('[data-loi]');loi_vung.textContent='';nut.disabled=true;nut.textContent='Đang đăng nhập…';
        try {const nguoi=await dang_nhap(form.elements.email.value.trim(),form.elements.mat_khau.value);location.replace(trang_sau_dang_nhap(nguoi.vai_tro));}
        catch(loi){loi_vung.textContent=loi.message;thong_bao(loi.message,true);}
        finally{form.elements.mat_khau.value='';nut.disabled=false;nut.textContent='Đăng nhập';}
    });
}
if(document.body.dataset.vaiTro) {
    async function khoi_tao() {
        try {
            const nguoi=await yeu_cau_vai_tro(document.body.dataset.vaiTro);if(!nguoi)return;
            if(document.querySelector('[data-sidebar]'))bo_cuc_noi_bo(nguoi);
            document.querySelector('[data-ten-nguoi-dung]').textContent=nguoi.ho_ten;
            document.querySelector('[data-noi-dung]').hidden=false;
            document.querySelector('[data-cho]').hidden=true;
        } catch(loi) {trang_thai(document.querySelector('[data-cho]'),'loi',loi.message,khoi_tao);}
    }
    khoi_tao();
}
ve_bieu_tuong();
