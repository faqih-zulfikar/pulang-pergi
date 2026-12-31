/* Jelajah bersama: sampai 10 pemain di peta kota yang sama lewat kode ruang.
   Dipanggil dari js/jelajah.js. Servernya di proyek Kota Plat Merah (server/src/keliling.js).
   Yang dibagikan: posisi dan gerak pemain, kendaraan, robot, tanda tujuan, jam, dan hujan.
   Lalu lintas, orderan, polisi, dan lawan tetap milik layar masing-masing. */
window.BARENG=function(D,J,AX){'use strict';
/* ================= SETELAN: ubah di sini ================= */
const MAKS=10,KIRIM=.125/* detik antar kabar gerak */,ROBOT_MAKS=D.HP?2:4/* robot teman yang digambar sekaligus */,JAUH={orang:D.HP?80:140,kendaraan:270,robot:1500};
const WARNA=['#17a35a','#c4531f','#2f6fc0','#a23a7c','#b8860b','#0f8f9c','#7a5bd0','#c43a4a','#6f8a1f','#8a6a4f'];
const SAPA=['Halo!','Ikut saya','Tunggu sebentar','Kumpul di tanda saya','Lihat ke atas!','Ayo jadi robot','Makan siang dulu','Makasih, hati-hati di jalan'];/* jumlahnya harus sama dengan NSAPA di server */
/* ========================================================= */
const LOKAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),SERVER=LOKAL?'ws://localhost:8787':'wss://kota-plat-merah.faqihzulfikar.workers.dev';
const{M,T,V}=D,{TB,RK}=AX,PI=Math.PI,$=i=>document.getElementById(i),jepit=(v,a,b)=>v<a?a:v>b?b:v,sudut=a=>Math.atan2(Math.sin(a),Math.cos(a)),kini=()=>performance.now(),NP=Object.keys(TB.POSE),NK=Object.keys(D.TIPE),SK=22,AK=Math.sqrt(SK);
const N={ws:null,id:null,kode:'',nm:'',slot:0,st:0,galat:'',L:[],ulang:0,j0:0};const SESI=crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2);let detak=0,siar=0,coba=0,tnLama='',dLama='',dT=0;
const kirim=m=>{if(N.ws&&N.ws.readyState===1)N.ws.send(JSON.stringify(m))},HURUF='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',kodeBaru=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),x=>HURUF[x%32]).join('');
const TUTUP={4003:'Anda sedang diblokir sementara dari ruang bersama.',4004:'Kodenya harus 5 huruf atau angka.',4005:'Ruang itu tidak ada. Cek lagi kodenya.',4008:'Sambungan diputus karena terlalu banyak pesan.',4009:'Ruangnya sudah penuh, maksimal '+MAKS+' orang.',4010:'Kodenya sudah dipakai. Coba buat lagi.'};
/* ---------- sambungan ---------- */
function sambung(kode,baru,ulang){lepas();if(!ulang)N.ulang=0;if(location.protocol==='file:'){N.galat='Main bareng hanya bisa dari versi yang tayang di internet.';return tampil()}
  const nm=($('gNama').value||'').trim().slice(0,24)||'Pengemudi';let did='';try{localStorage.setItem('ojolrush_nama',nm);did=localStorage.getItem('ojolrush_did')||crypto.randomUUID();localStorage.setItem('ojolrush_did',did)}catch(e){}
  N.galat='';N.kode=kode;N.st='sambung';tampil();let ws;try{ws=new WebSocket(SERVER+'/keliling?r='+kode+'&d='+did+'&s='+SESI+(baru?'&baru=1':''))}catch(e){N.st=0;N.galat='Tidak bisa menyambung.';return tampil()}N.ws=ws;
  ws.onopen=()=>{ws.send(JSON.stringify({t:'halo',nm}));clearInterval(detak);detak=setInterval(()=>ws.readyState===1&&ws.send('p'),20000)};
  ws.onmessage=e=>{if(e.data==='q'||N.ws!==ws)return;let m;try{m=JSON.parse(e.data)}catch(x){return}pesan(m)};
  ws.onclose=e=>{if(N.ws!==ws)return;const dalam=N.main;if(!dalam&&!N.id&&!TUTUP[e.code])LACAK.catat('gagalsambung',{m:'bareng',c:e.code});lepas();N.galat=TUTUP[e.code]||'Server tidak bisa dihubungi. Cek internet, lalu coba lagi.';
    if(dalam){/* sedang main: coba sambung lagi, ruang yang sudah kosong dibuat ulang dengan kode yang sama */if([4003,4008,4009].includes(e.code)||++N.ulang>6){N.main=false;J.kata('Sambungan bareng putus. Jelajah lanjut sendiri','#ff9a8a');tombol()}else{if(N.ulang===1)J.kata('Sambungan putus, mencoba lagi','#ffd36b');coba=setTimeout(()=>sambung(N.kode,e.code===4005,true),e.code===4005||e.code===4010?300:1200*N.ulang)}}tampil()}}
