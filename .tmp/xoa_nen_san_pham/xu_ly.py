import sys,json,hashlib
sys.path.insert(0,'.')
sys.stdout.reconfigure(encoding='utf-8')
from pathlib import Path
from io import BytesIO
from PIL import Image
from app.services.xoa_nen_anh import xoa_nen_anh,sao_luu_anh_goc,nen_trong_suot_hop_le
thu_muc = Path('.tmp/xoa_nen_san_pham')
ds = json.loads((thu_muc/'danh_sach_truoc.json').read_text(encoding='utf-8'))
ket_qua = []
for d in ds:
    tep = Path(d['DuongDanAnh']).resolve()
    if not tep.is_relative_to(Path('app/static/hinh_anh').resolve()):
        raise ValueError('Ảnh nằm ngoài thư mục cho phép')
    noi_dung = tep.read_bytes()
    ban_goc = sao_luu_anh_goc(noi_dung,tep.suffix.lower())
    with Image.open(BytesIO(noi_dung)) as nguon:
        goc = nguon.convert('RGBA')
    d['sao_luu'] = str(ban_goc.relative_to(Path.cwd()))
    if nen_trong_suot_hop_le(goc):
        d['ket_qua'] = 'da_trong_suot'
        print('Giữ ảnh đã trong suốt:',d['MaHinhAnh'],flush=True)
    else:
        print('Đang xóa nền:',d['MaHinhAnh'],d['LoaiAnh'],flush=True)
        moi = xoa_nen_anh(noi_dung)
        with Image.open(BytesIO(moi)) as anh:
            if anh.size != goc.size or anh.convert('RGB').tobytes() != goc.convert('RGB').tobytes():
                raise ValueError('Ảnh sau xử lý thay kích thước hoặc RGB')
        dich = tep.with_name(tep.stem+'_tu_dong_xoa_nen.png')
        if dich.exists():
            if dich.read_bytes() != moi: raise ValueError('Không ghi đè tệp đã có')
        else:
            with dich.open('xb') as f: f.write(moi)
        d['duong_dan_moi'] = dich.relative_to(Path.cwd()).as_posix()
        d['ket_qua'] = 'da_xu_ly'
        print('Đã xử lý, giữ nguyên RGB/kích thước:',d['MaHinhAnh'],flush=True)
    ket_qua.append(d)
    (thu_muc/'ket_qua.json').write_text(json.dumps(ket_qua,ensure_ascii=False,indent=2),encoding='utf-8')
print('Hoàn thành',len(ket_qua),'ảnh; chưa cập nhật database',flush=True)
