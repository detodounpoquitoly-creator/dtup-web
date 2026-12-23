/* ===== Proveedores (Ly 21/12, dibujo "Proveedor • NOMBRE") =====
   Ficha: datos, Lista y Web (fuente y tipo de costo con %), Actualizar Off/On, recordatorio cada N días
   y cuenta corriente (saldo de la base, como el tablero) con sus comprobantes. */
let PV=null,PVQ="",PVID=null,PVE=null,PVMSG="",PVCOMP=null,PVVER=false,PVBUSY=false;
const PV_IMP=[["iva","IVA"],["piibb","Perc. IIBB"],["piva","Perc. IVA"]];
function pvFecha(s){const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+"/"+m[2]+"/"+m[1]:"—"}
async function pvCargar(){const r=await adm("prov_lista",{});PV=r.ok&&Array.isArray(r.j)?r.j:[];if(!r.ok)PVMSG=(r.j&&r.j.error)||"No se pudo traer la lista de proveedores.";if(vista==="proveedores"||vista==="proveedor")pintar()}
function pvDe(id){return (PV||[]).find(p=>p.id===id)||null}
function pintarProv(m){if(PV===null){m.innerHTML='<p class="sub">Cargando proveedores…</p>';pvCargar();return}
 m.innerHTML='<div class="cbar"><div><h2>Proveedores</h2><div class="sub">Tocá un proveedor para ver su ficha.</div></div></div>'+(PVMSG?'<div class="ok">'+esc(PVMSG)+'</div>':'')+
 '<input id="pvq" type="search" placeholder="Buscar proveedor…" value="'+esc(PVQ)+'" oninput="PVQ=this.value;pvLista()"><div id="pvl" style="margin-top:10px"></div>';pvLista()}
function pvLista(){const d=document.getElementById("pvl");if(!d)return;const q=nrm(PVQ);
 const ps=(PV||[]).filter(p=>!q||nrm(p.n+" "+(p.rs||"")+" "+(p.cuit||"")).includes(q));
 if(!ps.length){d.innerHTML='<p class="cvacio">'+(PV.length?"Ningún proveedor coincide con la búsqueda.":"No hay proveedores cargados.")+'</p>';return}
 d.innerHTML=ps.map(p=>{const f=p.f||{};const fu=[f.lista_on&&"Lista",f.web_on&&"Web"].filter(Boolean).join(" y ");
  return '<div class="vrow pvrow" onclick="pvAbrir('+Number(p.id)+')"><span class="cgnom"><b>'+esc(p.n)+'</b>'+(String(p.est||"").toLowerCase()==="inactivo"?' <span class="sub">(inactivo)</span>':'')+'<span class="sub"> '+esc(fu||"Sin lista ni web")+'</span></span><span class="opc"><span class="sub">'+(p.saldo==null?"Sin cuenta":pesos(p.saldo))+'</span><button type="button">Ver ficha</button></span></div>'}).join("")}
function pvAbrir(id){const p=pvDe(id);if(!p)return;PVID=id;PVMSG="";PVCOMP=null;PVVER=false;
 const f=Object.assign({costo_fuente:null,ingreso_iva_con:false,lista_on:false,lista_fuente:"link",lista_link:null,web_on:false,web_link:null,web_usuario:null,actualizar:false,recordatorio_dias:null,alta:null},p.f||{});
 PV_IMP.forEach(x=>["lista","web"].forEach(b=>{if(f[b+"_"+x[0]+"_con"]==null)f[b+"_"+x[0]+"_con"]=false;if(f[b+"_"+x[0]+"_pct"]===undefined)f[b+"_"+x[0]+"_pct"]=null}));
 const altaPre=!f.alta&&!!p.pa;if(altaPre)f.alta=String(p.pa).slice(0,10);
 PVE={rs:p.rs||"",cuit:p.cuit||"",tel:p.tel||"",cont:p.cont||"",mail:p.mail||"",f:f,altaPre:altaPre};PVP=null;PVPQ="";PVPRES=null;PVPQUI=null;PVPMOV=null;PVPMSG="";vista="proveedor";pintar();window.scrollTo(0,0);pvpCargar()}
