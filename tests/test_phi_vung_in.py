"""Kiểm thử phí vùng in bằng dữ liệu giả lập, chặn kết nối database thật."""

import unittest
from decimal import Decimal
from unittest.mock import Mock

from fastapi import HTTPException
from pydantic import ValidationError

import test_tinh_gia as du_lieu_kiem_thu
from app.models import BanThietKe, ChiTietBanThietKe, VungThietKe
from app.schemas.thiet_ke import TaoChiTietBanThietKe
from app.schemas.vung_thiet_ke import CapNhatVungThietKe
from app.services.tinh_gia import tinh_don_gia


class KiemThuPhiVungIn(unittest.TestCase):
    def setUp(self):
        self.du_lieu = du_lieu_kiem_thu.KiemThuTinhGia()
        self.du_lieu.setUp()
        self.addCleanup(self.du_lieu.doCleanups)
        self.phien_csdl = self.du_lieu.phien_csdl
        self.bien_the = self.du_lieu.bien_the[0]
        self.ban_thiet_ke = BanThietKe(
            ma_ban_thiet_ke=7, ma_nguoi_dung=1, ma_san_pham=1,
            ten_ban_thiet_ke="Thiết kế thử", da_luu=True,
            du_lieu_mat_truoc=None, du_lieu_mat_sau=None, anh_xem_truoc=None,
            ngay_tao=self.du_lieu.thoi_gian, ngay_cap_nhat=self.du_lieu.thoi_gian,
        )
        self.vung_truoc = self.tao_vung(1, "20000.00")
        self.vung_sau = self.tao_vung(2, "15000.00", "mat_sau")
        self.cac_thanh_phan = [self.tao_thanh_phan(1, self.vung_truoc)]
        self.phien_csdl.scalar.return_value = self.ban_thiet_ke
        self.phien_csdl.execute.return_value.all.side_effect = lambda: self.cac_thanh_phan

    def tao_vung(self, ma, gia, vi_tri="mat_truoc"):
        return VungThietKe(
            ma_vung_thiet_ke=ma, ma_san_pham=1, vi_tri=vi_tri,
            gia_in=Decimal(gia), toa_do_x=Decimal("0"), toa_do_y=Decimal("0"),
            chieu_rong=Decimal("100"), chieu_cao=Decimal("100"), anh_phu=None,
            ngay_tao=self.du_lieu.thoi_gian,
        )

    def tao_thanh_phan(self, ma, vung, loai="chu"):
        return ChiTietBanThietKe(
            ma_chi_tiet=ma, ma_ban_thiet_ke=7, ma_vung_thiet_ke=vung.ma_vung_thiet_ke,
            loai_thanh_phan=loai, ma_anh_tai_len=None, noi_dung="Áo thử",
            mat_thiet_ke="mat_truoc", toa_do_x=Decimal("0"), toa_do_y=Decimal("0"),
            chieu_rong=None, chieu_cao=None, goc_xoay=Decimal("0"), mau_sac=None,
            phong_chu=None, co_chu=None, thu_tu_lop=0, ngay_tao=self.du_lieu.thoi_gian,
        ), vung

    def tinh_gia(self):
        return tinh_don_gia(self.phien_csdl, self.bien_the, 1, 7)

    def kiem_tra_loi(self, ma_loi):
        with self.assertRaises(HTTPException) as loi:
            self.tinh_gia()
        self.assertEqual(loi.exception.status_code, ma_loi)
        self.phien_csdl.commit.assert_not_called()

    def test_ao_thuong_khong_truy_van_thiet_ke(self):
        gia = tinh_don_gia(self.phien_csdl, self.bien_the, 1)
        self.assertEqual(gia.don_gia, Decimal("120000.00"))
        self.assertEqual(gia.phi_in, Decimal("0.00"))
        self.assertEqual(gia.cac_vung_in, [])
        self.phien_csdl.scalar.assert_not_called()

    def test_nhieu_thanh_phan_cung_vung_chi_tinh_mot_lan(self):
        self.cac_thanh_phan = [
            self.tao_thanh_phan(ma, self.vung_truoc, loai)
            for ma, loai in enumerate(("chu", "hinh_anh", "bieu_tuong"), start=1)
        ]
        gia = self.tinh_gia()
        self.assertEqual(gia.phi_in, Decimal("20000.00"))
        self.assertEqual(gia.don_gia, Decimal("140000.00"))
        self.assertEqual(len(gia.cac_vung_in), 1)

    def test_hai_vung_tinh_hai_phi(self):
        self.cac_thanh_phan.append(self.tao_thanh_phan(2, self.vung_sau))
        gia = self.tinh_gia()
        self.assertEqual(gia.phi_in, Decimal("35000.00"))
        self.assertEqual(gia.don_gia, Decimal("155000.00"))

    def test_hai_vung_cung_vi_tri_van_la_hai_ma(self):
        self.vung_sau.vi_tri = "mat_truoc"
        self.cac_thanh_phan.append(self.tao_thanh_phan(2, self.vung_sau))
        self.assertEqual(len(self.tinh_gia().cac_vung_in), 2)

    def test_vung_khong_co_thanh_phan_khong_tinh_phi(self):
        self.cac_thanh_phan = []
        self.assertEqual(self.tinh_gia().phi_in, Decimal("0.00"))

    def test_gia_bang_khong_do_admin_thiet_lap(self):
        self.vung_truoc.gia_in = Decimal("0.00")
        self.assertEqual(self.tinh_gia().phi_in, Decimal("0.00"))

    def test_gia_le_decimal(self):
        self.vung_truoc.gia_in = Decimal("0.10")
        self.vung_sau.gia_in = Decimal("0.20")
        self.cac_thanh_phan.append(self.tao_thanh_phan(2, self.vung_sau))
        self.assertEqual(self.tinh_gia().phi_in, Decimal("0.30"))

    def test_thanh_phan_cu_chua_gan_vung(self):
        self.cac_thanh_phan[0][0].ma_vung_thiet_ke = None
        self.kiem_tra_loi(409)

    def test_vung_tham_chieu_khong_ton_tai(self):
        self.cac_thanh_phan = [(self.cac_thanh_phan[0][0], None)]
        self.kiem_tra_loi(409)

    def test_vung_chua_co_gia(self):
        self.vung_truoc.gia_in = None
        self.kiem_tra_loi(409)

    def test_vung_sai_san_pham(self):
        self.vung_truoc.ma_san_pham = 2
        self.kiem_tra_loi(422)

    def test_thiet_ke_sai_chu_hoac_san_pham(self):
        self.phien_csdl.scalar.return_value = None
        self.kiem_tra_loi(422)
        sql = str(self.phien_csdl.scalar.call_args.args[0])
        self.assertIn("MaNguoiDung", sql)
        self.assertIn("MaSanPham", sql)

    def test_du_lieu_mat_ao_cu_chua_co_thanh_phan(self):
        self.cac_thanh_phan = []
        self.ban_thiet_ke.du_lieu_mat_truoc = '{"objects":[{}]}'
        self.kiem_tra_loi(409)

    def test_vuot_gioi_han_don_gia(self):
        self.vung_truoc.gia_in = Decimal("9999999999999999.99")
        self.kiem_tra_loi(422)

    def test_get_gio_tra_chi_tiet_phi_va_thanh_tien(self):
        dong = self.du_lieu.cac_dong[0]
        dong.ma_ban_thiet_ke = 7
        self.phien_csdl.scalar.side_effect = [self.du_lieu.gio_hang, self.ban_thiet_ke]
        ket_qua_vung = Mock()
        ket_qua_vung.all.return_value = self.cac_thanh_phan
        self.phien_csdl.execute.side_effect = [
            [(dong, self.bien_the, self.ban_thiet_ke)], ket_qua_vung,
        ]
        phan_hoi = self.du_lieu.may_khach.get("/gio-hang")
        self.assertEqual(phan_hoi.status_code, 200, phan_hoi.text)
        gio = phan_hoi.json()
        gia = gio["chi_tiet"][0]
        self.assertEqual(Decimal(gia["gia_ao"]), Decimal("120000.00"))
        self.assertEqual(Decimal(gia["phi_in"]), Decimal("20000.00"))
        self.assertEqual(Decimal(gia["don_gia"]), Decimal("140000.00"))
        self.assertEqual(Decimal(gia["thanh_tien"]), Decimal("280000.00"))
        self.assertEqual(Decimal(gio["tien_hang"]), Decimal("280000.00"))
        self.assertEqual(len(gia["cac_vung_in"]), 1)
        self.phien_csdl.commit.assert_not_called()

    def test_them_gio_luu_gia_backend_va_khong_tru_ton(self):
        dong = self.du_lieu.cac_dong[0]
        dong.ma_ban_thiet_ke = 7
        self.phien_csdl.scalar.side_effect = [1, self.bien_the, self.ban_thiet_ke, self.du_lieu.gio_hang]
        self.phien_csdl.scalars.return_value.all.return_value = [dong]
        phan_hoi = self.du_lieu.may_khach.post("/gio-hang/chi-tiet", json={
            "ma_bien_the": 1, "ma_ban_thiet_ke": 7, "so_luong": 1,
        })
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(Decimal(phan_hoi.json()["don_gia"]), Decimal("140000.00"))
        self.assertEqual(dong.so_luong, 3)
        self.assertEqual(self.bien_the.so_luong_ton, 100)
        self.phien_csdl.commit.assert_called_once()

    def test_schema_gia_am_null_va_gia_frontend_bi_tu_choi(self):
        for gia in ("-1.00", None, "0.001"):
            with self.subTest(gia=gia), self.assertRaises(ValidationError):
                CapNhatVungThietKe(gia_in=gia)
        with self.assertRaises(ValidationError):
            TaoChiTietBanThietKe(ma_vung_thiet_ke=1, loai_thanh_phan="chu", gia_in="1.00")
        with self.assertRaises(ValidationError):
            TaoChiTietBanThietKe(loai_thanh_phan="chu")

    def test_admin_tao_vung_voi_gia_in(self):
        self.du_lieu.khach_hang.vai_tro = "quan_tri"
        self.phien_csdl.scalar.return_value = 1
        def gan_mac_dinh(vung):
            vung.ma_vung_thiet_ke = 3
            vung.ngay_tao = self.du_lieu.thoi_gian
        self.phien_csdl.refresh.side_effect = gan_mac_dinh
        phan_hoi = self.du_lieu.may_khach.post("/vung-thiet-ke", json={
            "ma_san_pham": 1, "vi_tri": "mat_truoc", "gia_in": "25000.00",
            "chieu_rong": "100", "chieu_cao": "100",
        })
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(Decimal(phan_hoi.json()["gia_in"]), Decimal("25000.00"))

    def test_khach_khong_duoc_cap_nhat_gia_in(self):
        phan_hoi = self.du_lieu.may_khach.patch("/vung-thiet-ke/1", json={"gia_in": "1.00"})
        self.assertEqual(phan_hoi.status_code, 403)

    def test_admin_cap_nhat_gia_in(self):
        self.du_lieu.khach_hang.vai_tro = "quan_tri"
        self.vung_truoc.gia_in = Decimal("30000.00")
        self.phien_csdl.execute.return_value.rowcount = 1
        self.phien_csdl.get.return_value = self.vung_truoc
        phan_hoi = self.du_lieu.may_khach.patch("/vung-thiet-ke/1", json={"gia_in": "30000.00"})
        self.assertEqual(phan_hoi.status_code, 200, phan_hoi.text)
        self.assertEqual(Decimal(phan_hoi.json()["gia_in"]), Decimal("30000.00"))
        cau_lenh = self.phien_csdl.execute.call_args.args[0]
        self.assertEqual(cau_lenh.compile().params["GiaIn"], Decimal("30000.00"))

    def test_tao_thanh_phan_kiem_tra_vung_dung_san_pham(self):
        self.phien_csdl.scalar.side_effect = [1, self.ban_thiet_ke, None, None]
        phan_hoi = self.du_lieu.may_khach.post("/thiet-ke/7/chi-tiet", json={
            "ma_vung_thiet_ke": 99, "loai_thanh_phan": "chu", "noi_dung": "Áo thử",
        })
        self.assertEqual(phan_hoi.status_code, 422, phan_hoi.text)
        self.phien_csdl.add.assert_not_called()
        self.assertIn("MaSanPham", str(self.phien_csdl.scalar.call_args.args[0]))

    def test_tao_thanh_phan_gan_ma_vung(self):
        self.phien_csdl.scalar.side_effect = [1, self.ban_thiet_ke, None, 1]
        def gan_mac_dinh(chi_tiet):
            chi_tiet.ma_chi_tiet = 10
            chi_tiet.mat_thiet_ke = "mat_truoc"
            chi_tiet.toa_do_x = Decimal("0")
            chi_tiet.toa_do_y = Decimal("0")
            chi_tiet.goc_xoay = Decimal("0")
            chi_tiet.thu_tu_lop = 0
            chi_tiet.ngay_tao = self.du_lieu.thoi_gian
        self.phien_csdl.refresh.side_effect = gan_mac_dinh
        phan_hoi = self.du_lieu.may_khach.post("/thiet-ke/7/chi-tiet", json={
            "ma_vung_thiet_ke": 1, "loai_thanh_phan": "chu", "noi_dung": "Áo thử",
        })
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(phan_hoi.json()["ma_vung_thiet_ke"], 1)
        self.phien_csdl.commit.assert_called_once()

    def test_gan_vung_cho_thanh_phan_cu_qua_patch(self):
        thanh_phan = self.cac_thanh_phan[0][0]
        thanh_phan.ma_vung_thiet_ke = None
        self.phien_csdl.execute.return_value.first.return_value = (thanh_phan, self.ban_thiet_ke)
        self.phien_csdl.scalar.side_effect = [1, None, 1]
        phan_hoi = self.du_lieu.may_khach.patch("/thiet-ke/chi-tiet/1", json={"ma_vung_thiet_ke": 1})
        self.assertEqual(phan_hoi.status_code, 200, phan_hoi.text)
        self.assertEqual(phan_hoi.json()["ma_vung_thiet_ke"], 1)
        self.assertEqual(thanh_phan.noi_dung, "Áo thử")
        self.phien_csdl.commit.assert_called_once()

    def test_checkout_thiet_ke_cua_don_cu_chua_bao_toan_bi_chan(self):
        self.du_lieu.cac_dong[0].ma_ban_thiet_ke = 7
        self.phien_csdl.scalar.side_effect = [1, self.du_lieu.gio_hang, self.ban_thiet_ke, 99]
        self.phien_csdl.scalars.return_value.all.return_value = self.du_lieu.cac_dong
        phan_hoi = self.du_lieu.may_khach.post("/don-hang", json=self.du_lieu.du_lieu_dat)
        self.assertEqual(phan_hoi.status_code, 409, phan_hoi.text)
        self.phien_csdl.add.assert_not_called()
        self.phien_csdl.commit.assert_not_called()
