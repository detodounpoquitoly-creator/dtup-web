const CSS = `
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fff;color:#111}
header{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #e5e5e5}
h1{font-size:18px;margin:0;font-weight:600}h2{font-size:17px;margin:0 0 4px}.sub{color:#777;font-size:13px}
button{font:inherit;cursor:pointer;border:1px solid #d4d4d4;background:#fff;color:#111;border-radius:8px;padding:10px 14px}
button:hover{background:#f5f5f5}button.neg{background:#111;color:#fff;border-color:#111}button.sel{background:#111;color:#fff;border-color:#111}
.wrap{display:grid;grid-template-columns:260px 1fr;min-height:calc(100vh - 58px)}
aside{border-right:1px solid #e5e5e5;padding:16px}aside .t{font-size:12px;color:#777;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px}
.prov{display:block;width:100%;text-align:left;margin-bottom:8px;padding:12px 14px}
main{padding:20px 24px}.tabs{display:flex;gap:8px;margin:16px 0}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 18px;max-width:760px}
label{display:block;font-size:12px;color:#666;margin-bottom:5px}
input,textarea{width:100%;font:inherit;padding:10px 12px;border:1px solid #d4d4d4;border-radius:8px;background:#fff;color:#111}
input:focus,textarea:focus{outline:none;border-color:#111}.falta input,.falta textarea{border-color:#999;background:#fafafa}
.falta label::after{content:" · falta";color:#999}.opc{display:flex;gap:6px;flex-wrap:wrap}.opc button{padding:8px 10px;font-size:14px}
.full{grid-column:1/-1}.acc{margin-top:18px;display:flex;gap:10px;align-items:center}.msg{font-size:14px;color:#555}
table{border-collapse:collapse;width:100%;font-size:14px}th{text-align:left;font-weight:500;color:#666;font-size:12px;border-bottom:1px solid #e5e5e5;padding:8px}
td{padding:8px;border-bottom:1px solid #f0f0f0}td.n{text-align:right;font-variant-numeric:tabular-nums}
.kpi{display:flex;gap:28px;margin:6px 0 14px}.kpi b{display:block;font-size:20px}.kpi span{font-size:12px;color:#777}
.login{max-width:360px;margin:12vh auto;padding:0 20px}.login input{margin-bottom:12px}.err{color:#111;background:#f2f2f2;padding:10px 12px;border-radius:8px;margin-bottom:12px;font-size:14px}
.bloques{display:grid;grid-template-columns:1fr 1fr;gap:18px;max-width:760px;margin-top:22px}.bloque{border:1px solid #e5e5e5;border-radius:10px;padding:16px}.bloque h3{margin:0 0 12px;font-size:15px;font-weight:600}
.fila{display:grid;grid-template-columns:130px 1fr 20px;gap:8px;align-items:center;margin-top:10px}.fila span{font-size:14px;color:#444}input.desc{width:76px;text-align:right;padding:8px}
#print{display:none}
.et{width:8cm;border:1px dashed #999;box-sizing:border-box;padding:3mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;break-inside:avoid;page-break-inside:avoid;color:#000;background:#fff}
.et.h0{height:16cm}.et.h1{height:8cm}.et.h2{height:5.7cm}.et.h3{height:3.8cm}
.et .pp{font-weight:700;font-size:30pt;line-height:1.1}.et.h0 .pp{font-size:34pt}.et.h3 .pp{font-size:22pt}
.et .pn{font-size:12pt;margin-top:2mm}.et.h3 .pn{font-size:10pt;margin-top:1mm}
.et .fr{width:100%;margin-top:8mm;border-top:1px solid #000;padding-top:4mm}.et .fr div{display:flex;justify-content:space-between;font-size:18pt;margin:3mm 2mm}
@page{margin:0}@page e0{size:80mm 160mm;margin:0}@page e1{size:80mm 80mm;margin:0}@page e2{size:80mm 57mm;margin:0}@page e3{size:80mm 38mm;margin:0}
@media print{html,body{margin:0;padding:0}body>*:not(#print){display:none!important}#print{display:block!important}.et{border:none;break-after:page;page-break-after:always}.et.h0{page:e0}.et.h1{page:e1}.et.h2{page:e2}.et.h3{page:e3}}
.vlay{display:grid;grid-template-columns:1fr 340px;gap:20px;align-items:start}.vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.vc{border:1px solid #e5e5e5;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px}.vi{height:110px;background:#fafafa;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.vi img{max-width:100%;max-height:110px;object-fit:contain}.vn{font-size:14px;line-height:1.25;min-height:36px}.vcar{border:1px solid #e5e5e5;border-radius:10px;padding:14px;position:sticky;top:10px}
.vrow{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #f0f0f0;font-size:14px}button:disabled{opacity:.45;cursor:default}
.tk{width:72mm;padding:2mm;font:12px/1.35 monospace;color:#000;background:#fff}.tk hr{border:0;border-top:1px dashed #000;margin:2mm 0}

@media(max-width:760px){.vlay{grid-template-columns:1fr}.wrap{grid-template-columns:1fr}aside{border-right:0;border-bottom:1px solid #e5e5e5}.grid,.bloques{grid-template-columns:1fr}}
`;

