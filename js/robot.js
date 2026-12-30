/* Raksa Nusa: robot putih, biru tua, dan emas dengan senapan, perisai, dan sayap bilah. Dipanggil dari js/raksasa.js.
   Semua potongan kaku dan tiap potongan hanya berputar di sendinya. Aturan geraknya:
   - telapak yang menapak dikunci di tanah; kalau badan bergeser atau berputar terlalu jauh, kakinya melangkah
   - badan, lengan, rok pelat, dan sayap bergerak lewat pegas teredam, jadi ada bobot dan sisa ayunan
   - condong badan dan panjang api pendorong dihitung dari gaya yang dibutuhkan
   Satuan badan: tinggi robot sekitar 1,9; waktu badan = waktu nyata dibagi akar skala. */
window.ROBOT=function(T,TB,alat){'use strict';const{Kulit,pelat,gunungan,SK}=alat;
/* ================= SETELAN ================= */
const PEGAS={badan:[17,.72],pukul:[46,.9],lutut:[13,.5],rok:[11,.35],sayap:[8,.42]};/* kekakuan (rad/dtk badan), redaman */
const TAPAK={geser:.1,putar:.42,lama:.2,angkat:.075,lepas:.5};/* kapan kaki melangkah saat berdiri */
const PUTIH='#e6eaf0',BIRU='#27356f',BIRU2='#3a4c92',EMAS='#d9952c',GELAP='#24272d',BAJA='#5d636c',NYALA='#4fd2ff';
/* =========================================== */
const PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),jepit=(v,a,b)=>v<a?a:v>b?b:v,hal=t=>{t=jepit(t,0,1);return t*t*(3-2*t)},campur=(a,b,t)=>a+(b-a)*t,sudut=a=>Math.atan2(Math.sin(a),Math.cos(a));
const{NM,POSE,I:{N,PG,PR,DR,KR,TK,TN,SK:SI,SN,FK,FN,LK,LN}}=TB,IX=n=>NM.indexOf(n),set=(p,i,x,y,z)=>{p[i]=x;p[i+1]=y;p[i+2]=z};
/* letak sendi: kaki panjang, bahu lebar, lengan lurus ke bawah */
const J={Pelvis:[0,.98,0],Spine1:[0,1.12,-.005],Spine2:[0,1.27,-.01],Neck:[0,1.545,-.01],Head:[0,1.6,.0]};
for(const[S,s]of[['L',1],['R',-1]])Object.assign(J,{[S+'_UpperArm']:[s*.262,1.462,-.02],[S+'_Forearm']:[s*.288,1.192,-.03],[S+'_Hand']:[s*.3,.946,-.005],[S+'_Thigh']:[s*.105,.98,0],[S+'_Calf']:[s*.115,.566,.012],[S+'_Foot']:[s*.12,.136,-.022],[S+'_Toe0']:[s*.12,.045,.098]});
TB.rangka('robot',J);
/* sendi tambahan: rok pelat, bahu, lutut, manset, senapan, perisai, sayap */
const E0=NM.length,ROK=E0,BAHU=E0+6,LUT=E0+8,MAN=E0+10,BDL=E0+12,PRS=E0+13,SYP=E0+14,NE=22,RS=[];
for(const s of[1,-1])RS.push(V(s*.085,1.03,.115));for(const s of[1,-1])RS.push(V(s*.185,1.02,0));for(const s of[1,-1])RS.push(V(s*.08,1.03,-.115));
for(const s of[1,-1])RS.push(V(s*.262,1.462,-.02));for(const s of[1,-1])RS.push(V(s*.115,.566,.012));for(const s of[1,-1])RS.push(V(s*.12,.136,-.022));RS.push(V(-.3,.885,.01),V(.4,1.06,.0));
const AKAR=[[.13,1.5,-.235],[.07,1.52,-.25],[.13,1.4,-.235],[.1,1.33,-.24]];for(const s of[1,-1])for(const a of AKAR)RS.push(V(s*a[0],a[1],a[2]));
/* sudut tiap bilah dari tegak: berdiri, terbang; lalu sapuan ke belakang */
const BUKA=[[.98,1.2],[.36,.66],[1.92,1.74],[2.62,2.3]];