/* tutup soket saja, keadaan main tetap */
function lepas(){clearInterval(detak);clearInterval(siar);clearTimeout(coba);const w=N.ws;N.ws=null;N.id=null;N.st=0;for(const o of N.L)buang(o);N.L.length=0;D.LAIN.length=0;if(w)try{w.close(1000)}catch(e){}}
function putus(){N.main=false;N.galat='';lepas();tombol()}
function pesan(m){
  if(m.t==='isi'){const lama=N.main;Object.assign(N,{id:m.id,nm:m.nm,kode:m.kode,slot:m.slot,st:1,main:true,ulang:0,j0:kini()-m.jam*1000});dLama=tnLama='';clearInterval(siar);siar=setInterval(kabarkan,KIRIM*1000);if(lama)J.kata('Tersambung lagi','#7cf29a');else{LACAK.catat('sambung',{m:'bareng'});$('bareng').hidden=true;J.mulai();sebar();J.selaras(jam(),true);J.besar('JELAJAH BERSAMA','Kode ruang '+N.kode,3)}tombol()}
  else if(m.t==='ruang'){for(const q of m.orang){if(q.i===N.id)continue;let o=N.L.find(o=>o.i===q.i);if(!o){o={i:q.i,nm:q.nm,s:q.s,w:WARNA[q.s%WARNA.length],d:null,v:0};o.c=D.WL(o.w);N.L.push(o);if(N.lihat)J.kata(q.nm+' bergabung','#7cf29a')}o.tn=q.tn||null}N.lihat=true;tombol();tampil()}
  else if(m.t==='g'){const o=N.L.find(o=>o.i===m.i);if(o&&Array.isArray(m.d)){if(o.d&&o.d[15]!==m.d[15])o.x=undefined;o.d=m.d;o.t=kini()}}
  else if(m.t==='tanda'){const o=N.L.find(o=>o.i===m.i);if(o){o.tn=m.tn;if(m.tn)J.kata(o.nm+' menandai tujuan di peta','#fff');tampil()}}
  else if(m.t==='sapa'){const o=m.i===N.id?N:N.L.find(o=>o.i===m.i);if(o&&SAPA[m.n]){o.sapa=SAPA[m.n];o.sapaT=kini()+6000;if(o!==N)J.kata(o.nm+': '+SAPA[m.n],'#fff');J.nada(880,.08,'triangle',.05)}}
  else if(m.t==='keluar'){const i=N.L.findIndex(o=>o.i===m.i);if(i>=0){J.kata(N.L[i].nm+' keluar','#ffd36b');buang(N.L[i]);N.L.splice(i,1)}tombol();tampil()}}
