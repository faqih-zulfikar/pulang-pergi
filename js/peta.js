/* Peta Jakarta untuk mode jelajah: jaringan jalan, persimpangan, gang, sungai, dan pencarian rute.
   Titik jalan utama ditulis dalam piksel peta acuan (775 x 745), lalu diubah ke meter dunia: x = timur, z = selatan.
   Jarak dipadatkan 0,6 dari jarak asli. Modul ini murni hitungan (tanpa Three.js) sehingga bisa diuji di Node. */
(function(G){'use strict';
const PX=5.76,X0=186.3,Y0=701.3,W=(px,py)=>[(px-X0)*PX,(py-Y0)*PX],PI=Math.PI,jepit=(v,a,b)=>v<a?a:v>b?b:v;
/* kelas jalan: h = setengah lebar aspal, t = lebar trotoar, m = setengah median, v = laju lalu lintas m/s, lj = lajur per arah */
const KELAS={a:{h:13,t:5,m:1.5,v:14,lj:3},k:{h:7,t:3.2,m:0,v:11,lj:2},l:{h:3.7,t:1.3,m:0,v:7.5,lj:1},g:{h:1.9,t:0,m:0,v:0,lj:0},r:{h:4.3,t:0,m:0,v:9,lj:1},p:{h:4.4,t:0,m:0,v:0,lj:0},
 /* b: sedang bermedian; s dan t: satu arah (hanya dari titik pertama ke terakhir). Jenis dasarnya di 'd' */b:{h:9.6,t:3.4,m:.8,v:12.5,lj:2,d:'a'},s:{h:6.2,t:2.8,m:0,v:11,lj:2,d:'k',satu:1},t:{h:4.6,t:1.6,m:0,v:10,lj:2,d:'k',satu:1}};
const GPX=(a,b)=>(G.GAMBIR||require('./gambir.js')).px(a,b);
const UTAMA=[
 ['Jl. S. Parman','a',[[78,-4],[73,55],[100,115],[145,166],[166,225],[170,298],[178,360],[190,415],[225,470],[262,520]]],
 ['Jl. Gatot Subroto','a',[[262,520],[310,583],[355,637],[425,750]]],
 ['Jl. Jend. Sudirman','a',[[222,724],[262,693],[355,637],[394,602],[421,562],[442,515],[453,470],[456,418]]],
 ['Jl. M.H. Thamrin','a',[[456,418],[459,351],[461,270],GPX(-476,583)]],
 ['Jl. Pintu Satu Senayan','k',[[222,724],[181,713]]],
 ['Jl. Asia Afrika','a',[[166,742],[181,713],[186,660],[184,610],[190,560],[210,528]]],
 ['Jl. Gerbang Pemuda','k',[[210,528],[250,505]]],
 ['Jl. Palmerah','k',[[62,750],[100,700],[138,640],[152,590],[163,525],[176,490],[212,455],[290,434]]],
 ['Jl. Penjernihan','k',[[290,434],[340,436],[383,446],[453,470]]],
 ['Jl. K.H. Mas Mansyur','k',[[372,284],[366,330],[370,400],[388,465],[400,530],[408,581]]],
 ['Jl. Prof. Dr. Satrio','k',[[408,581],[426,632],[465,688],[549,704]]],
 ['Jl. Casablanca','k',[[549,704],[660,703],[779,692]]],
 ['Jl. Palmerah Barat','k',[[-4,306],[110,302],[170,298],[250,292],[325,287],[372,284]]],
 ['Jl. K.H. Wahid Hasyim','k',[[372,284],[461,284],[530,290],[606,300]]],
 ['Jl. H.R. Rasuna Said','a',[[511,391],[516,440],[524,485],[543,545],[550,640],[549,750]]],
 ['Jl. Imam Bonjol','k',[[459,351],[487,375],[511,391]]],
 ['Jl. Diponegoro','k',[[511,391],[575,403],[642,402],[711,392]]],
 ['Jl. Sultan Agung','k',[[453,470],[524,485],[618,509],[690,531],[750,537]]],
 ['Jl. Proklamasi','k',[[642,402],[664,450],[690,531]]],
 ['Jl. Matraman Raya','k',[[711,392],[733,470],[750,537],[760,600],[779,655]]],
 ['Jl. Kyai Tapa','k',[[73,55],[150,58],[240,60],[335,32],GPX(-1230,-1175),GPX(-785,-1130)]],
 ['Jl. Tomang Raya','k',[[145,166],[200,148],[245,126],[300,118],[355,120]]],
 ['Jl. Cideng','k',[[325,-4],[350,60],[355,120],[358,208]]],
 ['Jl. Arjuna','k',[[-4,186],[80,180],[145,166]]],
 ['Jl. K.S. Tubun','k',[[190,415],[240,330],[266,262],[300,222],[358,208]]],
 ['Jl. Kemanggisan','k',[[-4,424],[60,412],[112,352],[150,262],[166,225]]],
 ['Jl. Rawa Belong','k',[[-4,566],[80,574],[152,590]]],
 ['Jl. Kebon Jeruk','k',[[22,304],[30,418],[58,515],[80,574],[100,700]]],
 ['Jl. Hang Lekir','k',[[100,700],[140,722],[172,729]]],
 ['Jl. Senopati','k',[[222,724],[262,752]]],
 ['Kawasan SCBD','k',[[299,671],[318,703],[345,714],[404,716]]],
 ['Jl. Setiabudi','k',[[442,515],[490,522],[534,518]]],
 ['Jl. Prof. Satrio Dalam','k',[[426,632],[480,612],[549,604]]],
 ['Jl. Dr. Saharjo','k',[[690,531],[673,600],[660,703],[655,750]]],
 ['Jl. Menteng Pulo','k',[[549,604],[610,597],[673,600],[760,600]]],
 ['Jl. Pejompongan','k',[[262,520],[300,480],[322,435]]],
 ['Jl. Bendungan Hilir','k',[[310,583],[345,545],[396,512]]],
 ['Jl. Latumeten','k',[[-4,60],[73,55]]],
 ['Jl. Teuku Umar','l',[[487,375],[545,345],[600,340]]]];
/* kawasan Medan Merdeka sampai Kompleks Kemenkeu memakai sumbu jalan asli (js/gambir.js) */
const GB=G.GAMBIR||require('./gambir.js');UTAMA.push(...GB.JALAN);
/* mode Pulang-Pergi: wilayah barat (js/barat.js), hanya ada kalau berkasnya dimuat */const BR=G.BARAT||null;if(BR){for(let i=UTAMA.length-1;i>=0;i--)if(BR.buang.test(UTAMA[i][0]))UTAMA.splice(i,1);UTAMA.push(...BR.JALAN);Object.assign(KELAS,BR.KELAS)}
/* Gelora Bung Karno: jalan lingkar stadion dan empat gerbang */
const GBK=W(252,628),MONAS=[1871,-3260],SMG=W(355,637),HI=W(459,351),SNY=W(222,724);
{const L=[];for(let i=0;i<=40;i++){const a=i/40*2*PI;L.push([252+Math.cos(a)*26.5,628+Math.sin(a)*26.5])}UTAMA.push(['Lingkar Stadion GBK','k',L,1],['Pintu Barat GBK','k',[[225.5,628],[185,628]]],['Pintu Utara GBK','k',[[252,601.5],[250,552],[236,512]]],['Pintu Timur GBK','k',[[278.5,628],[300,606],[314,588]]],['Pintu Selatan GBK','k',[[252,654.5],[254,676],[262,693]]],['Lorong Timur GBK','p',[[278.5,628],[259.4,628]]],['Lorong Barat GBK','p',[[225.5,628],[244.6,628]]],['Lorong Utara GBK','p',[[252,601.5],[252,618]]],['Lorong Selatan GBK','p',[[252,654.5],[252,638]]])}
/* bundaran: jalan melingkar, ruas di dalamnya dibuang */
const BUNDAR=[['Bundaran HI',459,351,42],['Bundaran Senayan',222,724,42],...GB.BUNDAR];for(const[n,x,y,r]of BUNDAR){const L=[];for(let i=0;i<=30;i++){const a=(i+.37)/30*2*PI;L.push([x+Math.cos(a)*r/PX,y+Math.sin(a)*r/PX])}UTAMA.push([n,'k',L,1])}
/* kanal dan sungai: [setengah lebar, titik] */
const KALI=[['Banjir Kanal Barat',13,[[205,-4],[245,62],[283,110],[318,190],[320,262],[304,330],[307,382],[330,408],[395,424],[460,437],[545,455],[640,484],[745,512],[779,530]]],['Kali Krukut',6,[[336,745],[330,690],[322,640],[336,600],[340,560],[322,520],[336,470],[352,428],[356,414]]],['Kali Ciliwung Hulu',7,[[752,750],[720,690],[705,620],[728,560],[740,511]]]].concat(GB.KALI,BR?BR.KALI:[]);
/* taman dan kawasan terbuka: [nama, bentuk] ; kotak [x0,z0,x1,z1] atau lingkaran [x,z,r] */
const kotakPx=(a,b,c,d)=>[...W(a,b),...W(c,d)];
/* bentuk bebas: {p:[[x,z],...], b:[x0,z0,x1,z1]} */const poli=L=>{const p=L.map(q=>GB.w(...q)),b=[1e9,1e9,-1e9,-1e9];for(const[x,z]of p){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z)}return{p,b}},WIL=poli(GB.DATA.WIL);
const TAMAN=[['Monumen Nasional',poli(GB.DATA.MONAS)],['Lapangan Banteng',poli(GB.DATA.BANTENG)],['Taman GBK',[...GBK,300]],['Taman Suropati',[...W(575,378),52]],['Taman Menteng',kotakPx(528,304,546,326)],['Hutan Kota',kotakPx(214,556,234,592)],['Taman Semanggi',[...SMG,322]],['Taman Waduk Setiabudi',kotakPx(478,492,508,512)],['Taman Barat',kotakPx(120,185,146,214)],['Taman Benhil',kotakPx(334,446,366,476)]];
/* kawasan tanpa jalan kecil dan tanpa gedung umum (diisi bangunan khusus) */
const KOSONG=[...(BR?BR.kosong:[]),...TAMAN.map(t=>t[1]),WIL,[...HI,60],[...SNY,60],[...GB.w(820,815),46],[SMG[0],SMG[1],330],kotakPx(166,676,179,708),kotakPx(436,340,453,372),[...GBK,330]];
const dalam=(b,x,z,q=0)=>b.p?x>b.b[0]&&x<b.b[2]&&z>b.b[1]&&z<b.b[3]&&dalamPoli(b.p,x,z):b.length===3?(x-b[0])**2+(z-b[1])**2<(b[2]+q)**2:x>b[0]-q&&x<b[2]+q&&z>b[1]-q&&z<b[3]+q;
const dalamPoli=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
let bibit=20261;const acak=()=>(bibit=(bibit*16807)%2147483647)/2147483647;
/* ---- garis ---- */
function halus(P,r=60){/* bulatkan sudut dengan lengkung kuadrat */const o=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],u=[a[0]-b[0],a[1]-b[1]],w=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lw=Math.hypot(...w),t=Math.min(r,lu*.45,lw*.45),p=[b[0]+u[0]/lu*t,b[1]+u[1]/lu*t],q=[b[0]+w[0]/lw*t,b[1]+w[1]/lw*t],bl=PI-Math.acos(jepit((u[0]*w[0]+u[1]*w[1])/lu/lw,-1,1)),n=Math.max(1,Math.ceil(bl/.12));for(let k=0;k<=n;k++){const s=k/n,m=1-s;o.push([m*m*p[0]+2*m*s*b[0]+s*s*q[0],m*m*p[1]+2*m*s*b[1]+s*s*q[1]])}}o.push(P[P.length-1]);return o}
const dekatSeg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1e-9,t=jepit(((x-a[0])*dx+(z-a[1])*dz)/l,0,1),px=a[0]+dx*t,pz=a[1]+dz*t;return[Math.hypot(x-px,z-pz),t,px,pz]};
const potong=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],k=r[0]*s[1]-r[1]*s[0];if(Math.abs(k)<1e-9)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/k,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/k;return t>=0&&t<=1&&u>=0&&u<=1?[t,u]:null};
function bangun(){bibit=20261;
  const J=UTAMA.map(([n,k,P,bulat])=>({n,k,P:bulat?P.map(p=>W(...p)):halus(P.map(p=>W(...p))),u:1,bulat})),kali=KALI.map(([n,h,P])=>({n,h,P:halus(P.map(p=>W(...p)),90)}));
  /* ujung jalan ditarik tepat ke jalan lain yang disentuhnya */
  const tepiX=[BR?BR.X0:W(0,0)[0],W(775,0)[0]],tepiZ=[W(0,0)[1],W(0,745)[1]];
  J.forEach((j,i)=>{if(!j.bulat)for(const u of[0,j.P.length-1]){const p=j.P[u];if(p[0]<tepiX[0]||p[0]>tepiX[1]||p[1]<tepiZ[0]||p[1]>tepiZ[1])continue;let b=[60];J.forEach((q,k)=>{if(k===i)return;for(let s=0;s<q.P.length-1;s++){const d=dekatSeg(p[0],p[1],q.P[s],q.P[s+1]);if(d[0]<b[0]-.01)b=d}});if(b.length>1)j.P[u]=[b[2],b[3]]}});
  /* ---- jalan kecil dan gang: ditarik tegak lurus dari jalan yang ada sampai bertemu jalan lain ---- */
  const seg=[],SK=120,hs=new Map(),kunci=(x,z)=>Math.floor(x/SK)*4096+Math.floor(z/SK);
  const daftar=(j,ji)=>{for(let s=0;s<j.P.length-1;s++){const a=j.P[s],b=j.P[s+1],q=[a,b,ji];seg.push(q);const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/40)+1,S=new Set();for(let i=0;i<=n;i++)S.add(kunci(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n));for(const k of S)(hs.get(k)||hs.set(k,[]).get(k)).push(q)}};
  const sekitar=(x,z,f)=>{for(let i=-1;i<2;i++)for(let k=-1;k<2;k++){const L=hs.get(kunci(x+i*SK,z+k*SK));if(L)for(const q of L)f(q)}};
  const sinar=(p,d,maks,abai)=>{let best=null;const q=[p[0]+d[0]*maks,p[1]+d[1]*maks];const S=new Set();for(let s=0;s<=maks;s+=60)sekitar(p[0]+d[0]*s,p[1]+d[1]*s,g=>S.add(g));for(const g of S){const r=potong(p,q,g[0],g[1]);if(!r)continue;const L=r[0]*maks;if(L<5)continue;if(!best||L<best[0]){const w=[g[1][0]-g[0][0],g[1][1]-g[0][1]],l=Math.hypot(...w)||1;best=[L,Math.abs((d[0]*w[1]-d[1]*w[0])/l),g[2]]}}return best};
  J.forEach(daftar);const lintasKali=(a,b)=>kali.some(k=>k.P.some((p,i)=>i&&potong(a,b,k.P[i-1],p)));
  const titikTemu=[];const sepi=(x,z,r)=>!titikTemu.some(t=>(t[0]-x)**2+(t[1]-z)**2<r*r);
  {/* simpang yang sudah ada */for(let a=0;a<seg.length;a++)sekitar(seg[a][0][0],seg[a][0][1],b=>{if(b[2]>seg[a][2]){const r=potong(seg[a][0],seg[a][1],b[0],b[1]);if(r)titikTemu.push([seg[a][0][0]+(seg[a][1][0]-seg[a][0][0])*r[0],seg[a][0][1]+(seg[a][1][1]-seg[a][0][1])*r[0]])}})}
  const cabang=(dari,sampai,kls,lang0,lang1,maks,sela)=>{for(let ji=dari;ji<sampai;ji++){const j=J[ji];for(const sisi of[-1,1]){let sis=lang0*.5+acak()*lang0*.5;for(let s=0;s<j.P.length-1;s++){const a=j.P[s],b=j.P[s+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let d=sis;for(;d<L;d+=lang0+acak()*(lang1-lang0)){const p=[a[0]+ux*d,a[1]+uz*d],w=(acak()-.5)*.16,c=Math.cos(w),q=Math.sin(w),dx=-uz*sisi,dz=ux*sisi,D=[dx*c-dz*q,dx*q+dz*c];if(!sepi(p[0],p[1],kls==='g'?26:42))continue;const h=sinar(p,D,maks);if(!h||h[0]<sela*1.1||h[1]<.62)continue;const e=[p[0]+D[0]*h[0],p[1]+D[1]*h[0]];if(!sepi(e[0],e[1],kls==='g'?26:42))continue;let ok=1;for(let t=.02;t<=.98&&ok;t+=16/h[0]){const x=p[0]+D[0]*h[0]*t,z=p[1]+D[1]*h[0]*t;if(KOSONG.some(k=>dalam(k,x,z,8)))ok=0;if(t>.12&&t<.88&&h[0]*t>sela*.6&&h[0]*(1-t)>sela*.6)sekitar(x,z,g=>{if(ok&&dekatSeg(x,z,g[0],g[1])[0]<sela*.55)ok=0})}if(!ok||BR&&BR.potongRel(p,e))continue;if(lintasKali(p,e)&&(kls==='g'||acak()<.72))continue;titikTemu.push(p,e);J.push({n:kls==='g'?'Gang':'Jalan kampung',k:kls,P:[p,e]});daftar(J[J.length-1],J.length-1)}sis=d-L}}}};
  const n0=J.length;cabang(0,n0,'l',105,175,900,78);cabang(0,n0,'l',90,160,900,78);const n1=J.length;cabang(n0,n1,'l',90,150,420,70);const n2=J.length;cabang(n0,n2,'g',42,85,230,32);
  /* nama jalan kecil */const NM=['Kenanga','Melati','Anggrek','Dahlia','Cempaka','Mawar','Flamboyan','Bougenville','Kamboja','Teratai','Seruni','Tanjung','Sawo','Rambutan','Manggis','Nangka','Durian','Jambu'];let ni=0;for(const j of J)if(j.n==='Jalan kampung'||j.n==='Gang'){j.n=(j.n==='Gang'?'Gg. ':'Jl. ')+NM[ni%18]+' '+['I','II','III','IV','V','VI','VII','VIII'][(ni/18|0)%8];ni++}
  /* ---- pecah di titik potong menjadi simpul dan ruas ---- */
  const cut=J.map(()=>[]),simpul=[],cari=(x,z)=>{for(const s of simpul)if((s.x-x)**2+(s.z-z)**2<18*18)return s;const s={i:simpul.length,x,z,r:[]};simpul.push(s);return s};
  const pjg=J.map(j=>{const c=[0];for(let i=1;i<j.P.length;i++)c.push(c[i-1]+Math.hypot(j.P[i][0]-j.P[i-1][0],j.P[i][1]-j.P[i-1][1]));return c}),semu=(x,z)=>(x-SMG[0])**2+(z-SMG[1])**2<120*120;
  {const kotak=J.map(j=>{const b=[1e9,1e9,-1e9,-1e9];for(const p of j.P){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1])}return b});
   for(let a=0;a<J.length;a++)for(let b=a+1;b<J.length;b++){if(kotak[a][0]>kotak[b][2]+2||kotak[b][0]>kotak[a][2]+2||kotak[a][1]>kotak[b][3]+2||kotak[b][1]>kotak[a][3]+2)continue;const A=J[a].P,B=J[b].P;for(let s=0;s<A.length-1;s++)for(let t=0;t<B.length-1;t++){const r=potong(A[s],A[s+1],B[t],B[t+1]);if(r){const x=A[s][0]+(A[s+1][0]-A[s][0])*r[0],z=A[s][1]+(A[s+1][1]-A[s][1])*r[0];if(semu(x,z))continue;const S=cari(x,z);cut[a].push([pjg[a][s]+r[0]*(pjg[a][s+1]-pjg[a][s]),S]);cut[b].push([pjg[b][t]+r[1]*(pjg[b][t+1]-pjg[b][t]),S])}}
     /* ujung yang menempel */for(const[p,q,P,Q]of[[a,b,A,B],[b,a,B,A]])for(const u of[0,P.length-1]){const e=P[u];for(let t=0;t<Q.length-1;t++){const d=dekatSeg(e[0],e[1],Q[t],Q[t+1]);if(d[0]<.6){const S=cari(d[2],d[3]);cut[p].push([pjg[p][u],S]);cut[q].push([pjg[q][t]+d[1]*(pjg[q][t+1]-pjg[q][t]),S]);break}}}}}
  const ruas=[];const tambah=(a,b,P,k,n,o={})=>{const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const K_=KELAS[k],r={i:ruas.length,a:a.i,b:b.i,P,s,L:s[s.length-1],k:K_.d||k,n,K:K_,t0:0,t1:0,...o};if(K_.satu)r.arah=1;ruas.push(r);a.r.push([r.i,0]);b.r.push([r.i,1]);return r};
  const ambil=(j,c,d0,d1)=>{const o=[],at=d=>{let i=0;while(i<c.length-2&&c[i+1]<d)i++;const t=(d-c[i])/(c[i+1]-c[i]||1),a=j.P[i],b=j.P[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};o.push(at(d0));for(let i=0;i<c.length;i++)if(c[i]>d0+.5&&c[i]<d1-.5)o.push(j.P[i]);o.push(at(d1));return o};
  J.forEach((j,i)=>{const L=pjg[i][pjg[i].length-1];let C=cut[i].slice();const e0=j.P[0],e1=j.P[j.P.length-1],tutup=Math.hypot(e0[0]-e1[0],e0[1]-e1[1])<1;C.sort((a,b)=>a[0]-b[0]);C=C.filter((c,k)=>!k||c[1]!==C[k-1][1]);if(tutup){if(C.length<2)return;for(let k=0;k<C.length-1;k++)tambah(C[k][1],C[k+1][1],ambil(j,pjg[i],C[k][0],C[k+1][0]),j.k,j.n);const l=C[C.length-1],f=C[0];if(l[1]!==f[1])tambah(l[1],f[1],[...ambil(j,pjg[i],l[0],L).slice(0,-1),...ambil(j,pjg[i],0,f[0])],j.k,j.n);return}
    if(!C.length||C[0][0]>24)C.unshift([0,cari(...e0)]);if(C[C.length-1][0]<L-24)C.push([L,cari(...e1)]);for(let k=0;k<C.length-1;k++)if(C[k][1]!==C[k+1][1]&&C[k+1][0]-C[k][0]>6){const P=ambil(j,pjg[i],C[k][0],C[k+1][0]),m=P.length>2?P[P.length>>1]:[(P[0][0]+P[P.length-1][0])/2,(P[0][1]+P[P.length-1][1])/2];if(!BUNDAR.some(b=>{const c=W(b[1],b[2]);return Math.hypot(m[0]-c[0],m[1]-c[1])<b[3]*.9}))tambah(C[k][1],C[k+1][1],P,j.k,j.n)}});
  for(const r of ruas){const a=simpul[r.a],b=simpul[r.b];r.P[0]=[a.x,a.z];r.P[r.P.length-1]=[b.x,b.z]}
  /* titik tiap ~10 m supaya lengkung, tinggi, dan warna halus */
  const rapat=r=>{const o=[],y=[];for(let i=0;i<r.P.length-1;i++){const a=r.P[i],b=r.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/10));for(let k=0;k<n;k++){o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);if(r.y)y.push(r.y[i]+(r.y[i+1]-r.y[i])*k/n)}}o.push(r.P[r.P.length-1]);if(r.y)y.push(r.y[r.y.length-1]);r.P=o;const s=[0];for(let i=1;i<o.length;i++)s.push(s[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));r.s=s;r.L=s[s.length-1];r.y=r.y?y:null};ruas.forEach(rapat);
  /* ---- Simpang Semanggi: Gatot Subroto naik jembatan, empat daun, empat jalan luar, dua ramp Simpang Susun, semua satu arah ---- */
  {const lw=n=>ruas.filter(r=>r.n===n).map(r=>{let b=[1e9];for(let i=0;i<r.P.length-1;i++){const d=dekatSeg(SMG[0],SMG[1],r.P[i],r.P[i+1]);if(d[0]<b[0])b=[d[0],i,d[1],r]}return b}).sort((a,b)=>a[0]-b[0])[0],G_=lw('Jl. Gatot Subroto')[3],S_=lw('Jl. Jend. Sudirman')[3],TB=6.6;
    const dari=(r)=>{const m=[];let k=0,b=1e9;r.P.forEach((p,i)=>{const d=Math.hypot(p[0]-SMG[0],p[1]-SMG[1]);if(d<b){b=d;k=i}});return k};const kg=dari(G_),ks=dari(S_);G_.y=G_.P.map((p,i)=>{const d=Math.abs(G_.s[i]-G_.s[kg]),t=jepit((215-d)/105,0,1);return TB*t*t*(3-2*t)});
    const at=(r,d)=>{let i=0;while(i<r.s.length-2&&r.s[i+1]<d)i++;const t=(d-r.s[i])/(r.s[i+1]-r.s[i]);const a=r.P[i],b=r.P[i+1];return{p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],y:r.y?r.y[i]+(r.y[i+1]-r.y[i])*t:0,d}};
    const pecah={g:[],s:[]},titik=(w,off)=>{const r=w==='g'?G_:S_,k=w==='g'?kg:ks,q=at(r,r.s[k]+off),S={i:simpul.length,x:q.p[0],z:q.p[1],r:[],gabung:1,y:q.y};simpul.push(S);pecah[w].push([q.d,S]);return S};
    const u=(r,k)=>{const a=r.P[k-1],b=r.P[k+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},ug=u(G_,kg),us=u(S_,ks),C=[SMG[0],SMG[1]];C[0]=S_.P[ks][0];C[1]=S_.P[ks][1];const loc=(s,g)=>[C[0]+us[0]*s+ug[0]*g,C[1]+us[1]*s+ug[1]*g],hG=g=>{const t=jepit((215-Math.abs(g))/105,0,1);return TB*t*t*(3-2*t)};
    const bez=(P,n=26)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,m=1-t;o.push([m*m*m*P[0][0]+3*m*m*t*P[1][0]+3*m*t*t*P[2][0]+t*t*t*P[3][0],m*m*m*P[0][1]+3*m*m*t*P[1][1]+3*m*t*t*P[2][1]+t*t*t*P[3][1]])}return o};
    const ram=[];const jl=(A,B,P,y,n)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1];ram.push([A,B,P,P.map((_,i)=>y(L[i]/T)),n])},hal=t=>{t=jepit(t,0,1);return t*t*(3-2*t)};
    /* Bentuk, arah, dan letak jalur mengikuti Simpang Semanggi yang sebenarnya (data OpenStreetMap, ODbL).
       Koordinat [s,g] meter dari titik silang: s ke arah Bundaran HI, g ke arah Cawang. Hanya lebar badan jalan utama yang dirapatkan. */
    /* di dekat jalan utama titik mengikuti lengkung jalan itu, di tengah mengikuti garis lurus */const ikut=(r,k,u,d,l)=>{const D=jepit(r.s[k]+d,0,r.L),a=at(r,jepit(D-9,0,r.L)).p,b=at(r,jepit(D+9,0,r.L)).p,q=at(r,D).p,m=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let x=-(b[1]-a[1])/m,z=(b[0]-a[0])/m;if(x*u[0]+z*u[1]<0){x=-x;z=-z}return[q[0]+x*l,q[1]+z*l]},locL=(s,g)=>{const l=loc(s,g),h_=t=>{t=jepit(t,0,1);return t*t*(3-2*t)};let a=h_(1-(Math.abs(g)-14)/80)*h_((Math.abs(s)-20)/60),b=h_(1-(Math.abs(s)-14)/80)*h_((Math.abs(g)-20)/60);const j=Math.max(1,a+b);a/=j;b/=j;const p=ikut(S_,ks,ug,s,g),q=ikut(G_,kg,us,g,s);return[l[0]*(1-a-b)+p[0]*a+q[0]*b,l[1]*(1-a-b)+p[1]*a+q[1]*b]};
    const sm=v=>v>17?v-7:v<-31?v+21:(v+7)*10/24,gm=v=>v+1,lengkung=P=>{/* kurva mulus melewati semua titik, tiap ~8 m */const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],L=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.max(1,Math.round(L/8)),ta=Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1]))||1,tb=Math.sqrt(L)||1,tc=Math.sqrt(Math.hypot(d[0]-c[0],d[1]-c[1]))||1;for(let k=0;k<n;k++){const t=k/n,q=[0,1].map(e=>{const m1=tb*((b[e]-a[e])/ta-(c[e]-a[e])/(ta+tb)+(c[e]-b[e])/tb),m2=tb*((c[e]-b[e])/tb-(d[e]-b[e])/(tb+tc)+(d[e]-c[e])/tc),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[e]+(t3-2*t2+t)*m1+(3*t2-2*t3)*c[e]+(t3-t2)*m2});o.push(q)}}o.push(P[P.length-1]);return o};
    const naik=10,RAMP=[
     ['Daun Semanggi','SLIPI','s','g',[[-38,9],[-60,12],[-81,18],[-101,30],[-113,48],[-117,64],[-114,83],[-103,100],[-86,110],[-61,110],[-46,99],[-36,82],[-31,60]]],
     ['Daun Semanggi','BLOK M','g','s',[[17,54],[24,77],[33,97],[44,107],[57,113],[71,114],[92,105],[106,83],[108,69],[101,43],[87,25],[63,13],[28,9]]],
     ['Daun Semanggi','CAWANG','s','g',[[48,-11],[71,-16],[96,-29],[109,-47],[112,-65],[105,-90],[92,-104],[73,-113],[54,-113],[38,-105],[23,-84],[17,-60]]],
     ['Daun Semanggi','BUNDARAN HI','g','s',[[-31,-66],[-37,-84],[-52,-108],[-71,-117],[-97,-113],[-111,-99],[-119,-79],[-119,-62],[-110,-41],[-88,-22],[-70,-14],[-52,-11]]],
     ['Jalur Luar Semanggi','CAWANG','s','g',[[335,9],[282,13],[245,22],[212,45],[163,81],[104,127],[74,150],[44,175],[27,202],[17,234]]],
     ['Jalur Luar Semanggi','BLOK M','g','s',[[-31,266],[-50,216],[-68,186],[-90,160],[-126,129],[-162,97],[-203,64],[-246,41],[-300,19],[-350,9]]],
     ['Jalur Luar Semanggi','SLIPI','s','g',[[-342,-11],[-292,-20],[-249,-34],[-193,-72],[-158,-96],[-115,-128],[-68,-160],[-49,-185],[-38,-208],[-31,-236]]],
     ['Jalur Luar Semanggi','BUNDARAN HI','g','s',[[17,-264],[33,-220],[52,-188],[76,-160],[104,-135],[135,-111],[185,-72],[238,-40],[292,-21],[348,-11]]],
     ['Simpang Susun Semanggi','BLOK M','g','s',[[17,-222],[31,-192],[55,-150],[97,-112],[125,-85],[143,-52],[149,-15],[149,10],[143,40],[128,75],[102,110],[72,136],[51,146],[23,157],[-6,161],[-26,162],[-44,161],[-61,154],[-86,139],[-113,116],[-163,74],[-198,44],[-232,24],[-285,9]]],
     ['Simpang Susun Semanggi','BUNDARAN HI','g','s',[[-31,221],[-54,167],[-77,139],[-103,115],[-119,96],[-136,71],[-149,41],[-157,-3],[-152,-47],[-134,-91],[-116,-117],[-99,-133],[-76,-148],[-53,-159],[-29,-165],[-4,-168],[21,-167],[41,-161],[64,-150],[78,-140],[125,-100],[175,-57],[212,-33],[250,-19],[290,-11]]]];
    for(const[n,tujuan,w0,w1,Q]of RAMP){const L=lengkung(Q.map(([a,b])=>[sm(a),gm(b)])),e=L[L.length-1],A=titik(w0,w0==='s'?L[0][0]:L[0][1]),B=titik(w1,w1==='s'?e[0]:e[1]),y0=w0==='g'?hG(L[0][1]):0,y1=w1==='g'?hG(e[1]):0,susun=/Susun/.test(n);let T=0;for(let i=1;i<L.length;i++)T+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
      jl(A,B,L.map(q=>locL(...q)),t=>susun?naik*Math.min(hal((t*T-45)/160),hal((T-t*T-14)/215)):y0+(y1-y0)*hal((t-.06)/.82),n);ram[ram.length-1].push(tujuan)}
    for(const[w,r]of[['g',G_],['s',S_]]){const C=pecah[w].sort((a,b)=>a[0]-b[0]),a=simpul[r.a],b=simpul[r.b];ruas[r.i]=null;for(const s of[a,b])s.r=s.r.filter(q=>q[0]!==r.i);const T=[[0,a],...C,[r.L,b]];for(let k=0;k<T.length-1;k++){const P=[],y=[];const p0=at(r,T[k][0]),p1=at(r,T[k+1][0]);P.push(p0.p);y.push(p0.y);r.P.forEach((p,i)=>{if(r.s[i]>T[k][0]+1.5&&r.s[i]<T[k+1][0]-1.5){P.push(p);y.push(r.y?r.y[i]:0)}});P.push(p1.p);y.push(p1.y);tambah(T[k][1],T[k+1][1],P,'a',r.n,{y,lapang:1})}}
    for(const[A,B,P,y,n,tujuan]of ram)tambah(A,B,P,'r',n,{y,lapang:1,arah:1,tujuan})}
  const R=ruas.filter(Boolean),peta=new Map();R.forEach((r,i)=>{peta.set(r.i,i);r.i=i});for(const s of simpul)s.r=s.r.filter(q=>peta.has(q[0])).map(q=>[peta.get(q[0]),q[1]]);
  for(const r of R)if(r.lapang){r.s=[0];for(let i=1;i<r.P.length;i++)r.s.push(r.s[i-1]+Math.hypot(r.P[i][0]-r.P[i-1][0],r.P[i][1]-r.P[i-1][1]));r.L=r.s[r.s.length-1]}
  /* ---- pangkas ujung ruas di persimpangan, hitung sudut-sudutnya ---- */
  const arah=(r,u)=>{const P=r.P,n=P.length;let i=1;if(u){const e=P[n-1];while(i<n-1&&Math.hypot(P[n-1-i][0]-e[0],P[n-1-i][1]-e[1])<14)i++;const q=P[n-1-i],l=Math.hypot(q[0]-e[0],q[1]-e[1]);return[(q[0]-e[0])/l,(q[1]-e[1])/l]}const e=P[0];while(i<n-1&&Math.hypot(P[i][0]-e[0],P[i][1]-e[1])<14)i++;const q=P[i],l=Math.hypot(q[0]-e[0],q[1]-e[1]);return[(q[0]-e[0])/l,(q[1]-e[1])/l]};
  for(const s of simpul){if(!s.r.length)continue;s.c=s.r.map(([i,u])=>{const r=R[i],d=arah(r,u);return{r,u,d,w:Math.atan2(d[1],d[0]),h:r.K.h,t:0}}).sort((a,b)=>a.w-b.w);s.besar=s.c.reduce((m,c)=>Math.max(m,c.h),0);if(s.gabung)continue;const n=s.c.length;
    if(n===2&&s.c[0].r.k===s.c[1].r.k&&s.c[0].d[0]*s.c[1].d[0]+s.c[0].d[1]*s.c[1].d[1]<-.94){s.sambung=1;continue}
    for(let i=0;i<n;i++){const a=s.c[i],b=s.c[(i+1)%n];let th=b.w-a.w;if(i===n-1)th+=2*PI;if(n===1)continue;a.th=th;if(th<PI-.12){const sn=Math.max(.3,Math.sin(th)),cs=Math.cos(th),g=Math.min(7,3+Math.min(a.h,b.h)*.5);a.t=Math.max(a.t,(b.h+a.h*cs)/sn+g);b.t=Math.max(b.t,(a.h+b.h*cs)/sn+g)}}
    for(const c of s.c){c.t=jepit(c.t,n===1?0:Math.min(6,s.besar),Math.min(46,c.r.L*.45));if(c.u)c.r.t1=c.t;else c.r.t0=c.t}
    /* lampu merah hanya di pertemuan jalan besar */s.lampu=s.c.filter(c=>c.h>=7||c.r.arah&&c.h>6).length>=3&&!GB.BUNDAR.some(b=>{const q=W(b[1],b[2]);return Math.hypot(s.x-q[0],s.z-q[1])<60})&&!dalam([...HI,90],s.x,s.z)&&!dalam([...SNY,80],s.x,s.z)&&!dalam([...GBK,190],s.x,s.z)&&!(BR&&BR.tanpaLampu(s.x,s.z))?1:0;if(s.lampu){/* kelompok fase: arah yang berhadapan menyala bersama */s.c.forEach(c=>{const m=((c.w-s.c[0].w)%PI+PI)%PI;c.f=m<PI/4||m>PI*3/4?0:1});s.geser=(s.i*7.3)%24}}
  /* ---- kisi pencarian ruas ---- */
  const KS=32,kis=new Map(),kk=(x,z)=>Math.floor(x/KS)*8192+Math.floor(z/KS);
  for(const r of R)for(let i=0;i<r.P.length-1;i++){const a=r.P[i],b=r.P[i+1],m=r.K.h+r.K.t+2;for(let x=Math.floor((Math.min(a[0],b[0])-m)/KS);x<=Math.floor((Math.max(a[0],b[0])+m)/KS);x++)for(let z=Math.floor((Math.min(a[1],b[1])-m)/KS);z<=Math.floor((Math.max(a[1],b[1])+m)/KS);z++){const k=x*8192+z;(kis.get(k)||kis.set(k,[]).get(k)).push(r,i)}}
  /* permukaan di suatu titik: ruas teratas yang masih bisa dicapai dari ketinggian y */
  const HSL={};function permukaan(x,z,y=0,o=HSL){o.r=null;o.h=0;o.lat=0;o.d=0;o.jenis=0;o.dinding=0;const L=kis.get(kk(x,z));if(!L)return o;let pilihan=-1;for(let n=0;n<L.length;n+=2){const r=L[n],i=L[n+1],a=r.P[i],b=r.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=r.s[i+1]-r.s[i],t0=((x-a[0])*dx+(z-a[1])*dz)/(l*l);if(t0<-.12||t0>1.12)continue;const t=t0<0?0:t0>1?1:t0,lat=((z-a[1])*dx-(x-a[0])*dz)/l,A=Math.abs(lat),K=r.K;if(A>K.h+K.t)continue;const h=r.y?r.y[i]+(r.y[i+1]-r.y[i])*t:0;if(h>y+1.3){if(h<4.1&&A<K.h+.3)o.dinding=1;continue}if(h<.05&&A>K.h){if(pilihan<.1){pilihan=.1;o.r=r;o.i=i;o.t=t;o.lat=lat;o.h=r.lapang?0:.16;o.d=r.s[i]+l*t;o.jenis=r.lapang?0:1}continue}if(A>K.h)continue;const nilai=1+h*10+K.h*.01-A*.001;if(nilai>pilihan){pilihan=nilai;o.r=r;o.i=i;o.t=t;o.lat=lat;o.h=h;o.d=r.s[i]+l*t;o.jenis=2;o.dx=dx/l;o.dz=dz/l}}return o}
  function dekat(x,z,maks=200,saring){let b=maks,o=null;for(let q=0;q<=Math.ceil(maks/KS);q++){for(let i=-q;i<=q;i++)for(let k=-q;k<=q;k++){if(Math.max(Math.abs(i),Math.abs(k))!==q)continue;const L=kis.get(kk(x+i*KS,z+k*KS));if(L)for(let n=0;n<L.length;n+=2){const r=L[n],j=L[n+1];if(saring&&!saring(r))continue;const d=dekatSeg(x,z,r.P[j],r.P[j+1]);if(d[0]<b){b=d[0];o={r,i:j,t:d[1],x:d[2],z:d[3],d:r.s[j]+d[1]*(r.s[j+1]-r.s[j]),j:d[0]}}}}if(o&&b<(q-1)*KS)break}return o}
  /* arah halus di tiap titik, disamakan di sambungan jalan yang sama */for(const r of R){const n=r.P.length;r.T=r.P.map((_,i)=>{const a=r.P[Math.max(0,i-1)],b=r.P[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]})}
  for(const s of simpul){if(!s.sambung&&!s.gabung)continue;const L=s.r.filter(q=>R[q[0]].k!=='r');if(L.length!==2)continue;const[A,B]=L.map(([i,u])=>({r:R[i],u,k:u?R[i].P.length-1:0})),ta=A.r.T[A.k],tb=B.r.T[B.k],g=A.u===B.u?-1:1,x=ta[0]+tb[0]*g,z=ta[1]+tb[1]*g,l=Math.hypot(x,z)||1;A.r.T[A.k]=[x/l,z/l];B.r.T[B.k]=[x/l*g,z/l*g]}
  const pada=(r,d,lat=0,o={})=>{const s=r.s;let a=0,b=s.length-2;while(a<b){const m=(a+b+1)>>1;if(s[m]<=d)a=m;else b=m-1}const p=r.P[a],q=r.P[a+1],l=s[a+1]-s[a]||1,t=jepit((d-s[a])/l,0,1),T0=r.T[a],T1=r.T[a+1];let dx=T0[0]+(T1[0]-T0[0])*t,dz=T0[1]+(T1[1]-T0[1])*t;const e=Math.hypot(dx,dz)||1;dx/=e;dz/=e;o.x=p[0]+(q[0]-p[0])*t-dz*lat;o.z=p[1]+(q[1]-p[1])*t+dx*lat;o.dx=dx;o.dz=dz;o.y=r.y?r.y[a]+(r.y[a+1]-r.y[a])*t:0;return o};
  /* rute tercepat (A*) dari posisi ke tujuan; hasil: titik-titik dan jaraknya */
  function rute(ax,az,bx,bz,arahKu){const A=dekat(ax,az,500,r=>r.k!=='g'),B=dekat(bx,bz,500,r=>r.k!=='g');if(!A||!B)return null;const laju={a:1,k:.84,l:.55,g:.3,r:.8,p:.6};const biaya=(r,d)=>d/laju[r.k]*(r.tutup?25:1)*(BR?BR.bobot(r):1);if(A.r===B.r&&!(A.r.arah&&A.d>B.d)){const o=[[A.x,A.z]];const a=Math.min(A.d,B.d),b=Math.max(A.d,B.d),m=[];r_(A.r,a,b,m);if(A.d>B.d)m.reverse();return selesai([...o,...m,[B.x,B.z]],[A.r])}
    /* keadaan = ruas*2+arah (0 menuju b, 1 menuju a) */
    const N=R.length*2,g=new Float64Array(N).fill(1e18),dr=new Int32Array(N).fill(-1),vs=new Uint8Array(N),H=[],uj=q=>q&1?R[q>>1].a:R[q>>1].b,h=i=>Math.hypot(simpul[i].x-bx,simpul[i].z-bz),dorong=(q,c,p)=>{if(c>=g[q])return;g[q]=c;dr[q]=p;H.push([c+h(uj(q)),q]);let k=H.length-1;while(k){const p=(k-1)>>1;if(H[p][0]<=H[k][0])break;[H[p],H[k]]=[H[k],H[p]];k=p}},ambil=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let k=0;for(;;){let c=2*k+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=H[k][0])break;[H[c],H[k]]=[H[k],H[c]];k=c}}return t};
    const sudut=(S,e,u)=>S.c.find(c=>c.r.i===e&&c.u===u),boleh=(S,e,u,e2,u2)=>{if(!S.gabung)return true;const p=sudut(S,e,u).d,q=sudut(S,e2,u2).d;return p[0]*q[0]+p[1]*q[1]<.2};
    let p0=0,p1=0;if(arahKu){const s=A.r,q=pada(s,A.d);const c=q.dx*arahKu[0]+q.dz*arahKu[1];if(c>.3)p0=140;else if(c<-.3)p1=140}if(!A.r.arah)dorong(A.r.i*2+1,biaya(A.r,A.d)+p0,-1);dorong(A.r.i*2,biaya(A.r,A.r.L-A.d)+p1,-1);let akhir=-1,masuk=0,best=1e18;while(H.length){const[f,q]=ambil();if(vs[q])continue;vs[q]=1;if(f>best)break;const e=q>>1,i=uj(q),S=simpul[i],u=q&1?0:1;if(e!==B.r.i){if(i===B.r.a&&boleh(S,e,u,B.r.i,0)){const c=g[q]+biaya(B.r,B.d);if(c<best){best=c;akhir=q;masuk=0}}if(i===B.r.b&&!B.r.arah&&boleh(S,e,u,B.r.i,1)){const c=g[q]+biaya(B.r,B.r.L-B.d);if(c<best){best=c;akhir=q;masuk=1}}}for(const[e2,u2]of S.r){const r=R[e2];if(e2===e||r.k==='g'||u2&&r.arah||!boleh(S,e,u,e2,u2))continue;dorong(e2*2+u2,g[q]+biaya(r,r.L)+(S.lampu?25:0),q)}}
    if(akhir<0)return null;const rs=[B.r],ek=[];r_(B.r,masuk?B.d:0,masuk?B.r.L:B.d,ek);if(!masuk)ek.reverse();/* dari tujuan mundur */const o=[[B.x,B.z],...ek];let q=akhir;while(dr[q]>=0){const r=R[q>>1],m=r.P.slice();rs.push(r);o.push(...(q&1?m:m.reverse()));q=dr[q]}const aw=[];r_(A.r,q&1?0:A.d,q&1?A.d:A.r.L,aw);if(!(q&1))aw.reverse();o.push(...aw,[A.x,A.z]);rs.push(A.r);return selesai(o.reverse(),rs.reverse())}
  const r_=(r,d0,d1,o)=>{for(let i=0;i<r.P.length;i++)if(r.s[i]>d0+.5&&r.s[i]<d1-.5)o.push(r.P[i])};
  const selesai=(P,rs)=>{const o=[P[0]];for(const p of P){const l=o[o.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>1.2)o.push(p)}const s=[0];for(let i=1;i<o.length;i++)s.push(s[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));return{P:o,s,L:s[s.length-1],r:rs}};
  return{ruas:R,simpul,kali,TAMAN,KOSONG,KELAS,permukaan,dekat,pada,rute,dalam,dalamPoli,WIL,GB,dekatSeg,W,GBK,MONAS,SMG,HI,SNY,B:[tepiX[0],tepiZ[0]-262/* Gunung Sahari dan Bungur */,tepiX[1],tepiZ[1]],J,BR}}
G.PETA={bangun,W,PX};if(typeof module!=='undefined')module.exports=G.PETA;
})(typeof window!=='undefined'?window:globalThis);
