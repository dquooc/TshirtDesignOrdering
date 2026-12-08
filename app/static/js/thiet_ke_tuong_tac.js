import {KhungNenTang, tai_anh, khung_cat_vung} from './thiet_ke_canvas.js';
import {goi_api} from './api.js';
import {co_giao_vung, lam_tron, du_lieu_dong, doc_kieu_chu, thuoc_tinh_chu} from './thiet_ke_du_lieu.js';

const muc = id => document.getElementById(id);
const hinh_hoc = ['toa_do_x','toa_do_y','chieu_rong','chieu_cao','goc_xoay'];
export class KhungTuongTac extends KhungNenTang {
    constructor(cap_nhat, du_lieu, doi_gia, thong_bao) {
        super(cap_nhat);
        this.du_lieu = du_lieu; this.doi_gia = doi_gia; this.thong_bao = thong_bao;
        this.chi_xem = false; this.tam_khoa = false; this.khi_sua = () => {}; this.khi_thay_doi = () => {}; this.khi_chon = () => {}; this.khoa_ti_le = new Map();
        this.khi_chon_vung = () => {};
        this.san_sang = false; this.cac_vung = []; this.anh_khach = new Map(); this.ban = false;
        this.canvas.skipTargetFind = false;
        this.canvas.uniformScaling = true;
        this.canvas.uniScaleKey = 'khong_doi_ty_le';
        this.an_canh_bao = false;
        this.canvas.on('after:render', ({ctx}) => this.ve_canh_bao(ctx));
        for (const ten of ['object:moving','object:scaling','object:rotating','object:modified','text:changed']) {
            this.canvas.on(ten, ({target}) => { this.ghi(target, ten === 'object:moving'); if (ten === 'object:modified') this.khi_sua(); });
        }
        this.canvas.on('text:editing:exited', ({target}) => { if (target?.du_lieu) { target.styles = {}; this.ghi(target); this.khi_sua(); } });
        for (const ten of ['selection:created','selection:updated','selection:cleared']) this.canvas.on(ten, () => {
            const o = this.chon();
            if (o) {
                this.chon_vung(o.du_lieu.ma_vung_thiet_ke);
                this.khi_chon_vung(o.du_lieu.ma_vung_thiet_ke);
            }
            this.panel();
        });
        // Fabric bỏ lựa chọn khi bấm nền; giữ lớp đang chọn để có thể đổi vùng rõ ràng.
        this.canvas.on('mouse:down:before', () => { this.doi_tuong_truoc_bam = this.chon(); });
        this.canvas.on('mouse:down', su_kien => this.bam_vung(su_kien));
        muc('chon-tat-ca').onclick = () => this.chon_tat_ca();
        muc('giu-ti-le').onchange = () => {
            const o = this.chon();
            if (o?.du_lieu.loai_thanh_phan === 'hinh_anh') { this.khoa_ti_le.set(o.du_lieu.khoa,muc('giu-ti-le').checked); this.canvas.uniformScaling = muc('giu-ti-le').checked; }
        };
        muc('them-chu').onclick = () => this.thuc_hien(() => this.them('chu'));
        muc('tai-thu-vien').onclick = () => this.tai_thu_vien();
        muc('tep-anh').onchange = e => this.upload(e.target.files);
        const cho = muc('khu-upload');
        cho.ondragover = e => { e.preventDefault(); cho.classList.add('dang-keo'); };
        cho.ondragleave = () => cho.classList.remove('dang-keo');
        cho.ondrop = e => { e.preventDefault(); cho.classList.remove('dang-keo'); this.upload(e.dataTransfer.files); };
        for (const ten of hinh_hoc) { muc(ten).step = '0.01'; muc(ten).onchange = () => this.sua_hinh(ten); }
        muc('thu_tu_lop').step = '1';
        muc('thu_tu_lop').onchange = () => this.xep_lop(Number(muc('thu_tu_lop').value));
        for (const id of ['noi-dung-chu','phong-chu','co-chu','mau-chu','chu-dam','chu-nghieng','chu-gach-chan','can-le-chu']) muc(id).onchange = () => this.thuc_hien(() => this.sua_chu());
        document.querySelectorAll('[data-lop]').forEach(n => n.onclick = () => this.thuc_hien(() => this.tac_vu(n.dataset.lop)));
        document.addEventListener('keydown', e => {
            if (e.isComposing || this.chi_xem || this.tam_khoa || this.ban || e.key !== 'Delete' || e.target.closest('input,textarea,select,[contenteditable="true"]') || this.chon()?.isEditing) return;
            if (this.chon() || this.canvas.getActiveObject()?.type === 'activeSelection') { e.preventDefault(); this.thuc_hien(() => this.tac_vu('xoa')); }
        });
        window.addEventListener('pagehide', () => { for (const url of this.anh_khach.values()) URL.revokeObjectURL(url); this.anh_khach.clear(); });
        this.panel();
    }
    xoa() {
        this.san_sang = false;
        super.xoa();
        if (this.du_lieu) this.panel();
    }
    chon() { return this.canvas.getActiveObject()?.du_lieu ? this.canvas.getActiveObject() : null; }
    hop_le(d) {
        const v = this.cac_vung.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke);
        // Ngực thuộc mặt trước; kiểm tra hình xoay có phần giao với đúng vùng.
        return v && co_giao_vung(d, {...v, vi_tri: d.mat_thiet_ke});
    }
    ve_canh_bao(cho) {
        if (this.an_canh_bao) return;
        // Chỉ vẽ cảnh báo, không thêm nét viền vào ảnh/chữ hoặc dữ liệu lưu.
        cho.save(); cho.strokeStyle = '#EF4444'; cho.lineWidth = 2;
        for (const o of this.canvas.getObjects()) {
            if (!o.du_lieu || this.hop_le(o.du_lieu)) continue;
            // Đổi khung đối tượng sang màn hình để viền đi theo xoay và zoom.
            const bien_doi = fabric.util.multiplyTransformMatrices(this.canvas.viewportTransform, o.calcTransformMatrix());
            const cac_diem = [[-o.width/2,-o.height/2],[o.width/2,-o.height/2],[o.width/2,o.height/2],[-o.width/2,o.height/2]];
            cho.beginPath();
            for (let i = 0; i < cac_diem.length; i++) {
                const diem = fabric.util.transformPoint(new fabric.Point(cac_diem[i][0],cac_diem[i][1]),bien_doi);
                if (i === 0) cho.moveTo(diem.x,diem.y);
                else cho.lineTo(diem.x,diem.y);
            }
            cho.closePath(); cho.stroke();
        }
        cho.restore();
    }
    async url_khach(ma) {
        if (!this.anh_khach.has(ma)) {
            const blob = await goi_api('/anh-tai-len/' + ma + '/tep', {kieu_phan_hoi:'blob'});
            const url = URL.createObjectURL(blob);
            if (this.anh_khach.has(ma)) URL.revokeObjectURL(url);
            else this.anh_khach.set(ma, url);
        }
        return this.anh_khach.get(ma);
    }
    async doi_tuong(d, cac_vung = this.cac_vung) {
        let o;
        if (d.loai_thanh_phan === 'hinh_anh') o = new fabric.Image(await tai_anh(await this.url_khach(d.ma_anh_tai_len)));
        else {
            await document.fonts.load((d.kieu_chu?.nghieng ? 'italic ' : '') + (d.kieu_chu?.dam ? 'bold ' : '') + d.co_chu + 'px "' + d.phong_chu + '"');
            o = new fabric.IText(d.noi_dung, {fontFamily:d.phong_chu,fontSize:d.co_chu,fill:d.mau_sac,...thuoc_tinh_chu(d.kieu_chu)});
        }
        o.set({originX:'left',originY:'top',strokeWidth:0,lockScalingFlip:true,lockSkewingX:true,lockSkewingY:true,
            borderColor:'#7CFF4F',cornerColor:'#7CFF4F',transparentCorners:false,minScaleLimit:0.001});
        o.setControlsVisibility({ml:false,mr:false,mt:false,mb:false});
        const vung = cac_vung.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke);
        o.set('clipPath',khung_cat_vung(vung));
        o.du_lieu = d; this.ap_dung(o,d); return o;
    }
    ap_dung(o,d) {
        if (d.loai_thanh_phan === 'chu') o.set({text:d.noi_dung,fontFamily:d.phong_chu,fontSize:d.co_chu,fill:d.mau_sac,styles:{},...thuoc_tinh_chu(d.kieu_chu)});
        o.set({left:d.toa_do_x,top:d.toa_do_y,scaleX:d.chieu_rong/o.width,scaleY:d.chieu_cao/o.height,angle:d.goc_xoay});
        o.setCoords();
    }
    async ve(url,cac_vung,ma_vung,mau_ao = null) {
        const goc = this.du_lieu.goc_nhin;
        if (!await super.ve(url,cac_vung,ma_vung,mau_ao)) return false;
        const luot = this.luot;
        this.cac_vung = cac_vung;
        const cu = this.du_lieu.khung_theo_goc[goc];
        if (this.du_lieu.thanh_phan.some(d => d.mat_thiet_ke === goc) && cu && (cu.rong !== this.rong || cu.cao !== this.cao)) {
            throw new Error('Ảnh mới khác kích thước ảnh gốc. Hãy chọn lại biến thể trước; bản nháp vẫn được giữ.');
        }
        const ds = this.du_lieu.thanh_phan.filter(d => d.mat_thiet_ke === goc).sort((a,b)=>a.thu_tu_lop-b.thu_tu_lop);
        const cac_o = [];
        for (const d of ds) {
            cac_o.push(await this.doi_tuong(d));
            if (luot !== this.luot) return false;
        }
        for (const o of cac_o) this.canvas.add(o);
        this.san_sang = true; this.panel(); this.canvas.requestRenderAll(); return true;
    }
    ghi(o, dang_keo = false) {
        if (this.chi_xem || !this.san_sang || !o?.du_lieu) return;
        const d = {...o.du_lieu,toa_do_x:lam_tron(o.left),toa_do_y:lam_tron(o.top),
            chieu_rong:lam_tron(o.width*o.scaleX),chieu_cao:lam_tron(o.height*o.scaleY),goc_xoay:lam_tron(((o.angle%360)+360)%360)};
        if (d.loai_thanh_phan === 'chu') d.noi_dung = o.text;
        if (!d.noi_dung?.trim() && d.loai_thanh_phan === 'chu') {
            this.ap_dung(o,o.du_lieu);
            this.thong_bao('Nội dung chữ không được để trống.',true);
        } else {
            // Giữ vị trí nháp khi vượt vùng; chỉ chặn ở bước lưu hoặc thêm giỏ.
            Object.assign(o.du_lieu,d);
            if (!o.isEditing) this.ap_dung(o,d);
            if (dang_keo) this.doi_vung_theo_tam(o);
        }
        this.panel(); this.doi_gia(); this.khi_thay_doi(); this.canvas.requestRenderAll();
    }
    panel() {
        this.canvas.skipTargetFind = this.chi_xem || this.tam_khoa || this.ban || !this.san_sang;
        for (const o of this.canvas.getObjects().filter(o => o.du_lieu)) {
            const mau = this.hop_le(o.du_lieu) ? '#7CFF4F' : '#EF4444';
            o.set({selectable: !this.chi_xem && !this.tam_khoa && !this.ban, evented: !this.chi_xem && !this.tam_khoa && !this.ban,
                borderColor: mau, cornerColor: mau});
        }
        muc('tep-anh').disabled = this.chi_xem || this.tam_khoa || this.ban || this.dang_upload;
        const o = this.chon(), d = o?.du_lieu;
        muc('thuoc-tinh').disabled = !d || !this.san_sang || this.ban || this.chi_xem || this.tam_khoa;
        muc('them-chu').disabled = !this.san_sang || this.ban || this.chi_xem || this.tam_khoa || !this.du_lieu.ma_vung_dang_chon;
        muc('thong-tin-chon').textContent = d ? 'Vùng #' + d.ma_vung_thiet_ke + (this.hop_le(d) ? ' · Phần ngoài vùng được cắt khi in.' : ' · Nằm hoàn toàn ngoài vùng in, cần chỉnh lại.') : 'Chọn thành phần trên áo hoặc trong danh sách lớp.';
        if (o?.vung_chong_lap) muc('thong-tin-chon').textContent += ' · Giữ vùng hiện tại do chồng lấp; chọn Vùng in để đổi.';
        for (const ten of [...hinh_hoc,'thu_tu_lop']) muc(ten).value = d?.[ten] ?? '';
        for (const nut of document.querySelectorAll('[data-art]')) nut.disabled = muc('them-chu').disabled;
        const nhom = this.canvas.getActiveObject()?.type === 'activeSelection';
        const khoa = !this.san_sang || this.ban || this.chi_xem || this.tam_khoa;
        for (const nut of document.querySelectorAll('[data-lop]')) nut.disabled = khoa || (!d && !(nhom && nut.dataset.lop === 'xoa'));
        muc('chon-tat-ca').disabled = khoa || !this.canvas.getObjects().some(o => o.du_lieu);
        muc('khoa-ti-le-anh').hidden = d?.loai_thanh_phan !== 'hinh_anh';
        if (d?.loai_thanh_phan === 'hinh_anh') {
            muc('giu-ti-le').checked = this.khoa_ti_le.get(d.khoa) !== false;
            this.canvas.uniformScaling = muc('giu-ti-le').checked;
        } else this.canvas.uniformScaling = true;
        muc('thuoc-tinh-chu').hidden = d?.loai_thanh_phan !== 'chu';
        if (d?.loai_thanh_phan === 'chu') {
            if (![...muc('phong-chu').options].some(o => o.value === d.phong_chu)) muc('phong-chu').add(new Option(d.phong_chu, d.phong_chu));
            muc('noi-dung-chu').value = d.noi_dung; muc('phong-chu').value = d.phong_chu;
            muc('co-chu').value = d.co_chu; muc('mau-chu').value = d.mau_sac;
            const k = doc_kieu_chu(d.kieu_chu);
            muc('chu-dam').checked = k.dam; muc('chu-nghieng').checked = k.nghieng;
            muc('chu-gach-chan').checked = k.gach_chan; muc('can-le-chu').value = k.can_le;
        }
        const ds = muc('danh-sach-lop'); ds.replaceChildren();
        const lop = this.du_lieu.thanh_phan.filter(d=>d.mat_thiet_ke===this.du_lieu.goc_nhin).sort((a,b)=>b.thu_tu_lop-a.thu_tu_lop);
        for (const dong of lop) {
            const nut = document.createElement('button'); nut.type='button';
            nut.textContent = (dong.loai_thanh_phan==='chu'?'Chữ: '+dong.noi_dung:'Ảnh #'+dong.ma_anh_tai_len) + ' · vùng #' + dong.ma_vung_thiet_ke;
            if (!this.hop_le(dong)) nut.textContent += ' · Không giao vùng in';
            nut.setAttribute('aria-pressed',String(d?.khoa===dong.khoa)); nut.disabled=!this.san_sang || this.ban || this.chi_xem || this.tam_khoa;
            nut.onclick=()=>{const o=this.canvas.getObjects().find(o=>o.du_lieu?.khoa===dong.khoa);if(o){this.canvas.setActiveObject(o);this.panel();this.canvas.requestRenderAll();}};
            ds.append(nut);
        }
        if (!lop.length) ds.textContent='Chưa có thành phần ở góc nhìn này.';
        this.khi_chon(d);
    }
    chon_tat_ca() {
        if (this.chi_xem || this.tam_khoa || this.ban || !this.san_sang) return;
        this.chon()?.exitEditing?.();
        this.canvas.discardActiveObject();
        const ds = this.canvas.getObjects().filter(o => o.du_lieu);
        if (!ds.length) return;
        if (ds.length === 1) this.canvas.setActiveObject(ds[0]);
        else {
            // Nhóm chỉ để chọn/xóa nhiều lớp; khóa kéo nhóm để không sai tọa độ từng vùng.
            const nhom = new fabric.ActiveSelection(ds,{canvas:this.canvas,hasControls:false,lockMovementX:true,lockMovementY:true,lockRotation:true,lockScalingX:true,lockScalingY:true});
            this.canvas.setActiveObject(nhom);
            this.thong_bao('Đã chọn ' + ds.length + ' lớp của mặt này. Có thể xóa cùng lúc; chọn một lớp để chỉnh thuộc tính.');
        }
        this.panel(); this.canvas.requestRenderAll();
    }
    chon_vung(ma) {
        super.chon_vung(ma);
        if (this.du_lieu) { this.du_lieu.ma_vung_dang_chon = Number(ma) || null; this.panel(); }
    }
    gan_vung(o, vung) {
        if (!o?.du_lieu || o.du_lieu.ma_vung_thiet_ke === vung.ma_vung_thiet_ke) return false;
        // Chỉ đổi vùng tham chiếu và khung cắt, không dời hoặc thu nhỏ đối tượng.
        o.du_lieu.ma_vung_thiet_ke = vung.ma_vung_thiet_ke;
        o.set('clipPath', khung_cat_vung(vung));
        o.dirty = true; o.vung_chong_lap = false;
        o.setCoords();
        return true;
    }
    chon_vung_thiet_ke(ma, chuyen_doi = false, o = this.chon()) {
        if (!this.san_sang || this.tam_khoa || this.ban) return;
        const vung = this.cac_vung.find(v => v.ma_vung_thiet_ke === Number(ma));
        if (!vung) return;
        let da_doi = false;
        if (chuyen_doi && o && !this.chi_xem) {
            o.exitEditing?.();
            da_doi = this.gan_vung(o, vung);
            o.vung_chong_lap = false;
        }
        this.chon_vung(vung.ma_vung_thiet_ke);
        this.khi_chon_vung(vung.ma_vung_thiet_ke);
        if (da_doi) { this.doi_gia(); this.khi_thay_doi(); this.khi_sua(); }
        this.panel(); this.canvas.requestRenderAll();
    }
    bam_vung(su_kien) {
        const o = this.doi_tuong_truoc_bam;
        this.doi_tuong_truoc_bam = null;
        if (!this.san_sang || this.tam_khoa || this.ban || su_kien.target?.du_lieu || su_kien.target?.type === 'activeSelection') return;
        if (su_kien.e.button !== undefined && su_kien.e.button !== 0) return;
        // getPointer trả tọa độ ảnh gốc, đã bỏ zoom và độ dịch viewport.
        const diem = this.canvas.getPointer(su_kien.e), le = 6 / this.canvas.getZoom();
        const cac_vung = [], cac_vien = [];
        for (const v of this.cac_vung) {
            const x = Number(v.toa_do_x), y = Number(v.toa_do_y);
            const phai = x + Number(v.chieu_rong), duoi = y + Number(v.chieu_cao);
            if (diem.x >= x && diem.x <= phai && diem.y >= y && diem.y <= duoi) cac_vung.push(v);
            if (diem.x >= x-le && diem.x <= phai+le && diem.y >= y-le && diem.y <= duoi+le) {
                const cach_vien = Math.min(Math.abs(diem.x-x), Math.abs(diem.x-phai), Math.abs(diem.y-y), Math.abs(diem.y-duoi));
                if (cach_vien <= le) cac_vien.push({vung:v, cach:cach_vien});
            }
        }
        // Ưu tiên nét khung được bấm; trong khung lồng nhau ưu tiên vùng nhỏ hơn.
        cac_vien.sort((a,b) => a.cach-b.cach);
        cac_vung.sort((a,b) => Number(a.chieu_rong)*Number(a.chieu_cao)-Number(b.chieu_rong)*Number(b.chieu_cao));
        const vung = cac_vien[0]?.vung || cac_vung[0];
        if (!vung) return;
        if (o && !this.chi_xem) this.canvas.setActiveObject(o);
        this.chon_vung_thiet_ke(vung.ma_vung_thiet_ke, true, o);
    }
    doi_vung_theo_tam(o) {
        if (!o?.du_lieu) return;
        const tam = o.getCenterPoint();
        const cac_vung = this.cac_vung.filter(v => tam.x >= Number(v.toa_do_x) && tam.x <= Number(v.toa_do_x)+Number(v.chieu_rong)
            && tam.y >= Number(v.toa_do_y) && tam.y <= Number(v.toa_do_y)+Number(v.chieu_cao));
        // Không tự đoán vùng khi tâm thuộc nhiều khung hoặc ở ngoài tất cả vùng.
        o.vung_chong_lap = cac_vung.length > 1;
        if (cac_vung.length !== 1 || !this.gan_vung(o, cac_vung[0])) return;
        this.chon_vung(cac_vung[0].ma_vung_thiet_ke);
        this.khi_chon_vung(cac_vung[0].ma_vung_thiet_ke);
    }
    async thuc_hien(viec) {
        if(this.chi_xem || this.tam_khoa || this.ban)return;
        this.ban=true;
        try {const ket_qua=viec();this.khi_thay_doi();this.panel();await ket_qua;} catch(loi){this.thong_bao(loi.message,true);}
        finally{this.ban=false;this.panel();this.khi_sua();}
    }
    async them(loai,ma=null) {
        if(!this.san_sang)throw new Error('Chọn góc có ảnh áo và vùng in hợp lệ trước.');
        const v=this.cac_vung.find(v=>v.ma_vung_thiet_ke===this.du_lieu.ma_vung_dang_chon);
        if(!v)throw new Error('Chọn vùng in trước khi thêm thành phần.');
        const luot=this.luot;
        const d={khoa:crypto.randomUUID(),ma_vung_thiet_ke:v.ma_vung_thiet_ke,ma_anh_tai_len:ma,loai_thanh_phan:loai,
            noi_dung:loai==='chu'?'Dấu ấn của bạn':null,mat_thiet_ke:this.du_lieu.goc_nhin,toa_do_x:0,toa_do_y:0,
            chieu_rong:1,chieu_cao:1,goc_xoay:0,mau_sac:loai==='chu'?'#171717':null,
            phong_chu:loai==='chu'?'Be Vietnam Pro':null,co_chu:loai==='chu'?32:null,thu_tu_lop:0};
        const o=await this.doi_tuong(d);
        if(luot!==this.luot)throw new Error('Góc nhìn đã thay đổi. Hãy chọn ảnh hoặc thêm chữ lại.');
        const ti_le=Math.min(1,Number(v.chieu_rong)*0.8/o.width,Number(v.chieu_cao)*0.8/o.height);
        d.chieu_rong=lam_tron(o.width*ti_le);d.chieu_cao=lam_tron(o.height*ti_le);
        d.toa_do_x=lam_tron(Number(v.toa_do_x)+(Number(v.chieu_rong)-d.chieu_rong)/2);
        d.toa_do_y=lam_tron(Number(v.toa_do_y)+(Number(v.chieu_cao)-d.chieu_cao)/2);
        d.thu_tu_lop=this.du_lieu.thanh_phan.filter(d=>d.mat_thiet_ke===this.du_lieu.goc_nhin).length;
        if (d.chieu_rong <= 0 || d.chieu_cao <= 0) throw new Error('Vùng in quá nhỏ để thêm thành phần.');
        this.du_lieu.thanh_phan.push(d);this.ap_dung(o,d);this.canvas.add(o);this.canvas.setActiveObject(o);this.doi_gia();
    }
    sua_hinh(truong) {
        const o=this.chon();if(this.chi_xem||this.tam_khoa||!o||!this.san_sang||this.ban)return;
        const d={...o.du_lieu};
        for(const ten of hinh_hoc)d[ten]=muc(ten).value.trim()===''?NaN:lam_tron(muc(ten).value);
        d.goc_xoay=((d.goc_xoay%360)+360)%360;
        if(d.loai_thanh_phan==='hinh_anh' && this.khoa_ti_le.get(d.khoa) !== false){
            const ti_le=Number(o.du_lieu.chieu_rong)/Number(o.du_lieu.chieu_cao);
            if(truong==='chieu_cao')d.chieu_rong=lam_tron(d.chieu_cao*ti_le);
            else if(truong==='chieu_rong')d.chieu_cao=lam_tron(d.chieu_rong/ti_le);
        }
        if (!hinh_hoc.every(ten => Number.isFinite(d[ten])) || d.chieu_rong <= 0 || d.chieu_cao <= 0) {
            this.thong_bao('Tọa độ và góc xoay phải là số; kích thước phải lớn hơn 0.',true); this.panel(); return;
        }
        Object.assign(o.du_lieu,d);this.ap_dung(o,d);
        if (truong === 'toa_do_x' || truong === 'toa_do_y') this.doi_vung_theo_tam(o);
        this.doi_gia();this.panel();this.canvas.requestRenderAll();this.khi_sua();
    }
    async sua_chu() {
        const o=this.chon();if(!o||o.du_lieu.loai_thanh_phan!=='chu'||!this.san_sang)return;
        const d={...o.du_lieu,noi_dung:muc('noi-dung-chu').value,phong_chu:muc('phong-chu').value,co_chu:lam_tron(muc('co-chu').value),mau_sac:muc('mau-chu').value};
        d.kieu_chu = {dam:muc('chu-dam').checked,nghieng:muc('chu-nghieng').checked,gach_chan:muc('chu-gach-chan').checked,can_le:muc('can-le-chu').value};
        if(!d.noi_dung.trim()||!Number.isFinite(d.co_chu)||d.co_chu<1||d.co_chu>999999.99)throw new Error('Nội dung và cỡ chữ chưa hợp lệ.');
        const luot=this.luot;await document.fonts.load((d.kieu_chu.nghieng ? 'italic ' : '') + (d.kieu_chu.dam ? 'bold ' : '') + d.co_chu+'px "'+d.phong_chu+'"');
        if(luot!==this.luot)return;
        o.set({text:d.noi_dung,fontFamily:d.phong_chu,fontSize:lam_tron(d.co_chu),fill:d.mau_sac,styles:{},...thuoc_tinh_chu(d.kieu_chu)});
        d.chieu_rong=lam_tron(o.width*o.scaleX);d.chieu_cao=lam_tron(o.height*o.scaleY);
        Object.assign(o.du_lieu,d);this.ap_dung(o,d);this.canvas.requestRenderAll();
    }
    xep_lop(vi_tri) {
        const o=this.chon();if(this.chi_xem||this.tam_khoa||!o||!this.san_sang)return;
        const ds=this.canvas.getObjects().filter(o=>o.du_lieu),cu=ds.indexOf(o);
        if(!Number.isInteger(vi_tri)){this.panel();return;}
        ds.splice(cu,1);ds.splice(Math.max(0,Math.min(ds.length,vi_tri)),0,o);
        const nen=this.canvas.getObjects().filter(o=>!o.du_lieu).length;
        ds.forEach((o,i)=>{o.du_lieu.thu_tu_lop=i;this.canvas.moveTo(o,nen+i);});
        this.panel();this.canvas.requestRenderAll();this.khi_sua();
    }
    async tac_vu(ten) {
        if (this.chi_xem || this.tam_khoa || !this.san_sang) return;
        const nhom = this.canvas.getActiveObject();
        if (ten === 'xoa' && nhom?.type === 'activeSelection') {
            const cac_o = nhom.getObjects().filter(o => o.du_lieu), cac_khoa = new Set(cac_o.map(o => o.du_lieu.khoa));
            this.canvas.discardActiveObject();
            this.du_lieu.thanh_phan = this.du_lieu.thanh_phan.filter(d => !cac_khoa.has(d.khoa));
            for (const o of cac_o) this.canvas.remove(o);
            this.canvas.getObjects().filter(o => o.du_lieu).forEach((o,i) => o.du_lieu.thu_tu_lop = i);
            this.panel(); this.doi_gia(); this.canvas.requestRenderAll(); return;
        }
        const o=this.chon();if(this.chi_xem||this.tam_khoa||!o||!this.san_sang)return;
        if(o.isEditing)o.exitEditing();
        const d=o.du_lieu;
        if(ten==='xoa'){
            this.du_lieu.thanh_phan=this.du_lieu.thanh_phan.filter(a=>a.khoa!==d.khoa);this.canvas.remove(o);
            this.canvas.getObjects().filter(a=>a.du_lieu).forEach((a,i)=>a.du_lieu.thu_tu_lop=i);
        }else if(ten==='nhan'){
            const luot=this.luot,ban={...structuredClone(d),khoa:crypto.randomUUID(),thu_tu_lop:this.canvas.getObjects().filter(a=>a.du_lieu).length};
            const moi=await this.doi_tuong(ban);if(luot!==this.luot)return;
            this.du_lieu.thanh_phan.push(ban);this.canvas.add(moi);this.canvas.setActiveObject(moi);
        }else if (['giua','giua-ngang','giua-doc','len','xuong','trai','phai','xoay','dat-lai-goc'].includes(ten)) {
            const v = this.cac_vung.find(v => v.ma_vung_thiet_ke === d.ma_vung_thiet_ke);
            const moi = {...d}, g = d.goc_xoay*Math.PI/180;
            if (['giua','giua-ngang','giua-doc'].includes(ten) && !v) throw new Error('Chưa có vùng in để căn giữa.');
            if (ten === 'giua' || ten === 'giua-ngang') moi.toa_do_x = lam_tron(Number(v.toa_do_x)+Number(v.chieu_rong)/2-(d.chieu_rong*Math.cos(g)-d.chieu_cao*Math.sin(g))/2);
            if (ten === 'giua' || ten === 'giua-doc') moi.toa_do_y = lam_tron(Number(v.toa_do_y)+Number(v.chieu_cao)/2-(d.chieu_rong*Math.sin(g)+d.chieu_cao*Math.cos(g))/2);
            if (ten === 'len') moi.toa_do_y = lam_tron(d.toa_do_y-1);
            if (ten === 'xuong') moi.toa_do_y = lam_tron(d.toa_do_y+1);
            if (ten === 'trai') moi.toa_do_x = lam_tron(d.toa_do_x-1);
            if (ten === 'phai') moi.toa_do_x = lam_tron(d.toa_do_x+1);
            if (ten === 'xoay') moi.goc_xoay = lam_tron((d.goc_xoay+15)%360);
            if (ten === 'dat-lai-goc') moi.goc_xoay = 0;
            Object.assign(d,moi); this.ap_dung(o,d);
            if (['len','xuong','trai','phai'].includes(ten)) this.doi_vung_theo_tam(o);
        }else this.xep_lop(d.thu_tu_lop+(ten==='truoc'?1:-1));
        this.panel();this.doi_gia();this.canvas.requestRenderAll();
    }
    // Chỉ chuẩn bị payload theo whitelist Schema, chưa gửi lên API thiết kế.
    du_lieu_chuan_bi() {
        const ten=muc('ten-ban').value.trim();
        if(!ten || ten.length>200 || !this.du_lieu.ma_san_pham)throw new Error('Tên bản thiết kế hoặc sản phẩm chưa hợp lệ.');
        const meta=JSON.stringify({he_toa_do:this.du_lieu.he_toa_do,khung:this.du_lieu.khung_theo_goc});
        return {
            ban_thiet_ke:{ma_san_pham:this.du_lieu.ma_san_pham,ten_ban_thiet_ke:ten,du_lieu_mat_truoc:meta,du_lieu_mat_sau:meta},
            chi_tiet:this.du_lieu.thanh_phan.map(du_lieu_dong)
        };
    }
    async tai_thu_vien() {
        if(this.dang_tai_anh)return;
        this.dang_tai_anh=true;
        const cho=muc('thu-vien-anh');
        muc('tai-thu-vien').disabled=true;cho.textContent='Đang tải ảnh…';
        try{
            const ds=await goi_api('/anh-tai-len');cho.replaceChildren();
            if(!ds.length)cho.textContent='Bạn chưa tải ảnh lên.';
            for(const a of ds){
                const nut=document.createElement('button');nut.type='button';nut.textContent='Ảnh #'+a.ma_anh_tai_len;nut.title='Thêm ảnh #'+a.ma_anh_tai_len+' vào vùng đang chọn';
                nut.onclick=()=>this.thuc_hien(()=>this.them('hinh_anh',a.ma_anh_tai_len));cho.append(nut);
                try{
                    const img=document.createElement('img');img.alt='Ảnh tải lên #'+a.ma_anh_tai_len;img.src=await this.url_khach(a.ma_anh_tai_len);
                    img.onerror=()=>{nut.textContent='Không đọc được ảnh #'+a.ma_anh_tai_len;nut.disabled=true;};
                    nut.replaceChildren(img);
                }catch(loi){nut.textContent='Ảnh #'+a.ma_anh_tai_len+': '+loi.message;nut.disabled=true;}
            }
        }catch(loi){cho.textContent=loi.message;}
        finally{this.dang_tai_anh=false;muc('tai-thu-vien').disabled=false;}
    }
    async upload(ds) {
        if(this.chi_xem || this.tam_khoa || this.ban || this.dang_upload)return;
        if(ds.length!==1){muc('trang-thai-upload').textContent='Mỗi lần chọn một ảnh.';return;}
        const tep=ds[0];
        if(!/\.(jpe?g|png)$/i.test(tep.name)||tep.size>5*1024*1024||!tep.size){
            muc('trang-thai-upload').textContent='Chọn JPG/JPEG/PNG không rỗng, tối đa 5 MiB.';return;
        }
        this.dang_upload=true;muc('tep-anh').disabled=true;muc('trang-thai-upload').textContent='Đang tải ảnh lên…';
        try{
            const form=new FormData();form.append('tep',tep);
            await goi_api('/anh-tai-len',{phuong_thuc:'POST',du_lieu:form});
            muc('trang-thai-upload').textContent='Đã tải ảnh lên thư viện. Chọn ảnh để thêm vào vùng in.';
            await this.tai_thu_vien();
        }catch(loi){muc('trang-thai-upload').textContent=loi.message+(loi.ma===0?' Kết quả upload chưa rõ; tải lại thư viện trước khi gửi lại.':'');}
        finally{this.dang_upload=false;muc('tep-anh').value='';this.panel();}
    }
}