const jam=()=>(kini()-N.j0)/1000;
/* pemain baru berbaris di titik mulai, tidak bertumpuk */
function sebar(){const S=J.S,k=N.slot,m=Math.floor(k/2)*3.2,l=k%2?-1.7:0,s=Math.sin(S.a),c=Math.cos(S.a);S.x+=-s*m+c*l;S.z+=-c*m-s*l;S.mx=S.amanX=S.x;S.mz=S.amanZ=S.z;S.amanA=S.a}
/* ---------- mengirim keadaan sendiri ---------- */
function rekam(henti){const S=J.S,r=S.raksa,f=n=>+n.toFixed(2),P=r?RK.A:AX.P,kaki=S.jalan,s=Math.sin(S.a),c=Math.cos(S.a);let vx,vz,rx=0,rz=0,ps=0,k=0,t=0,sk=0,bt=0,w=0;
  if(kaki){vx=r?r.kx||0:S.kx||0;vz=r?r.kz||0:S.kz||0;rx=P.pt;rz=P.gl;ps=Math.max(0,NP.indexOf(P.st));k=P.q.k||0;t=P.t;if(r)sk=Math.max(.05,r.k);bt=(S.sakti?1:0)|(S.terbang||r&&r.fly?2:0)|((r?r.napak:S.napak)?8:0)|(S.renang?32:0)}
  else{vx=s*S.v+c*(S.lt||0);vz=c*S.v-s*(S.lt||0);rx=S.mob?S.tanjak||0:S.wh||0;rz=S.miring||0;if(S.jatuh>0)bt|=16;if(S.mob){sk=Math.max(0,NK.indexOf(S.mob.t));w=S.mob.c&&S.mob.c.getHex?S.mob.c.getHex():0xffffff}}
  if(henti){vx=vz=0;bt|=4}
  return[r?3:kaki?1:S.mob?2:0,f(S.x),f(S.y+(kaki&&!r&&P.pt<0?-.8*Math.sin(Math.min(PI/2,-P.pt)):0)),f(S.z),f(sudut(S.a)),f(vx),f(vz),f(rx),f(rz),ps,f(k),f(Math.min(t,60)),f(sk),bt,w,S.ruang?S.pintu.n+1:0,S.ruang?S.lantai:0,f(S.mx),f(S.my||0),f(S.mz),f(sudut(S.ma||0))]}
function kabarkan(){const S=J.S;if(!S||N.st!==1)return;const d=rekam(J.henti||!J.main||document.hidden),t=kini();/* diam: waktu pose tidak dihitung sebagai perubahan */const a=d.slice();a[11]=0;const s=a.join();if(s!==dLama||t-dT>2500){dLama=s;dT=t;kirim({t:'g',d})}
  const q=S.tanda?Math.round(S.tanda.x)+','+Math.round(S.tanda.z):'';if(q!==tnLama){tnLama=q;kirim(q?{t:'tanda',x:S.tanda.x,z:S.tanda.z}:{t:'tanda'})}
  /* tiap 1,5 detik */if(!((N.dt=(N.dt||0)+1)%12)){J.selaras(jam());J.segarkanPeta()}}
/* ---------- wujud teman ---------- */
const TBH=[],RBT=[];/* tubuh dan robot dipakai bergantian */
function tubuh(){const b=TBH.pop();if(b)return b;const t=new TB.Tubuh('sopir',D.AKU.o.material),j=t.K.J[4];t.helm=[[D.AKU.hl.geometry,D.AKU.hl.material],[D.AKU.kv.geometry,D.AKU.kv.material]].map(([g,m])=>{const o=new T.Mesh(g,m);o.position.set(j.x,j.y+.092,j.z+.034);o.rotation.x=.06;return t.tempel('Head',o)});
  const u=T.UniformsUtils.clone(AX.AURA.material.uniforms);t.aura=new T.Mesh(AX.AURA.geometry,AX.AURA.material.clone());t.aura.material.uniforms=u;t.aura.frustumCulled=false;t.aura.renderOrder=64;t.G.add(t.aura);return t}
