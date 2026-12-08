import {goi_api} from './api.js';
export const CAC_TRUONG = ['ma_vung_thiet_ke','ma_anh_tai_len','loai_thanh_phan','noi_dung','mat_thiet_ke','toa_do_x','toa_do_y','chieu_rong','chieu_cao','goc_xoay','mau_sac','phong_chu','co_chu','thu_tu_lop'];
export const lam_tron = so => Math.round(Number(so)*100)/100;
export function du_lieu_dong(dong) {return Object.fromEntries(CAC_TRUONG.map(ten=>[ten,dong[ten]??null]));}
// Schema chi tiết chưa có kiểu chữ. JSON bản thiết kế giữ kiểu theo mặt và lớp.
// Khóa này được giữ nguyên khi Backend sao chép hoặc bảo toàn dữ liệu sản xuất.
export function khoa_kieu_chu(dong) { return dong.mat_thiet_ke + ':' + dong.thu_tu_lop; }
export function doc_kieu_chu(kieu) {
    return {dam:kieu?.dam === true, nghieng:kieu?.nghieng === true, gach_chan:kieu?.gach_chan === true,
        can_le:['left','center','right'].includes(kieu?.can_le) ? kieu.can_le : 'left'};
}
export function thuoc_tinh_chu(kieu) {
    const k = doc_kieu_chu(kieu);
    return {fontWeight:k.dam ? 'bold' : 'normal',fontStyle:k.nghieng ? 'italic' : 'normal',underline:k.gach_chan,textAlign:k.can_le};
}
export function tao_kieu_chu_theo_lop(cac_dong) {
    const cac_khoa = new Set(), ket_qua = {};
    for (const dong of cac_dong) {
        const khoa = khoa_kieu_chu(dong);
        if (cac_khoa.has(khoa)) throw new Error('Trùng thứ tự lớp trong cùng mặt áo. Hãy sắp lại lớp trước khi lưu; không tự thay dữ liệu cũ.');
        cac_khoa.add(khoa);
        if (dong.loai_thanh_phan === 'chu') ket_qua[khoa] = doc_kieu_chu(dong.kieu_chu);
    }
    return ket_qua;
}
export function dau_vet(du_lieu) {return JSON.stringify([du_lieu.ban_thiet_ke, [...du_lieu.chi_tiet].sort((a,b)=>a.ma_chi_tiet-b.ma_chi_tiet)]);}
export function nam_trong_vung(dong,vung) {
    if(!vung || dong.mat_thiet_ke!==vung.vi_tri)return false;
    const [x,y,w,h,g]=[dong.toa_do_x,dong.toa_do_y,dong.chieu_rong,dong.chieu_cao,dong.goc_xoay].map(Number);
    if(![x,y,w,h,g].every(Number.isFinite)||w<=0||h<=0||Math.abs(x)>99999999.99||Math.abs(y)>99999999.99||w>99999999.99||h>99999999.99)return false;
    const rad=g*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
    return [[0,0],[w,0],[w,h],[0,h]].every(([a,b])=>{const px=x+a*cos-b*sin,py=y+a*sin+b*cos;
        return px>=Number(vung.toa_do_x)-0.001&&py>=Number(vung.toa_do_y)-0.001&&px<=Number(vung.toa_do_x)+Number(vung.chieu_rong)+0.001&&py<=Number(vung.toa_do_y)+Number(vung.chieu_cao)+0.001;});
}
export function co_giao_vung(dong,vung) {
    if (!vung || dong.mat_thiet_ke !== vung.vi_tri) return false;
    const [x,y,rong,cao,goc] = [dong.toa_do_x,dong.toa_do_y,dong.chieu_rong,dong.chieu_cao,dong.goc_xoay].map(Number);
    const [vx,vy,vr,vc] = [vung.toa_do_x,vung.toa_do_y,vung.chieu_rong,vung.chieu_cao].map(Number);
    if (![x,y,rong,cao,goc,vx,vy,vr,vc].every(Number.isFinite) || rong <= 0 || cao <= 0 || vr <= 0 || vc <= 0) return false;
    const rad = (((goc % 360) + 360) % 360)*Math.PI/180, cos = Math.cos(rad), sin = Math.sin(rad);
    const cac_diem = [[0,0],[rong,0],[rong,cao],[0,cao]].map(([a,b]) => [x+a*cos-b*sin,y+a*sin+b*cos]);
    const cac_diem_vung = [[vx,vy],[vx+vr,vy],[vx+vr,vy+vc],[vx,vy+vc]];
    // Cùng cách chiếu bốn trục với Backend; chạm cạnh/điểm không tính là phần in.
    for (const [truc_x,truc_y] of [[1,0],[0,1],[cos,sin],[-sin,cos]]) {
        const chieu_anh = cac_diem.map(([a,b]) => a*truc_x+b*truc_y);
        const chieu_vung = cac_diem_vung.map(([a,b]) => a*truc_x+b*truc_y);
        const giao = Math.min(Math.max(...chieu_anh),Math.max(...chieu_vung))-Math.max(Math.min(...chieu_anh),Math.min(...chieu_vung));
        if (giao <= 0.000001) return false;
    }
    return true;
}
export async function da_dat_hang(ma) {
    const ds=await goi_api('/don-hang/cua-toi');
    // Không bỏ đơn đã hủy: bản đã đặt vẫn bất biến.
    for(const don of ds){const ct=await goi_api('/don-hang/'+don.ma_don_hang);
        if(ct.chi_tiet.some(d=>d.ma_ban_thiet_ke===ma))return true;}
    return false;
}
export async function luu_ban(trang_thai,ten,meta) {
    if(trang_thai.khoa||trang_thai.khong_ro)throw new Error('Bản đang chỉ xem hoặc kết quả lưu chưa rõ. Hãy tải lại hoặc sao chép.');
    if(!ten.trim()||ten.trim().length>200)throw new Error('Tên thiết kế phải từ 1 đến 200 ký tự.');
    const thong_tin={ten_ban_thiet_ke:ten.trim(),du_lieu_mat_truoc:JSON.stringify(meta),du_lieu_mat_sau:JSON.stringify(meta)};
    let da_ghi=false;
    try {
        if(trang_thai.ma){
            const hien_tai=await goi_api('/thiet-ke/'+trang_thai.ma);
            if(dau_vet(hien_tai)!==trang_thai.dau_vet)throw new Error('Bản đã thay đổi ở phiên khác. Tải lại trước khi lưu.');
            if(await da_dat_hang(trang_thai.ma)){trang_thai.khoa=true;throw new Error('Bản đã đặt hàng. Hãy sao chép để chỉnh sửa.');}
            da_ghi=true;
            await goi_api('/thiet-ke/'+trang_thai.ma,{phuong_thuc:'PATCH',du_lieu:thong_tin});
        }else{
            da_ghi=true;
            const ban=await goi_api('/thiet-ke',{phuong_thuc:'POST',du_lieu:{ma_san_pham:trang_thai.ma_san_pham,...thong_tin}});
            if(!Number.isInteger(ban?.ma_ban_thiet_ke) || ban.ma_ban_thiet_ke < 1)throw new Error('Phản hồi lưu thiếu mã bản thiết kế.');
            trang_thai.ma=ban.ma_ban_thiet_ke;
            history.replaceState(null,'','?ban='+trang_thai.ma);
        }
        for(const dong of trang_thai.dong){
            const id=trang_thai.ma_dong.get(dong.khoa);
            const ket_qua=await goi_api(id?'/thiet-ke/chi-tiet/'+id:`/thiet-ke/${trang_thai.ma}/chi-tiet`,{phuong_thuc:id?'PATCH':'POST',du_lieu:du_lieu_dong(dong)});
            if(!Number.isInteger(ket_qua?.ma_chi_tiet) || ket_qua.ma_chi_tiet < 1 || ket_qua.ma_ban_thiet_ke !== trang_thai.ma || (id && ket_qua.ma_chi_tiet !== id))throw new Error('Phản hồi lưu thành phần không khớp bản thiết kế.');
            trang_thai.ma_dong.set(dong.khoa,ket_qua.ma_chi_tiet);
        }
        const dang_giu=new Set(trang_thai.dong.map(d=>d.khoa));
        for(const [khoa,id] of trang_thai.ma_dong){if(!dang_giu.has(khoa)){await goi_api('/thiet-ke/chi-tiet/'+id,{phuong_thuc:'DELETE'});trang_thai.ma_dong.delete(khoa);}}
        const ket_qua=await goi_api('/thiet-ke/'+trang_thai.ma);
        const ban=ket_qua.ban_thiet_ke;
        const truong_so=['toa_do_x','toa_do_y','chieu_rong','chieu_cao','goc_xoay','co_chu'];
        const du_dong=ket_qua.chi_tiet.length===trang_thai.dong.length && trang_thai.dong.every(dong=>{
            const da_luu=ket_qua.chi_tiet.find(d=>d.ma_chi_tiet===trang_thai.ma_dong.get(dong.khoa));
            return da_luu && CAC_TRUONG.every(ten=>{
                const a=dong[ten]??null,b=da_luu[ten]??null;
                return truong_so.includes(ten) && a!==null && b!==null ? Number(a)===Number(b) : a===b;
            });
        });
        if(ban.ma_ban_thiet_ke!==trang_thai.ma || ban.ma_san_pham!==trang_thai.ma_san_pham ||
            !Object.entries(thong_tin).every(([ten,gia_tri])=>ban[ten]===gia_tri) || !du_dong){
            throw new Error('Dữ liệu đọc lại chưa khớp toàn bộ bản thiết kế vừa lưu.');
        }
        trang_thai.dau_vet=dau_vet(ket_qua);
        return ket_qua;
    }catch(loi){
        if(loi.ma===409 && /đã đặt hàng/i.test(loi.message))trang_thai.khoa=true;
        if(da_ghi){trang_thai.khong_ro=true;throw new Error(loi.message+' Có thể một phần đã được lưu. Không thêm giỏ; tải lại bản từ Tài khoản để đối chiếu trước khi tiếp tục.');}
        throw loi;
    }
}
