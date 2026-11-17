"""Kiem thu phan quyen qua HTTP, khong ket noi SQL Server that."""

import os
import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import Mock, patch

os.environ["JWT_SECRET_KEY"] = "khoa-chi-danh-cho-test-tu-dong-khong-dung-trong-he-thong"
os.environ["JWT_ALGORITHM"] = "HS256"
os.environ["JWT_ACCESS_TOKEN_EXPIRE_MINUTES"] = "60"

import jwt
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.security import (
    JWT_SECRET_KEY,
    bam_mat_khau,
    kiem_tra_mat_khau,
    tao_access_token,
)
from app.db.database import engine, lay_phien_csdl
from app.main import app
from app.models import NguoiDung


class KiemThuPhanQuyen(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mat_khau = "MatKhauKiemThu123!"
        cls.mat_khau_bam = bam_mat_khau(cls.mat_khau)

    def setUp(self):
        self.khoa_ket_noi = patch.object(
            engine, "connect",
            side_effect=AssertionError("Test khong duoc ket noi database that"),
        )
        self.khoa_ket_noi.start()
        self.addCleanup(self.khoa_ket_noi.stop)
        self.cac_nguoi_dung = {
            1: self.tao_nguoi_dung(1, "quan_tri"),
            2: self.tao_nguoi_dung(2, "khach_hang"),
            3: self.tao_nguoi_dung(3, "nhan_vien"),
        }
        self.phien_csdl = Mock(spec=Session)
        self.phien_csdl.scalar.return_value = None
        self.phien_csdl.get.side_effect = (
            lambda lop, ma: self.cac_nguoi_dung.get(ma)
        )
        self.phien_csdl.refresh.side_effect = self.gan_mac_dinh_nguoi_moi
        self.cac_dependency_cu = app.dependency_overrides.copy()
        app.dependency_overrides[lay_phien_csdl] = lambda: self.phien_csdl
        self.addCleanup(self.khoi_phuc_dependency)
        self.may_khach = TestClient(app)
        self.addCleanup(self.may_khach.close)
        self.du_lieu_nhan_vien = {
            "ho_ten": "Nhan vien moi",
            "email": "nhanvien@example.com",
            "mat_khau": self.mat_khau,
            "so_dien_thoai": "0901234567",
        }

    def khoi_phuc_dependency(self):
        app.dependency_overrides.clear()
        app.dependency_overrides.update(self.cac_dependency_cu)

    def tao_nguoi_dung(self, ma, vai_tro):
        return NguoiDung(
            ma_nguoi_dung=ma,
            ho_ten="Nguoi dung kiem thu",
            email=f"nguoidung{ma}@example.com",
            mat_khau=self.mat_khau_bam,
            so_dien_thoai=None,
            vai_tro=vai_tro,
            trang_thai=True,
        )

    def gan_mac_dinh_nguoi_moi(self, nguoi_dung):
        nguoi_dung.ma_nguoi_dung = 4
        nguoi_dung.trang_thai = True
        self.cac_nguoi_dung[4] = nguoi_dung

    def gui_yeu_cau_tao_nhan_vien(self, token=None, du_lieu=None):
        tieu_de = {"Authorization": f"Bearer {token}"} if token else {}
        return self.may_khach.post(
            "/admin/nhan-vien",
            headers=tieu_de,
            json=self.du_lieu_nhan_vien if du_lieu is None else du_lieu,
        )

    def test_quan_tri_dang_nhap_duoc(self):
        self.phien_csdl.scalar.return_value = self.cac_nguoi_dung[1]
        phan_hoi = self.may_khach.post(
            "/auth/login",
            json={"email": "nguoidung1@example.com", "mat_khau": self.mat_khau},
        )
        self.assertEqual(phan_hoi.status_code, 200)
        self.assertEqual(phan_hoi.json()["token_type"], "bearer")
        self.assertNotIn("mat_khau", phan_hoi.json())

    def test_quan_tri_tao_nhan_vien_va_nhan_vien_dang_nhap_doc_me(self):
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri")
        )
        self.assertEqual(phan_hoi.status_code, 201)
        self.assertEqual(phan_hoi.json()["vai_tro"], "nhan_vien")
        self.assertNotIn("mat_khau", phan_hoi.json())
        self.assertNotIn(self.mat_khau, phan_hoi.text)
        nhan_vien = self.phien_csdl.add.call_args.args[0]
        self.assertTrue(nhan_vien.mat_khau.startswith("$argon2id$"))
        self.assertTrue(kiem_tra_mat_khau(self.mat_khau, nhan_vien.mat_khau))

        self.phien_csdl.scalar.return_value = nhan_vien
        dang_nhap = self.may_khach.post(
            "/auth/login",
            json={"email": nhan_vien.email, "mat_khau": self.mat_khau},
        )
        self.assertEqual(dang_nhap.status_code, 200)
        thong_tin = self.may_khach.get(
            "/auth/me",
            headers={"Authorization": f"Bearer {dang_nhap.json()['access_token']}"},
        )
        self.assertEqual(thong_tin.status_code, 200)
        self.assertEqual(thong_tin.json()["vai_tro"], "nhan_vien")
        self.assertNotIn("mat_khau", thong_tin.json())

    def test_khach_hang_va_nhan_vien_bi_tu_choi(self):
        for ma, vai_tro in ((2, "khach_hang"), (3, "nhan_vien")):
            with self.subTest(vai_tro=vai_tro):
                phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
                    tao_access_token(ma, vai_tro)
                )
                self.assertEqual(phan_hoi.status_code, 403)
        self.phien_csdl.add.assert_not_called()

    def test_khong_co_token_tra_401(self):
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien()
        self.assertEqual(phan_hoi.status_code, 401)
        self.assertEqual(phan_hoi.headers.get("www-authenticate"), "Bearer")
        self.phien_csdl.add.assert_not_called()

    def test_token_sai_va_het_han_tra_401(self):
        token_het_han = jwt.encode(
            {
                "ma_nguoi_dung": 1,
                "vai_tro": "quan_tri",
                "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
            },
            JWT_SECRET_KEY,
            algorithm="HS256",
        )
        token_sai_chu_ky = jwt.encode(
            {
                "ma_nguoi_dung": 1,
                "vai_tro": "quan_tri",
                "exp": datetime.now(timezone.utc) + timedelta(minutes=1),
            },
            "khoa-khac-hoan-toan-khong-duoc-chap-nhan",
            algorithm="HS256",
        )
        for token in ("token-khong-hop-le", token_het_han, token_sai_chu_ky):
            with self.subTest():
                self.assertEqual(
                    self.gui_yeu_cau_tao_nhan_vien(token).status_code, 401
                )
        self.phien_csdl.add.assert_not_called()

    def test_token_cua_nguoi_dung_khong_con_ton_tai_tra_401(self):
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(99, "quan_tri")
        )
        self.assertEqual(phan_hoi.status_code, 401)

    def test_quan_tri_bi_khoa_tra_403(self):
        self.cac_nguoi_dung[1].trang_thai = False
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri")
        )
        self.assertEqual(phan_hoi.status_code, 403)
        self.phien_csdl.add.assert_not_called()

    def test_vai_tro_cu_trong_jwt_khong_giu_quyen_quan_tri(self):
        token = tao_access_token(1, "quan_tri")
        self.cac_nguoi_dung[1].vai_tro = "khach_hang"
        self.assertEqual(
            self.gui_yeu_cau_tao_nhan_vien(token).status_code, 403
        )

    def test_vai_tro_quan_tri_phai_duoc_doc_tu_database(self):
        token = tao_access_token(1, "khach_hang")
        self.assertEqual(
            self.gui_yeu_cau_tao_nhan_vien(token).status_code, 201
        )

    def test_email_nhan_vien_da_ton_tai_tra_409(self):
        self.phien_csdl.scalar.return_value = 2
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri")
        )
        self.assertEqual(phan_hoi.status_code, 409)
        self.phien_csdl.add.assert_not_called()

    def test_trung_email_khi_commit_tra_409_va_rollback(self):
        for ma_loi in (2601, 2627):
            with self.subTest(ma_loi=ma_loi):
                self.phien_csdl.commit.side_effect = IntegrityError(
                    "INSERT", {}, Exception(f"[23000] Duplicate key ({ma_loi})")
                )
                self.phien_csdl.rollback.reset_mock()
                phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
                    tao_access_token(1, "quan_tri")
                )
                self.assertEqual(phan_hoi.status_code, 409)
                self.phien_csdl.rollback.assert_called_once()

    def test_loi_toan_ven_khac_khong_bi_nham_la_trung_email(self):
        self.phien_csdl.commit.side_effect = IntegrityError(
            "INSERT", {}, Exception("[23000] CHECK constraint failed (547)")
        )
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri")
        )
        self.assertEqual(phan_hoi.status_code, 503)
        self.assertNotIn("CHECK", phan_hoi.text)
        self.phien_csdl.rollback.assert_called_once()

    def test_loi_truy_van_email_tra_503(self):
        self.phien_csdl.scalar.side_effect = SQLAlchemyError("noi dung noi bo")
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri")
        )
        self.assertEqual(phan_hoi.status_code, 503)
        self.assertNotIn("noi dung noi bo", phan_hoi.text)

    def test_loi_luu_nhan_vien_tra_503_va_rollback(self):
        self.phien_csdl.commit.side_effect = SQLAlchemyError("noi dung noi bo")
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri")
        )
        self.assertEqual(phan_hoi.status_code, 503)
        self.assertNotIn("noi dung noi bo", phan_hoi.text)
        self.phien_csdl.rollback.assert_called_once()

    def test_client_khong_duoc_tu_gan_vai_tro(self):
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri"),
            {**self.du_lieu_nhan_vien, "vai_tro": "quan_tri"},
        )
        self.assertEqual(phan_hoi.status_code, 422)
        self.phien_csdl.add.assert_not_called()

    def test_du_lieu_nhan_vien_khong_hop_le_tra_422(self):
        for truong, gia_tri in (
            ("email", "email-sai"), ("mat_khau", "ngan"), ("ho_ten", "")
        ):
            with self.subTest(truong=truong):
                phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
                    tao_access_token(1, "quan_tri"),
                    {**self.du_lieu_nhan_vien, truong: gia_tri},
                )
                self.assertEqual(phan_hoi.status_code, 422)
        self.phien_csdl.add.assert_not_called()

    def test_dang_ky_cong_khai_khong_cho_gan_vai_tro(self):
        phan_hoi = self.may_khach.post(
            "/auth/register",
            json={**self.du_lieu_nhan_vien, "vai_tro": "quan_tri"},
        )
        self.assertEqual(phan_hoi.status_code, 422)
        self.phien_csdl.add.assert_not_called()

    def test_health_database_tiep_tuc_hoat_dong(self):
        phan_hoi = self.may_khach.get("/health/database")
        self.assertEqual(phan_hoi.status_code, 200)
        self.assertEqual(
            phan_hoi.json(), {"status": "ok", "database": "connected"}
        )



    def test_loi_validation_khong_tra_lai_mat_khau(self):
        mat_khau_ngan = "Ngan1!"
        for duong_dan in ("/admin/nhan-vien", "/auth/register"):
            with self.subTest(duong_dan=duong_dan):
                phan_hoi = self.may_khach.post(
                    duong_dan,
                    headers={
                        "Authorization": f"Bearer {tao_access_token(1, 'quan_tri')}"
                    },
                    json={**self.du_lieu_nhan_vien, "mat_khau": mat_khau_ngan},
                )
                self.assertEqual(phan_hoi.status_code, 422)
                self.assertNotIn(mat_khau_ngan, phan_hoi.text)

        mat_khau_sai_kieu = "MatKhauBiMatKhongDuocTraLai"
        phan_hoi = self.may_khach.post(
            "/auth/login",
            json={
                "email": "admin@example.com",
                "mat_khau": {"gia_tri": mat_khau_sai_kieu},
            },
        )
        self.assertEqual(phan_hoi.status_code, 422)
        self.assertNotIn(mat_khau_sai_kieu, phan_hoi.text)

    def test_thieu_truong_khong_tra_lai_toan_bo_body_chua_mat_khau(self):
        du_lieu = dict(self.du_lieu_nhan_vien)
        del du_lieu["ho_ten"]
        phan_hoi = self.gui_yeu_cau_tao_nhan_vien(
            tao_access_token(1, "quan_tri"), du_lieu
        )
        self.assertEqual(phan_hoi.status_code, 422)
        self.assertNotIn(du_lieu["mat_khau"], phan_hoi.text)


if __name__ == "__main__":
    unittest.main()
