import {cap_nhat_dem_gio} from './gio_hang_chung.js';
import {goi_api} from './api.js';
import {yeu_cau_vai_tro} from './xac_thuc.js';
import {thong_bao,ve_bieu_tuong} from './giao_dien.js';
import {phan_tu,so_tien_le,tien_viet,dia_chi_anh} from './san_pham.js';
import {KhungThietKe,tai_anh} from './thiet_ke_canvas.js';
import {du_lieu_dong,dau_vet,da_dat_hang,nam_trong_vung,lam_tron,luu_ban} from './thiet_ke_du_lieu.js';
const el=id=>document.getElementById(id),doc=url=>goi_api(url,{xac_thuc:false});
const ten_mat={mat_truoc:'Mặt trước',mat_sau:'Mặt sau'};
const s={ma:null,ma_san_pham:null,dong:[],ma_dong:new Map(),khoa:false,khong_ro:false,dau_vet:null};
let khung,bien_the=[],vung=[],anh=[],meta={he_toa_do:'pixel_anh_goc_v1',khung:{}},ban=false,san_sang=false,loi_ve=false,da_sua=false,chon=null,lich_su=[],vi_tri=-1;
const bien_the_chon=()=>bien_the.find(b=>String(b.ma_mau)===el('mau').value&&String(b.ma_kich_thuoc)===el('kich-thuoc').value);
const mat=()=>el('mat').value;
function bao_loi(loi){el('thong-diep').textContent=loi.message;el('thong-diep').className='loi';thong_bao(loi.message,true);}
function dieu_khien(){
    const cam=!san_sang||ban||loi_ve||s.khong_ro;
    el('san-pham').disabled=ban;
    document.querySelectorAll('[data-sua]').forEach(o=>o.disabled=cam||s.khoa);
    // Vẫn cho chọn lại biến thể khi ảnh của lựa chọn hiện tại bị lỗi.
    for(const id of ['mau','kich-thuoc','mat'])el(id).disabled=!san_sang||ban||s.khong_ro;
    for(const id of ['vung','so-luong','lop'])el(id).disabled=cam;
    if(dong_chon()?.loai_thanh_phan==='hinh_anh')el('noi_dung').disabled=true;
    el('undo').disabled=cam||s.khoa||vi_tri<=0;el('redo').disabled=cam||s.khoa||vi_tri>=lich_su.length-1;
    el('sao-chep').disabled=ban||!s.ma||s.khong_ro;el('them-gio').disabled=cam||!bien_the_chon();
    if(khung){khung.canvas.getObjects().forEach(o=>{if(o.du_lieu)o.set({selectable:!cam&&!s.khoa,evented:!cam&&!s.khoa});});khung.canvas.requestRenderAll();}
}
function ghi_lich_su(){const du_lieu=JSON.stringify(s.dong);if(lich_su[vi_tri]===du_lieu)return;lich_su=lich_su.slice(0,vi_tri+1);lich_su.push(du_lieu);if(lich_su.length>60)lich_su.shift();vi_tri=lich_su.length-1;da_sua=true;cap_nhat();}
function dong_chon(){return s.dong.find(d=>d.khoa===chon);}
function chon_dong(khoa){chon=khoa;const d=dong_chon();el('thuoc-tinh').hidden=!d;
    if(d){for(const ten of ['toa_do_x','toa_do_y','chieu_rong','chieu_cao','goc_xoay','thu_tu_lop','noi_dung','mau_sac'])el(ten).value=d[ten]??'';el('noi_dung').disabled=d.loai_thanh_phan==='hinh_anh'||s.khoa;el('lop').value=khoa;}
}
function cap_nhat(){
    const lop=el('lop');lop.replaceChildren();for(const d of [...s.dong].filter(d=>d.mat_thiet_ke===mat()).sort((a,b)=>a.thu_tu_lop-b.thu_tu_lop))lop.add(new Option(`${d.thu_tu_lop+1}. ${d.loai_thanh_phan==='hinh_anh'?'Ảnh #'+d.ma_anh_tai_len:d.noi_dung}`,d.khoa));
    if(chon)lop.value=chon;
    const gia=el('gia');gia.replaceChildren();let tong=so_tien_le(bien_the_chon()?.gia_ban),du_gia=tong!==null;
    gia.append(phan_tu('p','', 'Giá áo: '+(du_gia?tien_viet(bien_the_chon().gia_ban):'Chưa có biến thể')));
    for(const ma of new Set(s.dong.map(d=>d.ma_vung_thiet_ke))){const v=vung.find(v=>v.ma_vung_thiet_ke===ma);const phi=so_tien_le(v?.gia_in);if(phi===null)du_gia=false;else if(tong!==null)tong+=phi;
        gia.append(phan_tu('p','',`${ten_mat[v?.vi_tri]||'Vùng'} #${ma}: ${phi===null?'Chưa cấu hình giá':tien_viet(v.gia_in)}`));}
    const hien_tien=so=>tien_viet(`${so/100n}.${String(so%100n).padStart(2,'0')}`);
    gia.append(phan_tu('strong','',du_gia?'Đơn giá dự kiến: '+hien_tien(tong):'Chưa đủ dữ liệu để tính giá'));
    const sl=Number(el('so-luong').value);if(du_gia&&Number.isInteger(sl)&&sl>0&&sl<=2147483647)gia.append(phan_tu('p','','Tổng dự kiến: '+hien_tien(tong*BigInt(sl))));
    el('ton-kho').textContent=bien_the_chon()?'Tồn kho: '+bien_the_chon().so_luong_ton:'Chưa có biến thể';dieu_khien();
}
function anh_mat(vi_tri){const b=bien_the_chon();const ds=anh.filter(a=>a.loai_anh===vi_tri&&(a.ma_bien_the===null||a.ma_bien_the===b?.ma_bien_the));
    return ds.find(a=>a.ma_bien_the===b?.ma_bien_the&&a.la_anh_chinh)||ds.find(a=>a.ma_bien_the===b?.ma_bien_the)||ds.find(a=>a.la_anh_chinh)||ds[0];}
