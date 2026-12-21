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
 const f=Object.assign({lista_on:false,lista_fuente:"link",lista_link:null,web_on:false,web_link:null,web_usuario:null,actualizar:false,recordatorio_dias:null,alta:null},p.f||{});
 PV_IMP.forEach(x=>["lista","web"].forEach(b=>{if(f[b+"_"+x[0]+"_con"]==null)f[b+"_"+x[0]+"_con"]=false;if(f[b+"_"+x[0]+"_pct"]===undefined)f[b+"_"+x[0]+"_pct"]=null}));
 PVE={rs:p.rs||"",cuit:p.cuit||"",tel:p.tel||"",cont:p.cont||"",mail:p.mail||"",f:f};vista="proveedor";pintar();window.scrollTo(0,0)}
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
function pvLink(u){return /^https:\/\/\S+$/.test(String(u||""))?' <a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Abrir</a>':''}
function pvBloque(b){const f=PVE.f,on=!!f[b+"_on"],tit=b==="lista"?"Lista":"Web";
 let h='<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">'+tit+'</p><span class="opc">'+pvBtn(on,"Sí","pvSet(&quot;"+b+"_on&quot;,true)")+pvBtn(!on,"No","pvSet(&quot;"+b+"_on&quot;,false)")+'</span></div>';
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
  '<label class="cglab">Alta<input type="date" value="'+esc(f.alta||"")+'" onchange="pvTxt(&quot;alta&quot;,this.value||null)"></label></div></div>';
 h+=pvBloque("lista")+pvBloque("web");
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
