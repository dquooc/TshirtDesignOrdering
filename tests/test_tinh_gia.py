"""Kiểm thử tính giá qua HTTP với phiên CSDL giả lập."""

import os
import unittest
from datetime import datetime
from decimal import Decimal
from unittest.mock import Mock, patch

os.environ.setdefault("JWT_SECRET_KEY", "khoa-chi-danh-cho-test-tu-dong-khong-dung-trong-he-thong")

from fastapi.testclient import TestClient
from sqlalchemy.dialects import mssql
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.auth import lay_nguoi_dung_hien_tai
from app.db.database import engine, lay_phien_csdl
from app.main import app
from app.models import BienTheSanPham, ChiTietGioHang, DonHang, GioHang, MaGiamGia, NguoiDung


class KiemThuTinhGia(unittest.TestCase):
    def setUp(self):
        khoa_ket_noi = patch.object(
            engine, "connect", side_effect=AssertionError("Test không được kết nối CSDL thật"),
        )
        khoa_ket_noi.start()
        self.addCleanup(khoa_ket_noi.stop)
        self.phien_csdl = Mock(spec=Session)
        self.khach_hang = NguoiDung(ma_nguoi_dung=1, vai_tro="khach_hang", trang_thai=True)
        self.thoi_gian = datetime(2026, 12, 4, 10, 0)
        self.gio_hang = GioHang(
            ma_gio_hang=1, ma_nguoi_dung=1, trang_thai=True,
            ngay_tao=self.thoi_gian, ngay_cap_nhat=self.thoi_gian,
        )
        self.bien_the = [self.tao_bien_the(1, "120000.00"), self.tao_bien_the(2, "150000.00")]
        self.cac_dong = [self.tao_dong(1, 2, "100000.00"), self.tao_dong(2, 1, "150000.00")]
        self.du_lieu_dat = {
            "ten_nguoi_nhan": "Khách kiểm thử", "so_dien_thoai_nhan": "0901234567",
            "dia_chi_giao_hang": "Địa chỉ kiểm thử", "phuong_thuc_thanh_toan": "cod",
        }
        self.phien_csdl.add.side_effect = self.gan_du_lieu_don_moi
        self.dependency_cu = app.dependency_overrides.copy()
        app.dependency_overrides[lay_phien_csdl] = lambda: self.phien_csdl
        app.dependency_overrides[lay_nguoi_dung_hien_tai] = lambda: self.khach_hang
        self.addCleanup(self.khoi_phuc_dependency)
        self.may_khach = TestClient(app)
        self.addCleanup(self.may_khach.close)

    def khoi_phuc_dependency(self):
        app.dependency_overrides.clear()
        app.dependency_overrides.update(self.dependency_cu)

    def tao_bien_the(self, ma, gia):
        return BienTheSanPham(
            ma_bien_the=ma, ma_san_pham=ma, ma_mau=1, ma_kich_thuoc=1,
            ma_sku=f"AO-{ma}", gia_ban=Decimal(gia), so_luong_ton=100, trang_thai=True,
            ngay_tao=self.thoi_gian, ngay_cap_nhat=self.thoi_gian,
        )

    def tao_dong(self, ma, so_luong, gia):
        return ChiTietGioHang(
            ma_chi_tiet_gio_hang=ma, ma_gio_hang=1, ma_bien_the=ma,
            ma_ban_thiet_ke=None, so_luong=so_luong, don_gia=Decimal(gia),
            ngay_tao=self.thoi_gian,
        )

    def gan_du_lieu_don_moi(self, doi_tuong):
        # Giả lập ID và thời gian do SQL Server cấp khi lưu đơn.
        if isinstance(doi_tuong, DonHang):
            doi_tuong.ma_don_hang = 10
            doi_tuong.ngay_dat = self.thoi_gian
            doi_tuong.ngay_cap_nhat = self.thoi_gian
            for ma, dong in enumerate(doi_tuong.chi_tiet_don_hang, start=1):
                dong.ma_chi_tiet_don_hang = ma
                dong.ma_don_hang = 10
                dong.ngay_tao = self.thoi_gian
            self.don_da_luu = doi_tuong

    def xem_gio(self):
        self.phien_csdl.scalar.return_value = self.gio_hang
        self.phien_csdl.execute.return_value = [
            (dong, bien_the, None) for dong, bien_the in zip(self.cac_dong, self.bien_the)
        ]
        phan_hoi = self.may_khach.get("/gio-hang")
        self.assertEqual(phan_hoi.status_code, 200, phan_hoi.text)
        return phan_hoi.json()

    def chuan_bi_dat_hang(self, ma_giam_gia=None):
        self.phien_csdl.scalar.side_effect = [1, self.gio_hang, *self.bien_the]
        if "ma_giam_gia" in self.du_lieu_dat:
            self.phien_csdl.scalar.side_effect = [1, self.gio_hang, *self.bien_the, ma_giam_gia]
        self.phien_csdl.scalars.return_value.all.return_value = self.cac_dong

    def dat_hang(self, ma_giam_gia=None):
        self.chuan_bi_dat_hang(ma_giam_gia)
        return self.may_khach.post("/don-hang", json=self.du_lieu_dat)

    def tao_ma_giam(self, loai="phan_tram", gia_tri="10.00", giam_toi_da=None):
        self.du_lieu_dat["ma_giam_gia"] = 1
        return MaGiamGia(
            ma_giam_gia=1, loai_giam_gia=loai, gia_tri_giam=Decimal(gia_tri),
            giam_toi_da=giam_toi_da, gioi_han_su_dung=10, so_lan_da_dung=0,
        )

    def test_gio_chua_duoc_tao_tra_tong_bang_khong(self):
        self.phien_csdl.scalar.return_value = None
        phan_hoi = self.may_khach.get("/gio-hang")
        self.assertEqual(phan_hoi.status_code, 200)
        self.assertEqual(phan_hoi.json(), {
            "gio_hang": None, "chi_tiet": [], "tong_so_luong": 0, "tien_hang": "0.00",
        })
        self.phien_csdl.add.assert_not_called()

    def test_gio_da_tao_nhung_trong(self):
        self.cac_dong = []
        du_lieu = self.xem_gio()
        self.assertEqual(du_lieu["tong_so_luong"], 0)
        self.assertEqual(Decimal(du_lieu["tien_hang"]), Decimal("0.00"))

    def test_gio_mot_san_pham(self):
        self.cac_dong = self.cac_dong[:1]
        du_lieu = self.xem_gio()
        self.assertEqual(du_lieu["tong_so_luong"], 2)
        self.assertEqual(Decimal(du_lieu["tien_hang"]), Decimal("240000.00"))
        self.assertEqual(Decimal(du_lieu["chi_tiet"][0]["thanh_tien"]), Decimal("240000.00"))

    def test_gio_nhieu_san_pham_dung_gia_hien_tai(self):
        du_lieu = self.xem_gio()
        self.assertEqual(du_lieu["tong_so_luong"], 3)
        self.assertEqual(Decimal(du_lieu["tien_hang"]), Decimal("390000.00"))
        dong = du_lieu["chi_tiet"][0]
        self.assertEqual(Decimal(dong["don_gia"]), Decimal("120000.00"))
        self.assertEqual(Decimal(dong["don_gia_luc_them"]), Decimal("100000.00"))
        self.assertTrue(dong["gia_da_thay_doi"])
        self.assertFalse(du_lieu["chi_tiet"][1]["gia_da_thay_doi"])
        self.assertEqual(self.cac_dong[0].don_gia, Decimal("100000.00"))
        self.phien_csdl.commit.assert_not_called()
        self.phien_csdl.flush.assert_not_called()

    def test_doi_so_luong_qua_api_roi_xem_gio(self):
        self.phien_csdl.execute.return_value.first.return_value = (self.cac_dong[0], self.gio_hang)
        self.phien_csdl.scalar.side_effect = [1, 100]
        self.phien_csdl.scalars.return_value.all.return_value = []
        phan_hoi = self.may_khach.patch("/gio-hang/chi-tiet/1", json={"so_luong": 3})
        self.assertEqual(phan_hoi.status_code, 200, phan_hoi.text)
        # Giả lập thời gian SQL Server trả về sau khi cập nhật giỏ.
        self.gio_hang.ngay_cap_nhat = self.thoi_gian
        self.phien_csdl.scalar.side_effect = None
        du_lieu = self.xem_gio()
        self.assertEqual(du_lieu["tong_so_luong"], 4)
        self.assertEqual(Decimal(du_lieu["chi_tiet"][0]["thanh_tien"]), Decimal("360000.00"))
        self.assertEqual(Decimal(du_lieu["tien_hang"]), Decimal("510000.00"))

    def test_gia_ban_tang_hoac_giam_duoc_bao_lai(self):
        for gia in ("130000.00", "90000.00"):
            with self.subTest(gia=gia):
                self.bien_the[0].gia_ban = Decimal(gia)
                du_lieu = self.xem_gio()
                self.assertEqual(Decimal(du_lieu["chi_tiet"][0]["don_gia"]), Decimal(gia))
                self.assertTrue(du_lieu["chi_tiet"][0]["gia_da_thay_doi"])
                self.assertEqual(Decimal(du_lieu["tien_hang"]), Decimal(gia) * 2 + Decimal("150000.00"))

    def test_tinh_tien_le_bang_decimal(self):
        self.bien_the[0].gia_ban = Decimal("0.10")
        self.bien_the[1].gia_ban = Decimal("0.20")
        du_lieu = self.xem_gio()
        self.assertEqual(Decimal(du_lieu["tien_hang"]), Decimal("0.40"))

    def test_checkout_khong_ma_khop_tien_gio_va_luu_gia(self):
        tien_gio = Decimal(self.xem_gio()["tien_hang"])
        phan_hoi = self.dat_hang()
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(Decimal(phan_hoi.json()["tong_thanh_toan"]), tien_gio)
        self.assertEqual(self.don_da_luu.phi_van_chuyen, Decimal("0.00"))
        self.assertEqual(self.don_da_luu.tien_giam, Decimal("0.00"))
        dong = self.don_da_luu.chi_tiet_don_hang[0]
        self.assertEqual((dong.don_gia, dong.so_luong, dong.thanh_tien), (Decimal("120000.00"), 2, Decimal("240000.00")))
        self.phien_csdl.commit.assert_called_once()
        self.assertEqual(self.bien_the[0].so_luong_ton, 98)
        self.assertEqual(self.phien_csdl.delete.call_count, 2)

    def test_checkout_ma_giam_phan_tram(self):
        ma_giam = self.tao_ma_giam()
        phan_hoi = self.dat_hang(ma_giam)
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(self.don_da_luu.tien_giam, Decimal("39000.00"))
        self.assertEqual(self.don_da_luu.tong_thanh_toan, Decimal("351000.00"))
        self.assertEqual(ma_giam.so_lan_da_dung, 1)

    def test_checkout_ma_giam_co_tran(self):
        ma_giam = self.tao_ma_giam(giam_toi_da=Decimal("20000.00"))
        phan_hoi = self.dat_hang(ma_giam)
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(self.don_da_luu.tien_giam, Decimal("20000.00"))

    def test_giam_so_tien_khong_vuot_tien_hang(self):
        ma_giam = self.tao_ma_giam("so_tien", "500000.00")
        phan_hoi = self.dat_hang(ma_giam)
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(self.don_da_luu.tien_giam, Decimal("390000.00"))
        self.assertEqual(self.don_da_luu.tong_thanh_toan, Decimal("0.00"))

    def test_ma_khong_hop_le_bi_tu_choi_va_query_du_dieu_kien(self):
        self.du_lieu_dat["ma_giam_gia"] = 1
        phan_hoi = self.dat_hang()
        self.assertEqual(phan_hoi.status_code, 409, phan_hoi.text)
        cau_lenh = self.phien_csdl.scalar.call_args.args[0]
        sql = str(cau_lenh.compile(dialect=mssql.dialect()))
        for dieu_kien in ("[TrangThai] =", "[NgayBatDau] <=", "[NgayKetThuc] >=", "[GiaTriDonToiThieu] <="):
            self.assertIn(dieu_kien, sql)
        self.phien_csdl.commit.assert_not_called()
        self.phien_csdl.rollback.assert_called_once()

    def test_ma_het_luot_bi_tu_choi(self):
        ma_giam = self.tao_ma_giam()
        ma_giam.so_lan_da_dung = 10
        self.assertEqual(self.dat_hang(ma_giam).status_code, 409)
        self.phien_csdl.commit.assert_not_called()

    def test_frontend_gui_gia_bi_tu_choi(self):
        for duong_dan, du_lieu in (
            ("/gio-hang/chi-tiet", {"ma_bien_the": 1, "so_luong": 1, "don_gia": "1.00"}),
            ("/don-hang", {**self.du_lieu_dat, "tong_thanh_toan": "1.00"}),
        ):
            with self.subTest(duong_dan=duong_dan):
                self.assertEqual(self.may_khach.post(duong_dan, json=du_lieu).status_code, 422)
        self.phien_csdl.commit.assert_not_called()

    def test_gia_don_da_dat_giu_nguyen_khi_gia_ban_doi(self):
        self.assertEqual(self.dat_hang().status_code, 201)
        self.bien_the[0].gia_ban = Decimal("200000.00")
        self.phien_csdl.scalar.side_effect = None
        self.phien_csdl.scalar.return_value = self.don_da_luu
        self.phien_csdl.execute.return_value.mappings.return_value.all.return_value = [
            {"ma_chi_tiet_don_hang": dong.ma_chi_tiet_don_hang, "ma_don_hang": 10,
             "ma_bien_the": dong.ma_bien_the, "ma_ban_thiet_ke": None,
             "so_luong": dong.so_luong, "don_gia": dong.don_gia,
             "thanh_tien": dong.thanh_tien, "ngay_tao": dong.ngay_tao}
            for dong in self.don_da_luu.chi_tiet_don_hang
        ]
        self.phien_csdl.scalars.return_value.all.return_value = ["cod"]
        phan_hoi = self.may_khach.get("/don-hang/10")
        self.assertEqual(phan_hoi.status_code, 200, phan_hoi.text)
        self.assertEqual(Decimal(phan_hoi.json()["chi_tiet"][0]["don_gia"]), Decimal("120000.00"))
        self.assertEqual(Decimal(phan_hoi.json()["don_hang"]["tong_thanh_toan"]), Decimal("390000.00"))
        cau_lenh = self.phien_csdl.execute.call_args.args[0]
        sql = str(cau_lenh.compile(dialect=mssql.dialect()))
        self.assertIn("[ChiTietDonHang].[DonGia]", sql)
        self.assertNotIn("[BienTheSanPham].[GiaBan]", sql)

    def test_checkout_so_luong_khong_duong_bi_tu_choi(self):
        for so_luong in (0, -1):
            with self.subTest(so_luong=so_luong):
                self.cac_dong[0].so_luong = so_luong
                self.assertEqual(self.dat_hang().status_code, 422)
        self.phien_csdl.commit.assert_not_called()

    def test_loi_luu_don_rollback(self):
        self.phien_csdl.commit.side_effect = SQLAlchemyError("Lỗi lưu giả lập")
        self.assertEqual(self.dat_hang().status_code, 503)
        self.phien_csdl.rollback.assert_called_once()