let PVCOMPL=false;
async function pvCompletar(){if(!PVE||PVCOMPL)return;const id=PVID;PVCOMPL=true;PVMSG="";pvRe();
 try{const r=await fetch("/api/carga/proveedor/"+id+"/completar",{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:"{}"});const j=await r.json().catch(()=>({}));
  if(PVID!==id||!PVE)return;
  if(!r.ok){PVMSG=(j&&j.error?String(j.error).slice(0,300):"No se pudo leer el comprobante.");return}
  const c=j.cambios||{},M={telefono:"tel",contacto:"cont",email:"mail"},N={telefono:"Teléfono",contacto:"Contacto",email:"Email"};const puestos=[];
  Object.keys(M).forEach(k=>{if(c[k]&&!String(PVE[M[k]]||"").trim()){PVE[M[k]]=c[k];puestos.push(N[k]+": "+c[k])}});
  PVMSG=puestos.length?"Leído del comprobante "+(j.comprobante||"")+": "+puestos.join(" · ")+". Revisalos y tocá Guardar cambios.":"El comprobante "+(j.comprobante||"")+" no trae teléfono, contacto ni email para completar."}
 catch(e){PVMSG="No se pudo leer el comprobante."}
 finally{PVCOMPL=false;if(vista==="proveedor")pvRe()}}
function pvSet(k,v){if(!PVE)return;PVE.f[k]=v;pvRe()}
function pvDato(k,v){if(PVE)PVE[k]=v}
function pvTxt(k,v){if(PVE)PVE.f[k]=v}
function pvPct(k,v){if(!PVE)return;const t=String(v).replace(",",".").trim();PVE.f[k]=t===""?null:Number(t)}
function pvRe(){const m=document.getElementById("main");if(m&&vista==="proveedor")pintarProvFicha(m)}
function pvBtn(on,txt,js){return '<button type="button" class="'+(on?"sel":"")+'" onclick="'+js+'">'+txt+'</button>'}
function pvCosto(b){const f=PVE.f;let h='<p class="pvsub">Tipo de costo</p>';
 PV_IMP.forEach(x=>{const k=b+"_"+x[0],con=!!f[k+"_con"];
  h+='<div class="pvimp"><span><b>'+x[1]+'</b></span><span class="opc">'+pvBtn(con,"Con "+x[1],"pvSet(&quot;"+k+"_con&quot;,true)")+pvBtn(!con,"Sin "+x[1],"pvSet(&quot;"+k+"_con&quot;,false)")+'</span>'+
   (con?'<span></span>':'<label class="pvpct">+ <input inputmode="decimal" value="'+esc(f[k+"_pct"]==null?"":String(f[k+"_pct"]).replace(".",","))+'" oninput="pvPct(&quot;'+k+'_pct&quot;,this.value)"> %</label>')+'</div>'});
 return h}
function pvB(F){return F.costo_fuente||(F.lista_on?"lista":(F.web_on?"web":null))}
function pvFuente(x){if(!PVE)return;PVE.f.costo_fuente=x;if(x==="lista"||x==="web")PVE.f[x+"_on"]=true;pvRe();pvpRe()}
function pvFuenteHtml(p){const f=PVE.f,fu=f.costo_fuente,N={ingreso:"Ingreso",lista:"Lista",web:"Web"};
 let h='<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">Costo</p><span class="opc">'+["ingreso","lista","web"].map(x=>pvBtn(fu===x,N[x],"pvFuente(&quot;"+x+"&quot;)")).join("")+'</span></div>';
 if(!fu)h+='<p class="sub">Elegí de dónde sale el costo de este proveedor: uno solo.</p>';
 else if(fu==="ingreso"){const con=!!f.ingreso_iva_con;h+='<p class="sub">El costo sale de los comprobantes cargados ('+Number(p.nc||0)+'). En la tabla de productos está el último ingreso de cada uno.</p><p class="pvsub">Tipo de costo</p><div class="pvimp"><span><b>IVA</b></span><span class="opc">'+pvBtn(con,"Con IVA","pvSet(&quot;ingreso_iva_con&quot;,true)")+pvBtn(!con,"Sin IVA","pvSet(&quot;ingreso_iva_con&quot;,false)")+'</span><span></span></div>'}
 else h+='<p class="sub">El costo sale de '+(fu==="web"?"la Web":"la Lista")+': sus datos y su tipo de costo están en el bloque '+N[fu]+', acá abajo.</p>';
 return h+'</div>'}
