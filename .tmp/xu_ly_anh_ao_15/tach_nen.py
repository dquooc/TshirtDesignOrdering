from pathlib import Path
import json
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent / "thu_vien"))
import cv2
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from sqlalchemy import text
from app.db.database import engine

thu_muc = Path('.tmp/xu_ly_anh_ao_15')
with engine.connect() as phien:
    cac_anh = phien.execute(text('SELECT MaHinhAnh, DuongDanAnh, LoaiAnh FROM dbo.HinhAnhSanPham WHERE MaSanPham=:ma AND MaBienThe IS NULL'), {'ma':15}).mappings().all()

# Đường bao được đối chiếu thủ công trên đúng khung ảnh gốc, không biến đổi ảnh.
duong_bao = {
 'mat_truoc': [(529,116),(536,113),(580,124),(627,129),(676,124),(722,114),(737,120),(793,143),(864,171),(916,199),(945,225),(965,263),(981,309),(998,361),(1018,422),(1038,471),(1042,485),(1028,500),(997,517),(961,531),(925,541),(893,544),(871,533),(856,508),(851,559),(849,647),(849,746),(851,852),(856,960),(864,1054),(870,1094),(856,1108),(817,1117),(758,1121),(689,1123),(615,1123),(542,1120),(480,1117),(428,1112),(394,1103),(384,1091),(390,1033),(397,945),(399,845),(401,746),(401,647),(400,565),(394,510),(374,541),(345,542),(309,536),(274,523),(241,508),(211,490),(207,481),(216,457),(234,406),(252,353),(270,298),(287,260),(307,234),(335,210),(380,187),(435,165),(485,145),(516,130)],
 'mat_sau': [(535,112),(578,117),(623,120),(666,117),(706,112),(725,113),(749,127),(800,146),(862,171),(916,199),(944,225),(965,265),(981,311),(999,363),(1018,422),(1039,474),(1042,486),(1026,501),(996,518),(960,532),(925,541),(893,544),(872,534),(857,509),(851,563),(849,647),(849,744),(851,853),(856,961),(864,1055),(870,1095),(855,1109),(815,1118),(757,1122),(688,1124),(614,1124),(542,1121),(477,1118),(429,1113),(395,1104),(384,1091),(391,1030),(397,941),(400,843),(401,745),(401,645),(400,563),(394,509),(374,541),(345,542),(310,536),(274,523),(241,509),(212,491),(208,482),(218,453),(236,401),(253,347),(271,296),(288,260),(307,235),(335,211),(379,188),(432,167),(486,145),(519,129)],
 'tay_trai': [(657,101),(678,99),(692,103),(708,116),(730,141),(749,172),(766,208),(779,250),(788,298),(794,353),(796,418),(797,489),(794,564),(794,654),(794,753),(794,851),(794,954),(796,1033),(798,1079),(790,1095),(768,1105),(724,1111),(668,1114),(609,1112),(552,1107),(497,1098),(456,1086),(433,1074),(424,1063),(428,1004),(431,928),(433,846),(433,751),(432,655),(432,559),(432,469),(433,401),(439,341),(451,286),(468,244),(491,213),(526,187),(568,158),(608,129),(640,108)],
 'tay_phai': [(550,109),(564,107),(582,113),(610,129),(642,150),(676,173),(709,197),(735,221),(753,249),(769,287),(780,336),(785,391),(786,456),(785,527),(782,607),(781,697),(781,789),(782,882),(786,978),(790,1052),(791,1086),(771,1101),(734,1110),(682,1115),(621,1117),(562,1116),(509,1110),(471,1102),(450,1090),(447,1054),(447,974),(447,887),(448,793),(448,696),(449,599),(449,505),(450,418),(455,349),(464,291),(477,241),(491,198),(507,161),(524,132),(538,116)]
}