/* ---------- bentuk ---------- */
const poli=(P,d,s=1,b=.007)=>{const q=new T.Shape();P.forEach((p,i)=>i?q.lineTo(p[0]*s,p[1]):q.moveTo(p[0]*s,p[1]));q.closePath();return new T.ExtrudeGeometry(q,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:1}).translate(0,0,-d/2+b)};
function bentuk(k,n){const M=(g,b,w,x,y,z,rx=0,ry=0,rz=0,K=k)=>K.taruh(b,g,w,x,y,z,1,1,1,rx,ry,rz);
 const kot=(b,w,s,x,y,z,a,h,d,tp=1,rx=0,ry=0,rz=0)=>M(pelat(a,h,d,tp),b,w,x*s,y,z,rx,ry*s,rz*s),
 dpn=(b,w,s,P,d,x,y,z,rx=0,ry=0,rz=0,bv)=>M(poli(P,d,s,bv),b,w,x*s,y,z,rx,ry*s,rz*s),/* poligon tampak depan */
 smp=(b,w,s,P,d,x,y,z,rx=0,ry=0,rz=0)=>M(poli(P,d).rotateY(-PI/2),b,w,x*s,y,z,rx,ry*s,rz*s),/* poligon tampak samping: [z,y] */
 bul=(b,w,x,y,z,r,l,rx=0,rz=0,r2=r)=>M(new T.CylinderGeometry(r,r2,l,18),b,w,x,y,z,rx,0,rz),
 nyl=(b,s,x,y,z,a,h,d,rx=0,ry=0,rz=0,w=NYALA)=>M(pelat(a,h,d,1),b,w,x*s,y,z,rx,ry*s,rz*s,n),
 celah=(b,s,x,y,z,a,h,rx,ry,rz,isi)=>{/* lubang udara berbingkai emas */const e=new T.Euler(rx,ry*s,rz*s),m=V(0,0,.006).applyEuler(e);kot(b,EMAS,s,x,y,z,a,h,.022,1,rx,ry,rz);const X=x*s+m.x,Y=y+m.y,Z=z+m.z;if(isi)M(pelat(a*.74,h*.5,.02,1),b,NYALA,X,Y,Z,rx,ry*s,rz*s,n);else M(pelat(a*.76,h*.56,.02,1),b,GELAP,X,Y,Z,rx,ry*s,rz*s)};
 /* === kepala === */
 {const b='Head',y=1.6,o=1;bul('Neck',GELAP,0,1.565,-.005,.042,.1);kot(b,BAJA,o,0,y+.035,.0,.1,.07,.12);
  M(new T.SphereGeometry(1,18,12).scale(.07,.062,.088),b,PUTIH,0,y+.108,-.012);kot(b,PUTIH,o,0,y+.085,-.012,.136,.085,.165,.95);kot(b,GELAP,o,0,y+.072,.066,.112,.04,.03,1);
  /* topeng: pipi miring, dua celah napas, dagu biru */dpn(b,PUTIH,o,[[-.042,.05],[.042,.05],[.046,.02],[.02,-.03],[-.02,-.03],[-.046,.02]],.05,0,y+.022,.064,-.06);for(const u of[0,1])for(const s of[1,-1])kot(b,GELAP,s,.013,y+.03-u*.015,.09-u*.001,.016,.005,.008,1,0,.25,-.3);dpn(b,BIRU,o,[[-.017,.02],[.017,.02],[.01,-.02],[-.01,-.02]],.03,0,y-.008,.082,-.1);
  for(const s of[1,-1]){nyl(b,s,.027,y+.075,.081,.036,.012,.012,0,.3,.24);/* pelindung telinga dan sirip */kot(b,PUTIH,s,.076,y+.075,.006,.03,.085,.085,.85);kot(b,GELAP,s,.09,y+.082,.024,.012,.04,.028);kot(b,BAJA,s,.092,y+.05,.02,.01,.014,.03);smp(b,PUTIH,s,[[-.02,0],[.025,0],[-.07,.1],[-.085,.09]],.012,.09,y+.1,-.03,0,0,-.2);
   /* jamang: dua pasang bilah emas menyebar dari tengah dahi */dpn(b,EMAS,s,[[0,-.012],[.03,-.014],[.175,.115],[.15,.108],[.02,.026],[0,.016]],.016,.008,y+.112,.086,-.12,.42);dpn(b,EMAS,s,[[0,-.01],[.016,-.008],[.07,.15],[.055,.135],[0,.03]],.012,.008,y+.13,.082,-.2,.3)}
  /* gunungan kecil di dahi, ciri Raksa Nusa */M(gunungan(.05,.085,.016),b,BIRU2,0,y+.098,.082,-.18);M(gunungan(.026,.046,.008),b,NYALA,0,y+.112,.097,-.18,0,0,n);kot(b,PUTIH,o,0,y+.168,-.005,.03,.028,.13,.8)}
 /* === dada === */
 {const b='Spine2';kot(b,GELAP,1,0,1.4,-.02,.3,.27,.2,1.1);dpn(b,PUTIH,1,[[-.06,.035],[.06,.035],[.045,-.025],[.02,-.04],[-.02,-.04],[-.045,-.025]],.1,0,1.522,.075,-.35);
  for(const s of[1,-1]){dpn(b,BIRU,s,[[.02,.1],[.12,.112],[.205,.07],[.2,-.03],[.15,-.07],[.06,-.055],[.02,-.02]],.14,0,1.44,.062,-.12,.2);dpn(b,BIRU2,s,[[.03,.09],[.115,.1],[.11,.07],[.03,.06]],.05,0,1.452,.122,-.32,.2);
   celah(b,s,.118,1.412,.138,.115,.05,-.1,.3,.1,1);kot(b,EMAS,s,.09,1.555,.03,.085,.02,.13,.9,-.1,0,-.42);nyl(b,s,.112,1.532,.098,.02,.034,.02,-.35,.2,-.1);
   dpn(b,EMAS,s,[[.03,.05],[.13,.06],[.115,-.02],[.055,-.06]],.09,0,1.325,.075,-.05,.22);smp(b,PUTIH,s,[[-.07,.07],[.05,.08],[.06,-.04],[-.05,-.07]],.03,.165,1.36,0,0,0,.12);kot(b,BIRU,s,.1,1.54,-.09,.16,.05,.14,.8,0,0,-.2)}
  dpn(b,BIRU,1,[[-.062,.09],[.062,.09],[.072,.02],[.032,-.13],[-.032,-.13],[-.072,.02]],.09,0,1.36,.115,.04);dpn(b,BIRU2,1,[[-.03,-.02],[.03,-.02],[.018,-.095],[-.018,-.095]],.02,0,1.36,.165,.04);
  /* inti tenaga */dpn(b,EMAS,1,[[-.05,.045],[.05,.045],[.054,.0],[0,-.052],[-.054,0]],.03,0,1.402,.158,.04);M(poli([[-.037,.034],[.037,.034],[.04,.0],[0,-.038],[-.04,0]],.026,1,.01),b,NYALA,0,1.402,.168,.04,0,0,n)}
 /* === pinggang dan panggul === */
 for(let i=0;i<3;i++)kot('Spine1',i%2?GELAP:BAJA,1,0,1.1+i*.05,-.002,.17+i*.018,.046,.145+i*.006);bul('Spine1',GELAP,0,1.12,0,.06,.2,0,PI/2);kot('Pelvis',GELAP,1,0,1.0,0,.24,.1,.18,.9);kot('Pelvis',PUTIH,1,0,1.045,0,.2,.03,.19);
 {const b='Pelvis';dpn(b,EMAS,1,[[-.045,.04],[.045,.04],[.033,-.03],[-.033,-.03]],.05,0,1.045,.115,-.1);dpn(b,PUTIH,1,[[-.036,.06],[.036,.06],[.04,-.03],[.024,-.07],[-.024,-.07],[-.04,-.03]],.09,0,.952,.095);celah(b,1,0,.93,.141,.036,.062,0,0,0);kot(b,BAJA,1,0,.9,.02,.07,.06,.14,1.2);kot(b,PUTIH,1,0,.96,-.1,.07,.12,.06,.9)}
 for(const s of[1,-1]){const F=ROK+(s>0?0:1),Z=ROK+2+(s>0?0:1),B=ROK+4+(s>0?0:1);
  dpn(F,PUTIH,s,[[-.04,.0],[.07,.0],[.088,-.1],[.06,-.235],[.005,-.215],[-.045,-.1]],.034,.085,1.03,.125,-.1,.1);dpn(F,BIRU,s,[[-.042,.012],[.074,.012],[.086,-.07],[.03,-.055],[-.046,-.075]],.044,.085,1.03,.126,-.1,.1);nyl(F,s,.12,.99,.146,.034,.012,.02,-.1,.1,.2);celah(F,s,.105,.86,.156,.052,.02,-.1,.1,.5);
  smp(Z,PUTIH,s,[[-.055,.01],[.055,.01],[.07,-.1],[.035,-.25],[-.02,-.27],[-.065,-.12]],.036,.205,1.02,0,0,0,.1);smp(Z,BIRU,s,[[-.05,.02],[.05,.02],[.05,-.06],[0,-.09],[-.05,-.06]],.05,.208,1.02,0,0,0,.1);kot(Z,EMAS,s,.236,.905,0,.012,.085,.045,1,0,0,.1);nyl(Z,s,.241,.905,0,.012,.055,.02,0,0,.1);
  dpn(B,PUTIH,s,[[-.03,0],[.075,0],[.09,-.12],[.05,-.23],[-.02,-.19]],.032,.08,1.03,-.125,.12);dpn(B,BIRU,s,[[-.035,.012],[.078,.012],[.085,-.08],[-.03,-.06]],.042,.08,1.03,-.127,.12);
  /* === bahu berlapis === */const U=BAHU+(s>0?0:1),S=s>0?'L':'R';bul(S+'_UpperArm',GELAP,s*.235,1.462,-.02,.05,.13,0,PI/2);
  dpn(U,PUTIH,s,[[-.055,.075],[.05,.095],[.115,.05],[.125,-.045],[.085,-.115],[.0,-.09],[-.045,-.02]],.2,.285,1.475,-.015);dpn(U,PUTIH,s,[[-.04,.05],[.05,.07],[.09,.03],[.09,-.03],[.06,-.09],[0,-.07]],.235,.29,1.47,-.015);
  dpn(U,BIRU,s,[[-.07,.05],[.02,.085],[.15,.045],[.185,-.03],[.175,-.055],[.12,.0],[.02,.035],[-.06,.015]],.225,.29,1.515,-.02,0,0,-.05);dpn(U,BIRU2,s,[[-.02,.06],[.03,.075],[.12,.045],[.11,.02]],.24,.295,1.53,-.02);
  for(const u of[0,1])celah(U,s,.425+u*.02,1.52-u*.052,.05,.05,.036,0,.9,-.3);nyl(U,s,.31,1.476,.106,.06,.01,.014,0,0,.18);kot(U,EMAS,s,.335,1.428,.105,.05,.01,.012,1,0,0,.18);dpn(U,PUTIH,s,[[.0,.0],[.05,.01],[.045,-.12],[.03,-.13]],.09,.34,1.395,-.04,0,0,.12);
  /* === lengan === */const a=S+'_UpperArm',f=S+'_Forearm',h=S+'_Hand';kot(a,BAJA,s,.275,1.35,-.025,.07,.14,.08);kot(a,PUTIH,s,.277,1.32,-.025,.098,.13,.112,.92);kot(a,EMAS,s,.277,1.265,.032,.045,.012,.012);
  bul(a,GELAP,s*.288,1.192,-.03,.036,.112,0,PI/2);bul(f,BAJA,s*.288,1.192,-.03,.044,.07,0,PI/2);bul(f,GELAP,s*.288,1.192,-.03,.02,.125,0,PI/2);
  dpn(f,PUTIH,s,[[-.048,.065],[.048,.065],[.064,-.02],[.056,-.105],[-.052,-.105],[-.054,-.02]],.125,.293,1.09,-.02);smp(f,BIRU,s,[[-.05,.1],[.03,.075],[.05,-.03],[.03,-.09],[-.045,-.06]],.02,.352,1.09,-.022,0,0,.03);kot(f,PUTIH,s,.299,.985,-.008,.118,.04,.128);celah(f,s,.293,1.04,.044,.05,.018,-.06,0,0);kot(f,BIRU,s,.293,1.125,.044,.05,.05,.014,.8);
  bul(h,GELAP,s*.3,.952,-.005,.032,.04);kot(h,GELAP,s,.3,.905,.0,.062,.075,.085,1.05);for(let i=0;i<4;i++)kot(h,BAJA,s,.283,.905,-.03+i*.021,.05,.05,.017,1,0,0,0);kot(h,GELAP,s,.27,.92,.05,.03,.05,.03,1,0,0,.3);kot(h,PUTIH,s,.333,.918,.0,.014,.06,.08);
  /* === kaki === */const t=S+'_Thigh',c=S+'_Calf',m=S+'_Foot',o=S+'_Toe0',Lu=LUT+(s>0?0:1),Mn=MAN+(s>0?0:1);
  bul(t,GELAP,s*.105,.98,0,.058,.13,0,PI/2);kot(t,BAJA,s,.108,.86,0,.09,.2,.1);dpn(t,PUTIH,s,[[-.058,.14],[.062,.14],[.074,.02],[.058,-.12],[-.046,-.12],[-.062,.02]],.15,.11,.795,.002);kot(t,GELAP,s,.112,.79,.079,.004,.16,.004);kot(t,BIRU,s,.112,.7,.072,.06,.05,.02,.8);
  bul(t,BAJA,s*.115,.566,.012,.046,.09,0,PI/2);bul(c,GELAP,s*.115,.566,.012,.034,.156,0,PI/2);bul(c,BAJA,s*.115,.566,.012,.018,.168,0,PI/2);
  dpn(Lu,BIRU,s,[[-.05,.1],[-.03,.12],[-.02,.085],[.02,.085],[.03,.12],[.05,.1],[.056,0],[.035,-.05],[-.035,-.05],[-.056,0]],.045,.115,.575,.098,-.08);dpn(Lu,PUTIH,s,[[-.032,.07],[.032,.07],[.038,.0],[0,-.1],[-.038,0]],.03,.115,.57,.126,-.02);kot(Lu,EMAS,s,.115,.6,.143,.03,.012,.008);
  /* betis: melebar di tengah, pelat depan putih, sisi biru, sirip, pendorong */dpn(c,PUTIH,s,[[-.05,.12],[.055,.12],[.078,.03],[.062,-.14],[.05,-.19],[-.05,-.19],[-.058,-.14],[-.066,.03]],.13,.117,.385,-.002);dpn(c,PUTIH,s,[[-.036,.1],[.036,.1],[.044,.0],[.03,-.17],[-.03,-.17],[-.044,.0]],.05,.117,.39,.082,.07);celah(c,s,.117,.445,.112,.026,.06,.07,0,0);
  smp(c,BIRU,s,[[-.095,.1],[.03,.13],[.07,.03],[.04,-.09],[-.04,-.11],[-.1,-.02]],.032,.196,.41,-.01,0,0,.05);smp(c,BIRU,-s,[[-.08,.09],[.03,.11],[.05,.0],[.0,-.09],[-.08,-.04]],.02,-.05,.41,-.01);celah(c,s,.196,.4,.05,.03,.075,0,1.05,0);kot(c,BIRU,s,.117,.42,-.085,.12,.19,.06,.85);celah(c,s,.117,.45,-.118,.06,.03,0,PI,0);
  smp(c,PUTIH,s,[[-.03,.1],[.01,.08],[-.05,-.12],[-.1,-.2]],.014,.215,.4,-.07,0,-.25,.1);bul(c,EMAS,s*.215,.36,-.075,.036,.05,.25,0);bul(c,GELAP,s*.215,.325,-.084,.034,.05,.25,0,.038);M(new T.CylinderGeometry(.027,.027,.01,16),c,NYALA,s*.215,.299,-.091,.25,0,0,n);
  dpn(Mn,PUTIH,s,[[-.07,.045],[.07,.045],[.082,-.02],[.06,-.04],[-.055,-.04],[-.072,-.02]],.16,.12,.185,.0,.1);kot(Mn,BIRU,s,.12,.19,.084,.05,.04,.02,.8,.1);bul(m,GELAP,s*.12,.136,-.022,.04,.1,0,PI/2);
  smp(m,PUTIH,s,[[-.07,.1],[.0,.115],[.1,.035],[.1,-.02],[-.075,-.02]],.1,.12,.045,.0);smp(m,BIRU,s,[[-.115,.05],[-.06,.065],[-.05,-.02],[.09,-.02],[.09,-.045],[-.115,-.045]],.13,.12,.046,.0);kot(m,EMAS,s,.12,.1,.074,.045,.03,.016,.8,-.72);
  smp(o,BIRU,s,[[-.01,.035],[.03,.03],[.115,-.018],[.12,-.045],[-.01,-.045]],.126,.12,.046,.1);smp(o,PUTIH,s,[[-.005,.045],[.03,.036],[.07,.0],[-.005,.0]],.08,.12,.046,.1);kot(o,EMAS,s,.12,.058,.165,.04,.018,.02,.8,-.6)}
 /* === ransel === */
 {const b='Spine2';kot(b,BIRU,1,0,1.44,-.17,.2,.24,.11,.85);kot(b,PUTIH,1,0,1.49,-.222,.1,.14,.03,.8);kot(b,GELAP,1,0,1.36,-.2,.16,.1,.08);for(const s of[1,-1]){bul(b,GELAP,s*.11,1.455,-.235,.034,.15,PI/2);bul(b,EMAS,s*.055,1.3,-.215,.038,.03,.3);bul(b,GELAP,s*.055,1.27,-.224,.034,.05,.3,0,.042);M(new T.CylinderGeometry(.03,.03,.01,16),b,NYALA,s*.055,1.246,-.231,.3,0,0,n)}}
 /* === sayap: bilah utama, bilah dalam, dua bilah bawah === */
 [1,-1].forEach((s,j)=>{const w=(i,L,A,U,G,gl)=>{const b=SYP+j*4+i,r=RS[b-E0],D=(P,w,d,z=0,K=k)=>M(poli(P,d,s,.004),b,w,r.x,r.y,r.z+z,0,0,0,K);bul(b,GELAP,r.x,r.y,r.z,.03,.05,PI/2);D(A.map(p=>[p[0],p[1]*L]),PUTIH,.024);D(U.map(p=>[p[0],p[1]*L]),BIRU,.034);D(G.map(p=>[p[0],p[1]*L]),EMAS,.028);if(gl)D(gl.map(p=>[p[0],p[1]*L]),NYALA,.04,0,n)};
  w(0,.86,[[-.03,.0],[.05,.0],[.1,.3],[.075,.62],[.012,.93],[-.012,.88],[-.02,.3]],[[-.045,.05],[.03,.03],[.07,.16],[.05,.46],[-.005,.6],[-.03,.36]],[[.072,.8],[.036,.83],[-.006,.87],[.004,1]].map(p=>[p[0]*.9,p[1]]),[[.0,.3],[.014,.3],[.02,.46],[.006,.46]]);
  w(1,.5,[[-.028,.02],[.03,.02],[.045,.35],[.02,.9],[-.014,.86]],[[-.036,.05],[.036,.05],[.055,.4],[.03,.84],[-.022,.8]],[[.03,.82],[-.022,.78],[-.014,.96],[.014,1]],[[-.006,.3],[.01,.3],[.012,.56],[-.004,.56]]);
  w(2,.6,[[-.028,.0],[.04,.0],[.075,.36],[.02,.92],[-.012,.88]],[[-.036,.04],[.026,.04],[.045,.3],[.02,.56],[-.022,.5]],[[.034,.78],[-.01,.82],[-.006,.98],[.008,1]]);
  w(3,.66,[[-.026,.0],[.036,.0],[.06,.34],[.02,.93],[-.012,.88]],[[-.034,.04],[.03,.04],[.05,.4],[.012,.72],[-.022,.6]],[[.03,.8],[-.012,.82],[-.008,.98],[.008,1]])});
 /* === senapan: pangkal di genggaman, laras ke +z === */
 {const b=BDL,r=RS[BDL-E0],X=r.x,Y=r.y,Z=r.z;kot(b,GELAP,1,X,Y+.05,Z+.09,.05,.085,.36);kot(b,BAJA,1,X,Y+.1,Z+.08,.036,.03,.28);kot(b,GELAP,1,X,Y+.0,Z-.0,.034,.09,.045,1,-.25);kot(b,GELAP,1,X,Y-.03,Z+.12,.034,.12,.06,1,.12);kot(b,GELAP,1,X,Y+.05,Z-.16,.04,.08,.16);kot(b,BAJA,1,X,Y+.045,Z-.25,.044,.1,.025);kot(b,GELAP,1,X,Y+.135,Z+.05,.03,.035,.14);kot(b,GELAP,1,X,Y+.055,Z+.36,.056,.07,.2,1);bul(b,BAJA,X,Y+.055,Z+.52,.014,.18,PI/2);bul(b,GELAP,X,Y+.055,Z+.6,.021,.075,PI/2);
  for(const s of[1,-1]){nyl(b,1,X+s*.027,Y+.06,Z+.34,.006,.02,.12);nyl(b,1,X+s*.025,Y+.075,Z+.04,.006,.014,.05)}nyl(b,1,X,Y+.135,Z+.122,.02,.02,.006)}
 /* === perisai: muka ke +z === */
 {const b=PRS,r=RS[PRS-E0],D=(P,w,d,z,K=k)=>M(poli(P,d,1,.006),b,w,r.x,r.y,r.z+z,0,0,0,K);D([[-.1,.3],[-.075,.36],[-.045,.31],[.045,.31],[.075,.36],[.1,.3],[.145,.16],[.13,-.12],[.075,-.38],[.045,-.3],[0,-.34],[-.045,-.3],[-.075,-.38],[-.13,-.12],[-.145,.16]],PUTIH,.03,0);D([[-.06,.27],[.06,.27],[.115,.14],[.1,-.1],[.03,-.3],[-.03,-.3],[-.1,-.1],[-.115,.14]],EMAS,.036,.004);D([[-.052,.255],[.052,.255],[.102,.135],[.088,-.095],[.024,-.28],[-.024,-.28],[-.088,-.095],[-.102,.135]],BIRU,.04,.008);
  D([[0,.25],[.024,.1],[.085,.06],[.026,.02],[0,-.2],[-.026,.02],[-.085,.06],[-.024,.1]],EMAS,.045,.018);D([[0,.2],[.01,.075],[.045,.06],[.01,.045],[0,-.13],[-.01,.045],[-.045,.06],[-.01,.075]],'#f0b550',.05,.022);for(const s of[1,-1])nyl(b,1,r.x+s*.07,r.y-.06,r.z+.03,.01,.1,.01);kot(b,GELAP,1,r.x,r.y,r.z-.035,.06,.16,.05)}
}