function pvLink(u){return /^https:\/\/\S+$/.test(String(u||""))?' <a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Abrir</a>':''}
function pvBloque(b){const f=PVE.f,on=!!f[b+"_on"],tit=b==="lista"?"Lista":"Web";
 if(f.costo_fuente&&f.costo_fuente!==b)return "";
 let h='<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">'+tit+(f.costo_fuente===b?' <span class="pvtag">de acá sale el costo</span>':'')+'</p><span class="opc">'+pvBtn(on,"Sí","pvSet(&quot;"+b+"_on&quot;,true)")+pvBtn(!on,"No","pvSet(&quot;"+b+"_on&quot;,false)")+'</span></div>';
 if(!on)return h+'<p class="sub">'+(b==="lista"?"Este proveedor no tiene lista cargada.":"Este proveedor no tiene web cargada.")+'</p></div>';
 h+='<div class="pvcab"><p class="pvsub">Fuente</p><button type="button" disabled title="La pantalla de carga de listas viene después">Cargar productos</button></div>';
 if(b==="lista"){h+='<div class="opc">'+pvBtn(f.lista_fuente!=="archivo","Link archivo","pvSet(&quot;lista_fuente&quot;,&quot;link&quot;)")+pvBtn(f.lista_fuente==="archivo","Archivo","pvSet(&quot;lista_fuente&quot;,&quot;archivo&quot;)")+'</div>';
  h+=f.lista_fuente==="archivo"?'<p class="sub">El archivo se va a subir con Cargar productos (la pantalla de listas viene después).</p>':'<label class="cglab">Link del archivo'+pvLink(f.lista_link)+'<input value="'+esc(f.lista_link||"")+'" placeholder="https://drive.google.com/…" oninput="pvTxt(&quot;lista_link&quot;,this.value)"></label>'}
 else h+='<div class="cggrid"><label class="cglab">Link web'+pvLink(f.web_link)+'<input value="'+esc(f.web_link||"")+'" oninput="pvTxt(&quot;web_link&quot;,this.value)"></label><label class="cglab">Usuario<input value="'+esc(f.web_usuario||"")+'" oninput="pvTxt(&quot;web_usuario&quot;,this.value)"></label></div><p class="sub">La clave no se guarda acá: va en el gestor de contraseñas de Google.</p>';
 h+='<p class="sub" style="margin-top:6px">El botón Cargar productos queda listo para la pantalla de listas, que viene después.</p>';
 return h+pvCosto(b)+'</div>'}
