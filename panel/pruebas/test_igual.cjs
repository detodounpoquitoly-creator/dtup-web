const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>{if(v==null)return "—";const n=Number(v),d=Number.isInteger(n)?0:2;return "$ "+n.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:2})};
const q=JSON.parse(fs.readFileSync("/tmp/fx/delsur2.json","utf8"));
let PVK=q,PVKTODOS=true,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"},PVID=12,llam=[];const pvRe=()=>{},adm=async(r,b)=>{llam.push([r,b]);return{ok:true,j:q}};eval(js.slice(i,j));
const blk=(h,n)=>{const k=h.indexOf('<div class="pvqnom">'+n+"<");return h.slice(k,h.indexOf('</div></td></tr>',k)+20)};
const h=pvqHtml(),dp=blk(h,"Dr. Perrot - Adulto 15Kgrs"),vg=blk(h,"Vagoneta - Gatito 10Kgrs"),vm=blk(h,"Vagoneta Mix - Adulto 20Kgrs");
const r={
 igual_titulo:dp.includes("Ingreso = Lista - Costo: 14.764,46 - Neto: 17.865"),
 igual_frase:dp.includes("El Neto final ya tiene este costo."),
 sin_neto_final:!h.includes(">Neto final<")&&!h.includes("Neto final: el guardado"),
 sin_actualizar:!h.includes("ACTUALIZAR LISTA")&&!h.includes("Costo por ingreso por fecha")&&!h.includes("Aumentó")&&!h.includes("Bajó:"),
 ingreso_fila:dp.includes("14.764,46")&&dp.includes("17.865")&&dp.includes("11/12/2026")||dp.includes("2026-12-11"),
 lista_fila:dp.includes("26/10/2026")||dp.includes("2026-10-26"),
 revisar:vg.includes("REVISAR - LISTA ≠ INGRESO")&&!vg.includes("Ingreso = Lista"),
 sin_lista_sin_titulo:!vm.includes("REVISAR")&&!vm.includes("Ingreso = Lista"),
 resumen:h.includes("1 con Ingreso = Lista")&&h.includes("1 con REVISAR - LISTA ≠ INGRESO"),
 botones:/pvqbt[^"]*" onclick[^>]*&quot;ingreso&quot;/.test(dp)&&dp.includes('&quot;web&quot;)">Lista</button>'),
 sin_elegido_si_igual:!dp.includes("Costo elegido por vos")&&dp.includes('<div class="sub">El Neto final ya tiene este costo.</div>'),
};
console.log(r);console.log(Object.values(r).every(Boolean)?"TODO OK":"FALLA");
if(process.argv[3])fs.writeFileSync(process.argv[3],dp+"\n\n"+vg);
