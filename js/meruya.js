/* Jalur Meruya untuk mode Pulang-Pergi: Cipondoh, Pondok Bahar, Raden Saleh, Meruya, sampai Kebon Jeruk. Dimuat sebelum js/barat.js.
   Titik dalam meter asli dari Monas, disederhanakan dari data (c) kontributor OpenStreetMap, ODbL. Nama toko, kampus, dan pasar rekaan atau umum. */
(function(G){'use strict';const PI=Math.PI;
G.MERUYA=function({w}){
 /* pemadatan sendiri: di utara (b<600) sama dengan wilayah barat, makin ke selatan dan timur menyesuaikan ujung peta lama di Kebon Jeruk */
 const K0=[[-15225,.3],[-14362,.37],[-12400,.38],[-9400,.44],[-7000,.5],[-4970,.54]],kz=a=>{if(a<=K0[0][0])return K0[0][1];for(let i=1;i<K0.length;i++)if(a<=K0[i][0]){const[p,u]=K0[i-1],[q,v]=K0[i];return u+(v-u)*(a-p)/(q-p)}return .54};
 const XA=w(-15225,0)[0],wm=(a,b)=>{const o=w(a,b);if(b<=500||a<=-15225)return o;const t=Math.min(1,Math.max(0,(b-600)/900)),u=t*t*(3-2*t),xl=XA+(a+15225)*(-1096-XA)/10255;return[o[0]+(xl-o[0])*u,w(a,500)[1]+(b-500)*kz(a)]};
 const px=(a,b)=>{const p=wm(a,b);return[p[0]/5.76+186.3,p[1]/5.76+701.3]},g=(...L)=>L.map(p=>px(...p));
 const JALAN=[
  ['Jl. Haji Mansyur','m',g([-15225,2762],[-15125,2772],[-14718,2570],[-14362,2687])],
  ['Jl. Pondok Bahar','m',g([-14362,2687],[-14366,2965],[-14216,2991],[-14102,3145],[-13799,2968],[-13435,2927],[-13297,2986],[-13320,3215],[-13204,3231])],
  ['Jl. Raden Saleh','k',g([-13204,3231],[-13118,3115],[-12932,3146],[-12357,3153],[-12289,3109],[-12019,3114],[-11936,2869],[-11428,2300],[-11350,2110],[-11315,1980])],/* pertigaan aslinya lebih runcing, di sini dilandaikan supaya aman dilalui */
  ['Jl. Meruya Utara','k',g([-11315,1980],[-11220,1905],[-11099,1925],[-10817,2231],[-10387,2446],[-10124,2448],[-9807,2575],[-9436,2585])],
  ['Jl. Meruya Ilir','k',g([-9436,2585],[-9379,2492],[-8693,2406],[-8191,2437],[-7880,2349],[-7279,2616],[-7052,2496],[-6776,2440],[-6440,2400])],
  ['Jl. Kebon Jeruk Raya','k',[...g([-6440,2400],[-6200,2490],[-5785,2412],[-5613,2492],[-5400,2590]),[-4,306]]],
  /* penghubung ke jalur Daan Mogot */
  ['Jl. Boulevard Danau','k',g([-12807,222],[-12811,372],[-12998,838],[-13436,918],[-13801,1165],[-13995,1362],[-13901,2140],[-14083,2212],[-14230,2660])],
  ['Jl. Lingkar Luar Barat','b',g([-10880,500],[-10678,1213])],
  ['Jl. Kembangan Selatan','k',g([-10678,1213],[-10927,1080],[-11392,1306],[-11407,1787],[-11315,1980])],
  ['Jl. Puri Indah','k',g([-10678,1213],[-10381,1023],[-9609,1041],[-9593,1241],[-8614,1215],[-8086,1080])],
  ['Jl. Puri Kembangan','k',g([-8774,96],[-8787,282],[-8672,447],[-8301,855],[-8086,1080])],
  ['Jl. Pesanggrahan','k',g([-8086,1080],[-7893,1563],[-7918,2011],[-7880,2349])],
  ['Jl. Kedoya Raya','k',g([-7489,-176],[-7731,374],[-7695,771],[-8086,1080])],
  ['Jl. Panjang Raya','b',g([-6859,-300],[-6726,451],[-6580,930],[-6446,1680],[-6440,2400])],
  ['Jl. Arjuna','k',[...g([-6480,1500],[-5800,1480]),[-4,186]]]];
 const KALI=[['Kali Angke',7,g([-14700,3420],[-14500,3230],[-14250,3130],[-14004,2760],[-13700,2420],[-13393,2285],[-12743,2275],[-12224,1585],[-11700,1250],[-11250,760])],['Kali Pesanggrahan',6,g([-7020,3150],[-7060,2800],[-7130,2432],[-7450,2150],[-7600,1850],[-7500,1500])]];
 const JALUR=/Haji Mansyur|Pondok Bahar|Raden Saleh|Meruya|Kebon Jeruk Raya/,RAMAI=/Haji Mansyur|Pondok Bahar|Raden Saleh|Meruya/;
 const SPBU=[[-14442,2609],[-12170,3143],[-10775,2283],[-9250,2480],[-7500,2523],[-6151,2487]],BENGKEL=[[-13650,2945],[-10000,2490],[-5600,2480]];
 function bangunan(K){const{T,T_,tempat,besar,spbu,bengkel,papanTulis,M4,M,setPadat,setIsi,isi,b,taruh}=K,tulis=(p,m,s,x,y,z,l,t,bg,fg='#fff',ry=0)=>papanTulis(p.g,s,m.clone().multiply(M4(x,y,z,ry)),l,t,{fg,bg,malam:1.5,nyala:.15}),sil=(N,n,r0,r1,h,x,y,z,s=16)=>N.geo(n,new T.CylinderGeometry(r1,r0,h,s),x,y,z);
  /* jalan tol layang melintas di atas Meruya: dek, dinding, tiang; tanah di bawahnya dikosongkan */
  const tol=(n,P)=>{for(let i=1;i<P.length;i++){const a=P[i-1],q=P[i],L=Math.hypot(q[0]-a[0],q[1]-a[1]),ux=(q[0]-a[0])/L,uz=(q[1]-a[1])/L,ry=Math.atan2(-uz,ux),j=Math.max(1,Math.round(L/60));for(let k=0;k<j;k++){const l=L/j,d=(k+.5)*l,cx=a[0]+ux*d,cz=a[1]+uz*d,tg=[];for(let e=-l/2+l/6;e<l/2;e+=l/3){let ok=1;for(let v=-8;v<=8&&ok;v+=1)for(let u=-1.6;u<=1.6;u+=.8)if(M.permukaan(cx+ux*(e+u)-uz*v,cz+uz*(e+u)+ux*v,0,{}).jenis)ok=0;if(ok)tg.push(e)}
    tempat(n,cx,cz,ry,1300,N=>{N.kotak('f_beton',0,8.6,0,l+.6,1.3,19);N.kotak('aspal' in b?'aspal':'hitamP',0,9.28,0,l+.6,.06,17.6);for(const s of[-9.3,0,9.3])N.kotak('f_beton',0,9.8,s,l+.6,1.1,.35);for(const e of tg){N.kotak('f_beton',e,7.4,0,2.2,1.2,17);for(const z of[-6,6])sil(N,'f_beton',.95,.95,7.4,e,3.6,z,12)}},{tembus:1});
    for(const e of tg)for(const z of[-6,6])for(let u=-.9;u<=.9;u+=.45)for(let v=-.9;v<=.9;v+=.45)setPadat(cx+ux*(e+u)-uz*(z+v),cz+uz*(e+u)+ux*(z+v));for(let u=-l/2;u<=l/2;u+=.7)for(let v=-11;v<=11;v+=.7){const x=cx+ux*u-uz*v,z=cz+uz*u+ux*v;if(isi(x,z)===0)setIsi(x,z,3)}}}};
  tol('Tol Lingkar Luar',[wm(-10640,1560),wm(-10500,1990),wm(-10060,3000)]);
  const T1=(n,a,c,mundur,re,jauh,f,o)=>T_(n,...px(a,c),mundur,re,jauh,f,o);
  T1('Kampus Meruya',-9640,2640,24,/Meruya Utara/,1200,besar(54,22,34,'f_bata','KAMPUS MERUYA',{podium:10}),{isi:[66,34],peta:1});
  T1('Hipermarket Meruya',-8391,2483,30,/Meruya Ilir/,1100,besar(60,34,15,'f_putih','HIPERMARKET',{podium:12,ty:11,tw:26,th:3.4,bg:'#1d4f9e'}),{isi:[70,46],peta:1});
  T1('Apartemen Puri',-10250,2330,24,/Meruya Utara/,1500,besar(34,22,78,'f_krem','APARTEMEN',{podium:12}),{isi:[46,34],peta:1});
  T1('RS Kebon Jeruk',-5950,2360,22,/Kebon Jeruk Raya/,1100,besar(40,20,32,'f_putih','RUMAH SAKIT',{podium:10,fg:'#1d5a8a'}),{isi:[52,32],peta:1});
  for(const q of SPBU)T1('SPBU',...q,8.4,JALUR,420,spbu,{isi:[26,18],peta:1});for(const q of BENGKEL)T1('Bengkel',...q,7,JALUR,380,bengkel,{isi:[18,15],peta:1});
  /* masjid kampung: badan krem, teras berlengkung, kubah, satu menara */
  const masjid=(a,c,k,nm)=>T1(nm,a,c,15,JALUR,900,(N,p,m)=>{N.kotak('kremM',0,3.6,0,18,7.2,16);N.kotak('putihpolos',0,7.4,0,19,.5,17);N.kotak(k,0,5.9,8.06,18,.6,.1);for(let i=0;i<4;i++)N.kotak('tuaM',-6.6+i*4.4,2.4,8.05,2.4,4.2,.2);sil(N,'putihpolos',3.9,3.9,1.2,0,8.2,0,24);N.geo(k,new T.SphereGeometry(4.1,26,16,0,PI*2,0,PI*.62),0,10.4,0,1,1.08,1);sil(N,'emas',.1,.02,2.2,0,15.6,0,6);sil(N,'kremM',1,.8,15,8,7.5,8.6,10);sil(N,'putihpolos',1.4,1.4,.35,8,14.6,8.6,10);N.geo(k,new T.SphereGeometry(.95,12,10),8,16,8.6,1,1.4,1);tulis(p,m,[nm.toUpperCase()],-2,6.7,8.4,8,.8,'#24523f')},{isi:[22,20],peta:1});
  masjid(-12233,3040,'hijauM','Masjid Raden Saleh');masjid(-9000,2500,'emasM','Masjid Meruya');masjid(-5113,2544,'hijauM','Masjid Kebon Jeruk');masjid(-13900,3060,'biruJ','Musala Pondok Bahar');
  /* pasar: los beratap seng dan lapak terpal */
  const pasar=(a,c,nm)=>T1(nm,a,c,17,JALUR,800,(N,p,m)=>{N.kotak('betonjln',0,.05,0,40,.1,24);N.kotak('kremM',0,2.6,-6,38,5.2,11);for(const s of[-1,1])N.geo('atapseng',new T.BoxGeometry(40,.18,7),0,6.2,-6+s*3,1,1,1,s*.3);N.kotak('hijauM',0,4.6,-.3,38,1,.2);const w5=['merahJ','biruJ','kuningJ','pupusJ'];for(let i=0;i<9;i++){const x=-17+i*4.25;N.kotak('tuaM',x,.75,3.2,3,.9,1.6);N.geo(w5[i%4],new T.BoxGeometry(3.8,.08,3),x,2.7,3.4,1,1,1,.16);for(const s of[-1.7,1.7])N.kotak('besi',x+s,1.3,4.6,.07,2.6,.07);for(let j=0;j<4;j++)N.geo(w5[(i+j)%4],new T.SphereGeometry(.2,7,6),x-1+j*.65,1.35,3.2+(j%2)*.4)}tulis(p,m,[nm.toUpperCase()],0,4.6,-.1,16,1.1,'#1f6a4a')},{isi:[42,26],peta:1});
  pasar(-9880,2560,'Pasar Meruya');pasar(-7300,2600,'Pasar Kali');pasar(-12700,3150,'Pasar Raden Saleh');
  /* gapura batas kota */
  {const q=wm(-11360,2180),e=M.dekat(q[0],q[1],200,r=>/Raden Saleh/.test(r.n)&&r.L-r.t0-r.t1>20);if(e){const r=e.r,d=Math.min(Math.max(e.d,r.t0+8),r.L-r.t1-8),o=M.pada(r,d,0,{}),l=r.K.h+1.4;tempat('Batas Kota Meruya',o.x,o.z,Math.atan2(o.dx,o.dz),900,(N,p,m)=>{for(const x of[-l,l]){N.kotak('putih',x,3.6,0,1.1,7.2,1.1);N.kotak('emas',x,7.4,0,1.4,.4,1.4)}N.kotak('birubengkel',0,7,0,l*2+1,1.9,.6);for(const z of[.36,-.36])tulis(p,m,['BATAS KOTA','JAKARTA | TANGERANG'],0,7,z,Math.min(l*1.8,20),1.7,'#14548a','#fff',z>0?0:PI)},{tembus:1,peta:1});for(const x of[-l,l])for(const i of[-.4,0,.4])for(const k of[-.4,0,.4])setPadat(o.x-o.dz*x+i,o.z+o.dx*x+k)}}
  /* pagar jembatan di atas kali */
  for(const[re,nk]of[[/Pondok Bahar/,/Kali Angke/],[/Meruya Ilir/,/Pesanggrahan/]]){let h=null,bd=3;for(const k of M.kali)if(nk.test(k.n))for(const r of M.ruas)if(re.test(r.n))for(let d=0;d<r.L;d+=1.5){const o=M.pada(r,d,0,{});for(let i=1;i<k.P.length;i++){const e=M.dekatSeg(o.x,o.z,k.P[i-1],k.P[i])[0];if(e<bd){bd=e;h={r,o,k}}}}if(!h)continue;const{r,o,k}=h,l=r.K.h+r.K.t+.15,pj=k.h*2+6;tempat('Jembatan',o.x,o.z,Math.atan2(-o.dz,o.dx),420,N=>{for(const s of[-l,l]){N.kotak('f_beton',0,.35,s,pj,.7,.35);for(let x=-pj/2;x<=pj/2+.1;x+=pj/6)N.kotak('putihpolos',x,.85,s,.25,1,.25);for(const y of[1,1.3])N.kotak('kuningJ',0,y,s,pj,.08,.08)}},{tembus:1});for(const s of[-l,l])for(let x=-pj/2;x<=pj/2;x+=.45){const X=o.x+o.dx*x-o.dz*s,Z=o.z+o.dz*x+o.dx*s;if(M.permukaan(X,Z,0,{}).jenis!==2)setPadat(X,Z)}}
  /* gerobak dan warung di tepi jalan sempit */
  let n=0;const cat=['#d8402f','#2f9e6a','#2f6fc0','#e3b52f','#e07aa8'].map(c=>{const q=K.WL(c);return[q.r,q.g,q.b]});for(const r of M.ruas)if(RAMAI.test(r.n))for(let d=r.t0+14;d<r.L-r.t1-12;d+=24+(n*7%13)){n++;const s=n%3?1:-1,o=M.pada(r,d,s*(r.K.h+r.K.t+1.5),{});if(isi(o.x,o.z)!==0||isi(o.x-o.dz*s,o.z+o.dx*s)!==0)continue;taruh('warung',o.x,0,o.z,Math.atan2(o.dz*s,-o.dx*s),.9,1,.9,cat[n%5]);for(let i=-1.4;i<=1.4;i+=.6)for(let k=-1;k<=1;k+=.6){const X=o.x+o.dx*i-o.dz*k,Z=o.z+o.dz*i+o.dx*k;setPadat(X,Z);setIsi(X,Z,2)}}}
 const OBROLAN={pergi:[[0,'Orang rumah','Lewat Meruya ya? Berarti sarapannya boleh dimakan di lampu merah.'],[.1,'Grup Komuter Barat','Pondok Bahar sempit. Dua mobil berpapasan, satu harus mengalah. Biasanya yang mencicil.'],[.24,'Grup Komuter Barat','Batas kota. Lubangnya ganti pengelola.'],[.38,'Pak Kabag','Pagi. Kalau sudah sampai Meruya kabari ya. Kalau belum, kabari juga alasannya.'],[.52,'Grup Komuter Barat','Kebon Jeruk aman. Jeruknya tidak ada, kebonnya juga.'],[.7,'Mbak Rini','Saya simpankan kursi di ruang rapat, Pak. Yang dekat colokan.'],[.9,'Mbak Rini','Mesin absen sepi, Pak. Sekarang atau tidak sama sekali.']],
  pulang:[[0,'Pak Kabag','Pulang lewat Meruya? Bagus. Ada sinyal, kan? Tolong dibuka berkasnya.'],[.14,'Orang rumah','Kalau lewat pasar, titip tempe. Kalau tutup, titip salam.'],[.36,'Grup Komuter Barat','Kebon Jeruk padat. Klakson tidak menambah lajur, sudah dicoba.'],[.56,'Pak Kabag','Berkasnya saya kirim ulang. Isinya sama, judulnya jadi FINAL_REVISI_3.'],[.76,'Grup Komuter Barat','Pondok Bahar gelap sebelah. Yang terang cuma harapan.'],[.92,'Orang rumah','Sudah kedengaran motornya. Atau itu tetangga?']]};
 return{wm,px,JALAN,KALI,JALUR,bangunan,OBROLAN}};
if(typeof module!=='undefined')module.exports=G.MERUYA})(typeof window!=='undefined'?window:globalThis);