function pintarProvFicha(m){const p=pvDe(PVID);if(!p||!PVE){vista="proveedores";return pintar()}const f=PVE.f,e=PVE;
 const inp=(k,lab,extra)=>'<label class="cglab">'+lab+'<input value="'+esc(e[k])+'" oninput="pvDato(&quot;'+k+'&quot;,this.value)"'+(extra||"")+'></label>';
 let h=volverA("proveedores","Proveedores")+'<div class="cbar"><div><h2>Proveedor · '+esc(p.n)+'</h2></div></div>'+(PVMSG?'<div class="ok" role="status">'+esc(PVMSG)+'</div>':'');
 h+='<div class="ecard pvsec"><p class="cgpaso">Datos</p><div class="cggrid">'+inp("rs","Razón social")+inp("cuit","CUIT",' inputmode="numeric" maxlength="15"')+inp("tel","Teléfono",' maxlength="30"')+inp("cont","Contacto")+inp("mail","Email",' type="email"')+
  '<label class="cglab">Alta<input type="date" value="'+esc(f.alta||"")+'" onchange="pvTxt(&quot;alta&quot;,this.value||null);PVE.altaPre=false"></label></div>'+
  (e.altaPre?'<p class="sub">Alta precargada con la fecha del primer comprobante aprobado: se guarda con Guardar cambios.</p>':'')+
  (!e.tel||!e.cont||!e.mail?'<div class="opc" style="margin-top:8px"><button type="button"'+(PVCOMPL?" disabled":"")+' onclick="pvCompletar()">'+(PVCOMPL?"Leyendo el comprobante…":"Completar desde el último comprobante")+'</button><span class="sub">Lee el comprobante más nuevo de este proveedor y llena solo los datos vacíos. Después revisalos y tocá Guardar cambios.</span></div>':'')+'</div>';
 h+=pvFuenteHtml(p)+pvBloque("lista")+pvBloque("web");h+=pvpCardHtml();
 h+='<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">Botón Actualizar</p><span class="opc">'+pvBtn(!f.actualizar,"Off","pvSet(&quot;actualizar&quot;,false)")+pvBtn(!!f.actualizar,"On","pvSet(&quot;actualizar&quot;,true)")+'</span></div>'+
  '<label class="pvpct">Repetición de recordatorio: cada <input inputmode="numeric" maxlength="3" value="'+esc(f.recordatorio_dias==null?"":f.recordatorio_dias)+'" oninput="pvTxt(&quot;recordatorio_dias&quot;,this.value.trim()===&quot;&quot;?null:Number(this.value))"> días</label></div>';
 h+='<div class="pvguardar"><button type="button" class="neg"'+(PVBUSY?" disabled":"")+' onclick="pvGuardar()">'+(PVBUSY?"Guardando…":"Guardar cambios")+'</button>'+(f.modificado_at?'<span class="sub">Última modificación: '+esc(fAR(f.modificado_at))+(f.modificado_por?' · '+esc(f.modificado_por):'')+'</span>':'')+'</div>';
 h+='<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">Cuenta corriente</p><button type="button" onclick="pvComp()">'+(PVVER?"Ocultar comprobantes":"Comprobantes ("+Number(p.nc||0)+")")+'</button></div>'+
  '<div class="pvcta"><span>Saldo: <b>'+(p.saldo==null?"Sin cuenta":pesos(p.saldo))+'</b></span><span>Fecha: <b>'+pvFecha(p.sf)+'</b></span></div>'+(PVVER?pvCompHtml():'')+'</div>';
 m.innerHTML=h}
function pvCompHtml(){if(PVCOMP===null)return '<p class="sub">Cargando comprobantes…</p>';if(!PVCOMP.length)return '<p class="sub">Este proveedor no tiene comprobantes.</p>';
 const ab=puede("comprobantes");
 return '<div class="kltab" style="overflow:auto;margin-top:10px"><table><thead><tr><th>Tipo</th><th>Número</th><th>Fecha</th><th style="text-align:right">Total</th><th>Estado</th>'+(ab?'<th></th>':'')+'</tr></thead><tbody>'+
  PVCOMP.map(c=>'<tr><td>'+esc(String(c.t||"").replace(/_/g," "))+'</td><td>'+esc(c.num||"")+'</td><td>'+pvFecha(c.f)+'</td><td class="n">'+pesos(c.tot)+'</td><td>'+esc(c.e||"")+'</td>'+(ab?'<td><button type="button" onclick="ccAbrir('+Number(c.id)+')">Abrir</button></td>':'')+'</tr>').join("")+'</tbody></table></div>'}
async function pvComp(){PVVER=!PVVER;pvRe();if(!PVVER||PVCOMP!==null)return;const id=PVID;const r=await adm("prov_comprobantes",{id:id});if(PVID!==id)return;PVCOMP=r.ok&&Array.isArray(r.j)?r.j:[];if(!r.ok)PVMSG=(r.j&&r.j.error)||"No se pudieron traer los comprobantes.";pvRe()}
async function pvGuardar(){if(!PVE||PVBUSY)return;const e=PVE,f=e.f,id=PVID;
 if(!String(e.rs).trim()){PVMSG="Falta la razón social.";return pvRe()}
 const malos=PV_IMP.flatMap(x=>["lista","web"].map(b=>[b,x])).filter(([b,x])=>{const v=f[b+"_"+x[0]+"_pct"];return v!=null&&!(Number.isFinite(v)&&v>=0&&v<=100)});
 if(malos.length){PVMSG="Revisá los porcentajes: van de 0 a 100.";return pvRe()}
 if(f.recordatorio_dias!=null&&!(Number.isInteger(f.recordatorio_dias)&&f.recordatorio_dias>=1&&f.recordatorio_dias<=365)){PVMSG="El recordatorio va de 1 a 365 días.";return pvRe()}
 PVBUSY=true;PVMSG="";pvRe();
 try{const a=await adm("prov_datos",{id:id,rs:String(e.rs).trim(),cuit:String(e.cuit).trim(),tel:String(e.tel).trim(),cont:String(e.cont).trim(),mail:String(e.mail).trim()});
  if(!a.ok){PVMSG=(a.j&&a.j.error)||"No se pudieron guardar los datos.";return}
  const fi={};Object.keys(f).forEach(k=>{if(k!=="modificado_at"&&k!=="modificado_por")fi[k]=f[k]});
  const b=await adm("prov_ficha",{id:id,f:fi});if(!b.ok){PVMSG=(b.j&&b.j.error)||"Los datos se guardaron, pero la ficha no.";return}
  const p=pvDe(id);if(p){const eraRs=p.n===p.rs;Object.assign(p,{rs:e.rs.trim(),cuit:e.cuit.trim()||null,tel:e.tel.trim()||null,cont:e.cont.trim()||null,mail:e.mail.trim()||null,f:b.j});if(eraRs)p.n=e.rs.trim()}
  PVE.f=Object.assign({},PVE.f,b.j);PVMSG="Ficha guardada."}
 finally{PVBUSY=false;if(vista==="proveedor")pvRe()}}