function robot(){if(RBT.length)return RBT.pop();if(robot.n>=ROBOT_MAKS)return null;robot.n++;const r=RK.buat();D.SC.add(r.G);r.sinar=new T.Mesh(new T.CylinderGeometry(.55,.55,1,12,1,true).rotateX(PI/2).translate(0,0,.5),new T.MeshBasicMaterial({color:'#9fe9ff',transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));r.sinar.visible=false;r.sinar.frustumCulled=false;D.SC.add(r.sinar);return r}robot.n=0;
function lepasTubuh(o){if(o.tb){o.tb.G.removeFromParent();TBH.push(o.tb);o.tb=null}}
function lepasRobot(o){if(o.rb){o.rb.G.visible=o.rb.sinar.visible=false;RBT.push(o.rb);o.rb=null}}
function buang(o){lepasTubuh(o);lepasRobot(o)}
const badan=(vx,vz,a,k)=>{const v=Math.hypot(vx,vz),c=Math.cos(a),n=Math.sin(a);return{v:v/k,ux:v>.05*k?(vx*c-vz*n)/v:0,uz:v>.05*k?(vx*n+vz*c)/v:1}};
function kendaraan(o,k,tipe,w){let c=o[k];if(!c||c.t!==tipe){c=o[k]=AX.kend(tipe,0,0,0,0,w);c.rekan=1}c.c=w;return c}
/* satu langkah: ditebak maju sesuai lajunya, lalu diluruskan halus ke kabar terakhir */
function langkah(dt,S){D.LAIN.length=0;const da=kini(),rs=S.ruang?S.pintu.n+1:0,lt=S.ruang?S.lantai:0;let nr=0;
  for(const o of N.L)o.jr=o.d?Math.hypot(o.d[1]-S.x,o.d[3]-S.z):1e9;const urut=N.L.slice().sort((a,b)=>a.jr-b.jr);
  for(const o of urut){const d=o.d;if(!d)continue;const m=d[0],e=Math.min(.45,(da-o.t)/1000),x=d[1]+d[5]*e,z=d[3]+d[6]*e;if(o.x===undefined||Math.hypot(x-o.x,z-o.z)>(m===3?90:30)){o.x=x;o.y=d[2];o.z=z;o.a=d[4];o.rx=d[7];o.rz=d[8];o.vx=d[5];o.vz=d[6]}
    if(dt>0){const f=1-Math.exp(-dt*8),x0=o.x,z0=o.z;o.x+=d[5]*dt;o.z+=d[6]*dt;o.x+=(x-o.x)*f;o.z+=(z-o.z)*f;o.y+=(d[2]-o.y)*(1-Math.exp(-dt*11));o.a=sudut(o.a+sudut(d[4]-o.a)*(1-Math.exp(-dt*11)));const g=1-Math.exp(-dt*9);o.rx+=(d[7]-o.rx)*g;o.rz+=(d[8]-o.rz)*g;const ax=((o.x-x0)/dt-o.vx),az=((o.z-z0)/dt-o.vz);o.vx+=ax*g;o.vz+=az*g;o.ax=(ax*g/dt)/30;o.az=(az*g/dt)/30}
    const luar=!d[15],sama=d[15]===rs&&(luar||d[16]===lt);o.tampak=sama;const jr=Math.hypot(o.x-S.x,o.z-S.z);o.jr=jr;
    /* kendaraan yang dinaiki dan motor yang diparkir */if(!rs){if(m===0||m===2){if(jr<JAUH.kendaraan){const c=kendaraan(o,m?'mob':'mtr',m?NK[d[12]|0]||'sedan':'motor',m?(o.cw=o.cwn===d[14]?o.cw:(o.cwn=d[14],new T.Color(d[14]))):o.c),jt=d[13]&16;Object.assign(c,{x:o.x,y:o.y,z:o.z,a:o.a,rx:-o.rx,rz:jt?1.35:o.rz,v:Math.hypot(d[5],d[6]),kosong:false});if(jt)c.y+=.12;D.LAIN.push(c)}}
      if(m!==0&&Math.hypot(d[17]-S.x,d[19]-S.z)<120){const c=kendaraan(o,'pkr','motor',o.c);Object.assign(c,{x:d[17],y:d[18],z:d[19],a:d[20],rx:0,rz:0,v:0,kosong:true});D.LAIN.push(c)}}
    /* orang */if(m===1&&sama&&jr<JAUH.orang){const t=o.tb||(o.tb=tubuh()),sc=rs?S.ruang.sc:D.SC;if(t.G.parent!==sc)sc.add(t.G);pose(t,d,o,dt,1);t.G.position.set(o.x,o.y,o.z);t.G.rotation.y=o.a;t.langkah=0;const sk=d[13]&1;for(const h of t.helm)h.visible=!sk&&!rs;const u=t.aura.material.uniforms,ku=sk?1:NP[d[9]]==='isi'?.5*d[10]:0;u.t.value+=dt;u.k.value+=(ku-u.k.value)*Math.min(1,dt*6);t.aura.visible=u.k.value>.02;t.aura.rotation.x=t.pt;t.aura.position.set(0,.95-.95*Math.cos(t.pt),-.95*Math.sin(t.pt))}else lepasTubuh(o);
    /* robot: hanya beberapa yang terdekat supaya tetap lancar */if(m===3&&!rs&&jr<JAUH.robot&&nr<ROBOT_MAKS){nr++;if(!o.rb){o.rb=robot();if(!o.rb){/* semua sedang dipakai yang lebih jauh: ambil dari yang terjauh */const q=urut.slice().reverse().find(q=>q.rb&&q!==o);if(q&&q.jr>jr){lepasRobot(q);o.rb=robot()}}if(o.rb){o.rb.st='';o.rb.pose('diam');o.rb.lepasKaki()}}if(o.rb)gambarRobot(o,d,dt)}else lepasRobot(o)}
  /* senggolan antar motor: saling dorong pelan, tidak ada yang jatuh */if(!S.jalan&&!S.ruang&&!(S.jatuh>0)&&dt>0)for(const c of D.LAIN){const dx=S.x-c.x,dz=S.z-c.z;if(dx*dx+dz*dz>36||Math.abs(S.y-c.y)>1.3)continue;const s=Math.sin(c.a),k=Math.cos(c.a),l=dx*k-dz*s,f=dx*s+dz*k,wl=c.w/2+(S.mob?S.mob.w/2:.42),wp=c.p/2+(S.mob?S.mob.p/2:.95);if(Math.abs(l)>wl||Math.abs(f)>wp)continue;const g=(wl-Math.abs(l))*Math.sign(l||1);if(!J.halangan(S.x+k*g,S.z-s*g)){S.x+=k*g*.35;S.z-=s*g*.35}}}
function pose(t,d,o,dt,k){const n=NP[d[9]]||'diam',pk=n in TB.durasi,ulang=pk&&o.pT!==undefined&&d[11]<o.pT-.05;if(t.st!==n||ulang)t.pose(n,{ulang:ulang?1:0,cd:.12});o.pT=d[11];t.q.k=d[10];t.q.vy=0;t.q.terbang=d[13]&2?1:0;t.q.rebah=1;const kg=!(d[13]&8)||d[13]&32;if(k===1)t.maju(dt,{...badan(o.vx,o.vz,o.a,1),pt:o.rx,gl:o.rz});return kg}
function gambarRobot(o,d,dt){const r=o.rb,sk=Math.max(1/SK,d[12]),terbang=!!(d[13]&2),napak=!!(d[13]&8)&&!terbang,c=Math.cos(o.a),n=Math.sin(o.a),v=Math.hypot(o.vx,o.vz),jt=d[13]&4;o.sk=(o.sk||sk)+(sk-(o.sk||sk))*Math.min(1,dt*6);pose(r,d,o,dt,SK);r.pt=o.rx;r.gl=o.rz;
  r.buka=terbang?1:0;r.sapu=terbang?jepit(v/80,0,1)*.75:jepit(v/24,0,1)*.45;r.jaga=r.st==='tangkis';r.simpan=r.st in TB.durasi&&r.st!=='lepas'?1:0;r.lihat=null;const tembak=r.st==='lepas';r.arah=tembak?(o.ar=o.ar||V()).set(n,0,c):null;
  const ax=jepit(o.ax||0,-1.5,1.5),az=jepit(o.az||0,-1.5,1.5);r.maju(dt/AK,{...badan(o.vx,o.vz,o.a,AK),pt:o.rx,gl:o.rz,g:o.sk>.98?{x:o.x,z:o.z,a:o.a}:null,tanah:napak,ax:ax*c-az*n,az:ax*n+az*c,ay:0,nyata:dt});r.langkah=0;
  r.G.scale.setScalar(SK*o.sk);r.G.position.set(o.x,o.y+(r.pt<0?-.8*Math.sin(Math.min(PI/2,-r.pt))*SK*o.sk:0),o.z);r.G.rotation.y=o.a;r.G.visible=true;const p=terbang?jepit(.45+v/60,.4,1.5):0;o.api=(o.api||0)+(p-(o.api||0))*Math.min(1,dt*7);for(const q of r.api){q.visible=o.api>.04;q.scale.set(1,o.api*(.88+Math.random()*.24),1)}
  const b=tembak&&!jt&&r.t>.16&&r.t<.44;r.sinar.visible=b;if(b){r.moncong(r.sinar.position);r.sinar.rotation.y=o.a;r.sinar.scale.set(1,1,220)}}
/* sebelum gambar: matikan yang tidak ada orangnya */
function lukis(dt){const S=J.S;if(!N.main||!S||S.balap)return;langkah(dt,S)}
/* ---------- papan informasi ---------- */
const pv=V();function gelembung(H_,x,y,t,w){const{cx,F,kt,tl}=H_;F(700,17);const l=cx.measureText(t).width+18;kt(x-l/2,y-20,l,27,w,7);tl(t,x,y-1,'#fff','center')}
function hud(H_){if(!N.main)return;const{cx,W,H,kc,F,kt,tl}=H_,S=J.S,t=kini(),pk=[];if(N.sapaT>t)gelembung(H_,W/2,H*(kc?.3:.36),N.sapa,'#17a35ae0');
  for(const o of N.L.slice().sort((a,b)=>a.jr-b.jr)){if(!o.d||!o.tampak)continue;const m=o.d[0],b=m===3&&o.rb?o.sk||1:0,jr=o.jr;if(jr>(m===3?900:320))continue;pv.set(o.x,o.y+(m===3?2+42*b:m===2?2.3:2.15),o.z).project(D.CAM);if(pv.z>1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1.05)continue;const X=(pv.x+1)*W/2,Y=Math.max(60,(1-pv.y)*H/2);if(pk.some(q=>Math.abs(q[0]-X)<70&&Math.abs(q[1]-Y)<20))continue;pk.push([X,Y]);
    F(700,kc?13:15);let s=o.nm+(o.d[13]&4?' (jeda)':'')+(jr>30?'  '+Math.round(jr)+' m':'');const l=cx.measureText(s).width+18;cx.globalAlpha=jepit(1.7-jr/260,.5,1);kt(X-l/2,Y-14,l,20,'#0a100ec4',4);cx.fillStyle=o.w;cx.fillRect(X-l/2+4,Y-10,4,12);tl(s,X+4,Y+1,'#fff','center');cx.globalAlpha=1;if(o.sapaT>t)gelembung(H_,X,Y-22,o.sapa,o.w)}}
const petaIkon=f=>{if(N.main)for(const o of N.L)if(o.d&&o.x!==undefined)f(luar(o).x,luar(o).z,o.w)};
/* orang yang sedang di dalam gedung digambar di pintunya */const luar=o=>{const p=o.d[15]&&D.PINTU[o.d[15]-1];return p||o};
function petaBesar(g,X,Y){if(!N.main)return;g.textAlign='center';g.lineJoin='round';const nama=(t,x,y)=>{g.font='700 14px "Barlow Condensed",Arial';g.lineWidth=4;g.strokeStyle='#0b0f0edd';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y)};
  for(const o of N.L){if(o.tn){const x=X(o.tn[0]),y=Y(o.tn[1]);g.fillStyle=o.w;g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-7,y-13);g.arc(x,y-17,8,2.6,.54);g.closePath();g.fill();g.stroke();nama('Tujuan '+o.nm,x,y-30)}if(!o.d||o.x===undefined)continue;const p=luar(o),x=X(p.x),y=Y(p.z);g.fillStyle=o.w;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,8,0,7);g.fill();g.stroke();nama(o.nm,x,y+22)}}