function page(title, body, script = "") {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body>${body}${script ? `<script>${script}</script>` : ""}</body></html>`;
}

function loginPage(error) {
  return page("Entrar · Prueba paralela", `<div class="login"><h1>Prueba paralela</h1><p class="sub">Entrá con tu usuario del tablero.</p>
${error ? `<div class="err">${error}</div>` : ""}
<form method="post" action="/entrar"><label>Email</label><input name="email" type="email" autocomplete="username" required>
<label>Contraseña</label><input name="password" type="password" autocomplete="current-password" required>
<button class="neg" type="submit" style="width:100%">Entrar</button></form></div>`);
}

const APP_JS = `
const IVA=["Responsable Inscripto","Monotributo","Exento"];
const CAMPOS=[["nombre_corto","Nombre corto"],["razon_social","Razón social"],["cuit","CUIT"],["condicion_iva","Condición de IVA"],["contacto","Contacto"],["telefono","Teléfono"],["email","Email"],["drive_folder_id","Carpeta de Drive (ID)"],["nota","Nota"]];
let D=null,sel=null,tab="ficha",borr={};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>v==null||v===""?"":Number(v).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2});
async function cargar(){const r=await fetch("/api/datos");if(r.status===401){location.href="/";return}D=await r.json();try{const e=await fetch("/api/efprov");EFP=e.ok?await e.json():[]}catch(_){EFP=[]}if(sel==null&&D.proveedores.length)elegir(D.proveedores[0].id_proveedor);else pintar()}
function elegir(id){sel=id;const p=D.proveedores.find(x=>x.id_proveedor===id);borr={...p};pintar()}
const VS=[["proveedores","Proveedores"],["productos","Productos"],["margenes","Márgenes"],["efectos","Efectos"],["precios","Precios"],["vender","Vender"]];let ultProv=null,filtro=0;
function vista(i){const v=VS[i][0];if(v==="proveedores"){sel=ultProv!=null?ultProv:(D.proveedores[0]||{}).id_proveedor}else sel=v;pintar()}
function fil(i){filtro=filtro===i?0:i;pintar()}
function pintar(){
 const gen=sel==="productos"||sel==="margenes"||sel==="efectos"||sel==="precios"||sel==="vender",act=gen?sel:"proveedores";
 document.getElementById("vistas").innerHTML=VS.map((v,i)=>'<button class="'+(v[0]===act?"sel":"")+'" onclick="vista('+i+')">'+v[1]+'</button>').join("");
 document.querySelector("aside").style.display=gen?"none":"";document.querySelector(".wrap").style.gridTemplateColumns=gen?"1fr":"";
 if(typeof sel==="number")ultProv=sel;
 document.getElementById("lista").innerHTML=D.proveedores.map(p=>'<button class="prov '+(p.id_proveedor===sel?"sel":"")+'" onclick="elegir('+p.id_proveedor+')">'+esc(p.nombre_corto)+'</button>').join("")+'<button class="prov'+(sel==="nuevo"?" sel":"")+'" onclick="nuevo()">+ Nuevo proveedor</button>';
 if(sel==="nuevo"){document.getElementById("main").innerHTML=pintarNuevo();return}
 if(sel==="productos"){document.getElementById("main").innerHTML=pintarProductos();return}
 if(sel==="margenes"){document.getElementById("main").innerHTML=pintarMargenes();return}
 if(sel==="efectos"){document.getElementById("main").innerHTML=pintarEfectos();return}
 if(sel==="precios"){document.getElementById("main").innerHTML=pintarPrecios();return}
 if(sel==="vender"){pintarVender();return}
 const m=document.getElementById("main");const p=D.proveedores.find(x=>x.id_proveedor===sel);if(!p){m.innerHTML='<p class="sub">Sin proveedores de prueba.</p>';return}
 const prods=D.productos.filter(x=>x.id_proveedor===sel),lis=D.listas.filter(x=>x.id_proveedor===sel);
 const faltan=CAMPOS.filter(([k])=>k!=="nota"&&!p[k]).map(([,n])=>n);
 let h='<h2>'+esc(p.nombre_corto)+'</h2><div class="sub">'+(faltan.length?"Faltan: "+esc(faltan.join(", ")):"Ficha completa")+'</div>';
 h+='<div class="tabs"><button class="'+(tab==="ficha"?"sel":"")+'" onclick="tab=\\'ficha\\';pintar()">Ficha</button><button class="'+(tab==="lista"?"sel":"")+'" onclick="tab=\\'lista\\';pintar()">Lista y productos ('+prods.length+')</button><button class="'+(tab==="comprobantes"?"sel":"")+'" onclick="tab=\\'comprobantes\\';pintar()">Comprobantes</button><button class="'+(tab==="efectos"?"sel":"")+'" onclick="tabEf()">Efectos</button><button class="'+(tab==="etiquetas"?"sel":"")+'" onclick="tab=\\'etiquetas\\';pintar()">Etiquetas</button><button class="'+(tab==="acceso"?"sel":"")+'" onclick="tabAcc()">Acceso</button></div>';
 if(tab==="ficha"){
  h+='<div class="grid">'+CAMPOS.map(([k,n])=>{const f=(k!=="nota"&&!borr[k])?" falta":"";
   if(k==="condicion_iva")return '<div class="full'+f+'"><label>'+n+'</label><div class="opc">'+IVA.map(o=>'<button type="button" class="'+(borr[k]===o?"sel":"")+'" onclick="borr.condicion_iva=borr.condicion_iva===\\''+o+'\\'?null:\\''+o+'\\';pintar()">'+o+'</button>').join("")+'</div></div>';
   if(k==="nota")return '<div class="full"><label>'+n+'</label><textarea rows="3" oninput="borr.nota=this.value">'+esc(borr[k])+'</textarea></div>';
   return '<div class="'+f.trim()+'"><label>'+n+'</label><input value="'+esc(borr[k])+'" oninput="borr[\\''+k+'\\']=this.value"></div>'}).join("")+'</div>';
  h+='<div class="bloques">'+BL.map(([b,t])=>'<div class="bloque"><h3>'+t+'</h3><label>Condición del precio</label><input value="'+esc(borr[b+"_condicion"])+'" placeholder="Ej.: Sin descuentos / Sin impuestos" oninput="borr[&quot;'+b+'_condicion&quot;]=this.value">'+BC.map(([c,n])=>'<div class="fila"><span>'+n+'</span><input inputmode="decimal" value="'+esc(borr[b+"_"+c])+'" oninput="borr[&quot;'+b+'_'+c+'&quot;]=this.value"><span>%</span></div>').join("")+'</div>').join("")+'</div>';
  h+='<div class="acc"><button class="neg" onclick="guardar()">Guardar ficha</button><span class="msg" id="msg">'+(p.fecha_modificacion?"Guardado por última vez: "+new Date(p.fecha_modificacion).toLocaleString("es-AR"):"Sin cambios guardados todavía")+'</span></div>';
 }else if(tab==="acceso"){
  h+=pintarAcceso(p);
 }else if(tab==="efectos"){
  h+=pintarEfProv(sel);
 }else if(tab==="comprobantes"){
  const TP=D.tipos||[],T=efMapa(sel);
  const cs=(D.comprobantes||[]).filter(c=>c.id_proveedor===sel);
  h+='<h3 style="font-size:15px;margin:0 0 8px">Comprobantes</h3>';
  const asc=cs.slice().sort((a,b)=>(a.fecha||"").localeCompare(b.fecha||"")||a.id-b.id);let sa=0;const sal={};
  asc.forEach(c=>{const t=T[c.tipo];const ef=t&&t.cuenta?Number(c.total||0)*t.signo_cuenta:0;sa+=ef;sal[c.id]=[ef,sa]});
  h+='<div class="kpi" style="margin-top:18px"><div><b>'+cs.length+'</b><span>Comprobantes cargados</span></div><div><b>'+pesos(sa)+'</b><span>Saldo según estos comprobantes</span></div></div>';
  h+='<p class="sub">Sin saldo inicial: arranca en el primer comprobante cargado. Con Cuentas en ON, la factura y la nota de débito suman; la nota de crédito y la transferencia restan.</p>';
  h+='<div style="overflow:auto"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Número</th><th>Origen</th><th>ARCA</th><th>Total</th><th>En cuenta</th><th>Saldo</th></tr></thead><tbody>'+
   cs.map(c=>{const t=T[c.tipo]||{},v=sal[c.id]||[0,0];return '<tr><td>'+fecha(c.fecha)+'</td><td>'+esc(t.nombre||c.tipo)+'</td><td>'+esc(c.numero||"—")+'</td><td>'+(c.origen==="banco"?"Banco":c.origen==="arca"?"ARCA":"Sistema")+'</td><td class="sub">'+esc(c.control_arca||(c.tipo==="TRANSFERENCIA"?"No aplica":"—"))+'</td><td class="n">'+pesos(c.total)+'</td><td class="n">'+(v[0]?(v[0]>0?"+ ":"− ")+pesos(Math.abs(v[0])):"—")+'</td><td class="n">'+pesos(v[1])+'</td></tr>'}).join("")+'</tbody></table></div>';
 }else if(tab==="etiquetas"){
  const PR=mapaPrecios(),n=Object.keys(et).length;
  h+='<div class="acc" style="margin-top:0"><button class="neg" onclick="imprimir()">Imprimir '+n+' etiqueta'+(n===1?"":"s")+'</button><button onclick="todos()">Elegir todos</button><button onclick="et={};pintar()">Ninguno</button></div>';
  h+='<p class="sub">Con fracciones: 8 × 16 con x1, x3 y x5. Sin fracciones: elegís el tamaño. Precio al público del sistema actual.</p>';
  h+='<div style="overflow:auto"><table><thead><tr><th>Tamaño</th><th>Producto</th><th>Precio al público</th><th>Fracciones</th></tr></thead><tbody>'+
   prods.map(x=>{const r=PR[x.id]||{},fr=r.fracciones||[],ops=fr.length?[0]:[1,2,3];
    return '<tr><td><div class="opc">'+ops.map(i=>'<button type="button" class="'+(et[x.id]===i?"sel":"")+'" onclick="etq('+x.id+','+i+')">'+SZ[i][0]+'</button>').join("")+'</div></td><td>'+esc(x.nombre)+'</td><td class="n">'+pesos(r.publico)+'</td><td class="sub">'+(fr.length?fr.map(f=>"x"+esc(Number(f.cant))+" "+pesos(f.publico)).join(" · "):"—")+'</td></tr>'}).join("")+'</tbody></table></div>';
 }else if(!prods.length){
  h+='<p class="sub">Todavía no hay productos. Cuando quieras, traelos del sistema actual: es una copia de lectura, con Desc01, Desc02, PPago e impuestos vacíos para que los cargues.</p><div class="acc"><button class="neg" id="btraer" onclick="traer()">Traer productos del sistema actual</button><span class="msg" id="msg"></span></div>';
 }else{
  const l=lis[0];
  const tl=[["IVA","lista_iva_pct"],["IIBB","lista_piibb_pct"],["Perc. IVA","lista_piva_pct"]].map(([n,k])=>n+" "+(p[k]==null?"—":esc(p[k])+"%")).join(" · ");
  h+='<div class="kpi"><div><b>'+esc(l?l.nombre_lista:"Sin lista")+'</b><span>Lista</span></div><div><b>'+prods.length+'</b><span>Productos</span></div><div><b>'+tl+'</b><span>Impuestos de la ficha (bloque Lista)'+(p.lista_condicion?' · '+esc(p.lista_condicion):'')+'</span></div></div>';
  h+='<p class="sub">Neto = Costo − Desc01 − Desc02 − PPago (uno sobre otro). Final = Neto + Iva + Piibb + Piva sobre el neto. Si el producto no tiene impuesto propio, usa el de la ficha.</p>';
  const celda=(x,ci)=>'<td><input class="desc" inputmode="decimal" value="'+esc(x[PC[ci][0]])+'" onchange="pctp('+x.id+','+ci+',this)"></td>';
  h+='<div style="overflow:auto"><table><thead><tr>'+PC.slice(0,3).map(c=>'<th>'+c[1]+'</th>').join("")+'<th>Producto</th><th>Costo</th>'+PC.slice(3).map(c=>'<th>'+c[1]+'</th>').join("")+'<th>Neto</th><th>Final</th></tr></thead><tbody>'+
   prods.map(x=>{const c=calc(x);return '<tr>'+[0,1,2].map(ci=>celda(x,ci)).join("")+'<td>'+esc(x.nombre)+'</td><td class="n">'+num(x.costo_lista)+'</td>'+[3,4,5].map(ci=>celda(x,ci)).join("")+'<td class="n" id="n'+x.id+'">'+num(c[0])+'</td><td class="n" id="f'+x.id+'"><b>'+num(c[1])+'</b></td></tr>'}).join("")+'</tbody></table></div>';
 }
 m.innerHTML=h;
}
async function guardar(){const s=document.getElementById("msg");s.textContent="Guardando…";
 const r=await fetch("/api/proveedor",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:sel,datos:borr})});
 if(r.status===401){location.href="/";return}const j=await r.json();if(!r.ok){s.textContent="No se guardó: "+(j.error||"error");return}
 const i=D.proveedores.findIndex(x=>x.id_proveedor===sel);D.proveedores[i]=j;borr={...j};pintar();document.getElementById("msg").textContent="Guardado ✓"}
