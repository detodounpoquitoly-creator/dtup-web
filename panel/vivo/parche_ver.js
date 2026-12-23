const fs=require("fs");
const live=fs.readFileSync("/tmp/live_final.js","utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,70));js=js.replace(a,()=>b)};
// Stock rápido: botón Ver en la tarjeta
R("vtoLinea(p)+dupLinea(p)+'</div></div>'","vtoLinea(p)+dupLinea(p)+verLinea(p)+'</div></div>'");
R("function dupLinea(p){",
`/* Botón Ver (Ly 23/12): prendido manda el producto a Todos los productos → Ver para que Ly anote qué hacer. No cambia tienda ni stock. */
let SVER=null;
async function sVerCargar(){const r=await adm("ver_lista",{});if(r.ok&&Array.isArray(r.j)){SVER={};r.j.forEach(x=>{SVER[x.id]=x})}}
function verLinea(p){if(!(puede("stock")||(YO&&YO.perfil==="absoluta")))return '';const on=!!(SVER&&SVER[p.id]);return '<div class="skdupl"><button type="button" class="skdb'+(on?' sel':'')+'" onclick="sVerTog('+p.id+')">'+(on?'Ver · prendido':'Ver')+'</button></div>'}
async function sVerTog(id){const p=prodDe(id);if(!p)return;const on=!(SVER&&SVER[id]);const r=await adm("ver_poner",{id:id,on:on});
 if(!(r.ok&&Array.isArray(r.j))){alert((r.j&&r.j.error)||"No se pudo guardar.");return}
 SVER={};r.j.forEach(x=>{SVER[x.id]=x});TVER=null;const k=document.getElementById("k"+id);if(k)k.outerHTML=tarjetaS(p)}
function dupLinea(p){`);
R(`function pintarStock(m){if(!V){m.innerHTML='<p class="sub">Cargando productos…</p>';return}`,
  `function pintarStock(m){if(!V){m.innerHTML='<p class="sub">Cargando productos…</p>';return}if(SVER===null){SVER={};sVerCargar().then(()=>{if(vista==="stock")pintarSGrid()})}`);
// Todos los productos: pestaña Ver
R(`tpChip(TPV==="margenes","tpVer(&quot;margenes&quot;)","M\\xE1rgenes",null)+"</div>";if(TPV==="margenes"){`,
  `tpChip(TPV==="margenes","tpVer(&quot;margenes&quot;)","M\\xE1rgenes",null)+tpChip(TPV==="ver","tpVer(&quot;ver&quot;)","Ver",TVER?Object.keys(TVER).length:null)+"</div>";if(TPV==="ver"){TVER===null&&tpVerCargar(),TP||tpCargar(),m.innerHTML=h+tpVerHtml();return}if(TPV==="margenes"){`);
R("function pintarTodos(m){",
`let TVER=null;
async function tpVerCargar(){TVER={};const r=await adm("ver_lista",{});TVER={};r.ok&&Array.isArray(r.j)?r.j.forEach(x=>{TVER[x.id]=x}):TVER={_e:(r.j&&r.j.error)||"No se pudo traer la lista."};vista==="todos"&&TPV==="ver"&&pintar()}
async function tpVerApagar(id){const r=await adm("ver_poner",{id:id,on:false});if(!(r.ok&&Array.isArray(r.j))){alert((r.j&&r.j.error)||"No se pudo guardar.");return}TVER={};r.j.forEach(x=>{TVER[x.id]=x});if(SVER){SVER={};r.j.forEach(x=>{SVER[x.id]=x})}pintar()}
function tpVerSec(id){const vp=typeof V!=="undefined"&&V&&V.map&&V.map[id];if(!vp)return "\\u2014";if(vp.sec){const o=SEC_OPC.find(x=>x[0]===vp.sec);return o?o[1]:vp.sec}return "Autom\\xE1tica \\xB7 "+secTexto(vp)}
function tpVerHtml(){let h='<div class="sub">Productos con Ver prendido desde Stock r\\xE1pido. Siguen en la tienda y con su stock. Escrib\\xED en Qu\\xE9 hago y apag\\xE1 Ver cuando est\\xE9 resuelto.</div>';
 if(TVER&&TVER._e)return h+'<p class="ok">'+esc(TVER._e)+"</p>";if(!TVER||!Array.isArray(TP))return h+'<p class="sub">Cargando\\u2026</p>';
 const l=TP.filter(p=>TVER[p.id]);if(!l.length)return h+'<p class="sub">No hay productos con Ver prendido.</p>';
 return h+'<div class="sub" style="margin:10px 0">'+l.length+(l.length===1?" producto":" productos")+'</div><div style="overflow:auto"><table class="tpt"><thead><tr><th>Qu\\xE9 hago</th><th>ID</th><th>Producto</th><th>Padre o fracciones</th><th class="n">Stock</th><th class="n">P\\xFAblico</th><th class="n">Reventa</th><th class="n">Costo</th><th>Proveedor</th><th>Secci\\xF3n</th><th>Categor\\xEDa</th><th></th></tr></thead><tbody>'+
  l.map(p=>{const rel=p.fr?p.pa!=null?"Fracci\\xF3n de "+esc(p.pn||"#"+p.pa):"Fracci\\xF3n sin padre":p.nh>0?p.nh+(p.nh===1?" fracci\\xF3n":" fracciones"):"\\u2014";
   return '<tr class="tpr" onclick="tpAbrir('+p.id+')"><td class="tpin" onclick="event.stopPropagation()">'+tpInstrHtml(p.id)+'</td><td>'+p.id+'</td><td><b>'+esc(p.n)+'</b><div class="sub"><span class="tpe tpe'+esc(p.e||"x")+'">'+esc(tpEstN(p.e))+"</span> "+esc([p.m,p.cod].filter(Boolean).join(" \\xB7 "))+"</div></td><td>"+rel+'</td><td class="n">'+(p.s==null?"\\u2014":esc(Number(p.s)))+'</td><td class="n">'+pesos(p.pub)+'</td><td class="n">'+pesos(p.rev)+'</td><td class="n">'+pesos(p.cost)+"</td><td>"+esc(p.pv||"\\u2014")+"</td><td>"+esc(tpVerSec(p.id))+"</td><td>"+esc(p.c||"\\u2014")+'</td><td onclick="event.stopPropagation()"><button type="button" onclick="tpVerApagar('+p.id+')">Apagar Ver</button></td></tr>'}).join("")+"</tbody></table></div>"}
function pintarTodos(m){`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
const a="        prod_duplicado: () =>";if(out.split(a).length!==2)throw new Error("ancla server");
out=out.replace(a,()=>'        ver_lista: () => ["panel_ver_lista", {}],\n        ver_poner: () => Number.isInteger(b.id) && typeof b.on === "boolean" && ["panel_ver_poner", { p_id: b.id, p_on: b.on }],\n'+a);
fs.writeFileSync("/tmp/live_ver.js",out);fs.writeFileSync("/tmp/app_ver.js",js);console.log("ok",out.length);
