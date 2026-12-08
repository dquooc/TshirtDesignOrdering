import {goi_api} from './api.js';
import {dia_chi_anh} from './san_pham.js';
import {nam_trong_vung,lam_tron} from './thiet_ke_du_lieu.js';
import {tao_anh_ao, kich_thuoc_anh_goc} from './thiet_ke_mau_ao.js';
export function khung_cat_vung(vung) {
    const [x,y,rong,cao] = [vung?.toa_do_x,vung?.toa_do_y,vung?.chieu_rong,vung?.chieu_cao].map(Number);
    const hop_le = !!vung && [x,y,rong,cao].every(Number.isFinite) && rong > 0 && cao > 0;
    // Khung đứng yên theo pixel ảnh gốc; chỉ đối tượng di chuyển/xoay/resize.
    // Thiếu vùng thì dùng khung rỗng, không hiển thị nội dung tràn ra ngoài.
    return new fabric.Rect({
        left:hop_le ? x : 0, top:hop_le ? y : 0,
        width:hop_le ? rong : 0, height:hop_le ? cao : 0,
        originX:'left', originY:'top', absolutePositioned:true,
        fill:'#000000', strokeWidth:0, selectable:false, evented:false
    });
}
export function tai_anh(url) {
    return new Promise((resolve,reject)=>{if(!url){reject(new Error('Thiếu ảnh áo thực tế.'));return;}
        const anh=new Image();const gio=setTimeout(()=>{anh.src='';reject(new Error('Tải ảnh quá thời gian.'));},15000);
        anh.onload=()=>{clearTimeout(gio);resolve(anh);};anh.onerror=()=>{clearTimeout(gio);reject(new Error('Không tải được ảnh. Kiểm tra URL và quyền truy cập ảnh.'));};
        anh.crossOrigin='anonymous';anh.src=url;
    });
}
export class KhungThietKe {
    constructor(vung,thay_doi,chon,bao_loi) {
        this.vung=vung;this.thay_doi=thay_doi;this.chon=chon;this.bao_loi=bao_loi;this.anh=new Map();
        this.canvas=new fabric.Canvas('canvas-ao',{selection:false,preserveObjectStacking:true,backgroundColor:'#ffffff'});
        this.canvas.on('object:modified',({target})=>this.ghi_thay_doi(target));
        for(const ten of ['object:moving','object:scaling','object:rotating'])this.canvas.on(ten,({target})=>this.gioi_han(target));
        this.canvas.on('selection:created',e=>chon(e.selected[0]?.khoa));this.canvas.on('selection:updated',e=>chon(e.selected[0]?.khoa));this.canvas.on('selection:cleared',()=>chon(null));
        this.quan_sat=new ResizeObserver(()=>this.co_gian());this.quan_sat.observe(document.querySelector('[data-khung-canvas]'));
    }
    co_gian(){if(!this.rong)return;const ty_le=Math.min(1,Math.max(0.1,(document.querySelector('[data-khung-canvas]').clientWidth-32)/this.rong),700/this.cao);
        this.canvas.setDimensions({width:this.rong*ty_le,height:this.cao*ty_le});this.canvas.setZoom(ty_le);this.canvas.requestRenderAll();}
    doc_dong(o){return {...o.du_lieu,toa_do_x:lam_tron(o.left),toa_do_y:lam_tron(o.top),chieu_rong:lam_tron(o.width*o.scaleX),chieu_cao:lam_tron(o.height*o.scaleY),goc_xoay:lam_tron(((o.angle%360)+360)%360)};}
    gioi_han(o){if(!o?.du_lieu)return;const dong=this.doc_dong(o),vung=this.vung.find(v=>v.ma_vung_thiet_ke===dong.ma_vung_thiet_ke);
        if(!nam_trong_vung(dong,vung)){o.set(o.hop_le);o.setCoords();}else o.hop_le={left:o.left,top:o.top,scaleX:o.scaleX,scaleY:o.scaleY,angle:o.angle};}
    ghi_thay_doi(o){this.gioi_han(o);if(o?.du_lieu)this.thay_doi(o.khoa,this.doc_dong(o));}
    async anh_khach(ma){if(!this.anh.has(ma)){const blob=await goi_api(`/anh-tai-len/${ma}/tep`,{kieu_phan_hoi:'blob'});const url=URL.createObjectURL(blob);try{this.anh.set(ma,await tai_anh(url));}finally{URL.revokeObjectURL(url);}}return this.anh.get(ma);}
    async ve(dong,mat,anh_nen,khoa){
        this.canvas.discardActiveObject();this.canvas.clear();this.canvas.backgroundColor='#ffffff';
        const anh=await tai_anh(dia_chi_anh(anh_nen.duong_dan_anh));this.rong=anh.naturalWidth;this.cao=anh.naturalHeight;
        const nen=new fabric.Image(anh,{left:0,top:0,selectable:false,evented:false});this.canvas.add(nen);
        for(const v of this.vung.filter(v=>v.vi_tri===mat)){
            if(Number(v.toa_do_x)<0||Number(v.toa_do_y)<0||Number(v.toa_do_x)+Number(v.chieu_rong)>this.rong||Number(v.toa_do_y)+Number(v.chieu_cao)>this.cao)throw new Error('Vùng in vượt ảnh gốc. Cần quản trị viên kiểm tra cấu hình pixel.');
            this.canvas.add(new fabric.Rect({left:Number(v.toa_do_x),top:Number(v.toa_do_y),width:Number(v.chieu_rong),height:Number(v.chieu_cao),fill:'transparent',stroke:'#7CFF4F',strokeWidth:1,strokeDashArray:[6,4],selectable:false,evented:false}));
        }
        for(const d of dong.filter(d=>d.mat_thiet_ke===mat).sort((a,b)=>a.thu_tu_lop-b.thu_tu_lop)){
            const v=this.vung.find(v=>v.ma_vung_thiet_ke===d.ma_vung_thiet_ke);
            if(!nam_trong_vung(d,v))throw new Error('Có thành phần ngoài vùng in hoặc chưa xác định đúng vùng. Không tự thay đổi dữ liệu cũ.');
            let o;
            if(d.loai_thanh_phan==='hinh_anh')o=new fabric.Image(await this.anh_khach(d.ma_anh_tai_len));
            else if(['chu','bieu_tuong'].includes(d.loai_thanh_phan)){
                if(!d.noi_dung?.trim())throw new Error('Thành phần chữ thiếu nội dung.');
                const font=d.phong_chu||'Be Vietnam Pro';await document.fonts.load(`${Number(d.co_chu)||32}px "${font.replace(/["\\]/g,'')}"`);
                o=new fabric.Text(d.noi_dung,{fontFamily:font,fontSize:Number(d.co_chu)||32,fill:d.mau_sac||'#171717',fontWeight:'normal'});
            }else throw new Error('Loại thành phần chưa được hỗ trợ.');
            o.set({left:Number(d.toa_do_x),top:Number(d.toa_do_y),originX:'left',originY:'top',scaleX:Number(d.chieu_rong)/o.width,scaleY:Number(d.chieu_cao)/o.height,angle:Number(d.goc_xoay),strokeWidth:0,lockScalingFlip:true,lockSkewingX:true,lockSkewingY:true,selectable:!khoa,evented:!khoa,borderColor:'#7CFF4F',cornerColor:'#7CFF4F',transparentCorners:false});
            o.khoa=d.khoa;o.du_lieu=d;o.hop_le={left:o.left,top:o.top,scaleX:o.scaleX,scaleY:o.scaleY,angle:o.angle};this.canvas.add(o);o.setCoords();
        }
        this.co_gian();return {rong:this.rong,cao:this.cao,ma_hinh_anh:anh_nen.ma_hinh_anh};
    }
    chon_lop(khoa){const o=this.canvas.getObjects().find(o=>o.khoa===khoa);if(o?.selectable){this.canvas.setActiveObject(o);this.canvas.requestRenderAll();}}
    khoa(){this.canvas.discardActiveObject();this.canvas.getObjects().forEach(o=>o.set({selectable:false,evented:false}));this.canvas.requestRenderAll();}
}