const BL=[["lista","Lista"],["web","Web"]],BC=[["iva_pct","IVA"],["piibb_pct","IIBB"],["piva_pct","Percepción IVA"]];
const PC=[["descuento_pct","Desc01"],["descuento2_pct","Desc02"],["pronto_pago_pct","PPago"],["iva_pct","Iva"],["percepcion_pct","Piibb"],["retencion_pct","Piva"]];
async function pctp(id,ci,el){const x=D.productos.find(p=>p.id===id);const k=PC[ci][0];el.disabled=true;
 const r=await fetch("/api/producto",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:id,campo:k,valor:el.value})});
 if(r.status===401){location.href="/";return}const j=await r.json();el.disabled=false;
 if(!r.ok){el.value=x[k]??"";alert("No se guardó: revisá el número (0 a 100)");return}
 x[k]=j[k];el.value=j[k]??"";const c=calc(x);document.getElementById("n"+id).textContent=num(c[0]);document.getElementById("f"+id).innerHTML="<b>"+num(c[1])+"</b>"}
function desglose(x){const F=D.proveedores.find(p=>p.id_proveedor===x.id_proveedor)||{};if(x.costo_lista==null)return null;const c=Number(x.costo_lista);
 let f=1,hay=false;for(const k of ["descuento_pct","descuento2_pct","pronto_pago_pct"])if(x[k]!=null){f*=1-Number(x[k])/100;hay=true}
 const B=String(F.lista_condicion||"").trim()?"lista":(String(F.web_condicion||"").trim()?"web":"lista"),cond=String(F[B+"_condicion"]||"").trim();
 const d=hay?(1-f)*100:null,impD=hay?c*(1-f):null,n=c*f,incl=/con impuestos/i.test(cond);
 const t=[["iva_pct",B+"_iva_pct"],["percepcion_pct",B+"_piibb_pct"],["retencion_pct",B+"_piva_pct"]].map(([k,fk])=>x[k]!=null?Number(x[k]):(!incl&&F[fk]!=null?Number(F[fk]):null));
 const imp=t.map(v=>v==null?null:n*v/100);
 return {c:c,d:d,impD:impD,n:n,t:t,imp:imp,total:n+imp.reduce((a,v)=>a+(v||0),0),incl:incl,bloque:B,cond:cond}}