/* ===== Productos del proveedor (Ly 21/12, captura "Lista y productos" de la prueba) =====
   Mismos datos y cuenta que la prueba: Neto = Costo − Desc01 − Desc02 − PPago (uno sobre otro);
   Final = Neto + Iva + Piibb + Piva sobre el neto; si el producto no tiene impuesto propio usa el de la ficha
   (si la ficha dice "Con", ya viene incluido y no se suma). Quitar saca el producto de la lista de este proveedor, no lo borra. */
let PVP=null,PVPQ="",PVPRES=null,PVPQUI=null,PVPMOV=null,PVPMSG="",PVPT=0;
const PVP_C=[["d1","descuento_pct","Desc01"],["d2","descuento2_pct","Desc02"],["pp","pronto_pago_pct","PPago"],["iva","iva_pct","Iva"],["piibb","percepcion_pct","Piibb"],["piva","retencion_pct","Piva"]];
function pvNum(v){return v==null||v===""?null:Number(v)}
function pvCalc(x){const c=pvNum(x.c);if(c==null||!Number.isFinite(c))return null;let f=1;["d1","d2","pp"].forEach(k=>{const v=pvNum(x[k]);if(v!=null)f*=1-v/100});
 const F=PVE?PVE.f:{},B=pvB(F),n=c*f;let t=0;
 ["iva","piibb","piva"].forEach(k=>{let v=pvNum(x[k]);if(v==null&&B&&!F[B+"_"+k+"_con"])v=pvNum(F[B+"_"+k+"_pct"]);if(v!=null)t+=n*v/100});return {n,fin:n+t}}
function pvUlt(x,r){const u=pvNum(x.ui);if(u==null||!Number.isFinite(u))return '<span class="sub">Sin ingreso</span>';const t=u*(1+(pvNum(x.uiva)||0)/100);
 let d="";if(r&&t>0){const q=(r.fin-t)/t*100;d='<br><span class="pvdif'+(Math.abs(q)<0.5?'':(q>0?' up':' dn'))+'">'+(Math.abs(q)<0.5?"igual":(q>0?"+":"")+q.toLocaleString("es-AR",{maximumFractionDigits:1})+"%")+'</span>'}
 return pvM(t)+'<br><span class="sub">'+pvFecha(x.uf)+'</span>'+d}
function pvImpPre(k){if(!["iva","piibb","piva"].includes(k)||!PVE)return "";const F=PVE.f,B=pvB(F);if(!B)return "";if(B==="ingreso")return k==="iva"&&F.ingreso_iva_con?"incl.":"";
 if(F[B+"_"+k+"_con"])return "incl.";const v=F[B+"_"+k+"_pct"];return v==null?"":String(v).replace(".",",")}
