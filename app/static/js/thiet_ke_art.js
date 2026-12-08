import {goi_api} from './api.js';
import {tai_anh} from './thiet_ke_canvas.js';

// Họa tiết hình học tự dựng; không dùng tài nguyên tham khảo chưa rõ giấy phép.
const cac_art = [
    {ten:'Ngôi sao',hinh:'<path d="M128 20 158 88 232 96 176 146 192 222 128 183 64 222 80 146 24 96 98 88Z"/>'},
    {ten:'Trái tim',hinh:'<path d="M128 224 34 132C-18 76 62-4 128 64 194-4 274 76 222 132Z"/>'},
    {ten:'Tia chớp',hinh:'<path d="M144 16 48 144H116L96 240 208 104H140Z"/>'},
    {ten:'Nhãn tròn',hinh:'<circle cx="128" cy="128" r="104" fill="none" stroke="currentColor" stroke-width="16"/><path d="M58 116H198V140H58Z"/>'}
];

export function khoi_tao_art(khung) {
    const cho = document.getElementById('thu-vien-art');
    for (const art of cac_art) {
        const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256" color="#171717" fill="currentColor">' + art.hinh + '</svg>');
        const nut = document.createElement('button'); nut.type = 'button'; nut.dataset.art = art.ten;
        nut.title = 'Thêm ' + art.ten; nut.setAttribute('aria-label',nut.title);
        const anh = document.createElement('img'); anh.src = url; anh.alt = art.ten;
        nut.append(anh,document.createTextNode(art.ten)); cho.append(nut);
        nut.onclick = function() {
            khung.thuc_hien(async function() {
                if (!khung.san_sang || !khung.du_lieu.ma_vung_dang_chon) throw new Error('Chọn ảnh áo và vùng in trước khi thêm Art.');
                const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
                canvas.getContext('2d').drawImage(await tai_anh(url),0,0,512,512);
                const blob = await new Promise(function(resolve) { canvas.toBlob(resolve,'image/png'); });
                if (!blob) throw new Error('Không tạo được ảnh Art.');
                // API ảnh hiện có kiểm tra quyền và nội dung file, trả MaAnhTaiLen thật.
                const form = new FormData(); form.append('tep',new File([blob],'tdo-art.png',{type:'image/png'}));
                let da_tai = false;
                try {
                    const kq = await goi_api('/anh-tai-len',{phuong_thuc:'POST',du_lieu:form});
                    if (!Number.isInteger(kq?.ma_anh_tai_len) || kq.ma_anh_tai_len < 1) throw new Error('Phản hồi upload Art thiếu mã ảnh.');
                    da_tai = true;
                    await khung.them('hinh_anh',kq.ma_anh_tai_len);
                    khung.thong_bao('Đã thêm Art vào bản nháp. Lưu thiết kế để giữ thay đổi.');
                } catch (loi) {
                    throw new Error(loi.message + (da_tai ? ' Ảnh đã ở thư viện của bạn; chọn lại tại Ảnh của tôi, không cần tải lại.' : ' Nếu kết quả upload chưa rõ, kiểm tra Ảnh của tôi trước khi thêm lại.'));
                }
            });
        };
    }
    khung.panel();
}
