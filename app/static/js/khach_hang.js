import {tao_nut_xoa_ban, xoa_ban_thiet_ke} from './ban_thiet_ke_chung.js';
import {cap_nhat_dem_gio} from './gio_hang_chung.js';
import {goi_api} from './api.js';
import {cac_dang_ao, doc_nhom_dang_ao} from './dang_ao.js';
import {nguoi_dung_hien_tai,yeu_cau_vai_tro} from './xac_thuc.js';
import {trang_thai,thong_bao,mo_hop_thoai,ve_bieu_tuong} from './giao_dien.js';
import {GOC_KHACH,phan_tu,tai_cac_the,ve_the,tien_viet,so_tien_le,hien_anh} from './san_pham.js';
const trang=document.body.dataset.trang;
const doc=(duong)=>goi_api(duong,{xac_thuc:false});
const tim=(bo_chon)=>document.querySelector(bo_chon);

async function trang_chu() {
    const vung = tim('[data-loai-ao]'), muc_san_pham = tim('#san-pham-thiet-ke');
    const cho = tim('[data-san-pham-thiet-ke]');
    let luot = 0;
    function cuon_toi(muc) {
        const giam_chuyen_dong = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        muc.scrollIntoView({block: 'start', behavior: giam_chuyen_dong ? 'instant' : 'smooth'});
    }
    // Header dùng /#dang-ao, Hero dùng #dang-ao; cả hai cuộn tại trang hiện tại.
    document.addEventListener('click', function(su_kien) {
        const lien_ket = su_kien.target.closest('a');
        if (!lien_ket || su_kien.button !== 0 || su_kien.ctrlKey || su_kien.metaKey || su_kien.shiftKey || su_kien.altKey) return;
        const duong_dan = lien_ket.getAttribute('href');
        if (duong_dan !== '#dang-ao' && duong_dan !== '/#dang-ao') return;
        su_kien.preventDefault();
        history.replaceState(null, '', '#dang-ao');
        cuon_toi(tim('#dang-ao'));
    });
    async function chon_dang(dang) {
        const lan = ++luot;
        for (const nut of vung.querySelectorAll('button')) nut.setAttribute('aria-pressed', String(nut.dataset.dang === dang.ten));
        tim('[data-ten-dang-chon]').textContent = dang.ten;
        // Chỉ dành chỗ cho danh sách sau khi khách chọn một dáng áo.
        muc_san_pham.hidden = false;
        cho.replaceChildren();
        if (dang.loi_tai || !dang.ma_loai_ao) {
            const noi_dung = dang.loi_tai ? 'Chưa tải được danh sách áo. Vui lòng tải lại trang.' : 'Dáng áo này chưa có sản phẩm.';
            cho.append(phan_tu('p', 'chu-phu', noi_dung));
            cuon_toi(muc_san_pham);
            return;
        }
        trang_thai(cho,'tai','Đang tải sản phẩm thuộc ' + dang.ten + '…');
        cuon_toi(muc_san_pham);
        try {
            // Đọc lại theo MaLoaiAo để thấy sản phẩm Admin vừa thêm/đổi trạng thái.
            const san_pham_moi = await doc('/san-pham?ma_loai_ao=' + encodeURIComponent(dang.ma_loai_ao));
            if (lan !== luot) return;
            const ds = await tai_cac_the(san_pham_moi.filter(function(sp) { return sp.trang_thai && sp.ma_loai_ao === dang.ma_loai_ao; }));
            if (lan !== luot) return;
            cho.replaceChildren();
            if (!ds.length) { cho.append(phan_tu('p', 'chu-phu', 'Dáng áo này chưa có sản phẩm.')); return; }
            for (const sp of ds) {
                const the = ve_the(sp), url = GOC_KHACH + 'thiet_ke.html?san_pham=' + sp.ma_san_pham;
                // Đi thẳng Canvas sản phẩm, không qua trang chi tiết.
                for (const a of the.querySelectorAll('a')) { a.href = url; a.setAttribute('aria-label','Thiết kế ' + sp.ten_san_pham); }
                const cta = phan_tu('a','nut nut-chinh','Thiết kế ngay'); cta.href = url;
                the.append(cta); cho.append(the);
            }
        } catch (loi) {
            if (lan !== luot) return;
            cho.replaceChildren(phan_tu('p', 'loi', 'Không tải được sản phẩm. Chọn lại dáng áo để thử lại.'));
        }
    }
    function ve(ds, dang_tai = false) {
        vung.replaceChildren();
        for (const dang of ds) {
            const the = phan_tu('button', 'loai-ao-bien-tap'); the.type = 'button';
            the.disabled = dang_tai; the.dataset.dang = dang.ten;
            the.setAttribute('aria-pressed','false'); the.onclick = function() { chon_dang(dang); };
            const anh = phan_tu('div','anh-loai-ao'), ten = phan_tu('div','ten-loai-ao');
            const mui_ten = phan_tu('i'); mui_ten.dataset.lucide = 'arrow-up-right';
            ten.append(phan_tu('span','',dang.ten),mui_ten);
            // Giữ ảnh minh họa/lookbook đã có; Canvas luôn lấy ảnh sản phẩm thật từ API.
            hien_anh(anh,dang.anh,'Minh họa dáng ' + dang.ten);
            the.append(anh,ten);
            vung.append(the);
        }
        ve_bieu_tuong();
    }
    async function tai() {
        vung.setAttribute('aria-busy','true');
        ve(cac_dang_ao, true);
        try {
            const ds = await doc_nhom_dang_ao(); ve(ds);
        } catch (loi) {
            ve(cac_dang_ao.map(function(dang) { return {...dang, loi_tai: true}; }));
        } finally { vung.setAttribute('aria-busy','false'); }
    }
    tai();
}
async function danh_sach() {
    const vung=tim('[data-san-pham]'),form=tim('[data-bo-loc]');let cac_the=[],luot=0,dang_tai=false;
    async function tai() {
        const lan=++luot;dang_tai=true;trang_thai(vung,'tai','Đang tải ảnh và giá sản phẩm…');tim('[data-so-ket-qua]').textContent='';
        cac_the=[];
        try {
            const loai=form.elements.loai.value;
            const ds=await doc('/san-pham'+(loai?'?ma_loai_ao='+encodeURIComponent(loai):''));
            const ket_qua=await tai_cac_the(ds);if(lan!==luot)return;cac_the=ket_qua;dang_tai=false;ve();
        }catch(loi){if(lan===luot){dang_tai=false;trang_thai(vung,'loi',loi.message,tai);}}
    }
    function ve(){
        if(dang_tai)return;
        const tu_khoa=form.elements.tim_kiem.value.trim().toLocaleLowerCase('vi');
        const ds=cac_the.filter(m=>m.ten_san_pham.toLocaleLowerCase('vi').includes(tu_khoa));
        const chieu=form.elements.sap_xep.value;
        if(chieu!=='mac-dinh')ds.sort((a,b)=>{
            if(a.gia_tu===null)return b.gia_tu===null?0:1;if(b.gia_tu===null)return -1;
            const chenhlech=so_tien_le(a.gia_tu)<so_tien_le(b.gia_tu)?-1:so_tien_le(a.gia_tu)>so_tien_le(b.gia_tu)?1:0;
            return chieu==='tang'?chenhlech:-chenhlech;
        });
        tim('[data-so-ket-qua]').textContent=ds.length+' sản phẩm';
        if(!ds.length)trang_thai(vung,'rong','Không có sản phẩm phù hợp.');else vung.replaceChildren(...ds.map(ve_the));
    }
    form.addEventListener('submit',e=>e.preventDefault());form.elements.loai.onchange=tai;
    form.elements.tim_kiem.oninput=ve;form.elements.sap_xep.onchange=ve;
    try{const loai=await doc('/loai-ao');for(const muc of loai)form.elements.loai.add(new Option(muc.ten_loai_ao,muc.ma_loai_ao));
        const ma=new URLSearchParams(location.search).get('loai');if(loai.some(m=>String(m.ma_loai_ao)===ma))form.elements.loai.value=ma;
    }catch(loi){thong_bao('Không tải được bộ lọc loại áo: '+loi.message,true);}tai();
}
async function chi_tiet() {
    const ma=Number(new URLSearchParams(location.search).get('id')),cho=tim('[data-cho-san-pham]');
    if(!Number.isInteger(ma)||ma<=0||ma>2147483647){trang_thai(cho,'loi','Mã sản phẩm không hợp lệ.');return;}
    try {
        const [sp,bien_the,anh,mau,kich_thuoc]=await Promise.all([doc('/san-pham/'+ma),doc(`/san-pham/${ma}/bien-the`),doc(`/san-pham/${ma}/hinh-anh`),doc('/mau-sac'),doc('/kich-thuoc')]);
        cho.hidden=true;tim('[data-chi-tiet]').hidden=false;tim('[data-ten-sp]').textContent=sp.ten_san_pham;
        document.title=sp.ten_san_pham+' · TshirtDesignOrdering';tim('[data-mo-ta]').textContent=sp.mo_ta||'Chưa cập nhật mô tả.';
        tim('[data-chat-lieu]').textContent=sp.chat_lieu||'Chưa cập nhật chất liệu';
        const form=tim('[data-chon-bien-the]'),them=tim('[data-them-gio]');let dang_gui=false;
        function chon(){return bien_the.find(b=>String(b.ma_mau)===form.elements.mau.value&&String(b.ma_kich_thuoc)===form.elements.kich_thuoc.value);}
        function ve_anh(){const b=chon();const ds=anh.filter(a=>a.ma_bien_the===null||a.ma_bien_the===b?.ma_bien_the);
            ds.sort((a,b)=>Number(b.la_anh_chinh)-Number(a.la_anh_chinh));
            hien_anh(tim('[data-anh-lon]'),ds[0]?.duong_dan_anh,sp.ten_san_pham);const nho=tim('[data-anh-nho]');nho.replaceChildren();
            for(const [i,a] of ds.entries()){const nut=phan_tu('button','anh-nho');nut.type='button';nut.setAttribute('aria-label','Xem ảnh '+(i+1));hien_anh(nut,a.duong_dan_anh,sp.ten_san_pham);nut.onclick=()=>hien_anh(tim('[data-anh-lon]'),a.duong_dan_anh,sp.ten_san_pham);nho.append(nut);}
        }
        function cap_nhat(){const b=chon();tim('[data-gia]').textContent=b?tien_viet(b.gia_ban):'Chưa có biến thể';
            tim('[data-ton]').textContent=b?(b.so_luong_ton>0?'Còn '+b.so_luong_ton+' áo':'Tạm hết hàng'):'Không có lựa chọn mở bán';
            form.elements.so_luong.max=b?.so_luong_ton||1;them.disabled=dang_gui||!b||b.so_luong_ton<1;ve_anh();}
        function doi_mau(){const cu=form.elements.kich_thuoc.value;form.elements.kich_thuoc.replaceChildren();
            for(const b of bien_the.filter(b=>String(b.ma_mau)===form.elements.mau.value))form.elements.kich_thuoc.add(new Option(kich_thuoc.find(k=>k.ma_kich_thuoc===b.ma_kich_thuoc)?.ten_kich_thuoc||'Kích thước #'+b.ma_kich_thuoc,b.ma_kich_thuoc));
            if([...form.elements.kich_thuoc.options].some(o=>o.value===cu))form.elements.kich_thuoc.value=cu;cap_nhat();}
        for(const id of new Set(bien_the.map(b=>b.ma_mau)))form.elements.mau.add(new Option(mau.find(m=>m.ma_mau===id)?.ten_mau||'Màu #'+id,id));
        form.elements.mau.onchange=doi_mau;form.elements.kich_thuoc.onchange=cap_nhat;doi_mau();
        form.addEventListener('submit',async(e)=>{e.preventDefault();if(dang_gui)return;
            const b=chon(),so_luong=Number(form.elements.so_luong.value);if(!b||!Number.isInteger(so_luong)||so_luong<1||so_luong>b.so_luong_ton){thong_bao('Vui lòng chọn số lượng hợp lệ trong tồn kho.',true);return;}
            dang_gui=true;cap_nhat();tim('[data-loi-gio]').textContent='';
            try {const nguoi=await nguoi_dung_hien_tai();if(!nguoi){location.assign('/dang_nhap.html');return;}
                if(nguoi.vai_tro!=='khach_hang')throw new Error('Chỉ tài khoản khách hàng được thêm giỏ.');
                await goi_api('/gio-hang/chi-tiet',{phuong_thuc:'POST',du_lieu:{ma_bien_the:b.ma_bien_the,so_luong}});
                const da_dem = await cap_nhat_dem_gio();
                thong_bao('Đã thêm '+so_luong+' áo vào giỏ hàng.');tim('[data-loi-gio]').textContent='Đã thêm vào giỏ.' + (da_dem ? '' : ' Chưa tải lại được số áo trên Header; mở giỏ để xem.');
            }catch(loi){tim('[data-loi-gio]').textContent=loi.message;thong_bao(loi.message,true);}
            finally{dang_gui=false;cap_nhat();}
        });
        tim('[data-thiet-ke]').onclick=()=>{const b=chon();location.assign(GOC_KHACH+'thiet_ke.html?san_pham='+ma+(b?'&bien_the='+b.ma_bien_the:''));};
    }catch(loi){trang_thai(cho,'loi',loi.message,()=>location.reload());}
}
async function tai_khoan(){
    const cho=tim('[data-cho-tai-khoan]');
    try{const nguoi=await yeu_cau_vai_tro('khach_hang');if(!nguoi)return;
        cho.hidden=true;tim('[data-tai-khoan]').hidden=false;tim('[data-ten-khach]').textContent=nguoi.ho_ten;
        for(const ten of ['ho_ten','email','so_dien_thoai'])tim('[data-thong-tin="'+ten+'"]').textContent=nguoi[ten]||'Chưa cập nhật';
        let lan=0, dang_xoa_ban=false;
        async function chuyen(muc){const luot=++lan;const vung=tim('[data-danh-sach-ca-nhan]');
            for(const nut of document.querySelectorAll('[data-muc]')){const chon=nut.dataset.muc===muc;nut.setAttribute('aria-pressed',String(chon));}
            tim('[data-ho-so]').hidden=muc!=='ho-so';vung.hidden=muc==='ho-so';if(muc==='ho-so')return;
            trang_thai(vung,'tai','Đang tải dữ liệu của bạn…');
            try{const ds=await goi_api(muc==='thiet-ke'?'/thiet-ke/cua-toi':'/don-hang/cua-toi');if(luot!==lan)return;
                if(!ds.length){trang_thai(vung,'rong',muc==='thiet-ke'?'Bạn chưa có bản thiết kế.':'Bạn chưa có đơn hàng.');return;}
                const cuon=phan_tu('div','bang-cuon'),bang=document.createElement('table');const dau=document.createElement('thead'),hang=document.createElement('tr');
                const cot=muc==='thiet-ke'?['Bản thiết kế','Mã sản phẩm','Cập nhật','Thao tác']:['Mã đơn','Ngày đặt','Trạng thái','Tổng thanh toán'];
                for(const ten of cot){const o=phan_tu('th','',ten);o.scope='col';hang.append(o);}dau.append(hang);bang.append(dau);
                const than=document.createElement('tbody');
                const trang_thai_don={cho_xac_nhan:'Chờ xác nhận',da_xac_nhan:'Đã xác nhận',dang_xu_ly:'Đang xử lý',dang_in:'Đang in',dang_giao:'Đang giao',da_giao:'Đã giao',da_huy:'Đã hủy'};
                for(const dong of ds){const h=document.createElement('tr');const gia_tri=muc==='thiet-ke'?[dong.ten_ban_thiet_ke,'#'+dong.ma_san_pham,new Date(dong.ngay_cap_nhat).toLocaleString('vi-VN')]:[dong.ma_don,new Date(dong.ngay_dat).toLocaleString('vi-VN'),trang_thai_don[dong.trang_thai]||dong.trang_thai,tien_viet(dong.tong_thanh_toan)];
                    for(const [i,gia] of gia_tri.entries()){const o=phan_tu('td','',gia);if(muc==='thiet-ke'&&i===0){const a=phan_tu('a','lien-ket',gia);a.href=GOC_KHACH+'thiet_ke.html?ban='+dong.ma_ban_thiet_ke;o.replaceChildren(a);}h.append(o);}
                    if (muc === 'thiet-ke') {
                        const o = document.createElement('td');
                        const nut = tao_nut_xoa_ban(dong.ten_ban_thiet_ke);
                        nut.onclick = async function() {
                            if (dang_xoa_ban) return;
                            dang_xoa_ban = true;
                            try {
                                if (!await xoa_ban_thiet_ke(dong.ma_ban_thiet_ke,nut)) return;
                                thong_bao('Đã xóa bản thiết kế.');
                                if (luot === lan) await chuyen('thiet-ke');
                            } catch (loi) { thong_bao(loi.message,true); }
                            finally { dang_xoa_ban = false; }
                        };
                        o.append(nut); h.append(o);
                    }
                    than.append(h);
                }
                bang.append(than);cuon.append(bang);vung.replaceChildren(cuon);ve_bieu_tuong();
            }catch(loi){if(luot===lan)trang_thai(vung,'loi',loi.message,()=>chuyen(muc));}
        }
        for(const nut of document.querySelectorAll('[data-muc]'))nut.onclick=()=>chuyen(nut.dataset.muc);chuyen('ho-so');
    }catch(loi){trang_thai(cho,'loi',loi.message,tai_khoan);}
}
function dang_ky(){const form=tim('[data-dang-ky]');let dang_gui=false;
    form.addEventListener('submit',async(e)=>{e.preventDefault();if(dang_gui)return;const loi_vung=tim('[data-loi]');loi_vung.textContent='';
        if(!form.elements.ho_ten.value.trim()){loi_vung.textContent='Vui lòng nhập họ tên.';return;}
        if(form.elements.mat_khau.value!==form.elements.xac_nhan.value){loi_vung.textContent='Mật khẩu xác nhận chưa khớp.';return;}
        dang_gui=true;const nut=form.querySelector('[type=submit]');nut.disabled=true;nut.textContent='Đang tạo tài khoản…';
        try{await goi_api('/auth/register',{phuong_thuc:'POST',xac_thuc:false,du_lieu:{ho_ten:form.elements.ho_ten.value.trim(),email:form.elements.email.value.trim(),mat_khau:form.elements.mat_khau.value,so_dien_thoai:form.elements.so_dien_thoai.value.trim()||null}});
            location.replace('/dang_nhap.html?da_dang_ky=1');
        }catch(loi){loi_vung.textContent=loi.message;}
        finally{dang_gui=false;nut.disabled=false;nut.textContent='Tạo tài khoản';form.elements.mat_khau.value='';form.elements.xac_nhan.value='';}
    });
}
if(trang==='trang-chu')trang_chu();
if(trang==='san-pham')danh_sach();
if(trang==='chi-tiet')chi_tiet();
if(trang==='tai-khoan')tai_khoan();
if(trang==='dang-ky')dang_ky();
