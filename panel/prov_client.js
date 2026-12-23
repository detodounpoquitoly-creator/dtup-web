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
 const toca=(PV||[]).filter(p=>p.ct),dif=(PV||[]).filter(p=>Number(p.cd)>0);
 const av=(toca.length?'<div class="ok cgaviso"><b>Toca comparar costos con la web:</b> '+toca.map(p=>esc(p.n)).join(", ")+'.</div>':'')+(dif.length?'<div class="ok cgaviso"><b>Costos distintos para decidir:</b> '+dif.map(p=>esc(p.n)+" ("+Number(p.cd)+")").join(", ")+'.</div>':'');
 if(!ps.length){d.innerHTML='<p class="cvacio">'+(PV.length?"Ningún proveedor coincide con la búsqueda.":"No hay proveedores cargados.")+'</p>';return}
 d.innerHTML=ps.map(p=>{const f=p.f||{};const fu=[f.lista_on&&"Lista",f.web_on&&"Web"].filter(Boolean).join(" y ");
  return '<div class="vrow pvrow" onclick="pvAbrir('+Number(p.id)+')"><span class="cgnom"><b>'+esc(p.n)+'</b>'+(p.ct?' <span class="pvtag">toca comparar</span>':'')+(Number(p.cd)>0?' <span class="pvtag">'+Number(p.cd)+' para decidir</span>':'')+(String(p.est||"").toLowerCase()==="inactivo"?' <span class="sub">(inactivo)</span>':'')+'<span class="sub"> '+esc(fu||"Sin lista ni web")+'</span></span><span class="opc"><span class="sub">'+(p.saldo==null?"Sin cuenta":pesos(p.saldo))+'</span><button type="button">Ver ficha</button></span></div>'}).join("");d.innerHTML=av+d.innerHTML}
function pvAbrir(id){const p=pvDe(id);if(!p)return;PVID=id;PVMSG="";PVCOMP=null;PVVER=false;
 const f=Object.assign({costo_fuente:null,ingreso_iva_con:false,lista_on:false,lista_fuente:"link",lista_link:null,web_on:false,web_link:null,web_usuario:null,actualizar:false,recordatorio_dias:null,alta:null},p.f||{});
 PV_IMP.forEach(x=>["lista","web"].forEach(b=>{if(f[b+"_"+x[0]+"_con"]==null)f[b+"_"+x[0]+"_con"]=false;if(f[b+"_"+x[0]+"_pct"]===undefined)f[b+"_"+x[0]+"_pct"]=null}));
 const altaPre=!f.alta&&!!p.pa;if(altaPre)f.alta=String(p.pa).slice(0,10);
 PVE={rs:p.rs||"",cuit:p.cuit||"",tel:p.tel||"",cont:p.cont||"",mail:p.mail||"",f:f,altaPre:altaPre};
 if(f.datos_comp==null&&(!p.rs||!p.cuit||!p.tel||!p.cont||!p.mail))setTimeout(pvCompletar,0);PVP=null;PVPQ="";PVPRES=null;PVPQUI=null;PVPMOV=null;PVPMSG="";PVC=null;PVCBUSY=false;vista="proveedor";pintar();window.scrollTo(0,0);pvpCargar();pvcCargar();PVK=null;PVKTODOS=false;PVKVER={};PVKCONF=null;PVKMSG="";pvqCargar()}