function calc(x){const r=desglose(x);return r?[r.n,r.total]:[null,null]}
const pct=v=>v==null?"—":Number(v).toLocaleString("es-AR",{maximumFractionDigits:2})+"%";
function pintarProductos(){const todos=D.productos.slice().sort((a,b)=>(a.nombre||"").localeCompare(b.nombre||""));
 const cuenta={};todos.forEach(x=>{if(x.id_producto_real!=null)cuenta[x.id_producto_real]=(cuenta[x.id_producto_real]||0)+1});
 const esDup=x=>x.id_producto_real!=null&&cuenta[x.id_producto_real]>1,sinC=x=>x.costo_lista==null;
 const nSin=todos.filter(sinC).length,nDup=todos.filter(esDup).length,PV=Object.fromEntries(D.proveedores.map(p=>[p.id_proveedor,p.nombre_corto]));
 const sinP=x=>x.id_proveedor==null,nSinP=todos.filter(sinP).length;const ps=filtro===1?todos.filter(sinC):filtro===2?todos.filter(esDup):filtro===3?todos.filter(sinP):todos;
 const rs=ps.map(x=>[x,desglose(x)]),con=todos.filter(x=>!sinC(x)).length;
 let h='<h2>Productos</h2><div class="sub">Todos los productos de la prueba, de todos los proveedores. Los % de descuento salen del producto (Desc01, Desc02 y PPago, uno sobre otro). Iva, PIibb y Piva salen de la ficha del proveedor (bloque Lista); si la condición de la lista dice "con impuestos", no se suman de nuevo.</div>';
 h+='<div class="kpi" style="margin-top:14px"><div><b>'+todos.length+'</b><span>Productos</span></div><div><b>'+con+'</b><span>Con total</span></div><div><b>'+nSin+'</b><span>Sin costo</span></div></div>';
 h+='<div class="opc" style="margin-bottom:12px">'+[["Todos",todos.length],["Sin costo",nSin],["Duplicados",nDup],["Sin proveedor",nSinP]].map((f,i)=>'<button type="button" class="'+(filtro===i?"sel":"")+'" onclick="fil('+i+')">'+f[0]+' · '+f[1]+'</button>').join("")+'</div>';
 if(filtro===3)h+='<p class="sub">Sin proveedor: productos del sistema actual que todavía no tienen proveedor en la prueba. Tocá Vincular y elegí el proveedor: se guarda solo y el producto pasa a ese proveedor (sigue sin costo hasta que se cargue).</p>';
 if(filtro===3){const nm=Object.keys(MARC).length;h+='<div class="bloque" style="margin:0 0 12px"><div style="font-weight:600;margin-bottom:8px">Vincular MARCADOS ('+nm+')'+(nm?' a:':'')+'</div>'+(nm?'<div class="opc">'+D.proveedores.map(p=>'<button type="button" onclick="vincularMarc('+p.id_proveedor+')">'+esc(p.nombre_corto)+'</button>').join("")+'<button type="button" onclick="desmarcar()">Desmarcar todos</button></div>':'<div class="sub">Tocá el cuadrado negro de cada producto para marcarlo. Después tocás el proveedor y se vinculan todos juntos.</div>')+'</div>'}
 if(filtro===1)h+='<p class="sub">Decidir: tocá una opción en cada producto y se guarda sola. Tocá la misma otra vez para sacarla.</p>';
 if(filtro===2)h+='<p class="sub">Duplicados: el mismo producto está en más de un proveedor. Debajo del nombre figura el proveedor de cada renglón. Tocá "Este es el correcto" en el del proveedor que corresponde: los otros renglones de ese producto se borran de la prueba y quedan guardados aparte.</p>';
 h+='<div style="overflow:auto"><table><thead><tr>'+(filtro===1?'<th>Decidir</th>':'')+(filtro===3?'<th>Vincular</th>':'')+(filtro===2?'<th>Correcto</th>':'')+'<th>Producto</th>'+(filtro===3?'<th>Marcar</th>':'')+'<th>Costo</th><th>Descuento</th><th>ImpDesc</th><th>Iva</th><th>ImpIva</th><th>PIibb</th><th>ImpPIibb</th><th>Piva</th><th>ImpPiva</th><th>Total</th></tr></thead><tbody>'+
  rs.map(([x,r])=>'<tr>'+(filtro===1?'<td><div class="opc">'+DEC.map((o,oi)=>'<button type="button" class="'+(x.decision===o?"sel":"")+'" onclick="decidir('+x.id+','+oi+')">'+o+'</button>').join("")+'</div></td>':'')+(filtro===3?'<td><button type="button" class="'+(vinc===x.id?"sel":"")+'" onclick="abrirV('+x.id+')">Vincular</button></td>':'')+(filtro===2?'<td><button type="button" id="bc'+x.id+'" onclick="correcto('+x.id+')">Este es el correcto</button></td>':'')+'<td>'+esc(x.nombre)+(filtro===2?'<div class="sub">'+esc(PV[x.id_proveedor])+'</div>':'')+'</td>'+(filtro===3?'<td><button type="button" title="Marcar" onclick="marca('+x.id+')" style="width:44px;height:44px;padding:0;background:#111;color:#fff;font-size:22px;font-weight:700;border-color:#111">'+(MARC[x.id]?'✖':'')+'</button></td>':'')+(r?'<td class="n">'+num(r.c)+'</td><td class="n">'+pct(r.d)+'</td><td class="n">'+num(r.impD)+'</td>'+[0,1,2].map(i=>'<td class="n">'+pct(r.t[i])+'</td><td class="n">'+num(r.imp[i])+'</td>').join("")+'<td class="n"><b>'+num(r.total)+'</b></td>':'<td class="sub" colspan="10">Sin costo</td>')+'</tr>'+(filtro===3&&vinc===x.id?'<tr><td colspan="12" style="background:#fafafa"><div class="sub" style="margin-bottom:6px">Tocá el proveedor de '+esc(x.nombre)+':</div><div class="opc">'+D.proveedores.map(p=>'<button type="button" onclick="vincular('+x.id+','+p.id_proveedor+')">'+esc(p.nombre_corto)+'</button>').join("")+'</div></td></tr>':'')).join("")+'</tbody></table></div>';
 return h}
function pintarMargenes(){const ms=D.margenes||[];
 let h='<h2>Márgenes</h2><div class="sub">Copia de los márgenes del sistema actual (márgenes por categoría y presentación), tomada el 17/12/2026. El sistema actual no se tocó.</div>';
 h+='<div style="overflow:auto;margin-top:14px"><table style="max-width:520px"><thead><tr><th>Categoría</th><th>Presentación</th><th>Margen</th></tr></thead><tbody>'+
  ms.map(m=>'<tr><td>'+esc(m.categoria)+'</td><td>'+esc(m.presentacion)+'</td><td class="n">'+pct(m.margen)+'</td></tr>').join("")+'</tbody></table></div>';
 return h}
const EF=["costo","cuenta","stock"];
let accV=null;
function tabAcc(){tab="acceso";accV=null;pintar()}
function pintarAcceso(p){
 let h='<h3 style="font-size:15px;margin:0 0 8px">Acceso a la web del proveedor</h3><div class="sub">Link, usuario y nota. La clave no va acá: queda en el administrador de contraseñas de Google (Chrome).</div>';
 if(accV!==p.id_proveedor)return h+'<div class="acc"><button class="neg" onclick="accV=sel;pintar()">Mostrar</button></div>';
 const w=String(p.acceso_web||"");
 h+='<div class="grid" style="margin-top:14px"><div class="full"><label>Web</label><input id="accW" value="'+esc(w)+'" placeholder="https://..."></div><div><label>Usuario</label><input id="accU" value="'+esc(p.acceso_usuario)+'" autocomplete="off"></div><div class="full"><label>Nota</label><textarea id="accN" rows="3">'+esc(p.acceso_nota)+'</textarea></div></div>';
 h+='<div class="acc"><button class="neg" onclick="guardarAcceso()">Guardar</button>'+(/^https?:[/][/]/i.test(w)?'<a href="'+esc(w)+'" target="_blank" rel="noopener noreferrer"><button type="button">Abrir web</button></a>':'')+'<button type="button" onclick="accV=null;pintar()">Ocultar</button><span class="msg" id="msgAcc"></span></div>';
 return h}
async function guardarAcceso(){const j=await postJ("/api/acceso",{id:sel,web:document.getElementById("accW").value,usuario:document.getElementById("accU").value,nota:document.getElementById("accN").value});
 if(!j)return;const i=D.proveedores.findIndex(x=>x.id_proveedor===sel);D.proveedores[i]=Object.assign(D.proveedores[i],j);pintar();const m=document.getElementById("msgAcc");if(m)m.textContent="Guardado ✓"}

let MARC={};const DEC=["Buscar costo","Costo en cero","No se compra más"];
function marca(id){if(MARC[id])delete MARC[id];else MARC[id]=1;pintar()}
function desmarcar(){MARC={};pintar()}
async function vincularMarc(pv){const ids=Object.keys(MARC).map(Number);if(!ids.length)return;
 const j=await postJ("/api/vincular-varios",{ids:ids,proveedor:pv});if(!j)return;
 j.forEach(n=>{const i=D.productos.findIndex(x=>x.id===n.id);if(i>=0)D.productos[i]=n});MARC={};vinc=null;pintar()}
async function decidir(id,oi){const x=D.productos.find(p=>p.id===id);if(!x)return;const v=x.decision===DEC[oi]?null:DEC[oi];
 const j=await postJ("/api/decidir",{id:id,decision:v});if(j){Object.assign(x,j);pintar()}}

