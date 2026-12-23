const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const run=(file,todos)=>{let PVK=JSON.parse(fs.readFileSync(file,"utf8")),PVKTODOS=todos,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"};eval(js.slice(i,j));
 PVK.filas.forEach(x=>PVKVER[x.id]=true);return pvqHtml()};
const a=run("/tmp/comp7.json",true),b=run("/tmp/comp9.json",true),a2=run("/tmp/comp7.json",false);
const row=(h,n)=>{const k=h.indexOf(">"+n+"<");return h.slice(h.lastIndexOf("<tr>",k),h.indexOf("</tbody></table></div></td></tr>",k))};
const r=row(a,"Bandeja Con Aro Y Palita");
console.log({
 aym_lista_lbl:r.includes('<div class="sub">Lista $ 16.300,00 · 12/11/2026</div>'),
 aym_link:r.includes('href="https://drive.google.com/file/d/1ujeGdAbs3NPKpMAJxE92e_tqqcx0DLqp/view"')&&r.includes("Abrir la lista"),
 aym_calc:r.includes('<td><b>Lista</b></td><td colspan="13"></td><td class="n"><b>16.300,00</b></td><td class="n">12/11/2026</td>'),
 aym_texto:r.includes("Lista: el precio tal cual viene en la lista"),
 aym_manda:a.includes("Manda: Neto final"),
 aym_nf:a.includes("11 no encontrados en la lista"),
 aym_posible:a.includes("Posible en la lista: ALICATE CHICO 12 CMS"),
 aym_sinWebLbl:!/class="sub">Web \$/.test(a),
 aym_revision:a2.includes("(2 para revisar)"),
 balros_web:b.includes('<div class="sub">Web $ 25.508,00 · 23/12/2026</div>')&&b.includes("la web no cuenta con el 5 %")&&!b.includes("Abrir la lista"),
 balros_btn:(b.match(/>Bajar<|>Subir</g)||[]).length===24});