/* ---------- hampiri teman ---------- */
function hampiri(o){const S=J.S,e=t=>{J.kata(t,'#ffd36b')};buka(false);if(!o.d||o.x===undefined)return e('Posisinya belum diketahui');if(S.mis)return e('Selesaikan dulu orderan ini');if(S.ruang)return e('Keluar gedung dulu');if(S.raksa||S.terbang)return e('Kembali dulu ke ukuran biasa dan mendarat');if(S.tilang>0)return e('Polisi masih mengejar');if(S.jatuh>0||S.rebah>0)return;const p=luar(o);
  if(S.jalan){for(let r=2.2;r<30;r+=1.1)for(let i=0;i<10;i++){const a=i*.628,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(D.padat(x,z)||D.airDi(x,z)!==null||D.tinggi(x,z)>.5||M.permukaan(x,z,.2,{}).jenis===2)continue;S.x=x;S.z=z;S.y=AX.dasar(x,z,.3);S.vx=S.vz=S.vy=0;S.a=S.kam.a=Math.atan2(p.x-x,p.z-z);D.KC.siap=false;return J.kata('Sampai di dekat '+o.nm,'#7cf29a')}return e('Tidak ada tempat berdiri di dekatnya')}
  const n=M.dekat(p.x,p.z,320,r=>'aklg'.includes(r.k)&&!r.y);if(!n)return e('Tidak ada jalan di dekatnya');for(const k of[-9,9,-16,16,-24,24]){const d=jepit(n.d+k,4,Math.max(4,n.r.L-4)),u=Math.abs(sudut((q=>Math.atan2(q.dx,q.dz))(M.pada(n.r,d,0,{}))-(o.a||0)))<PI/2||n.r.arah?1:-1,q=M.pada(n.r,d,n.r.arah?0:-u*n.r.K.h*.5,{});if(J.halangan(q.x,q.z)||[...D.LAIN,...D.MBL.filter(c=>c.r)].some(c=>Math.hypot(c.x-q.x,c.z-q.z)<4))continue;S.x=S.amanX=q.x;S.z=S.amanZ=q.z;S.y=q.y||0;S.a=S.amanA=Math.atan2(q.dx*u,q.dz*u);S.v=S.lt=S.vy=0;S.kebal=2.5;D.KC.siap=false;return J.kata('Sampai di dekat '+o.nm,'#7cf29a')}e('Jalan di dekatnya sedang penuh')}