async function kiem_tra_anh(){
    for(const m of new Set(vung.map(v=>v.vi_tri))){const a=anh_mat(m);if(!a)throw new Error('Thiếu ảnh '+ten_mat[m]+' cho biến thể đã chọn.');
        const h=await tai_anh(dia_chi_anh(a.duong_dan_anh));const cu=meta.khung[m];if(cu&&(cu.rong!==h.naturalWidth||cu.cao!==h.naturalHeight))throw new Error('Kích thước ảnh gốc đã thay đổi; không thể tự chuyển tọa độ thiết kế.');
        for(const v of vung.filter(v=>v.vi_tri===m)){if(Number(v.toa_do_x)<0||Number(v.toa_do_y)<0||Number(v.chieu_rong)<=0||Number(v.chieu_cao)<=0||Number(v.toa_do_x)+Number(v.chieu_rong)>h.naturalWidth||Number(v.toa_do_y)+Number(v.chieu_cao)>h.naturalHeight)throw new Error('Vùng #'+v.ma_vung_thiet_ke+' không nằm trong ảnh gốc. Cần kiểm tra cấu hình.');}
        meta.khung[m]={rong:h.naturalWidth,cao:h.naturalHeight};
    }
}
async function ve(){try{const a=anh_mat(mat());if(!a)throw new Error('Không có ảnh áo cho mặt đang chọn.');await khung.ve(s.dong,mat(),a,s.khoa||ban);loi_ve=false;chon_dong(null);}catch(loi){loi_ve=true;throw loi;}finally{cap_nhat();}}
async function thao_tac(viec){if(ban)return;ban=true;dieu_khien();try{await viec();}catch(loi){bao_loi(loi);}finally{ban=false;dieu_khien();}}
function doi_vung(){el('vung').replaceChildren();for(const v of vung.filter(v=>v.vi_tri===mat()))el('vung').add(new Option(`${ten_mat[v.vi_tri]} · vùng #${v.ma_vung_thiet_ke}`,v.ma_vung_thiet_ke));}
async function them(loai,ma_anh=null){
    if(s.khoa||!san_sang||loi_ve)return;
    const v=vung.find(v=>String(v.ma_vung_thiet_ke)===el('vung').value);if(!v)throw new Error('Chọn vùng in hợp lệ.');
    const chu=el('chu-moi').value.trim();if(loai==='chu'&&!chu)throw new Error('Nhập văn bản trước khi thêm.');
    let rong,cao;
    if(loai==='hinh_anh'){const a=await khung.anh_khach(ma_anh);const ti_le=Math.min(Number(v.chieu_rong)*0.6/a.naturalWidth,Number(v.chieu_cao)*0.6/a.naturalHeight);rong=a.naturalWidth*ti_le;cao=a.naturalHeight*ti_le;}
    else{const t=new fabric.Text(chu,{fontFamily:'Be Vietnam Pro',fontSize:32});const ti_le=Math.min(1,Number(v.chieu_rong)*0.8/t.width,Number(v.chieu_cao)*0.8/t.height);rong=t.width*ti_le;cao=t.height*ti_le;}
    const d={khoa:crypto.randomUUID(),ma_vung_thiet_ke:v.ma_vung_thiet_ke,ma_anh_tai_len:ma_anh,loai_thanh_phan:loai,noi_dung:loai==='chu'?chu:null,mat_thiet_ke:mat(),toa_do_x:lam_tron(Number(v.toa_do_x)+(Number(v.chieu_rong)-rong)/2),toa_do_y:lam_tron(Number(v.toa_do_y)+(Number(v.chieu_cao)-cao)/2),chieu_rong:lam_tron(rong),chieu_cao:lam_tron(cao),goc_xoay:0,mau_sac:loai==='chu'?'#171717':null,phong_chu:loai==='chu'?'Be Vietnam Pro':null,co_chu:loai==='chu'?32:null,thu_tu_lop:s.dong.length};
    if(!nam_trong_vung(d,v))throw new Error('Vùng quá nhỏ để chứa thành phần.');s.dong.push(d);ghi_lich_su();await ve();
}
async function luu(){
    if(!s.dong.length)throw new Error('Thêm ít nhất một thành phần trước khi lưu.');
    for(const d of s.dong){if(!nam_trong_vung(d,vung.find(v=>v.ma_vung_thiet_ke===d.ma_vung_thiet_ke)))throw new Error('Thành phần không nằm trong vùng in.');}
    await kiem_tra_anh();meta.ma_bien_the=bien_the_chon()?.ma_bien_the;
    const ket_qua=await luu_ban(s,el('ten-ban').value,meta);da_sua=false;lich_su=[JSON.stringify(s.dong)];vi_tri=0;
    el('thong-diep').className='';el('thong-diep').textContent='Đã lưu bản #'+ket_qua.ban_thiet_ke.ma_ban_thiet_ke;cap_nhat();
}
async function mo_anh_cua_toi(){const ds=await goi_api('/anh-tai-len');el('anh-cua-toi').replaceChildren(new Option('Chọn ảnh đã tải lên',''));for(const a of ds)el('anh-cua-toi').add(new Option(a.ten_tep,a.ma_anh_tai_len));}
async function khoi_tao(){
    try{
        if(document.readyState!=='complete')await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
        if(!await yeu_cau_vai_tro('khach_hang'))return;
        if(!window.fabric||fabric.version!=='5.3.0')throw new Error('Không tải được Fabric.js 5.3.0. Kiểm tra kết nối CDN rồi tải lại trang.');
        await document.fonts.load('32px "Be Vietnam Pro"');
        const params=new URLSearchParams(location.search);s.ma=Number(params.get('ban'))||null;s.ma_san_pham=Number(params.get('san_pham'))||null;
        if(s.ma&&(!Number.isInteger(s.ma)||s.ma<1))throw new Error('Mã bản thiết kế không hợp lệ.');
        if(s.ma){const du_lieu=await goi_api('/thiet-ke/'+s.ma);s.ma_san_pham=du_lieu.ban_thiet_ke.ma_san_pham;s.dau_vet=dau_vet(du_lieu);el('ten-ban').value=du_lieu.ban_thiet_ke.ten_ban_thiet_ke;
            s.dong=du_lieu.chi_tiet.map(d=>({...du_lieu_dong(d),khoa:String(d.ma_chi_tiet)}));for(const d of du_lieu.chi_tiet)s.ma_dong.set(String(d.ma_chi_tiet),d.ma_chi_tiet);
            let cau_hinh;try{cau_hinh=JSON.parse(du_lieu.ban_thiet_ke.du_lieu_mat_truoc);}catch{}
            if(cau_hinh?.he_toa_do!=='pixel_anh_goc_v1'||!cau_hinh.khung){s.khoa=true;throw new Error('Bản cũ chưa xác định hệ tọa độ. Không tự chuyển đổi; cần làm rõ dữ liệu trước khi mở Canvas.');}
            meta=cau_hinh;s.khoa=await da_dat_hang(s.ma);
            if(s.khoa)el('thong-diep').textContent='Bản đã đặt hàng: chỉ xem theo cấu hình hiện tại. Sao chép để chỉnh sửa; đây không phải bản xem sản xuất lịch sử.';
        }
        const [san_pham,mau,kt]=await Promise.all([doc('/san-pham'),doc('/mau-sac'),doc('/kich-thuoc')]);
        el('san-pham').replaceChildren(new Option('Chọn sản phẩm',''));for(const sp of san_pham)el('san-pham').add(new Option(sp.ten_san_pham,sp.ma_san_pham));
        el('san-pham').onchange=()=>{if(!da_sua||confirm('Chuyển sản phẩm sẽ rời bản hiện tại. Tiếp tục?')){da_sua=false;location.assign('?san_pham='+el('san-pham').value);}else el('san-pham').value=s.ma_san_pham;};
        if(!s.ma_san_pham){el('thong-diep').textContent='Chọn sản phẩm bên trái để bắt đầu.';return;}
        if(!Number.isInteger(s.ma_san_pham)||s.ma_san_pham<1||s.ma_san_pham>2147483647)throw new Error('Mã sản phẩm không hợp lệ.');
        el('san-pham').value=String(s.ma_san_pham);
        [bien_the,vung,anh]=await Promise.all([doc(`/san-pham/${s.ma_san_pham}/bien-the`),doc(`/san-pham/${s.ma_san_pham}/vung-thiet-ke`),doc(`/san-pham/${s.ma_san_pham}/hinh-anh`)]);
        const bo_qua=vung.filter(v=>!ten_mat[v.vi_tri]);vung=vung.filter(v=>ten_mat[v.vi_tri]);
        if(bo_qua.length)el('gioi-han-vung').textContent='Chưa hỗ trợ vùng ngực/tay: API chưa xác định mặt áo tương ứng. Không tự ánh xạ.';
        if(!vung.length||!bien_the.length)throw new Error('Sản phẩm chưa có vùng mặt trước/sau hoặc biến thể mở bán.');
        for(const id of new Set(bien_the.map(b=>b.ma_mau)))el('mau').add(new Option(mau.find(m=>m.ma_mau===id)?.ten_mau||'Màu #'+id,id));
        const b_cu=bien_the.find(b=>b.ma_bien_the===(Number(params.get('bien_the'))||meta.ma_bien_the));if(b_cu)el('mau').value=b_cu.ma_mau;
        function kich_thuoc(){el('kich-thuoc').replaceChildren();for(const b of bien_the.filter(b=>String(b.ma_mau)===el('mau').value))el('kich-thuoc').add(new Option(kt.find(k=>k.ma_kich_thuoc===b.ma_kich_thuoc)?.ten_kich_thuoc||'Cỡ #'+b.ma_kich_thuoc,b.ma_kich_thuoc));}
        kich_thuoc();if(b_cu)el('kich-thuoc').value=b_cu.ma_kich_thuoc;
        for(const m of new Set(vung.map(v=>v.vi_tri)))el('mat').add(new Option(ten_mat[m],m));doi_vung();
        khung=new KhungThietKe(vung,(khoa,d)=>{if(s.khoa||ban)return;s.dong=s.dong.map(x=>x.khoa===khoa?d:x);ghi_lich_su();chon_dong(khoa);},chon_dong,bao_loi);
        await kiem_tra_anh();await ve();san_sang=true;lich_su=[JSON.stringify(s.dong)];vi_tri=0;cap_nhat();
        el('mau').onchange=()=>thao_tac(async()=>{kich_thuoc();loi_ve=true;await kiem_tra_anh();await ve();da_sua=true;});
        el('kich-thuoc').onchange=()=>thao_tac(async()=>{loi_ve=true;await kiem_tra_anh();await ve();da_sua=true;});
        el('mat').onchange=()=>thao_tac(async()=>{doi_vung();await ve();});
        mo_anh_cua_toi().catch(bao_loi);
    }catch(loi){loi_ve=true;bao_loi(loi);}finally{dieu_khien();}
}
el('them-chu').onclick=()=>thao_tac(()=>them('chu'));
el('them-anh-cu').onclick=()=>thao_tac(()=>{const ma=Number(el('anh-cua-toi').value);if(!ma)throw new Error('Chọn ảnh của bạn.');return them('hinh_anh',ma);});
el('tep').onchange=()=>thao_tac(async()=>{const tep=el('tep').files[0];if(!tep)return;
    if(tep.size>5*1024*1024||! /\.(jpe?g|png)$/i.test(tep.name))throw new Error('Chọn JPG/JPEG/PNG tối đa 5MB.');
    const du_lieu=new FormData();du_lieu.append('tep',tep);const a=await goi_api('/anh-tai-len',{phuong_thuc:'POST',du_lieu});el('tep').value='';await mo_anh_cua_toi();await them('hinh_anh',a.ma_anh_tai_len);
});
el('lop').onchange=()=>khung.chon_lop(el('lop').value);
el('xoa').onclick=()=>thao_tac(async()=>{if(!chon)return;s.dong=s.dong.filter(d=>d.khoa!==chon);chon=null;ghi_lich_su();await ve();});
el('ap-dung').onclick=()=>thao_tac(async()=>{const cu=dong_chon();if(!cu)return;const d={...cu};
    for(const ten of ['toa_do_x','toa_do_y','chieu_rong','chieu_cao','goc_xoay','thu_tu_lop'])d[ten]=lam_tron(el(ten).value);
    if(!Number.isInteger(d.thu_tu_lop)||d.thu_tu_lop<0||d.thu_tu_lop>2147483647||d.goc_xoay<0||d.goc_xoay>360)throw new Error('Thứ tự lớp hoặc góc xoay không hợp lệ.');
    if(d.loai_thanh_phan!=='hinh_anh'){d.noi_dung=el('noi_dung').value.trim();d.mau_sac=el('mau_sac').value;if(!d.noi_dung)throw new Error('Văn bản không được trống.');}
    if(!nam_trong_vung(d,vung.find(v=>v.ma_vung_thiet_ke===d.ma_vung_thiet_ke)))throw new Error('Thành phần vượt vùng in sau xoay.');
    s.dong=s.dong.map(x=>x.khoa===d.khoa?d:x);ghi_lich_su();await ve();
});
for(const [id,buoc] of [['undo',-1],['redo',1]])el(id).onclick=()=>thao_tac(async()=>{vi_tri+=buoc;s.dong=JSON.parse(lich_su[vi_tri]);da_sua=true;await ve();});
el('luu').onclick=()=>thao_tac(luu);
el('them-gio').onclick=()=>thao_tac(async()=>{const b=bien_the_chon(),sl=Number(el('so-luong').value);
    if(!b||!Number.isInteger(sl)||sl<1||sl>b.so_luong_ton)throw new Error('Kiểm tra biến thể, số lượng và tồn kho.');
    if(!s.khoa)await luu();else if(!s.ma)throw new Error('Chưa có bản thiết kế đã lưu.');
    try{const kq=await goi_api('/gio-hang/chi-tiet',{phuong_thuc:'POST',du_lieu:{ma_ban_thiet_ke:s.ma,ma_bien_the:b.ma_bien_the,so_luong:sl}});await cap_nhat_dem_gio();thong_bao('Đã thêm vào giỏ. Đơn giá Backend: '+tien_viet(kq.don_gia));}
    catch(loi){if(loi.ma===0||loi.ma>=500){s.khong_ro=true;throw new Error('Chưa xác định kết quả thêm giỏ. Không bấm lại để tránh cộng số lượng; cần kiểm tra giỏ hàng.');}throw loi;}
});
el('sao-chep').onclick=()=>thao_tac(async()=>{if(!s.ma)return;if(da_sua&&!confirm('Sao chép dữ liệu đã lưu trên server, không gồm sửa đổi chưa lưu. Tiếp tục?'))return;
    try{const ban_moi=await goi_api(`/thiet-ke/${s.ma}/sao-chep`,{phuong_thuc:'POST',du_lieu:{ten_ban_thiet_ke:(el('ten-ban').value.slice(0,190)+' — bản sao')}});da_sua=false;ban=false;location.assign('?ban='+ban_moi.ban_thiet_ke.ma_ban_thiet_ke);}
    catch(loi){if(loi.ma===0||loi.ma>=500)s.khong_ro=true;throw loi;}
});
el('so-luong').oninput=cap_nhat;el('ten-ban').oninput=()=>{da_sua=true;};
window.addEventListener('beforeunload',e=>{if(da_sua||ban){e.preventDefault();e.returnValue='';}});
ve_bieu_tuong();window.addEventListener('load',ve_bieu_tuong);
khoi_tao();