// Canvas chỉ xem cho giai đoạn 3.1; không tạo hoặc lưu thành phần khách hàng.
export class KhungNenTang {
    constructor(cap_nhat) {
        this.khung = document.querySelector('[data-khung-canvas]');
        this.cap_nhat = cap_nhat;
        this.rong = 0;
        this.cao = 0;
        this.phong = 1;
        this.luot = 0;
        this.canvas = new fabric.Canvas('canvas-ao', {
            selection: false, skipTargetFind: true, preserveObjectStacking: true,
            backgroundColor: '#F5F6F5', allowTouchScrolling: true
        });
        this.quan_sat = new ResizeObserver(() => this.co_gian());
        this.quan_sat.observe(this.khung);
        this.co_gian();
    }
    xoa() {
        this.luot++;
        this.rong = 0;
        this.cao = 0;
        this.canvas.clear();
        this.canvas.backgroundColor = '#F5F6F5';
        this.co_gian();
    }
    async ve(url, cac_vung, ma_vung, mau_ao = null) {
        this.xoa();
        const luot = this.luot;
        const anh = mau_ao?.hinh || await tai_anh(url);
        if (luot !== this.luot) return false;
        const kich_thuoc = kich_thuoc_anh_goc(anh);
        for (const vung of cac_vung) {
            const [x, y, rong, cao] = [vung.toa_do_x, vung.toa_do_y, vung.chieu_rong, vung.chieu_cao].map(Number);
            if (![x, y, rong, cao].every(Number.isFinite) || x < 0 || y < 0 || rong <= 0 || cao <= 0 ||
                x + rong > kich_thuoc.rong || y + cao > kich_thuoc.cao) {
                throw new Error('Vùng #' + vung.ma_vung_thiet_ke + ' không nằm trong ảnh gốc ' + kich_thuoc.rong + ' × ' + kich_thuoc.cao + ' px. Không tự đổi tọa độ vùng.');
            }
        }
        this.rong = kich_thuoc.rong;
        this.cao = kich_thuoc.cao;
        this.phong = 1;
        let nen;
        try { nen = tao_anh_ao(anh,mau_ao?.ma_hex); }
        catch (loi) {
            // Lỗi filter chỉ làm mất hiệu ứng màu, không làm mất ảnh và thành phần thiết kế.
            nen = tao_anh_ao(anh);
            if (mau_ao) { mau_ao.loi_mau = loi.message; mau_ao.ma_hex = null; }
        }
        if (mau_ao) mau_ao.anh_fabric = nen;
        nen.set({
            left: 0, top: 0, selectable: false, evented: false,
            excludeFromExport: true, vai_tro: 'anh_ao'
        });
        this.canvas.add(nen);
        for (const vung of cac_vung) {
            this.canvas.add(new fabric.Rect({
                left: Number(vung.toa_do_x), top: Number(vung.toa_do_y),
                width: Number(vung.chieu_rong), height: Number(vung.chieu_cao),
                fill: 'transparent', stroke: '#7CFF4F', selectable: false, evented: false,
                excludeFromExport: true, vai_tro: 'vung_in', ma_vung_thiet_ke: vung.ma_vung_thiet_ke
            }));
        }
        this.chon_vung(ma_vung);
        return true;
    }
    chon_vung(ma) {
        this.ma_vung_dang_chon = ma;
        this.co_gian();
    }
    co_gian() {
        const rong = Math.max(1, this.khung.clientWidth), cao = Math.max(1, this.khung.clientHeight);
        this.canvas.setDimensions({width: rong, height: cao});
        if (!this.rong || !this.cao) {
            this.canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
            this.cap_nhat({rong: 0, cao: 0, ti_le: null});
        } else {
            const vua_khung = Math.max(0.001, Math.min((rong - 40) / this.rong, (cao - 40) / this.cao));
            const ti_le = vua_khung * this.phong;
            // Chỉ đổi viewport; tọa độ đối tượng vẫn là pixel của ảnh gốc.
            this.canvas.setViewportTransform([ti_le, 0, 0, ti_le, (rong - this.rong * ti_le) / 2, (cao - this.cao * ti_le) / 2]);
            for (const o of this.canvas.getObjects()) {
                if (o.vai_tro === 'vung_in') {
                    const dang_chon = String(o.ma_vung_thiet_ke) === String(this.ma_vung_dang_chon);
                    o.set({
                        fill: dang_chon ? 'rgba(124,255,79,0.06)' : 'transparent',
                        stroke: dang_chon ? '#408624' : '#9CA3AF',
                        strokeWidth: (dang_chon ? 2 : 1) / ti_le,
                        strokeDashArray: dang_chon ? null : [6 / ti_le, 4 / ti_le]
                    });
                }
            }
            this.cap_nhat({rong: this.rong, cao: this.cao, ti_le});
        }
        this.canvas.requestRenderAll();
    }
    thu_phong(he_so) {
        if (!this.rong) return;
        this.phong = Math.max(0.25, Math.min(3, this.phong * he_so));
        this.co_gian();
    }
    can_giua() { this.phong = 1; this.co_gian(); }
}