/* ---------- badan yang bergerak ---------- */
const a1=V(),a2=V(),a3=V(),a4=V(),q1=Q(),q2=Q(),q3=Q(),e1=new T.Euler(),m1=new T.Matrix4(),SB=V(1,0,0);
const pegas=(i,x,v,to,[w,z],dt,gaya=0)=>{v[i]+=(w*w*(to-x[i])-2*z*w*v[i]+gaya)*dt;x[i]+=v[i]*dt};
/* pose khusus robot; lainnya memakai pose umum dari js/tubuh.js */
const siaga=(p,q)=>{POSE.siaga(p,q);p[PG+1]-=.03;p[KR]=.02;set(p,TK,.05,-.12,.33);set(p,TN,.0,-.1,.24);set(p,SI,.8,-1,-.2);set(p,SN,-.9,-1,-.3)};
const RP={
 diam(p,q){const b=Math.sin(q.w*1.2);p[PG+1]=-.012+b*.002;p[DR]=.015+b*.004;p[PR+1]=-.06;set(p,TK,.13,-.5,.05);set(p,TN,-.13,-.49,.07);set(p,SI,.55,0,-1);set(p,SN,-.55,0,-1);set(p,FK,.14,.104,.05);set(p,FN,-.14,.104,-.05);p[FK+4]=.2;p[FN+4]=-.32;set(p,LK,.2,0,1);set(p,LN,-.25,0,1)},
 langkah(p,q){POSE.langkah(p,q);const l=hal((q.v-2.2)/2.6);p[TK]+=.05;p[TN]-=.05;/* tangan pembawa senapan dan perisai mengayun lebih pendek */p[TN+2]=campur(p[TN+2],.1,.45);p[TK+2]=campur(p[TK+2],.08,.3);p[PR+1]*=.8;p[DR]+=.03*l},
 mendarat(p,q){set(p,FK,.17,.104,.07);set(p,FN,-.17,.104,-.09);p[FK+4]=.3;p[FN+4]=-.4;set(p,LK,.35,0,1);set(p,LN,-.4,0,1);const k=q.tekan;p[PR]=.5*k;p[DR]=.55*k;p[KR]=-.6*k;p[PG+2]=-.16*k;set(p,TK,.2,-.44+.3*k,.12);set(p,TN,-.2,-.44+.25*k,.05);set(p,SI,.7,0,-1);set(p,SN,-.7,0,-1)},
 tangkis(p,q){siaga(p,q);p[PG+1]-=.05;p[DR]+=.1;p[PR+1]=-.3;set(p,TK,-.14,-.1,.4);set(p,SI,1,-.6,-.1);set(p,TN,-.1,-.36,.02);set(p,SN,-.7,-.3,-1)},
 /* menembak: bahu kanan maju, senapan setinggi mata, badan menahan tolak balik */
 lepas(p,q){const k=hal(q.t/.16)*(1-hal((q.t-.4)/.12));if(q.terbang)POSE.terbang(p,q);else siaga(p,q);p[PR+1]=campur(p[PR+1],.32,k);p[DR+1]=campur(p[DR+1],.34,k);p[DR]+=.08*k;set(p,TN,campur(p[TN],.03,k),campur(p[TN+1],-.03,k),campur(p[TN+2],.47,k));set(p,SN,-.75,-1,-.1);set(p,TK,.12,-.3,.16);set(p,SI,.8,-.5,-1)},
 terbang(p,q){POSE.terbang(p,q);const k=q.k;p[TK]+=.04;p[TN]-=.04;p[FK]+=.03;p[FN]-=.03;p[KR]*=.8;set(p,LK,.12,0,1);set(p,LN,-.14,0,1)}
};RP.siaga=siaga;for(const n of['jab','lurus','kait','tendang','kena'])RP[n]=(p,q)=>{POSE[n](p,q);p[PG+1]-=.02};

