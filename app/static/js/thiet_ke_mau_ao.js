// Chỉ dùng cho ảnh nền áo trắng; không áp dụng lên thành phần của khách hàng.
const cac_anh_da_kiem_tra = new Map();

export function chuan_hoa_hex(gia_tri) {
    let ma = String(gia_tri || '').trim().replace(/^#/,'');
    if (/^[0-9a-f]{3}$/i.test(ma)) ma = ma.split('').map(ky_tu => ky_tu + ky_tu).join('');
    return /^[0-9a-f]{6}$/i.test(ma) ? '#' + ma.toUpperCase() : null;
}

export function kich_thuoc_anh_goc(hinh) {
    // IMG dùng naturalWidth/Height; Canvas dùng kích thước bitmap, không dùng kích thước CSS.
    const la_anh = hinh?.tagName === 'IMG';
    const rong = la_anh ? hinh.naturalWidth : hinh?.width;
    const cao = la_anh ? hinh.naturalHeight : hinh?.height;
    if ((la_anh && !hinh.complete) || !Number.isInteger(rong) || !Number.isInteger(cao) || rong <= 0 || cao <= 0) {
        throw new Error('Ảnh gốc chưa tải xong hoặc không đọc được kích thước pixel.');
    }
    return {rong,cao};
}

function loi_anh_trang(hinh) {
    if (cac_anh_da_kiem_tra.has(hinh.src)) return cac_anh_da_kiem_tra.get(hinh.src);
    let loi = '';
    try {
        const khung = document.createElement('canvas');
        const {rong,cao} = kich_thuoc_anh_goc(hinh);
        khung.width = rong; khung.height = cao;
        const cho = khung.getContext('2d',{willReadFrequently:true});
        cho.drawImage(hinh,0,0);
        const diem = cho.getImageData(0,0,rong,cao).data;
        let trong = 0, vien_trong = 0, so_vien = 0, co_ao = 0, dac = 0, trang = 0;
        let trai = rong, phai = -1, tren = cao, duoi = -1;
        // Kiểm tra alpha thật, không dựa vào đuôi PNG hoặc màu của bốn góc ảnh.
        for (let y = 0; y < cao; y++) {
            for (let x = 0; x < rong; x++) {
                const i = (y * rong + x) * 4, alpha = diem[i+3];
                if (alpha <= 10) trong++;
                if (x === 0 || y === 0 || x === rong-1 || y === cao-1) {
                    so_vien++; if (alpha <= 10) vien_trong++;
                }
                if (alpha > 10) {
                    co_ao++; trai = Math.min(trai,x); phai = Math.max(phai,x);
                    tren = Math.min(tren,y); duoi = Math.max(duoi,y);
                }
                if (alpha >= 240) {
                    dac++;
                    const nho = Math.min(diem[i],diem[i+1],diem[i+2]);
                    const lon = Math.max(diem[i],diem[i+1],diem[i+2]);
                    if (nho >= 200 && lon - nho <= 20) trang++;
                }
            }
        }
        const dien_tich_ao = (phai-trai+1) * (duoi-tren+1);
        if (!co_ao || !dac || trong < rong*cao*0.01 || vien_trong < so_vien*0.95 || co_ao > dien_tich_ao*0.98) {
            loi = 'Ảnh áo chưa có nền trong suốt phù hợp. Cần ảnh trắng đã tách nền để đổi màu.';
        } else if (trang < dac*0.55) {
            loi = 'Ảnh nền chưa xác định là áo trắng. Cần bộ ảnh áo trắng để đổi màu.';
        }
    } catch {
        loi = 'Không đọc được độ trong suốt của ảnh. Cần ảnh tách nền cho phép truy cập cùng nguồn hoặc CORS.';
    }
    cac_anh_da_kiem_tra.set(hinh.src,loi);
    return loi;
}

export function tao_anh_ao(hinh, ma_hex = null) {
    const {rong,cao} = kich_thuoc_anh_goc(hinh);
    const ao = new fabric.Image(hinh,{width:rong,height:cao});
    if (!ma_hex) return ao;
    const ma = chuan_hoa_hex(ma_hex);
    if (!ma) throw new Error('Màu áo chưa có mã HEX hợp lệ.');
    const loi = loi_anh_trang(hinh);
    if (loi) throw new Error(loi);
    const [kenh_do, kenh_luc, kenh_lam] = new fabric.Color(ma).getSource();
    // Nhân độ sáng vải theo HEX; giữ 10% ánh sáng để màu tối vẫn thấy nếp áo.
    ao.filters = [new fabric.Image.filters.ColorMatrix({matrix:[
        0.1+0.9*kenh_do/255, 0, 0, 0, 0,
        0, 0.1+0.9*kenh_luc/255, 0, 0, 0,
        0, 0, 0.1+0.9*kenh_lam/255, 0, 0,
        0, 0, 0, 1, 0
    ]})];
    ao.applyFilters();
    const sau_loc = kich_thuoc_anh_goc(ao.getElement());
    if (sau_loc.rong !== rong || sau_loc.cao !== cao || ao.width !== rong || ao.height !== cao) {
        throw new Error('Bộ lọc không giữ được kích thước ảnh gốc. Đang dùng ảnh chưa đổi màu.');
    }
    return ao;
}