let EFP=[],LEF=[];
function tabEf(){tab="efectos";pintar()}
function efMapa(pv){const m={};(D.tipos||[]).forEach(t=>{const r=EFP.find(e=>e.id_proveedor===pv&&e.codigo===t.codigo);m[t.codigo]=r?Object.assign({},t,{costo:r.costo,cuenta:r.cuenta,stock:r.stock,activoProv:r.activo}):Object.assign({},t,{activoProv:t.activo!==false})});return m}
function pintarEfProv(pv){const m=efMapa(pv);LEF=(D.tipos||[]).map(t=>m[t.codigo]).filter(t=>t.activoProv);
 let h='<h3 style="font-size:15px;margin:0 0 8px">Efectos de este proveedor</h3><div class="sub">Qué hace cada tipo de comprobante de este proveedor. Un toque cambia ON u OFF y se guarda solo. El saldo de Comprobantes usa estos valores.</div><div style="overflow:auto;margin-top:12px"><table style="max-width:760px"><thead><tr><th>Tipo</th><th>Costos</th><th>Cuentas</th><th>Stock</th><th></th></tr></thead><tbody>'+
 LEF.map((t,ti)=>'<tr><td>'+esc(t.nombre)+'</td>'+EF.map((e,ei)=>'<td><div class="opc">'+[true,false].map(v=>'<button type="button" class="'+(t[e]===v?"sel":"")+'" onclick="efP('+ti+','+ei+','+v+')">'+(v?"ON":"OFF")+'</button>').join("")+'</div></td>').join("")+'<td><button type="button" title="Quitar" onclick="quitarP('+ti+')" style="font-size:20px;font-weight:700;border:0;background:none;color:#111">✖</button></td></tr>').join("")+'</tbody></table></div>';
 h+='<div style="margin-top:16px;display:flex;gap:8px;align-items:center;max-width:760px"><input id="nuevoTipoP" placeholder="Nombre del tipo nuevo" style="flex:1"><button type="button" class="neg" onclick="agregarP()" style="font-weight:700">+ AGREGAR</button></div>';
 return h}
function upEFP(j){const i=EFP.findIndex(e=>e.id_proveedor===j.id_proveedor&&e.codigo===j.codigo);if(i>=0)EFP[i]=j;else EFP.push(j)}
async function postJ(u,b){const r=await fetch(u,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});if(r.status===401){location.href="/";return null}if(!r.ok){alert("No se guardó");return null}return r.json()}
async function efP(ti,ei,v){const t=LEF[ti],k=EF[ei];if(!t||t[k]===v)return;const j=await postJ("/api/efprov-guardar",{prov:sel,codigo:t.codigo,campo:k,valor:v});if(j){upEFP(j);pintar()}}
async function quitarP(ti){const t=LEF[ti];if(!t)return;const j=await postJ("/api/efprov-quitar",{prov:sel,codigo:t.codigo});if(j){upEFP(j);pintar()}}
async function agregarP(){const el=document.getElementById("nuevoTipoP");const n=(el.value||"").trim();if(!n){el.focus();return}
 const j=await postJ("/api/efprov-agregar",{prov:sel,nombre:n});if(!j)return;if(!D.tipos.find(x=>x.codigo===j.tipo.codigo))D.tipos.push(j.tipo);upEFP(j.efecto);pintar()}

let fpre=0;
const sinAc=s=>String(s||"").normalize("NFD").split("").filter(ch=>{const k=ch.charCodeAt(0);return k<768||k>879}).join("").toLowerCase().trim();
const catN=s=>sinAc(s).replace(/s$/,"");
function margenDe(x){const FR=Object.fromEntries((D.fracc||[]).map(f=>[f.id,f])),fr=FR[x.id],cat=catN(x.categoria),ms=(D.margenes||[]).filter(m=>catN(m.categoria)===cat);
 if(fr){let m=null;if(fr.cant!=null&&Number(fr.cant)>0)m=ms.find(z=>sinAc(z.presentacion)==="x"+Number(fr.cant));if(!m&&fr.tipo)m=ms.find(z=>sinAc(z.presentacion)===sinAc(fr.tipo));return m?Number(m.margen):null}
 const m=ms.find(z=>z.presentacion==="No");return m?Number(m.margen):null}
function precioDe(x){const r=desglose(x),tot=r?r.total:null,m=margenDe(x);
 if(tot==null||!(tot>0))return {tot:tot,m:m,pub:null,rev:null,falta:"costo"};
 if(m==null)return {tot:tot,m:m,pub:null,rev:null,falta:"margen"};
 const pub=Math.ceil(Math.round(tot*(1+m/100)*1e6)/1e6/100)*100,rev=Math.round(pub*(catN(x.categoria)==="articulo"?87:93)/100);
 return {tot:tot,m:m,pub:pub,rev:rev,falta:null}}
function fp(i){fpre=fpre===i?0:i;pintar()}
function pintarPrecios(){const ps=D.productos.slice().sort((a,b)=>(a.nombre||"").localeCompare(b.nombre||"")).map(x=>[x,precioDe(x)]);
 let h='<h2>Precios</h2><div style="overflow:auto;margin-top:14px"><table style="max-width:760px"><thead><tr><th>Producto</th><th>Público</th><th>Reventa</th></tr></thead><tbody>'+
  ps.map(([x,p])=>'<tr><td>'+esc(x.nombre)+'</td><td class="n">'+(p.pub!=null?'<b>'+pesos(p.pub)+'</b>':'—')+'</td><td class="n">'+(p.rev!=null?pesos(p.rev):'—')+'</td></tr>').join("")+'</tbody></table></div>';
 return h}

let vinc=null;
function abrirV(id){vinc=vinc===id?null:id;pintar()}
async function vincular(id,pv){
 const r=await fetch("/api/vincular",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:id,proveedor:pv})});
 if(r.status===401){location.href="/";return}if(!r.ok){alert("No se guardó");return}
 const j=await r.json();const i=D.productos.findIndex(x=>x.id===id);if(i>=0)D.productos[i]=j;vinc=null;pintar()}

function pintarEfectos(){const TP=D.tipos||[];
 let h='<h2>Efectos</h2><div class="sub">Qué hace cada tipo de comprobante: si mueve Costos, Cuentas y Stock. Un toque cambia ON u OFF y se guarda solo.</div><div style="overflow:auto;margin-top:14px"><table style="max-width:760px"><thead><tr><th>Tipo</th><th>Costos</th><th>Cuentas</th><th>Stock</th><th></th></tr></thead><tbody>'+
 TP.map((t,ti)=>t.activo===false?"":'<tr><td>'+esc(t.nombre)+'</td>'+EF.map((e,ei)=>'<td><div class="opc">'+[true,false].map(v=>'<button type="button" class="'+(t[e]===v?"sel":"")+'" onclick="efecto('+ti+','+ei+','+v+')">'+(v?"ON":"OFF")+'</button>').join("")+'</div></td>').join("")+'<td><button type="button" title="Quitar" onclick="quitarTipo('+ti+')" style="font-size:20px;font-weight:700;border:0;background:none;color:#111">✖</button></td></tr>').join("")+'</tbody></table></div>';
 h+='<div style="margin-top:16px;display:flex;gap:8px;align-items:center;max-width:760px"><input id="nuevoTipo" placeholder="Nombre del tipo nuevo" style="flex:1"><button type="button" class="neg" onclick="agregarTipo()" style="font-weight:700">+ AGREGAR</button></div>';
 return h}
async function quitarTipo(ti){const t=D.tipos[ti];if(!t)return;
 const r=await fetch("/api/tipo-quitar",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({codigo:t.codigo})});
 if(r.status===401){location.href="/";return}if(!r.ok){alert("No se quitó");return}
 const j=await r.json();if(j.borrado)D.tipos.splice(ti,1);else t.activo=false;pintar()}
async function agregarTipo(){const el=document.getElementById("nuevoTipo");const n=(el.value||"").trim();if(!n){el.focus();return}
 const r=await fetch("/api/tipo-agregar",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({nombre:n})});
 if(r.status===401){location.href="/";return}if(!r.ok){alert("No se agregó");return}
 const j=await r.json();const i=D.tipos.findIndex(x=>x.codigo===j.codigo);if(i>=0)D.tipos[i]=j;else D.tipos.push(j);pintar()}