function pvM(v){return v==null?"":Number(v).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2})}
async function pvpCargar(){const id=PVID;PVP={cargando:true};const r=await adm("prov_productos",{id:id});if(PVID!==id)return;PVP=r.ok&&r.j&&Array.isArray(r.j.items)?r.j:{items:[],lista:null,error:(r.j&&r.j.error)||"No se pudieron traer los productos."};pvpRe()}
function pvpCardHtml(){return '<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">Lista y productos'+(PVP&&PVP.items?' ('+PVP.items.length+')':'')+'</p></div><div id="pvprods">'+pvpHtml()+'</div></div>'}
function pvpRe(){const d=document.getElementById("pvprods");if(d&&vista==="proveedor")d.innerHTML=pvpHtml()}
function pvpHtml(){if(!PVP||PVP.cargando)return '<p class="sub">Cargando productos…</p>';
 const F=PVE?PVE.f:{},B=pvB(F);
 const imp=B==="ingreso"?"Costo de Ingreso · IVA "+(F.ingreso_iva_con?"incluido":"sin incluir"):B?PV_IMP.map(x=>x[1]+" "+(F[B+"_"+x[0]+"_con"]?"incluido":(F[B+"_"+x[0]+"_pct"]==null?"—":"+"+String(F[B+"_"+x[0]+"_pct"]).replace(".",",")+"%"))).join(" · "):"sin Lista ni Web en la ficha";
 let h=(PVP.error?'<div class="ok">'+esc(PVP.error)+'</div>':'')+(PVPMSG?'<div class="ok" role="status">'+esc(PVPMSG)+'</div>':'')+
  '<div class="pvcta"><span><b>'+esc(PVP.lista?PVP.lista.n:"Sin lista cargada")+'</b></span><span>'+esc(imp)+'</span></div>'+
  '<p class="sub">Neto = Costo − Desc01 − Desc02 − PPago (uno sobre otro). Final = Neto + Iva + Piibb + Piva sobre el neto. Si el producto no tiene impuesto propio, usa el de la ficha. Último ingreso = precio del último comprobante aprobado, con sus descuentos y su IVA; al lado, cuánto da el Final contra ese ingreso.</p>';
 h+='<div class="pvag"><input id="pvpq" type="search" placeholder="Agregar producto: buscá por nombre o código…" value="'+esc(PVPQ)+'" oninput="pvpBuscar(this.value)"><div id="pvpres">'+pvpResHtml()+'</div></div>';
 const its=PVP.items||[];if(!its.length)return h+'<p class="cvacio">Este proveedor no tiene productos en su lista.</p>';
 h+='<div class="kltab pvtab" style="overflow:auto;margin-top:10px"><table><thead><tr><th>Producto</th><th class="n">Costo</th>'+PVP_C.map(c=>'<th>'+c[2]+'</th>').join("")+'<th class="n">Neto</th><th class="n">Final</th><th class="n">Último ingreso</th><th></th></tr></thead><tbody>'+its.map(pvpFila).join("")+'</tbody></table></div>';
 return h}
function pvpFila(x){const r=pvCalc(x),id=Number(x.id);
 if(PVPQUI===id)return '<tr><td colspan="12"><div class="ok cgfila"><span>¿Quitar <b>'+esc(x.n)+'</b> de la lista de este proveedor? El producto no se borra: queda sin proveedor.</span> <button type="button" class="neg" onclick="pvpQuitarSi('+id+')">Sí, quitar</button><button type="button" onclick="PVPQUI=null;pvpRe()">No</button></div></td></tr>';
 return '<tr id="pvpf'+id+'"><td><b>'+esc(x.n)+'</b>'+(x.e&&x.e!=="ACTIVO"?' <span class="sub">('+esc(String(x.e).toLowerCase())+')</span>':'')+'</td><td class="n">'+(x.c==null?'<span class="sub">—</span>':pvM(x.c))+'</td>'+
  PVP_C.map(c=>'<td><input class="pvin" inputmode="decimal"'+(x.pr?'':' disabled title="Sin costo de lista cargado"')+' value="'+esc(x[c[0]]==null?"":String(x[c[0]]).replace(".",","))+'" placeholder="'+esc(pvImpPre(c[0]))+'" onchange="pvpPct('+id+',&quot;'+c[0]+'&quot;,this)"></td>').join("")+
  '<td class="n" id="pvpn'+id+'">'+(r?pvM(r.n):"")+'</td><td class="n" id="pvpt'+id+'"><b>'+(r?pvM(r.fin):"")+'</b></td><td class="n" id="pvpu'+id+'">'+pvUlt(x,r)+'</td><td><button type="button" onclick="PVPQUI='+id+';pvpRe()">Quitar</button></td></tr>'}
