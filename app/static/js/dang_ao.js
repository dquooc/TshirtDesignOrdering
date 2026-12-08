import {goi_api} from './api.js';

// Đây là tên dáng kinh doanh, không phải mã sản phẩm hoặc biến thể cố định.
export const cac_dang_ao = [
    {ten:'Áo thun cổ tròn', anh:'/hinh_anh/sanpham/cotton-basic-tach-nen.png'},
    {ten:'Áo Polo', anh:'/hinh_anh/sanpham/polo-premium-tach-nen.png'},
    {ten:'Áo Oversize', anh:'/hinh_anh/sanpham/oversize-tach-nen.png'}
];

export function ten_chuan(chu) {
    return String(chu).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim();
}

// Một loại áo có nhiều sản phẩm; không dùng tên sản phẩm làm mã dáng.
export function nhom_theo_dang(san_pham, loai_ao) {
    const ket_qua = [];
    for (const dang of cac_dang_ao) {
        const cac_loai = loai_ao.filter(function(l) { return l.trang_thai && ten_chuan(l.ten_loai_ao) === ten_chuan(dang.ten); });
        const loai = cac_loai.length === 1 ? cac_loai[0] : null;
        const ds = loai ? san_pham.filter(function(sp) { return sp.trang_thai && sp.ma_loai_ao === loai.ma_loai_ao; }) : [];
        let loi = '';
        if (!loai) loi = 'Loại áo chưa hoạt động hoặc bị trùng tên. Quản trị cần đối chiếu.';
        else if (!ds.length) loi = 'Chưa có sản phẩm đang kinh doanh thuộc dáng này.';
        ket_qua.push({...dang, ma_loai_ao:loai?.ma_loai_ao, san_pham:ds, loi});
    }
    return ket_qua;
}

export async function doc_nhom_dang_ao() {
    const ds = await Promise.all([goi_api('/san-pham',{xac_thuc:false}),goi_api('/loai-ao',{xac_thuc:false})]);
    return nhom_theo_dang(ds[0],ds[1]);
}
