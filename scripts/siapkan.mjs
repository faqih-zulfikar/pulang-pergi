/* Menyalin Pulang-Pergi dari folder sumber Ojol Rush dan membuat index.html yang langsung membuka mode ini.
   Pakai: node scripts/siapkan.mjs [versi] [folder sumber] */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const sini=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),versi=process.argv[2]||'1.0',asal=path.resolve(process.argv[3]||path.join(sini,'..','18. Ojol Rush'));
const baca=f=>fs.readFileSync(path.join(asal,f),'utf8'),jl=baca('js/jelajah.js');
let h=baca('kota.html');const ganti=(a,b)=>{if(h.split(a).length!==2)throw Error('Teks tidak ditemukan tepat sekali: '+a);h=h.replace(a,()=>b)};
ganti('<title>Ojol Rush: Jelajah Jakarta</title>','<title>Pulang-Pergi: Cipondoh ke Lapangan Banteng</title>');
ganti('<script src="js/versi.js"></script>',"<script>window.PULANG='./'</script>\n<script src=\"js/versi.js\"></script>");
ganti('<button class="alt" id="bBalap">','<button class="alt" id="bBalap" style="display:none">');
ganti(' · <a href="index.html">Balapan klasik</a>','');
const pakai=new Set(['js/misi.js','js/garasi.js','js/jelajah.js']);for(const m of (h+jl).matchAll(/['"]((?:js|aset)\/[\w.-]+\.js)['"]/g))if(m[1]!=='js/versi.js')pakai.add(m[1]);
for(const f of pakai){const t=path.join(sini,f);fs.mkdirSync(path.dirname(t),{recursive:true});fs.copyFileSync(path.join(asal,f),t)}
fs.copyFileSync(path.join(asal,'KREDIT.txt'),path.join(sini,'KREDIT.txt'));fs.writeFileSync(path.join(sini,'index.html'),h);
const t=new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Jakarta',day:'numeric',month:'long',year:'numeric'}).format(new Date());
fs.writeFileSync(path.join(sini,'js/versi.js'),`/* Ditulis otomatis oleh scripts/siapkan.mjs. */\nwindow.VERSI={n:'${versi}',t:'${t}'};\n`);console.log(pakai.size,'berkas disalin, versi',versi);