const fecha=d=>d?esc(d).split("-").reverse().join("/"):"—";
async function efecto(ti,ei,v){const t=D.tipos[ti],k=EF[ei];if(t[k]===v)return;const ant=t[k];t[k]=v;pintar();
 const r=await fetch("/api/efecto",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({codigo:t.codigo,campo:k,valor:v})});
 if(r.status===401){location.href="/";return}if(!r.ok){t[k]=ant;pintar();alert("No se guardó")}}
let et={};
const SZ=[["8 × 16",16],["8 × 8",8],["8 × 5,7",5.7],["8 × 3,8",3.8]];
const pesos=v=>{if(v==null)return "—";const n=Number(v),d=Number.isInteger(n)?0:2;return "$ "+n.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:d})};
const mapaPrecios=()=>Object.fromEntries((D.precios||[]).map(r=>[r.id,r]));
function etq(id,i){if(et[id]===i)delete et[id];else et[id]=i;pintar()}
function todos(){const PR=mapaPrecios();D.productos.filter(x=>x.id_proveedor===sel).forEach(x=>{const r=PR[x.id]||{};et[x.id]=(r.fracciones||[]).length?0:1});pintar()}
function imprimir(){const PR=mapaPrecios();const ids=Object.keys(et).map(Number);if(!ids.length){alert("Elegí al menos un producto");return}
 document.getElementById("print").innerHTML=ids.map(id=>{const x=D.productos.find(p=>p.id===id),r=PR[id]||{},fr=r.fracciones||[];
  return '<div class="et h'+et[id]+'"><div class="pp">'+pesos(r.publico)+'</div><div class="pn">'+esc(x.nombre)+'</div>'+(et[id]===0?'<div class="fr">'+fr.map(f=>'<div><span>x'+esc(Number(f.cant))+'</span><b>'+pesos(f.publico)+'</b></div>').join("")+'</div>':"")+'</div>'}).join("");
 window.print()}
let R=null,elegido=null;
async function nuevo(){sel="nuevo";elegido=null;pintar();if(!R){const r=await fetch("/api/reales");if(r.status===401){location.href="/";return}R=await r.json();pintar()}}
function pintarNuevo(){let h='<h2>Nuevo proveedor de prueba</h2><div class="sub">Se crea vacío, con la misma base que Purina prueba: solo el nombre. Después cargás la ficha (bloques Lista y Web) y traés los productos desde la pestaña Lista. No toca nada del sistema actual.</div>';
 if(!R)return h+'<p class="sub">Cargando proveedores…</p>';
 const libres=R.filter(x=>!x.en_prueba);
 h+='<p class="sub" style="margin-top:16px">Tocá el proveedor (al lado, cuántos productos trae):</p><div class="opc">'+libres.map(x=>'<button type="button" class="'+(elegido===x.id?"sel":"")+'" onclick="elegido='+x.id+';pintar()">'+esc(x.nombre)+' · '+x.productos+'</button>').join("")+'</div>';
 const e=R.find(x=>x.id===elegido);
 if(e)h+='<div class="acc"><button class="neg" id="bcrear" onclick="crear()">Crear '+esc(e.nombre)+' prueba</button><span class="msg" id="msg"></span></div>';
 return h}
async function crear(){const b=document.getElementById("bcrear");b.disabled=true;document.getElementById("msg").textContent="Creando…";
 const r=await fetch("/api/crear",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:elegido})});
 if(r.status===401){location.href="/";return}const j=await r.json();if(!r.ok){b.disabled=false;document.getElementById("msg").textContent="No se creó: "+(j.error||"error");return}
 R=null;tab="ficha";const r2=await fetch("/api/datos");D=await r2.json();elegir(j.id_proveedor)}
async function traer(){const b=document.getElementById("btraer");b.disabled=true;document.getElementById("msg").textContent="Trayendo…";
 const r=await fetch("/api/traer",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:sel})});
 if(r.status===401){location.href="/";return}const j=await r.json();if(!r.ok){b.disabled=false;document.getElementById("msg").textContent="No se trajeron: "+(j.error||"error");return}
 const r2=await fetch("/api/datos");D=await r2.json();pintar()}
async function correcto(id){const b=document.getElementById("bc"+id);if(b){b.disabled=true;b.textContent="Guardando…"}
 const r=await fetch("/api/correcto",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:id})});
 if(r.status===401){location.href="/";return}if(!r.ok){if(b){b.disabled=false;b.textContent="Este es el correcto"}alert("No se guardó");return}
 const r2=await fetch("/api/datos");D=await r2.json();pintar()}
cargar();

let V=null,vsub="nueva",vq="",vcat="",vtipo="publico",vmedio=null,CAR={},VMIS=null,vult=null,VTK={},VCATS=[];
const VEST=["Registrada","Entregada","Enviada","Anulada"];
const vnorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g,"");
async function cargarV(){let j=null;try{const r=await fetch("/api/vender");if(r.status===401){location.href="/";return}j=r.ok?await r.json():null}catch(_){}
 V=j&&j.productos?j:{productos:[],medios:[],error:true};V.map={};V.productos.forEach(p=>{p.k=vnorm(p.n+" "+(p.m||""));V.map[p.id]=p});
 VCATS=[""].concat(Array.from(new Set(V.productos.map(p=>p.c).filter(Boolean))).sort());pintar()}
async function cargarMis(){let j=null;try{const r=await fetch("/api/mis-ventas");if(r.status===401){location.href="/";return}j=r.ok?await r.json():null}catch(_){}
 VMIS=Array.isArray(j)?j:[];pintar()}
function precioV(p){return vtipo==="reventa"?p.rev:p.pub}
function vSub(s){vsub=s;if(s==="mis")VMIS=null;pintar()}
function vCat(i){vcat=VCATS[i];pintar()}
function pintarVender(){const m=document.getElementById("main");
 let h='<h2>Vender</h2><div class="sub">Venta de prueba: usa los precios del sistema actual y no descuenta stock real.</div><div class="tabs"><button class="'+(vsub==="nueva"?"sel":"")+'" onclick="vSub(&quot;nueva&quot;)">Nueva venta</button><button class="'+(vsub==="mis"?"sel":"")+'" onclick="vSub(&quot;mis&quot;)">Mis ventas'+(VMIS?" ("+VMIS.length+")":"")+'</button></div>';
 if(vsub==="mis"){m.innerHTML=h+pintarMis();if(!VMIS)cargarMis();return}
 if(!V){m.innerHTML=h+'<p class="sub">Cargando productos…</p>';cargarV();return}
 if(V.error){m.innerHTML=h+'<p class="sub">No se pudieron traer los productos. Volvé a tocar Vender.</p>';V=null;return}
 h+='<div class="vlay"><div><input id="vq" placeholder="Buscar producto o marca" value="'+esc(vq)+'" oninput="vq=this.value;pintarGrid()" style="margin-bottom:10px"><div class="opc" style="margin-bottom:12px">'+VCATS.map((c,i)=>'<button type="button" class="'+(vcat===c?"sel":"")+'" onclick="vCat('+i+')">'+(c?esc(c):"Todas")+'</button>').join("")+'</div><div id="vgrid"></div></div><div class="vcar" id="vcar"></div></div>';
 m.innerHTML=h;pintarGrid();pintarCar()}
function pintarGrid(){const g=document.getElementById("vgrid");if(!g||!V)return;const ws=vnorm(vq).split(" ").filter(Boolean);
 const ps=V.productos.filter(p=>(!vcat||p.c===vcat)&&ws.every(w=>p.k.indexOf(w)>=0)),ver=ps.slice(0,60);
 g.innerHTML='<div class="sub" style="margin-bottom:8px">'+ps.length+' productos'+(ps.length>60?' · se ven 60, escribí en el buscador para achicar':'')+'</div><div class="vg">'+ver.map(p=>{const pr=precioV(p);
  return '<div class="vc"><div class="vi">'+(p.img?'<img loading="lazy" src="'+esc(p.img)+'" alt="">':'<span class="sub">Sin foto</span>')+'</div><div class="vn">'+esc(p.n)+'</div><div class="sub">Stock '+(p.s==null?"—":esc(p.s))+'</div><b>'+(pr?pesos(pr):"Sin precio")+'</b><button type="button" class="neg" '+(pr?'onclick="vAdd('+p.id+')"':'disabled')+'>'+(CAR[p.id]?"Agregar · "+CAR[p.id]+" en la venta":"Agregar")+'</button></div>'}).join("")+'</div>'}