def noi_duong_bao(cac_diem):
    ket_qua=[]
    for i in range(len(cac_diem)):
        p0=cac_diem[(i-1)%len(cac_diem)]
        p1=cac_diem[i]
        p2=cac_diem[(i+1)%len(cac_diem)]
        p3=cac_diem[(i+2)%len(cac_diem)]
        for buoc in range(12):
            t=buoc/12
            diem=[]
            for truc in (0,1):
                a,b,c,d=p0[truc],p1[truc],p2[truc],p3[truc]
                diem.append(0.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
            ket_qua.append(tuple(diem))
    return ket_qua

ket_qua = []
for dong in cac_anh:
    if dong['LoaiAnh'] not in ['mat_truoc','mat_sau','tay_trai','tay_phai']:
        continue
    tep_cu = Path(dong['DuongDanAnh'])
    tep_moi = tep_cu.with_name(tep_cu.stem + '_trong_suot.png')
    anh = Image.open(tep_cu).convert('RGBA')
    if anh.size != (1254,1254):
        raise ValueError('Kich thuoc anh goc da thay doi: ' + str(tep_cu))
    mat_na=Image.new('L',anh.size,0)
    ImageDraw.Draw(mat_na).polygon(noi_duong_bao(duong_bao[dong['LoaiAnh']]),fill=255)
    # Đường bao tạo vùng chắc chắn/không chắc chắn; GrabCut chỉ tinh chỉnh mép ảnh.
    gan = np.array(mat_na)
    trong = cv2.erode(gan,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81)))
    ngoai = cv2.dilate(gan,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81)))
    nhan = np.full(gan.shape,cv2.GC_PR_BGD,dtype=np.uint8)
    nhan[ngoai == 0] = cv2.GC_BGD
    nhan[gan > 0] = cv2.GC_PR_FGD
    nhan[trong > 0] = cv2.GC_FGD
    cv2.grabCut(cv2.cvtColor(np.array(anh.convert('RGB')),cv2.COLOR_RGB2BGR),nhan,None,np.zeros((1,65),np.float64),np.zeros((1,65),np.float64),5,cv2.GC_INIT_WITH_MASK)
    mat_na = Image.fromarray(np.where((nhan == cv2.GC_FGD) | (nhan == cv2.GC_PR_FGD),255,0).astype(np.uint8)).copy()
    mat_na.save(thu_muc/(dong['LoaiAnh']+'_mask.png'))
    # Giữ vải tối ở bên trong cổ/tay áo, không khoét mất nếp nhăn.
    ImageDraw.floodfill(mat_na,(0,0),128)
    mat_na = mat_na.point(lambda muc: 0 if muc == 128 else 255)
    mat_na = mat_na.filter(ImageFilter.GaussianBlur(0.6))
    moi = anh.copy()
    moi.putalpha(mat_na)
    if ImageChops.difference(anh.convert('RGB'),moi.convert('RGB')).getbbox() is not None:
        raise ValueError('RGB anh goc bi thay doi')
    moi.save(tep_moi,'PNG')
    d = {'ma_hinh_anh':dong['MaHinhAnh'],'goc':dong['LoaiAnh'],'cu':tep_cu.as_posix(),'moi':tep_moi.as_posix(),'kich_thuoc':moi.size,'alpha':mat_na.getextrema(),'bbox':mat_na.getbbox(),'giu_nguyen_rgb':True}
    ket_qua.append(d)
    # Bản xem nền caro để quan sát thủ công phần alpha, không đưa vào website.
    nen = Image.new('RGB',moi.size,'#b8b8b8')
    ve = ImageDraw.Draw(nen)
    for y in range(0,1254,32):
        for x in range(0,1254,32):
            if (x//32+y//32)%2 == 0: ve.rectangle((x,y,x+31,y+31),fill='#777777')
    nen.paste(moi,(0,0),mat_na)
    nen.save(thu_muc/(dong['LoaiAnh']+'_caro.png'))
    print(json.dumps(d,ensure_ascii=True))
(thu_muc/'duong_dan_anh.json').write_text(json.dumps(ket_qua,ensure_ascii=False,indent=2),encoding='utf-8')
