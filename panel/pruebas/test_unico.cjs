const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("const PVQ_P="),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>{if(v==null)return "—";const n=Number(v),d=Number.isInteger(n)?0:2;return "$ "+n.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:2})};
const q=JSON.parse(fs.readFileSync("/tmp/fx/delsur2.json","utf8"));
let PVK=JSON.parse(JSON.stringify(q)),PVKTODOS=true,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",PVKHECHO={},YO={perfil:"absoluta"},PVID=12,vista="proveedor",llam=[],resp=true,preg=[];
const pvRe=()=>{},ccConfirma=async(t)=>{preg.push(t);return resp},adm=async(r,b)=>{llam.push([r,b]);const z=JSON.parse(JSON.stringify(q));if(r==="prod_pct"){z.filas[1].sis.d1=b.valor}return{ok:true,j:z}};
const pvqF=d=>{if(!d)return"Sin fecha";const p=String(d).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0]},pvqCargar=async()=>{llam.push(["prov_costo_comp",{}])};eval(js.slice(i,j));
const blk=(h,n)=>{const k=h.indexOf('<div class="pvqnom">'+n+"<");const s=h.lastIndexOf('<div class="pvqcalc">',k);return h.slice(s,h.indexOf('</div></td></tr>',k)+20)};
(async()=>{
let h=pvqHtml();const dp=blk(h,"Dr. Perrot - Adulto 15Kgrs");
const r={
 fila_arriba:dp.indexOf('class="pvqtop"')>=0&&dp.indexOf('class="pvqtop"')<dp.indexOf('class="pvqnom"'),
 costo_final:dp.includes("<b>14.764,46</b><span>Costo</span>")&&dp.includes("<b>17.865,00</b><span>Final</span>"),
 seis_casillas:(dp.match(/<input class="pvin"/g)||[]).length===6&&["Desc01","Desc02","PPago","Iva","Piibb","Piva"].every(l=>dp.includes("<span>"+l+"</span>")),
 iva_21:/value="21"[^>]*onchange="pvqPct\(1138,&quot;iva_pct&quot;/.test(dp),
 desc_vacio:/value="" placeholder="-"[^>]*onchange="pvqPct\(1138,&quot;descuento_pct&quot;/.test(dp),
 quitar:dp.includes('onclick="pvqQuitar(1138)">Quitar</button>'),
 lista:h.includes("<b>Lista del 26/10/2026</b>")&&h.includes('href="https://drive.google.com/file/d/1pxVC3mpwewtinFs_v2hh8t8fzxqn5lks/view"'),
 sigue_igual:dp.includes("Ingreso = Lista - Costo: 14.764,46 - Neto: 17.865"),
 sin_lista_productos:!js.includes("h+=pvpCardHtml()"),
};
await pvqPct(1138,"descuento_pct",{value:"150"});r.rango=llam.length===0&&PVKMSG==="El porcentaje va de 0 a 100.";
resp=false;await pvqPct(1138,"descuento_pct",{value:"5"});r.no_confirma=llam.length===0;
resp=true;await pvqPct(1138,"descuento_pct",{value:"5"});r.guarda=llam.length===1&&llam[0][0]==="prod_pct"&&llam[0][1].prod===1138&&llam[0][1].valor===5&&preg.at(-1).includes("Desc01 5 % en Dr. Perrot")&&preg.at(-1).includes("recalculan")&&PVK.filas[1].sis.d1===5&&PVKMSG.includes("Desc01 guardado");
llam=[];await pvqPct(1138,"descuento_03_pct",{value:""});r.vacio=llam[0][1].campo==="descuento_03_pct"&&llam[0][1].valor===null;
llam=[];await pvqQuitar(1138);r.quita=llam.length===2&&llam[0][0]==="prov_quitar"&&llam[0][1].prov===12&&llam[0][1].id===1138&&llam[1][0]==="prov_costo_comp"&&preg.at(-1).includes("no se borra");
YO={perfil:"administrador"};h=pvqHtml();const d2=blk(h,"Dr. Perrot - Adulto 15Kgrs");r.no_ly=!d2.includes("pvqQuitar")&&(d2.match(/<input class="pvin"[^>]* disabled/g)||[]).length===6;
console.log(r);console.log(Object.values(r).every(Boolean)?"TODO OK":"FALLA");
})();