async function pvpPct(id,k,el){const x=(PVP.items||[]).find(p=>p.id===id);const c=PVP_C.find(z=>z[0]===k);if(!x||!c)return;
 const t=String(el.value).replace(",",".").trim(),v=t===""?null:Number(t);
 if(v!=null&&!(Number.isFinite(v)&&v>=0&&v<=100)){el.value=x[k]==null?"":String(x[k]).replace(".",",");PVPMSG="El porcentaje va de 0 a 100.";return pvpRe()}
 el.disabled=true;const r=await adm("prov_pct",{prov:PVID,id:id,campo:c[1],valor:v});el.disabled=false;
 if(!r.ok){el.value=x[k]==null?"":String(x[k]).replace(".",",");PVPMSG=(r.j&&r.j.error)||"No se guardó el porcentaje.";return pvpRe()}
 x[k]=v;const res=pvCalc(x),n=document.getElementById("pvpn"+id),f=document.getElementById("pvpt"+id);if(n)n.innerHTML=res?pvM(res.n):"";if(f)f.innerHTML="<b>"+(res?pvM(res.fin):"")+"</b>";const u=document.getElementById("pvpu"+id);if(u)u.innerHTML=pvUlt(x,res)}
async function pvpQuitarSi(id){const x=(PVP.items||[]).find(p=>p.id===id);const r=await adm("prov_quitar",{prov:PVID,id:id});PVPQUI=null;
 if(r.ok){PVP.items=PVP.items.filter(p=>p.id!==id);PVPMSG="Quitado de la lista: "+(x?x.n:"producto")+". El producto sigue en el sistema, sin proveedor."}else PVPMSG=(r.j&&r.j.error)||"No se pudo quitar.";pvRe()}
function pvpBuscar(q){PVPQ=q;PVPMOV=null;clearTimeout(PVPT);if(String(q).trim().length<2){PVPRES=null;const d=document.getElementById("pvpres");if(d)d.innerHTML="";return}
 PVPT=setTimeout(async()=>{const qq=PVPQ;const r=await adm("prov_buscar",{q:qq});if(qq!==PVPQ)return;PVPRES=r.ok&&Array.isArray(r.j)?r.j:[];const d=document.getElementById("pvpres");if(d)d.innerHTML=pvpResHtml()},300)}
function pvpResHtml(){if(!PVPRES)return "";if(!PVPRES.length)return '<p class="sub">No hay productos con ese nombre.</p>';const yo=pvDe(PVID),en=new Set((PVP&&PVP.items||[]).map(p=>p.id));
 return PVPRES.map(p=>{const id=Number(p.id);if(PVPMOV===id)return '<div class="ok cgfila"><span><b>'+esc(p.n)+'</b> está en la lista de '+esc(p.pv)+'. ¿Pasarlo a '+esc(yo?yo.n:"este proveedor")+'?</span> <button type="button" class="neg" onclick="pvpAgregarSi('+id+')">Sí, pasarlo</button><button type="button" onclick="PVPMOV=null;pvpResRe()">No</button></div>';
  return '<div class="vrow"><span class="cgnom">'+esc(p.n)+(p.e&&p.e!=="ACTIVO"?' <span class="sub">('+esc(String(p.e).toLowerCase())+')</span>':'')+'<span class="sub"> '+esc(p.pv?"Proveedor: "+p.pv:"Sin proveedor")+'</span></span><span class="opc">'+(en.has(id)?'<span class="sub">Ya está en la lista</span>':'<button type="button" onclick="'+(p.pv?'PVPMOV='+id+';pvpResRe()':'pvpAgregarSi('+id+')')+'">Agregar</button>')+'</span></div>'}).join("")}
function pvpResRe(){const d=document.getElementById("pvpres");if(d)d.innerHTML=pvpResHtml()}
async function pvpAgregarSi(id){const r=await adm("prov_agregar",{prov:PVID,id:id});PVPMOV=null;
 if(r.ok){PVPQ="";PVPRES=null;PVPMSG="Producto agregado a la lista.";await pvpCargar();return}
 PVPMSG=(r.j&&r.j.error)||"No se pudo agregar.";pvpRe()}
