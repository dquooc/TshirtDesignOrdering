"""Đặt áo, khóa bản gốc và sao chép với Session giả lập."""

import base64
import unittest
from decimal import Decimal
from unittest.mock import Mock

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.dialects import mssql

import test_phi_vung_in as du_lieu_phi
from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe
from app.schemas.don_hang import ThongTinDongDonHang
from app.services.san_xuat import doc_du_lieu_san_xuat, giu_noi_dung_anh


class KiemThuDatAoThietKe(unittest.TestCase):
    def setUp(self):
        self.du_lieu_phi = du_lieu_phi.KiemThuPhiVungIn()
        self.du_lieu_phi.setUp()
        self.addCleanup(self.du_lieu_phi.doCleanups)
        self.du_lieu = self.du_lieu_phi.du_lieu
        self.phien = self.du_lieu.phien_csdl
        self.ban = self.du_lieu_phi.ban_thiet_ke
        self.vung = self.du_lieu_phi.vung_truoc
        self.thanh_phan = self.du_lieu_phi.cac_thanh_phan[0][0]
        self.dong = self.du_lieu.cac_dong[0]
        self.dong.ma_ban_thiet_ke = 7
        self.du_lieu.cac_dong = [self.dong]

    def ket_qua(self, cac_dong):
        ket_qua = Mock()
        ket_qua.all.return_value = cac_dong
        return ket_qua

    def chuan_bi_dat(self, anh=None):
        cac_gia_tri = [1, self.du_lieu.gio_hang, self.ban]
        if self.ban.du_lieu_san_xuat is None:
            cac_gia_tri.append(None)
        cac_gia_tri.extend([self.du_lieu.bien_the[0], self.ban])
        self.phien.scalar.side_effect = cac_gia_tri
        self.phien.scalars.return_value.all.return_value = [self.dong]
        cac_ket_qua = [self.ket_qua([(self.thanh_phan, self.vung)])]
        if self.ban.du_lieu_san_xuat is None:
            cac_ket_qua.append(self.ket_qua([(self.thanh_phan, self.vung, anh)]))
        self.phien.execute.side_effect = cac_ket_qua

    def dat_hang(self, anh=None):
        self.chuan_bi_dat(anh)
        return self.du_lieu.may_khach.post("/don-hang", json=self.du_lieu.du_lieu_dat)

    def test_dat_hang_bao_toan_va_luu_ma_ban_thiet_ke(self):
        phan_hoi = self.dat_hang()
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        don = self.du_lieu.don_da_luu
        self.assertEqual(don.chi_tiet_don_hang[0].ma_ban_thiet_ke, 7)
        self.assertEqual(don.chi_tiet_don_hang[0].don_gia, Decimal("140000.00"))
        self.assertEqual(don.tong_thanh_toan, Decimal("280000.00"))
        du_lieu = doc_du_lieu_san_xuat(self.ban)
        self.assertEqual(du_lieu.chi_tiet[0].noi_dung, self.thanh_phan.noi_dung)
        self.assertEqual(du_lieu.vung_in[0].chieu_rong, self.vung.chieu_rong)
        self.assertEqual(self.du_lieu.bien_the[0].so_luong_ton, 98)
        self.phien.commit.assert_called_once()
        self.phien.rollback.assert_not_called()

    def test_dat_lai_dung_ban_a_va_gia_hien_tai(self):
        self.assertEqual(self.dat_hang().status_code, 201)
        du_lieu_cu = self.ban.du_lieu_san_xuat
        don_cu = self.du_lieu.don_da_luu
        self.vung.chieu_rong = Decimal("500")
        self.vung.gia_in = Decimal("30000.00")
        phan_hoi = self.dat_hang()
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        self.assertEqual(self.ban.du_lieu_san_xuat, du_lieu_cu)
        self.assertEqual(self.du_lieu.don_da_luu.chi_tiet_don_hang[0].don_gia, Decimal("150000.00"))
        self.assertEqual(don_cu.chi_tiet_don_hang[0].don_gia, Decimal("140000.00"))
        self.assertEqual(doc_du_lieu_san_xuat(self.ban).vung_in[0].chieu_rong, Decimal("100"))

    def test_anh_nhung_duoc_giu_khi_duong_dan_anh_thay_doi(self):
        noi_dung = 'data:image/svg+xml;base64,' + base64.b64encode(b'<svg xmlns="http://www.w3.org/2000/svg"><text>Ao</text></svg>').decode()
        anh = AnhTaiLen(ma_anh_tai_len=8, ma_nguoi_dung=1, ten_tep="ao.svg", duong_dan_tep=noi_dung)
        self.thanh_phan.ma_anh_tai_len = 8
        self.thanh_phan.loai_thanh_phan = "hinh_anh"
        self.assertEqual(self.dat_hang(anh).status_code, 201)
        anh.duong_dan_tep = "https://example.invalid/anh-da-doi.png"
        du_lieu = doc_du_lieu_san_xuat(self.ban)
        self.assertEqual(du_lieu.anh_tai_len[0].noi_dung_anh, noi_dung)
        self.assertEqual(du_lieu.chi_tiet[0].ma_anh_tai_len, 8)

    def test_anh_phu_va_xem_truoc_duoc_nhung(self):
        anh = "data:image/png;base64,AQID"
        self.vung.anh_phu = anh
        self.ban.anh_xem_truoc = anh
        self.assertEqual(self.dat_hang().status_code, 201)
        self.vung.anh_phu = "uploads/da-doi.png"
        self.assertEqual(doc_du_lieu_san_xuat(self.ban).vung_in[0].anh_phu, anh)
        self.assertEqual(doc_du_lieu_san_xuat(self.ban).anh_xem_truoc, anh)

    def test_anh_khong_bao_toan_duoc_chan_truoc_khi_tru_ton(self):
        self.vung.anh_phu = "https://example.invalid/anh.png"
        phan_hoi = self.dat_hang()
        self.assertEqual(phan_hoi.status_code, 409, phan_hoi.text)
        self.assertEqual(self.du_lieu.bien_the[0].so_luong_ton, 100)
        self.assertIsNone(self.ban.du_lieu_san_xuat)
        self.phien.add.assert_not_called()
        self.phien.commit.assert_not_called()
        self.phien.rollback.assert_called_once()

    def test_loi_commit_rollback_cung_session(self):
        self.phien.commit.side_effect = SQLAlchemyError("Lỗi giả lập")
        self.assertEqual(self.dat_hang().status_code, 503)
        self.phien.rollback.assert_called_once()

    def test_dat_thiet_ke_sai_chu_bi_tu_choi(self):
        self.phien.scalar.side_effect = [1, self.du_lieu.gio_hang, None]
        self.phien.scalars.return_value.all.return_value = [self.dong]
        phan_hoi = self.du_lieu.may_khach.post("/don-hang", json=self.du_lieu.du_lieu_dat)
        self.assertEqual(phan_hoi.status_code, 422)
        self.phien.commit.assert_not_called()

    def test_du_lieu_san_xuat_sai_dinh_dang_bi_chan(self):
        self.ban.du_lieu_san_xuat = '{"phien_ban":99}'
        phan_hoi = self.dat_hang()
        self.assertEqual(phan_hoi.status_code, 409, phan_hoi.text)
        self.phien.commit.assert_not_called()

    def test_response_don_doc_du_lieu_da_giu(self):
        self.assertEqual(self.dat_hang().status_code, 201)
        dong = self.du_lieu.don_da_luu.chi_tiet_don_hang[0]
        thong_tin = ThongTinDongDonHang.model_validate({
            "ma_chi_tiet_don_hang": dong.ma_chi_tiet_don_hang, "ma_don_hang": dong.ma_don_hang,
            "ma_bien_the": dong.ma_bien_the, "ma_ban_thiet_ke": 7, "so_luong": dong.so_luong,
            "don_gia": dong.don_gia, "thanh_tien": dong.thanh_tien, "ngay_tao": dong.ngay_tao,
            "du_lieu_san_xuat": self.ban.du_lieu_san_xuat,
        })
        self.assertEqual(thong_tin.du_lieu_san_xuat.ma_ban_thiet_ke, 7)

    def test_chan_moi_duong_sua_ban_da_dat(self):
        for phuong_thuc, duong_dan, body in (
            ("PATCH", "/thiet-ke/7", {"ten_ban_thiet_ke": "Đổi tên"}),
            ("POST", "/thiet-ke/7/chi-tiet", {"ma_vung_thiet_ke": 1, "loai_thanh_phan": "chu", "noi_dung": "Mới"}),
            ("PATCH", "/thiet-ke/chi-tiet/1", {"noi_dung": "Sửa"}),
            ("DELETE", "/thiet-ke/chi-tiet/1", None),
        ):
            with self.subTest(duong_dan=duong_dan):
                self.phien.scalar.side_effect = [1, self.ban, 10] if "/chi-tiet/1" not in duong_dan else [1, 10]
                self.phien.execute.side_effect = None
                self.phien.execute.return_value.first.return_value = (self.thanh_phan, self.ban)
                phan_hoi = self.du_lieu.may_khach.request(phuong_thuc, duong_dan, json=body)
                self.assertEqual(phan_hoi.status_code, 409, phan_hoi.text)
        self.phien.commit.assert_not_called()
        self.phien.delete.assert_not_called()

    def chuan_bi_sao_chep(self):
        self.phien.scalar.side_effect = [1, self.ban]
        self.phien.scalars.return_value.all.return_value = [self.thanh_phan]
        self.cac_ban_sao = []
        def gan_mac_dinh(doi_tuong):
            self.cac_ban_sao.append(doi_tuong)
            if isinstance(doi_tuong, BanThietKe):
                doi_tuong.ma_ban_thiet_ke = 9
                doi_tuong.ngay_tao = self.du_lieu.thoi_gian
                doi_tuong.ngay_cap_nhat = self.du_lieu.thoi_gian
            elif isinstance(doi_tuong, ChiTietBanThietKe):
                doi_tuong.ma_chi_tiet = 99
                doi_tuong.ngay_tao = self.du_lieu.thoi_gian
        self.phien.add.side_effect = gan_mac_dinh

    def test_sao_chep_ban_da_dat_day_du_va_doc_lap(self):
        self.ban.du_lieu_san_xuat = '{"da_giu":true}'
        self.thanh_phan.ma_anh_tai_len = 8
        self.thanh_phan.toa_do_x = Decimal("12.34")
        self.thanh_phan.goc_xoay = Decimal("45")
        self.thanh_phan.thu_tu_lop = 3
        self.chuan_bi_sao_chep()
        phan_hoi = self.du_lieu.may_khach.post("/thiet-ke/7/sao-chep", json={"ten_ban_thiet_ke": "A1"})
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        ban_moi, thanh_phan_moi = self.cac_ban_sao
        self.assertEqual(ban_moi.ma_ban_thiet_ke, 9)
        self.assertIsNone(ban_moi.du_lieu_san_xuat)
        self.assertEqual(thanh_phan_moi.ma_ban_thiet_ke, 9)
        for ten in ("toa_do_x", "goc_xoay", "thu_tu_lop", "ma_vung_thiet_ke", "ma_anh_tai_len"):
            self.assertEqual(getattr(thanh_phan_moi, ten), getattr(self.thanh_phan, ten))
        thanh_phan_moi.noi_dung = "Đã sửa A1"
        self.assertEqual(self.thanh_phan.noi_dung, "Áo thử")
        self.assertEqual(self.ban.du_lieu_san_xuat, '{"da_giu":true}')
        self.phien.commit.assert_called_once()

    def test_sao_chep_khong_lo_tai_khoan_khac(self):
        self.phien.scalar.side_effect = [1, None]
        phan_hoi = self.du_lieu.may_khach.post("/thiet-ke/7/sao-chep", json={})
        self.assertEqual(phan_hoi.status_code, 404)
        self.phien.add.assert_not_called()

    def test_loi_sao_chep_rollback(self):
        self.chuan_bi_sao_chep()
        self.phien.flush.side_effect = SQLAlchemyError("Lỗi giả lập")
        phan_hoi = self.du_lieu.may_khach.post("/thiet-ke/7/sao-chep", json={})
        self.assertEqual(phan_hoi.status_code, 503)
        self.phien.rollback.assert_called_once()

    def test_sua_a1_qua_api_khong_anh_huong_a(self):
        self.chuan_bi_sao_chep()
        phan_hoi = self.du_lieu.may_khach.post("/thiet-ke/7/sao-chep", json={})
        self.assertEqual(phan_hoi.status_code, 201, phan_hoi.text)
        ban_moi, thanh_phan_moi = self.cac_ban_sao
        self.phien.scalar.side_effect = [1, None, 1]
        self.phien.execute.side_effect = None
        self.phien.execute.return_value.first.return_value = (thanh_phan_moi, ban_moi)
        phan_hoi = self.du_lieu.may_khach.patch("/thiet-ke/chi-tiet/99", json={"noi_dung": "A1 mới"})
        self.assertEqual(phan_hoi.status_code, 200, phan_hoi.text)
        self.assertEqual(thanh_phan_moi.noi_dung, "A1 mới")
        self.assertEqual(self.thanh_phan.noi_dung, "Áo thử")
        self.assertEqual(self.thanh_phan.ma_ban_thiet_ke, 7)

    def test_ban_co_du_lieu_san_xuat_van_khoa_khi_khong_con_tham_chieu_don(self):
        self.ban.du_lieu_san_xuat = '{"da_giu":true}'
        self.phien.scalar.side_effect = [1, self.ban, None]
        phan_hoi = self.du_lieu.may_khach.patch("/thiet-ke/7", json={"ten_ban_thiet_ke": "Sửa"})
        self.assertEqual(phan_hoi.status_code, 409)
        self.phien.commit.assert_not_called()

    def test_anh_sai_chu_khong_duoc_giu_vao_don(self):
        self.thanh_phan.ma_anh_tai_len = 8
        anh = AnhTaiLen(ma_anh_tai_len=8, ma_nguoi_dung=2, ten_tep="a.png", duong_dan_tep="data:image/png;base64,AQID")
        phan_hoi = self.dat_hang(anh)
        self.assertEqual(phan_hoi.status_code, 409, phan_hoi.text)
        self.phien.commit.assert_not_called()

    def test_nhan_vien_khong_duoc_sao_chep(self):
        self.du_lieu.khach_hang.vai_tro = "nhan_vien"
        self.assertEqual(self.du_lieu.may_khach.post("/thiet-ke/7/sao-chep", json={}).status_code, 403)

    def test_thu_tu_khoa_checkout(self):
        self.assertEqual(self.dat_hang().status_code, 201)
        cac_sql = [str(loi_goi.args[0]) for loi_goi in self.phien.scalar.call_args_list]
        self.assertIn("NguoiDung", cac_sql[0])
        self.assertIn("BanThietKe", cac_sql[2])
        cau_lenh = self.phien.scalar.call_args_list[2].args[0]
        self.assertIn("UPDLOCK, HOLDLOCK", str(cau_lenh.compile(dialect=mssql.dialect())))

    def test_chan_anh_ngoai_va_svg_phu_thuoc_ngoai(self):
        svg = '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.invalid/a.png"/></svg>'
        for nguon in ("https://example.invalid/a.png", "../../.env", "data:image/png;base64,???", "data:image/svg+xml," + svg):
            with self.subTest(nguon=nguon), self.assertRaises(HTTPException) as loi:
                giu_noi_dung_anh(nguon)
            self.assertEqual(loi.exception.status_code, 409)