let PVC=null,PVCBUSY=false;
let PVK=null,PVKTODOS=false,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="";
async function pvqCargar(){const id=PVID;const r=await adm("prov_costo_comp",{id:id});if(PVID!==id)return;PVK=r.ok&&r.j?r.j:{error:(r.j&&r.j.error)||"No se pudo leer la comparación de costos."};if(vista==="proveedor")pvRe()}
function pvqF(d){if(!d)return "Sin fecha";const p=String(d).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function pvqVer(id){PVKVER[id]=!PVKVER[id];pvRe()}
function pvqTodos(){PVKTODOS=!PVKTODOS;pvRe()}
function pvqPedir(id,item,acc,src){PVKCONF={id:id,item:item,acc:acc,src:src||"ingreso"};PVKMSG="";pvRe()}
function pvqCancelar(){PVKCONF=null;pvRe()}
async function pvqConfirmar(){const c=PVKCONF;if(!c||PVKBUSY)return;PVKBUSY=true;pvRe();const r=c.src==="web"?await adm("prov_costo_web",{prod:c.id,accion:c.acc}):await adm("prov_costo_ing",{prod:c.id,item:c.item,accion:c.acc});PVKBUSY=false;
 if(r.ok&&r.j){PVK=r.j;PVKCONF=null;PVKMSG=c.acc==="aplicar"?"Costo cambiado y recalculado.":"Se dejó el costo como estaba."}else PVKMSG=(r.j&&r.j.error)||"No se pudo guardar la decisión.";pvRe()}
function pvqHtml(){if(!PVK)return '<div class="ecard pvsec"><p class="cgpaso">Comparación de costos</p><p class="sub">Cargando…</p></div>';
 if(PVK.error)return '<div class="ecard pvsec"><p class="cgpaso">Comparación de costos</p><p class="sub">'+esc(PVK.error)+'</p></div>';
 const q=PVK,fs=(q.filas||[]).filter(x=>PVKTODOS||x.rev),N=v=>Number(v);
 const ly=typeof YO!=="undefined"&&YO&&YO.perfil==="absoluta";
 const NOM={neto:"Neto final",ingreso:"Ingreso",web:"Web"};
 const dec=x=>{if(x.hijo&&x.rev)return '<span class="sub">Fraccionado: su costo sigue al producto padre</span>';
  const src=x.nuevo,g=x.ing,w=x.web;if(!x.rev||!ly||(src==="ingreso"&&!g)||(src==="web"&&!(w&&w.calc)))return x.dejado?'<span class="sub">Dejado como estaba</span>':'';
  const it=src==="ingreso"?Number(g.item):0,up=x.res_nuevo==="Mayor",a='pvqPedir('+Number(x.id)+','+it+',&quot;';
  return '<span class="opc"><button type="button"'+(PVKBUSY?" disabled":"")+' onclick="'+a+'aplicar&quot;,&quot;'+src+'&quot;)">'+(up?"Aumentar":"Bajar")+'</button><button type="button"'+(PVKBUSY?" disabled":"")+' onclick="'+a+'dejar&quot;,&quot;'+src+'&quot;)">No hacer nada</button></span><div class="sub">Según '+NOM[src]+'</div>'};
 const conf=x=>{const c=PVKCONF;if(!c||c.id!==x.id)return '';let t;
  if(c.src==="web"){const w=x.web;if(!w)return '';
   t=c.acc==="aplicar"?'¿Cambiar el Costo-01 (sin impuestos ni descuentos) a '+pesos(N(w.c01))+', que es el precio de la web sin IVA, y recalcular? El Neto final pasa de '+(x.neto==null?"sin costo":pesos(N(x.neto)))+' a '+pesos(N(w.fin))+'. Los descuentos del producto quedan como están ('+N(w.pd1)+' %'+(N(w.pd2)?' y '+N(w.pd2)+' %':'')+').':'¿Dejar el costo como está? Sale de la lista hasta que se vuelva a leer la web.'}
  else{const g=x.ing;if(!g)return '';
   if(c.acc==="aplicar"){t='¿Cambiar el Costo-01 (sin impuestos ni descuentos) a '+pesos(N(g.c01))+' y recalcular? El Neto final pasa de '+(x.neto==null?"sin costo":pesos(N(x.neto)))+' a '+pesos(N(g.pred))+'.';
    if(N(g.pd1)!==N(g.d1)||N(g.pd2)!==N(g.d2))t+=' Ojo: el comprobante tiene Desc-01 '+N(g.d1)+' %'+(N(g.d2)?' y Desc-02 '+N(g.d2)+' %':'')+', y el producto hoy tiene '+N(g.pd1)+' %'+(N(g.pd2)?' y '+N(g.pd2)+' %':'')+'. El descuento del comprobante también pasa al producto.'}
   else t='¿Dejar el costo como está? Sale de la lista hasta que llegue otro comprobante.'}
  return '<tr><td colspan="7"><div class="pvqconf"><b>'+t+'</b> <span class="opc"><button type="button" class="sel"'+(PVKBUSY?" disabled":"")+' onclick="pvqConfirmar()">'+(c.acc==="aplicar"?"Sí, cambiar":"Sí, dejar")+'</button><button type="button"'+(PVKBUSY?" disabled":"")+' onclick="pvqCancelar()">Cancelar</button></span></div></td></tr>'};
 const ren=(nom,k)=>'<tr><td><b>'+nom+'</b></td>'+(k?[pesos(N(k.c01)),N(k.d1)+" %",pesos(N(k.d1s)),pesos(N(k.c02)),N(k.d2)+" %",pesos(N(k.d2s)),pesos(N(k.c03)),N(k.ivap)+" %",pesos(N(k.ivas)),N(k.piibbp)+" %",pesos(N(k.piibbs)),N(k.pivap)+" %",pesos(N(k.pivas)),'<b>'+pesos(N(k.fin))+'</b>'].map(v=>'<td class="n">'+v+'</td>').join(""):'<td colspan="14" class="sub">Sin datos</td>')+'</tr>';
 const fila=x=>{const g=x.ing,w=x.web,nv=NOM[x.nuevo]||"Neto final",hay=x.sis||g||(w&&w.calc);
  let h='<tr><td>'+dec(x)+'</td><td>'+esc(x.n)+(x.rev?'<div class="sub"><b>Para revisar</b></div>':'')+'</td>'+
   '<td class="n">'+(x.neto==null?"Sin costo":pesos(N(x.neto)))+'<div class="sub">'+pvqF(x.neto_f)+'</div></td>'+
   '<td class="n">'+(g?pesos(N(g.fin))+'<div class="sub">'+pvqF(g.f)+'</div>':'Sin comprobante')+'</td>'+
   '<td>'+(x.res_ing?'<b>'+esc(x.res_ing)+'</b>':'—')+'<div class="sub">Manda: '+nv+'</div></td>'+
   '<td>'+(w=>!w?'<span class="sub">Sin leer todavía</span>':(w.p==null?'<b>No encontrado</b>':'<b>'+esc(w.res)+(w.res==="Mayor"?" · para confirmar":w.res==="Menor"?" · para revisar":"")+'</b><div>'+pesos(N(w.fin))+'</div><div class="sub">Web '+pesos(N(w.p))+' · '+pvqF(w.f)+'</div>')+(w.nom?'<div class="sub">'+esc(w.nom)+'</div>':'')+(w.nota?'<div class="sub">'+esc(w.nota)+'</div>':''))(w)+'</td>'+
   '<td>'+(hay?'<button type="button" onclick="pvqVer('+Number(x.id)+')">'+(PVKVER[x.id]?"Ocultar cálculo":"Ver cálculo")+'</button>':'')+'</td></tr>'+conf(x);
  if(hay&&PVKVER[x.id])h+='<tr><td colspan="7"><div class="pvqcalc"><table><thead><tr><th>Renglón</th><th>Costo-01</th><th>Desc-01 %</th><th>Desc-01 $</th><th>Costo-02</th><th>Desc-02 %</th><th>Desc-02 $</th><th>Costo-03</th><th>IVA %</th><th>IVA $</th><th>PIIBB %</th><th>PIIBB $</th><th>PIVA %</th><th>PIVA $</th><th>Final</th></tr></thead><tbody>'+
   ren("Neto final",x.sis)+ren("Ingreso",g)+ren("Web",w&&w.calc)+
   '</tbody></table><p class="sub">Neto final: lo que da hoy el Costo-01 del sistema con los descuentos e impuestos del producto'+(x.sis&&x.neto!=null&&Math.abs(N(x.sis.fin)-N(x.neto))>=0.01?' (el guardado es '+pesos(N(x.neto))+')':'')+'.'+(g?' Ingreso: del comprobante '+esc(g.comp||"")+(N(g.d3)>0?', también tiene Desc-03 de '+N(g.d3)+' % (incluido en Costo-03)':'')+'.':'')+(w&&w.calc?' Web: el Costo-01 es el precio de la web ('+pesos(N(w.p))+') sin IVA, con los descuentos del producto.':'')+'</p></div></td></tr>';
  return h};
 return '<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">Comparación de costos ('+N(q.revision)+' para revisar)</p><button type="button" onclick="pvqTodos()">'+(PVKTODOS?"Ver solo los para revisar":"Ver todos ("+N(q.total)+")")+'</button></div>'+
  '<p class="sub">Cada producto compara su Neto final con el Ingreso (último comprobante) y la Web o Lista, pasados por la tabla de comparaciones hasta el costo final. Manda la fecha más nueva; si es Mayor o Menor queda para revisar.</p>'+
  '<p class="sub">'+N(q.total)+' productos: '+N(q.revision)+' para revisar · '+N(q.igual)+' iguales · '+N(q.neto_mas_nuevo)+' con el Neto final más nuevo · '+N(q.sin_ingreso)+' sin comprobante de ingreso'+(N(q.web_nf)?' · '+N(q.web_nf)+' no encontrados en la web':'')+(N(q.dejados)?' · '+N(q.dejados)+' dejados como estaban':'')+(N(q.sin_neto)?' · '+N(q.sin_neto)+' sin Neto final':'')+'. Aumentar o Bajar cambia el Costo-01 y recalcula el Neto final con los descuentos del comprobante y los impuestos del producto.</p>'+(PVKMSG?'<p><b>'+esc(PVKMSG)+'</b></p>':'')+
  (fs.length?'<div class="pvqwrap"><table><thead><tr><th>Decidir</th><th>Producto</th><th class="n">Neto final</th><th class="n">Ingreso</th><th>Resultado</th><th>Web / Lista</th><th></th></tr></thead><tbody>'+fs.map(fila).join("")+'</tbody></table></div>':'<p class="sub">No hay productos para revisar.</p>')+'</div>'}
async function pvcCargar(){const id=PVID;const r=await adm("prov_costo_estado",{id:id});if(PVID!==id)return;PVC=r.ok&&r.j?r.j:{error:(r.j&&r.j.error)||"No se pudo leer la comparación."};if(vista==="proveedor")pvRe()}
function pvcLista(j){const p=pvDe(PVID);if(p){p.cd=(j.difs||[]).length;p.ct=!!j.toca}}
async function pvcPedir(){if(PVCBUSY)return;const id=PVID;PVCBUSY=true;pvRe();const r=await adm("prov_costo_pedir",{id:id});PVCBUSY=false;if(PVID!==id)return;
 if(r.ok){PVC=r.j;pvcLista(r.j);PVMSG="Pedido guardado: decime en el chat \u201ccomparar "+(pvDe(id)||{}).n+"\u201d y lo hago en tu Chrome."}else PVMSG=(r.j&&r.j.error)||"No se pudo pedir la comparación.";pvRe()}
async function pvcResolver(dif,acc){if(PVCBUSY)return;const id=PVID;PVCBUSY=true;pvRe();const r=await adm("prov_costo_resolver",{id:id,dif:dif,accion:acc});PVCBUSY=false;if(PVID!==id)return;
 if(r.ok){PVC=r.j;pvcLista(r.j);PVMSG=acc==="confirmar"?(dif==null?"Costos actualizados con los de la web.":"Costo actualizado con el de la web."):"Se dejó el costo como estaba.";if(acc==="confirmar")pvpCargar()}else PVMSG=(r.j&&r.j.error)||"No se pudo guardar la decisión.";pvRe()}
function pvcHtml(){const f=PVE.f;if(!f.actualizar)return '';
 if(f.costo_fuente!=="web")return '<p class="sub">La comparación con la web es para proveedores con costo Web.</p>';
 if(!PVC)return '<p class="sub">Leyendo la última comparación…</p>';if(PVC.error)return '<p class="sub">'+esc(PVC.error)+'</p>';
 const u=PVC.ultima;let h='<p class="sub">'+(u?'Última comparación: '+esc(fAR(u.at))+' · '+Number(u.leidos)+' leídos, '+Number(u.iguales)+' iguales, '+Number(u.dif)+' distintos'+(u.nf?', '+Number(u.nf)+' no encontrados':'')+'.':'Todavía no se comparó con la web.')+
  (PVC.vence?(PVC.toca?' <b>Toca comparar.</b>':' Próxima: '+esc(pvFecha(PVC.vence))+'.'):'')+'</p>';
 if(PVC.pedido)h+='<p class="sub"><b>Pedido</b> el '+esc(fAR(PVC.pedido.at))+(PVC.pedido.por?' por '+esc(PVC.pedido.por):'')+'. Lo hago yo en tu Chrome: decime \u201ccomparar '+esc((pvDe(PVID)||{}).n||"")+'\u201d en el chat.</p>';
 else h+='<div class="opc" style="margin-top:8px"><button type="button" class="neg"'+(PVCBUSY?" disabled":"")+' onclick="pvcPedir()">Comparar costos con la web</button></div>';
 return h}
function pvcDifHtml(){const ds=PVC&&PVC.difs||[];if(!ds.length)return '';
 const L={AUMENTO:"Aumentar",BAJA:"Bajar",NUEVO:"Cargar costo"},nw=ds.filter(d=>d.tipo!=="NO_ENCONTRADO").length,nf=ds.length-nw;
 return '<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">Costos distintos en la web ('+nw+')'+(nf?' · No encontrados ('+nf+')':'')+'</p>'+(nw?'<button type="button"'+(PVCBUSY?" disabled":"")+' onclick="pvcResolver(null,&quot;confirmar&quot;)">Usar los '+nw+' de la web</button>':'')+'</div>'+
  '<p class="sub">Solo están los que no coinciden con el sistema. Cada producto se busca primero en la web de este proveedor; si no está, en su "Buscar también en"; si tampoco, queda como No encontrado. Los iguales no se muestran.</p>'+
  '<div class="kltab" style="overflow:auto;margin-top:10px"><table><thead><tr><th>Producto</th><th class="n">Nuestro</th><th class="n">Web</th><th class="n">Diferencia</th><th></th></tr></thead><tbody>'+
  ds.map(d=>{const n=d.nuestro==null?null:Number(d.nuestro);
   if(d.tipo==="NO_ENCONTRADO")return '<tr><td>'+esc(d.n||("Producto "+d.prod))+'</td><td class="n">'+(n==null?"Sin costo":pesos(n))+'</td><td class="n"><b>No encontrado</b></td><td class="n">—</td><td><span class="opc"><button type="button"'+(PVCBUSY?" disabled":"")+' onclick="pvcResolver('+Number(d.id)+',&quot;dejar&quot;)">No hacer nada</button></span></td></tr>';
   const w=Number(d.web),df=n==null?null:w-n;
   return '<tr><td>'+esc(d.n||("Producto "+d.prod))+(d.fte?'<div class="sub">Encontrado en '+esc(d.fte)+'</div>':'')+'</td><td class="n">'+(n==null?"Sin costo":pesos(n))+'</td><td class="n">'+pesos(w)+'</td><td class="n"><span class="pvdif '+(df==null?"":df>0?"up":"dn")+'">'+(df==null?"Nuevo":(df>0?"+":"")+pesos(df)+(n?" ("+(df>0?"+":"")+(df/n*100).toFixed(1).replace(".",",")+"%)":""))+'</span></td>'+
    '<td><span class="opc"><button type="button"'+(PVCBUSY?" disabled":"")+' onclick="pvcResolver('+Number(d.id)+',&quot;confirmar&quot;)">'+L[d.tipo]+'</button><button type="button"'+(PVCBUSY?" disabled":"")+' onclick="pvcResolver('+Number(d.id)+',&quot;dejar&quot;)">No hacer nada</button></span></td></tr>'}).join("")+'</tbody></table></div></div>'}
let PVCOMPL=false;
async function pvCompletar(){if(!PVE||PVCOMPL)return;const id=PVID;PVCOMPL=true;pvRe();
 try{const r=await fetch("/api/carga/proveedor/"+id+"/completar",{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:"{}"});const j=await r.json().catch(()=>({}));
  if(PVID!==id||!PVE)return;
  if(!r.ok){PVMSG=(j&&j.error?String(j.error).slice(0,300):"No se pudo leer el comprobante.");return}
  const c=j.puestos||{},M={razon_social:"rs",cuit:"cuit",telefono:"tel",contacto:"cont",email:"mail"},PK={razon_social:"rs",cuit:"cuit",telefono:"tel",contacto:"cont",email:"mail"},N={razon_social:"Razón social",cuit:"CUIT",telefono:"Teléfono",contacto:"Contacto",email:"Email"};const puestos=[];
  const p=pvDe(id);Object.keys(M).forEach(k=>{if(c[k]){if(!String(PVE[M[k]]||"").trim())PVE[M[k]]=c[k];if(p)p[PK[k]]=c[k];puestos.push(N[k]+": "+c[k])}});
  PVE.f.datos_comp=j.comprobante?1:0;if(p&&p.f)p.f.datos_comp=PVE.f.datos_comp;if(j.alta&&!PVE.f.alta){PVE.f.alta=j.alta;PVE.altaPre=false}
  PVMSG=j.comprobante?(puestos.length?"Datos completados del comprobante "+j.comprobante+": "+puestos.join(" · ")+".":"El comprobante "+j.comprobante+" no trae más datos para completar."):(j.aviso||"")}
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
 if(f.costo_fuente!==b)return "";
 let h='<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">'+tit+'</p></div>';
 if(b==="lista")h+='<label class="cglab">Link del archivo'+pvLink(f.lista_link)+'<input value="'+esc(f.lista_link||"")+'" placeholder="https://drive.google.com/…" oninput="pvTxt(&quot;lista_link&quot;,this.value)"></label>';
 else h+='<div class="cggrid"><label class="cglab">Link web'+pvLink(f.web_link)+'<input value="'+esc(f.web_link||"")+'" oninput="pvTxt(&quot;web_link&quot;,this.value)"></label><label class="cglab">Usuario<input value="'+esc(f.web_usuario||"")+'" oninput="pvTxt(&quot;web_usuario&quot;,this.value)"></label></div><p class="sub">La clave no se guarda acá: va en el gestor de contraseñas de Google.</p>';
 return h+pvCosto(b)+'</div>'}
function pintarProvFicha(m){const p=pvDe(PVID);if(!p||!PVE){vista="proveedores";return pintar()}const f=PVE.f,e=PVE;
 const inp=(k,lab,extra)=>'<label class="cglab">'+lab+'<input value="'+esc(e[k])+'" oninput="pvDato(&quot;'+k+'&quot;,this.value)"'+(extra||"")+'></label>';
 let h=volverA("proveedores","Proveedores")+'<div class="cbar"><div><h2>Proveedor · '+esc(p.n)+'</h2></div></div>'+(PVMSG?'<div class="ok" role="status">'+esc(PVMSG)+'</div>':'');
 h+='<div class="ecard pvsec"><p class="cgpaso">Datos</p><div class="cggrid">'+inp("rs","Razón social")+inp("cuit","CUIT",' inputmode="numeric" maxlength="15"')+inp("tel","Teléfono",' maxlength="30"')+inp("cont","Contacto")+inp("mail","Email",' type="email"')+
  '<label class="cglab">Alta<input type="date" value="'+esc(f.alta||"")+'" onchange="pvTxt(&quot;alta&quot;,this.value||null);PVE.altaPre=false"></label></div>'+
  (e.altaPre?'<p class="sub">Alta precargada con la fecha del primer comprobante aprobado: se guarda con Guardar cambios.</p>':'')+
  (PVCOMPL?'<p class="sub">Completando los datos vacíos con el último comprobante…</p>':'')+'</div>';
 h+=pvFuenteHtml(p)+pvBloque("lista")+pvBloque("web");h+=pvpCardHtml();
 h+='<div class="ecard pvsec"><div class="pvcab"><p class="cgpaso">Botón Actualizar</p><span class="opc">'+pvBtn(!f.actualizar,"Off","pvSet(&quot;actualizar&quot;,false)")+pvBtn(!!f.actualizar,"On","pvSet(&quot;actualizar&quot;,true)")+'</span></div>'+
  '<label class="pvpct">Repetición de recordatorio: cada <input inputmode="numeric" maxlength="3" value="'+esc(f.recordatorio_dias==null?"":f.recordatorio_dias)+'" oninput="pvTxt(&quot;recordatorio_dias&quot;,this.value.trim()===&quot;&quot;?null:Number(this.value))"> días</label>'+pvcHtml()+'</div>'+pvcDifHtml()+pvqHtml();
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
