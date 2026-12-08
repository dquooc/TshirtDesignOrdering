import {goi_api} from './api.js';

export function tao_nut_xoa_ban(ten) {
    const nut = document.createElement('button');
    nut.type = 'button'; nut.className = 'nut nut-phu nut-xoa-ban';
    nut.setAttribute('aria-label','Xóa bản thiết kế: ' + ten);
    // Nội dung cố định; tên bản thiết kế chỉ gán qua thuộc tính văn bản.
    nut.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i><span>Xóa bản thiết kế</span>';
    return nut;
}

export async function xoa_ban_thiet_ke(ma, nut) {
    if (nut.disabled) return false;
    if (!window.confirm('Bạn có chắc chắn muốn xóa bản thiết kế này? Thao tác này không thể hoàn tác.')) return false;
    nut.disabled = true; nut.setAttribute('aria-busy','true');
    const nhan = nut.querySelector('span'); nhan.textContent = 'Đang xóa…';
    try {
        await goi_api('/thiet-ke/' + ma, {phuong_thuc:'DELETE'});
        return true;
    } catch (loi) {
        if (!loi.ma || loi.ma >= 500) {
            throw new Error('Chưa xác nhận được kết quả xóa. Hãy tải lại danh sách để kiểm tra trước khi thử lại.');
        }
        throw loi;
    } finally {
        nut.disabled = false; nut.setAttribute('aria-busy','false'); nhan.textContent = 'Xóa bản thiết kế';
    }
}