function vAdd(id){CAR[id]=(CAR[id]||0)+1;vult=null;pintarGrid();pintarCar()}
function vMas(id,d){CAR[id]=(CAR[id]||0)+d;if(CAR[id]<=0)delete CAR[id];pintarGrid();pintarCar()}
function vTotal(){return Object.keys(CAR).reduce((a,id)=>{const p=V.map[id];return a+(p?(precioV(p)||0)*CAR[id]:0)},0)}
function vTipo(t){vtipo=t;pintarGrid();pintarCar()}
function vMed(i){vmedio=V.medios[i];pintarCar()}
function vVaciar(){CAR={};pintarGrid();pintarCar()}
function pintarCar(){const c=document.getElementById("vcar");if(!c||!V)return;const ids=Object.keys(CAR),sinP=ids.some(id=>!precioV(V.map[id]));
 let h='<h3 style="margin:0 0 10px;font-size:15px">Venta</h3>';
 if(vult)h+='<div class="err">Venta #'+vult.id+' registrada · '+pesos(vult.total)+'<div style="margin-top:8px"><button type="button" onclick="vTicket('+vult.id+')">Imprimir ticket</button></div></div>';
 h+=ids.length?ids.map(id=>{const p=V.map[id],pr=precioV(p);return '<div class="vrow"><div>'+esc(p.n)+'<div class="sub">'+(pr?pesos(pr)+' c/u':'Sin precio')+'</div></div><div class="opc" style="flex-wrap:nowrap"><button type="button" onclick="vMas('+id+',-1)">−</button><b style="min-width:26px;text-align:center;align-self:center">'+CAR[id]+'</b><button type="button" onclick="vMas('+id+',1)">+</button></div></div>'}).join(""):'<p class="sub">Tocá Agregar en un producto.</p>';
 h+='<label style="margin-top:14px">Precio</label><div class="opc">'+[["publico","Público"],["reventa","Reventa"]].map(t=>'<button type="button" class="'+(vtipo===t[0]?"sel":"")+'" onclick="vTipo(&quot;'+t[0]+'&quot;)">'+t[1]+'</button>').join("")+'</div>';
 h+='<label style="margin-top:12px">Medio de pago</label><div class="opc">'+V.medios.map((n,i)=>'<button type="button" class="'+(vmedio===n?"sel":"")+'" onclick="vMed('+i+')">'+esc(n)+'</button>').join("")+'</div>';
 h+='<div class="kpi" style="margin:16px 0 10px"><div><b>'+pesos(vTotal())+'</b><span>Total</span></div></div>';
 const ok=ids.length&&vmedio&&!sinP;
 h+='<button type="button" class="neg" style="width:100%" '+(ok?'onclick="vCobrar()"':'disabled')+'>'+(!ids.length||ok?"Cobrar":sinP?"Hay un producto sin precio":"Elegí el medio de pago")+'</button>'+(ids.length?'<button type="button" style="width:100%;margin-top:8px" onclick="vVaciar()">Vaciar</button>':'')+'<div class="msg" id="vmsg" style="margin-top:8px"></div>';
 c.innerHTML=h}
async function vCobrar(){const s=document.getElementById("vmsg");s.textContent="Registrando…";
 const items=Object.keys(CAR).map(id=>({id:Number(id),cant:CAR[id]}));
 const r=await fetch("/api/venta",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({tipo:vtipo,medio:vmedio,items:items})});
 if(r.status===401){location.href="/";return}const j=await r.json();if(!r.ok){s.textContent="No se registró: "+(j.error||"error");return}
 VTK[j.id]={id:j.id,fecha:new Date().toISOString(),tipo:vtipo,medio:vmedio,total:j.total,estado:"Registrada",items:items.map(x=>({nombre:V.map[x.id].n,cant:x.cant,precio:precioV(V.map[x.id])}))};
 vult=j;CAR={};vmedio=null;VMIS=null;pintarGrid();pintarCar()}
function vTicket(id){const v=VTK[id]||(VMIS||[]).find(x=>x.id===id);if(!v)return;
 document.getElementById("print").innerHTML='<div class="tk"><div style="text-align:center;font-weight:700;font-size:15px">De Todo Un Poquito</div><div style="text-align:center">Venta #'+v.id+' · '+new Date(v.fecha).toLocaleString("es-AR")+'</div><div style="text-align:center">Ticket de prueba</div><hr>'+(v.items||[]).map(i=>'<div>'+esc(i.nombre)+'</div><div style="display:flex;justify-content:space-between"><span>'+esc(i.cant)+' x '+pesos(i.precio)+'</span><span>'+pesos(Number(i.cant)*Number(i.precio))+'</span></div>').join("")+'<hr><div style="display:flex;justify-content:space-between;font-weight:700;font-size:15px"><span>TOTAL</span><span>'+pesos(v.total)+'</span></div><div>Pago: '+esc(v.medio||"—")+' · Precio '+(v.tipo==="reventa"?"reventa":"público")+'</div><div>Estado: '+esc(v.estado)+'</div></div>';
 window.print()}
function pintarMis(){if(!VMIS)return '<p class="sub">Cargando…</p>';if(!VMIS.length)return '<p class="sub">Todavía no hay ventas tuyas en la prueba.</p>';
 VMIS.forEach(v=>{VTK[v.id]=v});const cnt={};VMIS.forEach(v=>{cnt[v.estado]=(cnt[v.estado]||0)+1});
 return '<div class="kpi">'+VEST.map(e=>'<div><b>'+(cnt[e]||0)+'</b><span>'+e+'</span></div>').join("")+'</div><p class="sub">Un toque cambia el estado y se guarda solo.</p><div style="overflow:auto"><table><thead><tr><th>Estado</th><th>#</th><th>Fecha</th><th>Productos</th><th>Pago</th><th>Total</th><th></th></tr></thead><tbody>'+
  VMIS.map(v=>'<tr><td><div class="opc" style="flex-wrap:nowrap">'+VEST.map((e,ei)=>'<button type="button" class="'+(v.estado===e?"sel":"")+'" onclick="vEst('+v.id+','+ei+')">'+e+'</button>').join("")+'</div></td><td>'+v.id+'</td><td>'+new Date(v.fecha).toLocaleString("es-AR",{dateStyle:"short",timeStyle:"short"})+'</td><td>'+(v.items||[]).map(i=>esc(i.cant)+' × '+esc(i.nombre)).join("<br>")+'</td><td>'+esc(v.medio||"—")+'<div class="sub">'+(v.tipo==="reventa"?"Reventa":"Público")+'</div></td><td class="n"><b>'+pesos(v.total)+'</b></td><td><button type="button" onclick="vTicket('+v.id+')">Ticket</button></td></tr>').join("")+'</tbody></table></div>'}
async function vEst(id,ei){const v=(VMIS||[]).find(x=>x.id===id),e=VEST[ei];if(!v||v.estado===e)return;const ant=v.estado;v.estado=e;pintar();
 const r=await fetch("/api/venta-estado",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:id,estado:e})});
 if(r.status===401){location.href="/";return}if(!r.ok){v.estado=ant;pintar();alert("No se guardó el estado")}}

`;

function appPage() {
  return page("Prueba paralela", `<header><h1>Prueba paralela · Proveedores</h1><form method="post" action="/salir"><button>Salir</button></form></header>
