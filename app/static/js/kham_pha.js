// Tương tác khám phá trang chủ, độc lập với dữ liệu sản phẩm và xác thực.
const so_sanh = document.querySelector('[data-so-sanh]');
if (so_sanh) {
    const nut_keo = so_sanh.querySelector('.nut-keo-so-sanh');
    const khung = so_sanh.querySelector('[data-keo-so-sanh]');
    function cap_nhat(ti_le) {
        const gia_tri = Math.max(0, Math.min(100, Math.round(ti_le)));
        nut_keo.setAttribute('aria-valuenow', gia_tri);
        nut_keo.setAttribute('aria-valuetext', gia_tri + '% áo đã thiết kế');
        so_sanh.style.setProperty('--ti-le', gia_tri + '%');
    }
    function keo(su_kien) {
        const vi_tri = khung.getBoundingClientRect();
        if (vi_tri.width) cap_nhat((su_kien.clientX - vi_tri.left) / vi_tri.width * 100);
    }
    nut_keo.disabled = false;
    nut_keo.addEventListener('keydown', su_kien => {
        const hien_tai = Number(nut_keo.getAttribute('aria-valuenow'));
        const cac_phim = {ArrowLeft: hien_tai - 1, ArrowDown: hien_tai - 1,
            ArrowRight: hien_tai + 1, ArrowUp: hien_tai + 1,
            PageDown: hien_tai - 10, PageUp: hien_tai + 10, Home: 0, End: 100};
        if (!(su_kien.key in cac_phim)) return;
        su_kien.preventDefault();
        cap_nhat(cac_phim[su_kien.key]);
    });
    khung.addEventListener('pointerdown', su_kien => {
        if (!su_kien.isPrimary || su_kien.button !== 0) return;
        khung.setPointerCapture(su_kien.pointerId);
        keo(su_kien);
    });
    khung.addEventListener('pointermove', su_kien => {
        if (khung.hasPointerCapture(su_kien.pointerId)) keo(su_kien);
    });
    khung.addEventListener('pointerup', su_kien => {
        if (khung.hasPointerCapture(su_kien.pointerId)) {
            keo(su_kien);
            khung.releasePointerCapture(su_kien.pointerId);
        }
    });
    cap_nhat(Number(nut_keo.getAttribute('aria-valuenow')));
}

const giam_chuyen_dong = window.matchMedia('(prefers-reduced-motion: reduce)');
const cac_muc = document.querySelectorAll('[data-hien-dan]');
let bo_quan_sat;
function hien_cac_muc() {
    bo_quan_sat?.disconnect();
    cac_muc.forEach(muc => muc.classList.remove('cho-hien-dan'));
    if (giam_chuyen_dong.matches || !('IntersectionObserver' in window)) return;
    bo_quan_sat = new IntersectionObserver(cac_phan_tu => {
        for (const muc of cac_phan_tu) {
            if (!muc.isIntersecting) continue;
            muc.target.classList.remove('cho-hien-dan');
            bo_quan_sat.unobserve(muc.target);
        }
    }, {threshold: 0.08});
    for (const muc of cac_muc) {
        // Chỉ ẩn nội dung ở dưới màn hình, không chớp nội dung đang nhìn thấy.
        if (muc.getBoundingClientRect().top >= window.innerHeight) {
            muc.classList.add('cho-hien-dan');
            bo_quan_sat.observe(muc);
        }
    }
}
hien_cac_muc();
giam_chuyen_dong.addEventListener('change', hien_cac_muc);