class Robot extends TB.Tubuh{
 constructor(){super('robot',new T.MeshBasicMaterial());this.o.visible=false;const J_=this.K.J,k=new Kulit(),n=new Kulit();bentuk(k,n);for(const i of n.c.keys())n.c[i]*=1.25;
  this.X=RS.map((r,i)=>{const b=new T.Bone();b.position.copy(r);this.I.add(b);return b});this.I.updateMatrixWorld(true);this.rk=new T.Skeleton([...this.T,...this.X],[...this.K.inv,...RS.map(r=>new T.Matrix4().makeTranslation(-r.x,-r.y,-r.z))]);
  this.zirah=k.jadi(this,new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.28,envMapIntensity:1.15}),this.rk);this.nyala=n.jadi(this,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),this.rk);this.nyala.castShadow=false;
  this.v=new Float32Array(N);this.pk=new Float32Array(N);this.sp=new Float32Array(N);/* pose setelah pegas */this.sp.set(this.p);this.ks=[0,0];/* tekanan lutut */this.rx=new Float32Array(6);this.rv=new Float32Array(6);this.wx=new Float32Array(9);this.wv=new Float32Array(9);
  this.kaki=[FK,FN].map((F,i)=>({F,m:i?-1:1,x:0,z:0,a:0,lx:0,lz:0,la:0,kunci:false,st:-1,ox:0,oz:0,oa:0,y:0}));this.ax=this.az=this.ay=0;this.tr=0;this.simpan=0;this.sm=0;this.bd=0;this.arah=null;this.dir=V(0,0,1);this.jaga=0;this.lihat=null;this.kl=0;this.kd=0;this.tolak=[0,0];this.buka=0;this.sapu=0;this.dunia=null;
  /* semburan pendorong: telapak dan ransel */const mk=(w,o)=>{const m=new T.MeshBasicMaterial({transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,fog:false});m.color.set(w).convertSRGBToLinear();return m},mf=mk('#2f8dff',.7),mi=mk('#c9f2ff',.9),kr=new T.ConeGeometry(1,1,14,1,true).rotateX(PI).translate(0,-.5,0);
  this.api=[['L_Foot',.12,.0,-.02,.05,.5],['R_Foot',-.12,.0,-.02,.05,.5],['L_Calf',.215,.297,-.092,.03,.4],['R_Calf',-.215,.297,-.092,.03,.4],['Spine2',.055,1.243,-.233,.036,.6],['Spine2',-.055,1.243,-.233,.036,.6]].map(([tl,x,y,z,r,l])=>{const G=new T.Group();for(const[m,q]of[[mf,1],[mi,.5]]){const c=new T.Mesh(kr,m);c.scale.set(r*q,l*(q<1?.6:1),r*q);c.renderOrder=62;c.frustumCulled=false;G.add(c)}G.position.set(x,y,z);if(tl!=='L_Foot'&&tl!=='R_Foot')G.rotation.x=.27;G.visible=false;this.tempel(tl,G);return G});
  this.G.scale.setScalar(SK);this.G.visible=false}
 /* hentakan ke bawah (m/dtk nyata): lutut menekuk lalu kembali seperti pegas teredam */
 bentur(v){this.ks[1]-=v/Math.sqrt(SK)}
 /* kaki dilepas dari kuncian, misalnya setelah berpindah tempat */
 lepasKaki(){for(const f of this.kaki){f.kunci=false;f.x=f.z=f.a=0;f.st=-1}}
 /* g = {x,z,a} letak badan di dunia; ax,ay,az = percepatan di kerangka badan (satuan gravitasi permainan); tanah = sedang menapak */
 maju(dt,o={}){const{v=0,ux=0,uz=1,pt=0,gl=0,cepat=1,g=null,ax=0,ay=0,az=0,tanah=true,belok=0,nyata=dt}=o,q=this.q;this.t+=dt*cepat;this.w+=dt;q.w=this.w;q.t=this.t;const l=hal((v-2.2)/2.6);q.v=v;q.ux+=(ux-q.ux)*Math.min(1,dt*14);q.uz+=(uz-q.uz)*Math.min(1,dt*14);q.C=campur(.72+v*.4,1.5+v*.24,l);q.tekan=jepit(-this.ks[0]*3.2,0,1);
  if(this.st==='langkah'){const a=this.f;this.f=(this.f+v*dt/q.C)%1;q.f=this.f;const b=Math.floor(a*2),c=Math.floor(this.f*2);if(b!==c&&v>.4){this.langkah=1+c;this.ks[1]-=campur(.28,.75,l)}}
  this.b.fill(0);const D0=TB.D0;this.b.set(D0);(RP[this.st]||POSE[this.st])(this.b,q);this.cm=Math.min(1,this.cm+dt/this.cd);const h=hal(this.cm);for(let i=0;i<N;i++)this.p[i]=h<1?campur(this.a0[i],this.b[i],h):this.b[i];
  /* percepatan dihaluskan lalu jadi condong badan: arah tumpuan harus melawan gravitasi + inersia */const ea=1-Math.exp(-dt*14);this.ax+=(ax-this.ax)*ea;this.ay+=(ay-this.ay)*ea;this.az+=(az-this.az)*ea;const cz=tanah?jepit(Math.atan(this.az)*.5,-.24,.3):0,cx=tanah?jepit(Math.atan(this.ax)*.5,-.2,.2):0;
  const p=this.p,P=this.pk;P.set(p);P[PR]+=cz*.55;P[DR]+=cz*.45;P[KR]-=cz*.7;P[PG+2]+=cz*.2;P[PR+2]-=cx*.6;P[DR+2]-=cx*.3;P[PG]+=cx*.2;
  /* kepala menoleh ke yang dilihat, dalam batas sendi leher */if(this.lihat&&this.st!=='kena'&&this.st!=='rebah'){const y=jepit(sudut(this.lihat[0])-P[PR+1]-P[DR+1],-1.15,1.15),x=jepit(this.lihat[1]-(pt+P[PR]+P[DR]),-.75,.6);P[KR+1]=y;P[KR]=x}
  /* badan dan lengan mengikuti lewat pegas */const pk=this.st in TB.durasi,G=pk?PEGAS.pukul:PEGAS.badan,du=dt*Math.max(1,cepat),ns=Math.max(1,Math.ceil(du/.012)),d1=du/ns;for(let s=0;s<ns;s++)for(let i=0;i<FK;i++)pegas(i,this.sp,this.v,P[i],G,d1);for(let i=0;i<FK;i++)P[i]=this.sp[i];
  {const n=Math.max(1,Math.ceil(dt/.012)),d=dt/n;for(let s=0;s<n;s++){const[w,z]=PEGAS.lutut;this.ks[1]+=(-w*w*this.ks[0]-2*z*w*this.ks[1])*d;this.ks[0]+=this.ks[1]*d;if(this.ks[0]<-.36){this.ks[0]=-.36;this.ks[1]=Math.max(0,this.ks[1])}if(this.ks[0]>.012){this.ks[0]=.012;this.ks[1]=Math.min(0,this.ks[1])}}}
  if(tanah)P[PG+1]+=this.ks[0];const e=1-Math.exp(-dt*8);this.pt+=(pt-this.pt)*e;this.gl+=(gl-this.gl)*e;this.A.rotation.set(this.pt,0,this.gl);
  this.telapak(dt,g,tanah);const p0=this.p;this.p=P;super.pasang();this.p=p0;this.tambahan(dt,nyata)}
 telapak(dt,g,tanah){const P=this.pk,J_=this.K.J,K=this.kaki,c=g?Math.cos(g.a):1,n=g?Math.sin(g.a):0,jalan=this.st==='langkah',ada=g&&tanah;const Lk=(this.K.kaki[0]+this.K.kaki[1])*.994;let batas=9;
  for(const f of K){const F=f.F;let a=P[F+3];const by=Math.max(.104,P[F+1]-(a>0?Math.sin(a)*.155:Math.sin(-a)*.045));let x=P[F]+f.m*.035,z=P[F+2],y=by,w=P[F+4];const napak=ada&&by<.111;
   if(!ada){const k=Math.exp(-dt*7);f.x*=k;f.z*=k;f.a*=k;f.kunci=false;f.st=-1}
   else if(f.st>=0){/* sedang melangkah untuk membetulkan letak */f.st+=dt/TAPAK.lama;const h=hal(f.st);f.x=f.ox*(1-h);f.z=f.oz*(1-h);f.a=f.oa*(1-h);y+=Math.sin(Math.min(1,f.st)*PI)*TAPAK.angkat;if(f.st>=1||jalan){f.st=-1;f.kunci=false;f.x=f.z=f.a=0;if(!jalan){this.langkah=f.m>0?1:2;this.ks[1]-=.16}}}
   else if(napak){if(!f.kunci){f.kunci=true;const u=x+f.x,o=z+f.z;f.lx=g.x+SK*(c*u+n*o);f.lz=g.z+SK*(-n*u+c*o);f.la=g.a+w+f.a}
    const dx=(f.lx-g.x)/SK,dz=(f.lz-g.z)/SK;f.x=c*dx-n*dz-x;f.z=n*dx+c*dz-z;f.a=sudut(f.la-g.a-w);const j=Math.hypot(f.x,f.z);if(j>TAPAK.lepas||Math.abs(f.a)>1.1){f.kunci=false;const k=TAPAK.lepas/Math.max(j,TAPAK.lepas);f.x*=k;f.z*=k;f.a=jepit(f.a,-1.1,1.1);f.ox=f.x;f.oz=f.z;f.oa=f.a;f.st=0}}
   else{f.kunci=false;const k=Math.exp(-dt*9);f.x*=k;f.z*=k;f.a*=k}
   x+=f.x;z+=f.z;w+=f.a;/* telapak berputar di ujung kaki saat tumit naik, dan di tumit saat mendarat */const s=Math.sin(a),k=Math.cos(a);let dy,dz;if(a>0){dy=.091*k+.12*s-.091;dz=.091*s-.12*k+.12}else{dy=.136*k-.09*s-.136;dz=.136*s+.09*k-.09}
   P[F]=x+Math.sin(w)*dz;P[F+1]=y+dy;P[F+2]=z+Math.cos(w)*dz;P[F+4]=w;f.y=y-.104;f.napak=napak&&f.st<0;
   if(f.napak){const h=Math.hypot(P[F]-(f.m*.105+P[PG]),P[F+2]-P[PG+2]);batas=Math.min(batas,P[F+1]+.032+Math.sqrt(Math.max(.05,Lk*Lk-h*h)))}}
  /* berdiri: satu kaki melangkah bila letaknya sudah jauh dari tumpuan */if(ada&&!jalan&&K.every(f=>f.st<0)){let b=null,m=1;for(const f of K)if(f.kunci){const u=Math.max(Math.hypot(f.x,f.z)/TAPAK.geser,Math.abs(f.a)/TAPAK.putar);if(u>m){m=u;b=f}}if(b&&!(this.st in TB.durasi)&&this.st!=='kena'){b.st=0;b.ox=b.x;b.oz=b.z;b.oa=b.a;b.kunci=false}}
  /* panggul turun secukupnya supaya kaki yang menapak tidak tertarik lepas */const t=ada?Math.max(0,.98+P[PG+1]-batas):0;this.tr=t>this.tr?campur(this.tr,t,1-Math.exp(-dt*60)):campur(this.tr,t,1-Math.exp(-dt*10));P[PG+1]-=this.tr}
 tambahan(dt,nyata){const B=this.T,X_=this.X,J_=this.K.J,ikut=(i,j)=>X_[i-E0].position.copy(RS[i-E0]).sub(J_[j]).applyQuaternion(B[j].quaternion).add(B[j].position),EU=(x,y,z,o='XYZ')=>q1.setFromEuler(e1.set(x,y,z,o)),ns=Math.max(1,Math.ceil(dt/.02)),d=dt/ns;
  /* rok pelat: tergantung di engsel, berayun karena percepatan, terdorong paha */q3.copy(B[0].quaternion).invert();for(let i=0;i<2;i++){const s=i?-1:1,t=i?15:11;a1.copy(B[t+1].position).sub(B[t].position).applyQuaternion(q3);const dp=Math.atan2(a1.z,-a1.y),lr=Math.atan2(s*a1.x,-a1.y),pp=[dp-.02,Math.max(lr,Math.abs(dp)*.16)-.04,-dp-.02],ga=[-this.az,-s*this.ax,this.az];for(let k=0;k<3;k++){const u=k*2+i;for(let n=0;n<ns;n++){pegas(u,this.rx,this.rv,.03,PEGAS.rok,d,ga[k]*9);if(this.rx[u]<pp[k]){this.rx[u]=pp[k];this.rv[u]=Math.max(0,this.rv[u])}if(this.rx[u]<0){this.rx[u]=0;this.rv[u]=Math.max(0,this.rv[u])}if(this.rx[u]>1.7){this.rx[u]=1.7;this.rv[u]=0}}const a=this.rx[u];ikut(ROK+u,0);X_[ROK+u-E0].quaternion.copy(B[0].quaternion).multiply(k===0?EU(-a,0,0):k===1?EU(0,0,s*a):EU(a,0,0))}
   /* pelindung bahu terangkat setengah gerak lengan; tempurung lutut di tengah lipatan; manset setengah pergelangan */const u=i?8:5;X_[BAHU+i-E0].position.copy(B[u].position);X_[BAHU+i-E0].quaternion.copy(B[2].quaternion).slerp(B[u].quaternion,.42);X_[LUT+i-E0].position.copy(B[t+1].position);X_[LUT+i-E0].quaternion.copy(B[t].quaternion).slerp(B[t+1].quaternion,.5);X_[MAN+i-E0].position.copy(B[t+2].position);X_[MAN+i-E0].quaternion.copy(B[t+1].quaternion).slerp(B[t+2].quaternion,.35)}
  /* sayap */for(let j=0;j<2;j++){const s=j?-1:1;for(let i=0;i<4;i++){const u=j*4+i,to=campur(BUKA[i][0],BUKA[i][1],this.buka);for(let n=0;n<ns;n++)pegas(u,this.wx,this.wv,to,PEGAS.sayap,d,(i<2?1:-1)*this.ay*5+s*this.ax*4);ikut(SYP+u,2);X_[SYP+u-E0].quaternion.copy(B[2].quaternion).multiply(EU(-.3-this.wx[8]*(i<2?1:.7),0,-s*this.wx[u]))}}for(let n=0;n<ns;n++)pegas(8,this.wx,this.wv,this.sapu,PEGAS.sayap,d,this.az*4);
  /* senapan: digenggam, dibidikkan, atau menempel di pinggul belakang */const r=1-Math.exp(-nyata*6);this.sm+=(this.simpan-this.sm)*r;this.bd+=((this.arah?1:0)-this.bd)*(1-Math.exp(-nyata*9));const S=X_[BDL-E0],H=B[10];S.position.copy(RS[BDL-E0]).sub(J_[10]).applyQuaternion(H.quaternion).add(H.position);S.quaternion.copy(H.quaternion).multiply(EU(.95,-.06,0));q2.copy(B[2].quaternion).multiply(EU(.6,-.12,0));S.quaternion.slerp(q2,.72);/* pergelangan menjaga laras tetap ke depan bawah */
  if(this.bd>.01){if(this.arah)this.dir.copy(this.arah);this.I.getWorldQuaternion(q2).invert();a1.copy(this.dir).applyQuaternion(q2).normalize();a2.set(0,1,0).cross(a1).normalize();a3.crossVectors(a1,a2);q2.setFromRotationMatrix(m1.makeBasis(a2,a3,a1));S.quaternion.slerp(q2,hal(this.bd));this.tolak[1]+=(-260*this.tolak[0]-20*this.tolak[1])*nyata;this.tolak[0]+=this.tolak[1]*nyata;S.position.addScaledVector(a1,this.tolak[0])}
  if(this.sm>.002){const k=hal(this.sm);a2.set(-.235,1.0,-.14).sub(J_[0]).applyQuaternion(B[0].quaternion).add(B[0].position);q2.copy(B[0].quaternion).multiply(EU(PI-1.0,0,.06));S.position.lerp(a2,k);S.position.x-=Math.sin(k*PI)*.13;S.quaternion.slerp(q2,k)}
  /* perisai: dudukannya berputar di lengan bawah supaya tetap tegak; saat menangkis menghadap lawan */this.jg=(this.jg||0)+((this.jaga?1:0)-(this.jg||0))*(1-Math.exp(-nyata*8));const W=X_[PRS-E0],g=hal(this.jg);q2.copy(B[6].quaternion).slerp(B[2].quaternion,.6).multiply(EU(0,1.02,0));q3.copy(B[0].quaternion).multiply(EU(-.06,.3,0));q2.slerp(q3,g);W.quaternion.copy(q2);a1.copy(B[6].position).lerp(B[7].position,.5);a2.set(0,0,1).applyQuaternion(q2);W.position.copy(a1).addScaledVector(a2,.1)}
 /* ujung laras di dunia */moncong(o=V()){this.I.updateWorldMatrix(true,false);const S=this.X[BDL-E0];return o.set(0,.055,.64).applyQuaternion(S.quaternion).add(S.position).applyMatrix4(this.I.matrixWorld)}
}
return{Robot,ROK,BDL,PRS}};