<nav class="tabs" id="vistas" style="padding:0 20px"></nav>
<div class="wrap"><aside><div class="t">Proveedores de prueba</div><div id="lista"></div></aside><main id="main"><p class="sub">Cargando…</p></main></div><div id="print"></div>`, APP_JS);
}

function cookies(req) {
  const o = {};
  (req.headers.get("cookie") || "").split(";").forEach(c => { const i = c.indexOf("="); if (i > 0) o[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
  return o;
}
const ck = (n, v, max) => `${n}=${encodeURIComponent(v)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${max}`;
function sesionCookies(s) { return [ck("pp_at", s.access_token, 60 * 60 * 24 * 7), ck("pp_rt", s.refresh_token, 60 * 60 * 24 * 30)]; }

async function auth(env, grant, body) {
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, "content-type": "application/json" }, body: JSON.stringify(body) });
  return r.ok ? r.json() : null;
}
async function rpc(env, token, fn, args) {
  return fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(args || {}) });
}
// Llama a la función con la sesión; si venció, la renueva una vez.
async function conSesion(req, env, fn, args) {
  const c = cookies(req); let set = [];
  if (!c.pp_at) return { status: 401 };
  let r = await rpc(env, c.pp_at, fn, args);
  if (r.status === 401 && c.pp_rt) {
    const s = await auth(env, "refresh_token", { refresh_token: c.pp_rt });
    if (!s) return { status: 401 };
    set = sesionCookies(s); r = await rpc(env, s.access_token, fn, args);
  }
  const txt = await r.text();
  if (!r.ok) { const sinAcceso = /sin acceso/.test(txt); return { status: sinAcceso || r.status === 401 ? 401 : 400, body: { error: sinAcceso ? "sin acceso" : "no se pudo guardar" }, set }; }
  return { status: 200, body: JSON.parse(txt), set };
}
function json(o, status, set = []) {
  const h = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  set.forEach(s => h.append("set-cookie", s));
  return new Response(JSON.stringify(o), { status, headers: h });
}
function html(s, status = 200, set = []) {
  const h = new Headers({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "same-origin" });
  set.forEach(x => h.append("set-cookie", x));
  return new Response(s, { status, headers: h });
}
const mismoOrigen = (req, url) => { const sf = req.headers.get("sec-fetch-site"); if (sf) return sf === "same-origin"; return (req.headers.get("origin") || url.origin) === url.origin; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "POST" && !mismoOrigen(req, url)) return new Response("Origen no permitido", { status: 403 });

    if (url.pathname === "/entrar" && req.method === "POST") {
      const f = await req.formData();
      const s = await auth(env, "password", { email: String(f.get("email") || ""), password: String(f.get("password") || "") });
      if (!s) return html(loginPage("Email o contraseña incorrectos."), 401);
      const t = await rpc(env, s.access_token, "prueba_datos");
      if (!t.ok) return html(loginPage("Ese usuario no tiene acceso a la prueba."), 403);
      return new Response(null, { status: 303, headers: [["location", "/"], ...sesionCookies(s).map(x => ["set-cookie", x])] });
    }
    if (url.pathname === "/salir" && req.method === "POST") {
      return new Response(null, { status: 303, headers: [["location", "/"], ["set-cookie", ck("pp_at", "", 0)], ["set-cookie", ck("pp_rt", "", 0)]] });
    }
    if (url.pathname === "/api/datos" && req.method === "GET") {
      const r = await conSesion(req, env, "prueba_datos");
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/proveedor" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || typeof b.datos !== "object" || !b.datos) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_guardar_proveedor", { p_id: b.id, p_datos: b.datos });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/producto" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      const campos = ["descuento_pct", "descuento2_pct", "pronto_pago_pct", "iva_pct", "percepcion_pct", "retencion_pct"];
      if (!Number.isInteger(b.id) || !campos.includes(b.campo) || !(b.valor === null || typeof b.valor === "string" || typeof b.valor === "number")) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_guardar_producto_pct", { p_id: b.id, p_campo: b.campo, p_valor: b.valor === null ? null : String(b.valor) });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/efecto" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (typeof b.codigo !== "string" || !["costo", "cuenta", "stock"].includes(b.campo) || typeof b.valor !== "boolean") return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_guardar_efecto", { p_codigo: b.codigo, p_campo: b.campo, p_valor: b.valor });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/tipo-agregar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (typeof b.nombre !== "string" || !b.nombre.trim() || b.nombre.length > 60) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_agregar_tipo", { p_nombre: b.nombre.trim() });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/tipo-quitar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (typeof b.codigo !== "string" || !b.codigo) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_quitar_tipo", { p_codigo: b.codigo });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/vincular" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || !Number.isInteger(b.proveedor)) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_vincular_proveedor", { p_id: b.id, p_id_proveedor: b.proveedor });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/efprov" && req.method === "GET") {
      const r = await conSesion(req, env, "prueba_efectos_prov", {});
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/efprov-guardar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.prov) || typeof b.codigo !== "string" || !["costo", "cuenta", "stock"].includes(b.campo) || typeof b.valor !== "boolean") return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_guardar_efecto_prov", { p_prov: b.prov, p_codigo: b.codigo, p_campo: b.campo, p_valor: b.valor });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/efprov-agregar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.prov) || typeof b.nombre !== "string" || !b.nombre.trim() || b.nombre.length > 60) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_agregar_tipo_prov", { p_prov: b.prov, p_nombre: b.nombre.trim() });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/efprov-quitar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.prov) || typeof b.codigo !== "string" || !b.codigo) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_quitar_tipo_prov", { p_prov: b.prov, p_codigo: b.codigo });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/vincular-varios" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Array.isArray(b.ids) || !b.ids.length || b.ids.length > 500 || !b.ids.every(Number.isInteger) || !Number.isInteger(b.proveedor)) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_vincular_varios", { p_ids: b.ids, p_id_proveedor: b.proveedor });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/decidir" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || !(b.decision === null || ["Buscar costo", "Costo en cero", "No se compra más"].includes(b.decision))) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_decidir", { p_id: b.id, p_decision: b.decision });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/acceso" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || [b.web, b.usuario, b.nota].some(v => v != null && typeof v !== "string")) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_guardar_acceso", { p_id: b.id, p_web: b.web || "", p_usuario: b.usuario || "", p_nota: b.nota || "" });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/reales" && req.method === "GET") {
      const r = await conSesion(req, env, "prueba_proveedores_reales");
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/correcto" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id)) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_elegir_correcto", { p_id: b.id });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/traer" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id)) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_traer_productos", { p_id: b.id });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/crear" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id)) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_crear_proveedor", { p_id_real: b.id, p_nombre: "" });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/vender" && req.method === "GET") {
      const r = await conSesion(req, env, "prueba_vender_datos", {});
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/mis-ventas" && req.method === "GET") {
      const r = await conSesion(req, env, "prueba_mis_ventas", {});
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/venta" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!["publico", "reventa"].includes(b.tipo) || typeof b.medio !== "string" || !Array.isArray(b.items) || !b.items.length || b.items.length > 200 || !b.items.every(x => x && Number.isInteger(x.id) && typeof x.cant === "number" && x.cant > 0 && x.cant <= 9999)) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_crear_venta", { p_tipo: b.tipo, p_medio: b.medio, p_items: b.items.map(x => ({ id: x.id, cant: x.cant })) });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/api/venta-estado" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || !["Registrada", "Entregada", "Enviada", "Anulada"].includes(b.estado)) return json({ error: "datos inválidos" }, 400);
      const r = await conSesion(req, env, "prueba_estado_venta", { p_id: b.id, p_estado: b.estado });
      return json(r.body || { error: "sin sesión" }, r.status, r.set);
    }
    if (url.pathname === "/" && req.method === "GET") {
      return cookies(req).pp_at ? html(appPage()) : html(loginPage(""));
    }
    return new Response("No encontrado", { status: 404 });
  }
};