/* ---------- layar ---------- */
function tombol(){const b=$('bTeman');b.hidden=!N.main;b.textContent='Teman '+(N.L.length+(N.st===1?1:0))}
function buka(b,kode){if(b&&N.main&&!J.bisaPanel())return;if(b&&!N.main){$('menu').hidden=true;try{$('gNama').value=localStorage.getItem('ojolrush_nama')||''}catch(e){}if(kode)$('gKode').value=kode}$('bareng').hidden=!b;if(N.main)J.panel(b);if(b)tampil()}
function tampil(){if($('bareng').hidden)return;const m=N.main;$('gLuar').hidden=!!m;$('gDalam').hidden=!m;$('gTutup').textContent=m?'Lanjut jelajah':'Kembali ke menu';$('gGalat').textContent=N.st==='sambung'?'Menyambung...':N.galat;$('gBuat').disabled=$('gGabung').disabled=N.st==='sambung';if(!m)return;$('gKodeKu').textContent=N.kode;const l=$('gOrang');l.innerHTML='';
  const baris=(w,nm,ket,B)=>{const d=document.createElement('div'),a=document.createElement('span'),s=document.createElement('small');d.className='brs';a.textContent=nm;a.style.borderLeft='5px solid '+w;a.style.paddingLeft='9px';s.textContent=ket;a.append(s);d.append(a);const k=document.createElement('span');k.className='dua';for(const[t,f]of B){const b=document.createElement('button');b.className='alt';b.textContent=t;b.onclick=f;k.append(b)}d.append(k);l.append(d)};
  const S=J.S,ket=o=>{const d=o.d;if(!d)return'Baru masuk';const p=d[15]&&D.PINTU[d[15]-1];return(p?'di dalam '+(p.nama||'gedung'):['naik motor',d[13]&2?'terbang':'jalan kaki','naik '+(NK[d[12]|0]||'mobil'),'jadi robot'][d[0]])+', '+J.jrk(Math.hypot(luar(o).x-S.x,luar(o).z-S.z))};
  baris(WARNA[N.slot%WARNA.length],N.nm+' (Anda)','',[]);for(const o of N.L)baris(o.w,o.nm,ket(o),[['Hampiri',()=>hampiri(o)],...(o.tn?[['Ikut tujuannya',()=>{J.tandai(o.tn[0],o.tn[1],'Tujuan '+o.nm);buka(false)}]]:[])]);
  if(!N.L.length){const d=document.createElement('div');d.className='brs';d.textContent='Belum ada teman. Bagikan kode atau tautannya.';l.append(d)}}
{const h=$('gSapa');SAPA.forEach((t,n)=>{const b=document.createElement('button');b.className='alt';b.textContent=t;b.onclick=()=>{kirim({t:'sapa',n});buka(false)};h.append(b)})}
$('gBuat').onclick=()=>sambung(kodeBaru(),true);$('gGabung').onclick=()=>{const k=$('gKode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(k.length!==5){N.galat=TUTUP[4004];return tampil()}sambung(k,false)};$('gKode').onkeydown=e=>{if(e.key==='Enter')$('gGabung').click()};
$('gTutup').onclick=()=>{if(N.main)return buka(false);putus();$('bareng').hidden=true;J.menu()};$('gKeluar').onclick=()=>{$('bareng').hidden=true;J.menu()};$('bTeman').onclick=()=>buka(true);
$('gSalin').onclick=async()=>{const u=location.origin+location.pathname+'?bareng='+N.kode;try{await navigator.clipboard.writeText(u);$('gSalin').textContent='Tautan disalin'}catch(e){$('gSalin').textContent=N.kode}setTimeout(()=>$('gSalin').textContent='Salin tautan',2200)};
return{buka,putus,lukis,hud,petaIkon,petaBesar,sambung,hampiri,kirim,N,SAPA,rekam,get main(){return!!N.main}}};
