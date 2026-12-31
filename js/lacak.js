/* ========== Statistik pemakaian anonim, dibaca di Dasbor Game (folder 22) ==========
   Dicatat: ID perangkat acak, mode yang dimainkan, hasilnya, jenis perangkat, dan pesan galat program.
   Tidak dicatat: nama, kode ruang, posisi. ID-nya sengaja berbeda dari ID main bareng (ojolrush_did), jadi tidak bisa dihubungkan ke nama.
   Bisa dimatikan di menu dan layar jeda; pilihan "Mati" di Office Rush ikut dihormati. Tidak berjalan di laptop pengembang dan di dalam Claude.
   Dimuat paling awal (setelah window.PULANG) supaya galat saat memuat ikut tercatat. Server: public.or_rekam, folder 11. */
window.LACAK=(()=>{'use strict';
const G=window.PULANG||new URLSearchParams(location.search).get('mode')==='pulang'?'pp':'oj',KUNCI='oj.an',
  URL_='https://tgykhqvymgabzwfpfhsi.supabase.co/rest/v1/rpc/or_rekam',KEY='sb_publishable_nD-dFjO47XaCkl6EMNEk2w_kqO2wT2K';
const acak=()=>(Math.random().toString(36).slice(2,8)+Date.now().toString(36)).slice(0,16),sid=acak(),simpan=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},baca=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let q=[],did='',pilih=null,nGalat=0,kini=null;const sudah=new Set();
/* di dalam situs lain pilihan pemain tidak terbaca, jadi tidak dicatat */
let asing=false,induk='';if(window.parent!==window)try{induk=window.parent.location.pathname}catch(e){asing=true}
const mati=asing||!/^https?:$/.test(location.protocol)||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&!window.LACAK_UJI||!!window.claude||/claude/.test(location.hostname);
const boleh=()=>{const v=pilih??baca(KUNCI);if(v!=null)return v!=='0';try{return JSON.parse(baca('officeRush.v1')||'{}').an!==false}catch(e){return true}};
const id=()=>{if(did)return did;const d=baca('oj.did');if(/^[a-z0-9]{6,24}$/.test(d||''))return did=d;did=acak();simpan('oj.did',did);return did};
const kota=p=>/\/kota-plat-merah\/(index\.html)?$/.test(p);let asal='';try{const u=new URL(document.referrer);if(u.origin===location.origin)asal=u.pathname}catch(e){}
const plat=kota(induk)||kota(asal)?'kota':matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches&&!document.fullscreenElement?'pwa':'web',alat=matchMedia('(pointer:coarse)').matches?(Math.min(screen.width,screen.height)>=600?'tablet':'hp'):'laptop';
function catat(ev,data){if(mati||!boleh())return;q.push({g:G,did:id(),sid,ev,plat,alat,data:data||null,t:Date.now()});if(q.length>=20)kirim()}
function kirim(){if(!boleh())q=[];while(q.length){const p=q.splice(0,40).map(({t,...e})=>({...e,dt:Math.max(0,Math.round((Date.now()-t)/1000))}));
  try{fetch(URL_,{method:'POST',keepalive:true,headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({p})}).catch(()=>{})}catch(e){}}}
/* bagian alamat setelah ? atau # dibuang karena bisa memuat kode ruang; paling banyak 5 galat berbeda per kunjungan */
function galat(p,b){p=String(p||'?').replace(/[?#]\S*/g,'').slice(0,160);b=String(b||'').slice(0,60);if(/^ResizeObserver loop/.test(p)||nGalat>=5||sudah.has(p+b))return;sudah.add(p+b);nGalat++;catat('galat',{p,b})}
addEventListener('error',e=>{if(e.message)galat(e.message,(e.filename||'').split(/[?#]/)[0].split('/').pop()+':'+(e.lineno||0))});
addEventListener('unhandledrejection',e=>{const r=e.reason;galat(r&&r.name?r.name+': '+r.message:r,'janji')});
addEventListener('pagehide',kirim);document.addEventListener('visibilitychange',()=>{if(document.hidden)kirim()});
setInterval(kirim,15000);setInterval(()=>{if(!document.hidden)catat('detak',kini?{m:kini.m}:null)},60000);
/* satu permainan: mulai(mode), lalu selesai(hasil) atau keluar(). tetap = permainannya lanjut (jelajah: satu mulai, banyak orderan) */
const lama=()=>kini?{m:kini.m,dur:Math.round((Date.now()-kini.t)/1000)}:{};
function mulai(m,d){keluar();kini={m,t:Date.now()};catat('mulai',{m,...d})}
function selesai(d,tetap){if(!kini)return;catat('selesai',{...lama(),...d});if(!tetap)kini=null;kirim()}
function keluar(d){if(!kini)return;catat('keluar',{...lama(),...d});kini=null;kirim()}
/* pilihan pemain: <div data-lacak></div> di menu dan jeda */
function papan(){document.querySelectorAll('[data-lacak]').forEach(m=>{if(!m.firstChild){m.style.cssText='margin-top:10px;font-size:15px;line-height:1.25;opacity:.85';m.innerHTML='<label style="display:flex;align-items:center;gap:8px;min-height:32px;cursor:pointer"><input type="checkbox" style="width:20px;height:20px;min-height:0;flex:none;margin:0;accent-color:#17a35a">Kirim statistik anonim</label><small>Kode perangkat acak, mode, hasil, jenis perangkat, dan pesan galat. Nama dan kode ruang tidak dikirim.</small>';
  m.querySelector('input').onchange=e=>atur(e.target.checked)}m.querySelector('input').checked=boleh()})}
function atur(v){pilih=v?'1':'0';simpan(KUNCI,pilih);if(!v)q=[];papan()}
document.readyState==='loading'?addEventListener('DOMContentLoaded',papan):papan();
catat('buka',{w:innerWidth,h:innerHeight});
return{catat,kirim,galat,mulai,selesai,keluar,boleh,atur}})();
