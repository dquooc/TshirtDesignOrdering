// URL sản xuất cũ mở trang quản lý đơn hàng chung, giữ mã đơn trên query.
const dich = new URL('/trang/nhan_vien/don_hang.html', location.origin);
dich.search = location.search;
location.replace(dich.href);
