/* ===== Todos los productos (Ly 22/12): solo perfil absoluta. Todos los estados y todos los datos de cada producto,
   "así no hay información que yo no pueda ver". Solo muestra: no cambia nada. ===== */
let TPC={},TPCN="",TPV="productos",TPM=null,TP=null,TPQ="",TPE="",TPR="",TPN=0,TPF=null,TPFERR="";
const TPLOTE=100;
const TP_EST=["ACTIVO","PENDIENTE","INACTIVO","BAJA","BORRADO"];
const TP_REV=[
 ["padre_no_activo","Fracción con el padre no activo",p=>p.fr&&p.pa!=null&&p.pe!=="ACTIVO"],
 ["frac_stock","Fracción con stock guardado",p=>p.fr&&Number(p.s||0)!==0],
 ["frac_sin_padre","Fracción sin padre",p=>p.fr&&p.pa==null],
 ["con_fracciones","Con fracciones",p=>p.nh>0],
 ["dup","Desactivados por duplicado",p=>p.dup],
 ["sin_precio","Sin precio público",p=>p.pub==null||Number(p.pub)===0],
 ["sin_prov","Sin proveedor",p=>!p.pv],
 ["sin_foto","Sin foto",p=>!p.img],
 ["vto","Con vencimiento",p=>!!p.vto],
 ["ins","Insumos",p=>p.ins],
 ["web_no","No visibles en la web",p=>!p.web],
 ["corr","Corregidos",p=>!!TPC[p.id]]];
async function tpCargar(){const rc=await adm("correcciones_lista",{});TPC={};if(rc.ok&&Array.isArray(rc.j))rc.j.forEach(c=>{if(!TPC[c.id])TPC[c.id]=c});const r=await adm("todos_lista",{});TP=r.ok&&Array.isArray(r.j)?r.j:{error:(r.j&&r.j.error)||"No se pudieron traer los productos."};
 if(Array.isArray(TP))TP.forEach(p=>{p.k=vnorm(p.n+" "+(p.m||"")+" "+(p.c||"")+" "+(p.cod||"")+" "+(p.ean||"")+" "+p.id+" "+(p.pv||"")+" "+(p.pn||""))});if(vista==="todos")pintar()}
function tpFiltrados(){const ws=vnorm(TPQ).split(" ").filter(Boolean);const rv=TP_REV.find(x=>x[0]===TPR);
 return TP.filter(p=>(!TPE||p.e===TPE)&&(!rv||rv[2](p))&&ws.every(w=>p.k.indexOf(w)>=0))}
function tpChip(sel,on,txt,n){return '<button type="button" class="'+(sel?"sel":"")+'" onclick="'+on+'">'+esc(txt)+(n!=null?' <span class="sub">'+n+'</span>':'')+'</button>'}
function pintarTodos(m){
 let h='<h2>Todos los productos</h2><div class="opc tpsub">'+tpChip(TPV==="productos","tpVer(&quot;productos&quot;)","Productos",null)+tpChip(TPV==="margenes","tpVer(&quot;margenes&quot;)","Márgenes",null)+'</div>';
 if(TPV==="margenes"){m.innerHTML=h+tpMargHtml();if(!TPM)tpMargCargar();return}
 h+='<div class="sub">Solo vos ves esta pantalla. Están todos los productos en todos los estados, con fracciones, insumos y duplicados. Tocá un producto para ver todos sus datos.</div>';
 if(!TP){m.innerHTML=h+'<p class="sub">Cargando…</p>';tpCargar();return}
 if(!Array.isArray(TP)){m.innerHTML=h+'<p class="ok">'+esc(TP.error)+'</p>';TP=null;return}
 const cnt={};TP.forEach(p=>{cnt[p.e]=(cnt[p.e]||0)+1});const otros=Object.keys(cnt).filter(e=>TP_EST.indexOf(e)<0).sort();
 h+='<input id="tpq" type="search" placeholder="Buscar por nombre, código, marca, proveedor o ID" value="'+esc(TPQ)+'" oninput="TPQ=this.value;tpGrid()" style="margin:12px 0;border-radius:999px;padding-left:16px">';
 h+='<div class="sub tplab">Estado</div><div class="opc tpchips">'+tpChip(!TPE,"tpEst(&quot;&quot;)","Todos",TP.length)+TP_EST.concat(otros).filter(e=>cnt[e]).map(e=>tpChip(TPE===e,"tpEst(&quot;"+esc(e)+"&quot;)",tpEstN(e),cnt[e])).join("")+'</div>';
 h+='<div class="sub tplab">Para revisar</div><div class="opc tpchips">'+tpChip(!TPR,"tpRev(&quot;&quot;)","Nada",null)+TP_REV.map(x=>{const n=TP.filter(x[2]).length;return n?tpChip(TPR===x[0],"tpRev(&quot;"+x[0]+"&quot;)",x[1],n):""}).join("")+'</div>';
 h+='<div id="tpinfo" class="sub" style="margin:10px 0"></div><div style="overflow:auto" class="tpwrap"><table class="tpt"><thead><tr><th>ID</th><th>Estado</th><th>Producto</th><th>Padre o fracciones</th><th>Stock</th><th>Público</th><th>Reventa</th><th>Costo</th><th>Proveedor</th><th>Vence</th><th>Web</th><th>Última actualización</th></tr></thead><tbody id="tpb"></tbody></table></div><div id="tpmas" style="margin:12px 0"></div>';
 m.innerHTML=h;tpGrid()}
function tpEstN(e){const t={ACTIVO:"Activo",PENDIENTE:"Pendiente",INACTIVO:"Inactivo",BAJA:"Baja",BORRADO:"Borrado"};return t[e]||e||"Sin estado"}
function tpEst(e){TPE=e;pintar()}
function tpRev(k){TPR=k;pintar()}
function tpGrid(){const b=document.getElementById("tpb");if(!b||!Array.isArray(TP))return;TPN=0;b.innerHTML="";const l=tpFiltrados();
 document.getElementById("tpinfo").textContent=l.length+" productos";tpMas(l)}
function tpMas(l){l=l||tpFiltrados();const b=document.getElementById("tpb");if(!b)return;const parte=l.slice(TPN,TPN+TPLOTE);TPN+=parte.length;
 b.insertAdjacentHTML("beforeend",parte.map(tpFila).join(""));const mb=document.getElementById("tpmas");
 if(mb)mb.innerHTML=TPN<l.length?'<button type="button" onclick="tpMas()">Ver '+Math.min(TPLOTE,l.length-TPN)+' más (faltan '+(l.length-TPN)+')</button>':''}
function tpFila(p){const nota=[];if(p.ins)nota.push("Insumo");if(p.dup)nota.push("Desactivado por duplicado");
 const rel=p.fr?(p.pa!=null?'Fracción de '+esc(p.pn||("#"+p.pa))+' <span class="tpe tpe'+esc(p.pe||"x")+'">'+esc(tpEstN(p.pe))+'</span>':'Fracción sin padre'):(p.nh>0?p.nh+(p.nh===1?" fracción":" fracciones"):"—");
 return '<tr class="tpr'+(p.e!=="ACTIVO"?" tpno":"")+'" onclick="tpAbrir('+p.id+')"><td>'+p.id+'</td><td><span class="tpe tpe'+esc(p.e||"x")+'">'+esc(tpEstN(p.e))+'</span></td><td><b>'+esc(p.n)+'</b><div class="sub">'+esc([p.m,p.c,p.cod].filter(Boolean).join(" · "))+(nota.length?' · '+nota.join(" · "):'')+'</div>'+(p.e!=="ACTIVO"?'<div class="tpmot">'+esc(tpMotivos(p).map(x=>x[0]).join(" · "))+'</div>':(TPC[p.id]?'<div class="tpmot ok">Corregido '+esc(fechaHora(TPC[p.id].fecha))+'</div>':''))+'</td><td>'+rel+'</td><td class="n">'+(p.s==null?"—":esc(Number(p.s)))+'</td><td class="n">'+pesos(p.pub)+'</td><td class="n">'+pesos(p.rev)+'</td><td class="n">'+pesos(p.cost)+'</td><td>'+esc(p.pv||"—")+(p.alt?'<div class="sub">También en: '+esc(p.alt)+'</div>':'')+'</td><td>'+(p.vto?fVto(p.vto):"—")+'</td><td>'+(p.web?"Sí":"No")+'</td><td>'+(p.fa?fechaHora(p.fa):"—")+'</td></tr>'}
/* Ficha completa: todas las columnas del producto y todo lo relacionado. */
const TP_LBL={id_producto:"ID",codigo_interno:"Código interno",nombre:"Nombre",categoria:"Categoría",tiene_iva:"Tiene IVA",es_fraccion:"Es fracción",tipo_fraccion:"Tipo de fracción",stock_actual:"Stock actual",stock_minimo:"Stock mínimo",estado:"Estado",fecha_alta:"Fecha de alta",fecha_actualizacion:"Última actualización",marca:"Marca",descripcion:"Descripción",imagen_url:"Imagen",visible_web:"Visible en la web",usuario_actualizacion:"Actualizado por",precio_referencia:"Precio de referencia",imagen_url_opcion:"Imagen opcional",imagen_intentada_at:"Búsqueda de imagen",fuente_url:"Página de origen",imagen_intentos:"Intentos de imagen",stock_confirmado_at:"Stock confirmado",id_producto_padre:"ID del padre",cantidad_fraccion:"Cantidad de la fracción",percepcion_pct:"Percepción %",retencion_pct:"Retención %",codigo_ean:"Código de barras",descuento_pct:"Descuento 1 %",es_insumo:"Es insumo",ingresos_base:"Ingresos base",ingresos_base_hasta:"Ingresos base hasta",vencimiento:"Vencimiento",stock_referencia:"Stock de referencia",seccion:"Sección",costo_base:"Costo base",iva_pct:"IVA %",receta_id_producto:"Receta: producto",receta_pct:"Receta %",receta_cantidad:"Receta: cantidad",id_proveedor:"ID del proveedor",descuento_02_pct:"Descuento 2 %",descuento_03_pct:"Descuento 3 %",
 id_precio:"ID del precio",costo_unitario:"Costo unitario",margen_publico:"Margen público %",precio_publico:"Precio público",margen_reventa:"Margen reventa %",precio_reventa:"Precio reventa",
 id_oferta:"ID de la oferta",precio_oferta:"Precio de oferta",desde:"Desde",hasta:"Hasta",activa:"Activa",banner:"En el banner",
 id:"ID",id_lista:"ID de la lista",costo_lista:"Costo de lista",descuento2_pct:"Descuento 2 %",pronto_pago_pct:"Pronto pago %",decision:"Decisión",proveedor:"Proveedor",lista:"Lista",fecha_lista:"Fecha de la lista",
 id_movimiento:"ID",tipo_movimiento:"Tipo",cantidad:"Cantidad",stock_resultante:"Stock resultante",origen:"Origen",referencia_id:"Referencia",usuario_responsable:"Usuario",fecha_registro:"Fecha",
 id_historial:"ID",precio_unitario:"Precio unitario",fecha_documento:"Fecha del documento",tipo_fuente:"Fuente",numero_documento:"Número de documento",cantidad_unitaria:"Cantidad por unidad"};
function tpVal(k,v){if(v==null||v==="")return '<span class="sub">—</span>';if(typeof v==="boolean")return v?"Sí":"No";
 if(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v))return esc(fechaHora(/[zZ]|[+-]\d{2}:?\d{2}$/.test(v)?v:v+"Z"));
 if(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v))return esc(fVto(v));
 if(typeof v==="string"&&/^https:\/\//.test(v))return '<a href="'+esc(v)+'" target="_blank" rel="noopener">'+esc(v.length>60?v.slice(0,60)+"…":v)+'</a>';
 if(k==="estado")return '<span class="tpe tpe'+esc(v)+'">'+esc(tpEstN(v))+'</span>';
 if(typeof v==="object")return esc(JSON.stringify(v));return esc(v)}
function tpObj(o){if(!o)return '<p class="sub">No tiene.</p>';return '<div class="tpkv">'+Object.keys(o).map(k=>'<div><span>'+esc(TP_LBL[k]||k.replace(/_/g," "))+'</span><b>'+tpVal(k,o[k])+'</b></div>').join("")+'</div>'}
function tpLista(a){if(!a||!a.length)return '<p class="sub">No tiene.</p>';const ks=Object.keys(a[0]).filter(k=>k!=="id_producto");
 return '<div style="overflow:auto"><table><thead><tr>'+ks.map(k=>'<th>'+esc(TP_LBL[k]||k.replace(/_/g," "))+'</th>').join("")+'</tr></thead><tbody>'+a.map(r=>'<tr>'+ks.map(k=>'<td>'+tpVal(k,r[k])+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}
async function tpAbrir(id){TPF={id:id,d:null};TPAQ="";TPAP=null;TPAL="";TPAN="";TPAMSG="";TPFERR="";tpFicha();const r=await adm("todos_ficha",{id:id});if(!TPF||TPF.id!==id)return;
 if(r.ok&&r.j)TPF.d=r.j;else TPFERR=(r.j&&r.j.error)||"No se pudo traer el producto.";tpFicha()}
let TPAQ="",TPAP=null,TPAL="",TPAN="",TPAMSG="",TPABUSY=false;
function tpAltHtml(d){const as=d.alternativas||[];const O={compras:"le compraste",Ly:"lo pediste",panel:"cargado en el panel"};
 let h='<h3>Buscar también en</h3>'+(TPAMSG?'<p class="ok">'+esc(TPAMSG)+'</p>':'');
 h+=as.length?'<div class="tprel">'+as.map(a=>'<span class="tpalt"><b>'+esc(a.prov||"Link")+'</b>'+(a.link?' <a href="'+esc(a.link)+'" target="_blank" rel="noopener noreferrer">Abrir</a>':'')+(a.nota?' <span class="sub">'+esc(a.nota)+'</span>':'')+' <span class="sub">('+esc(O[a.origen]||a.origen)+')</span> <button type="button"'+(TPABUSY?" disabled":"")+' onclick="tpAltQuitar('+Number(a.id)+')">Quitar</button></span>').join("")+'</div>':'<p class="sub">Todavía no tiene otro lugar donde buscarlo.</p>';
 const q=nrm(TPAQ),ps=(d.provs||[]).filter(x=>q&&nrm(x.n).includes(q)&&!as.some(a=>a.pid===x.id)).slice(0,8),sel=(d.provs||[]).find(x=>x.id===TPAP);
 h+='<div class="tpaltadd"><input type="search" placeholder="Buscar proveedor…" value="'+esc(TPAQ)+'" oninput="TPAQ=this.value;tpFicha()">'+
  (ps.length?'<div class="opc">'+ps.map(x=>'<button type="button" class="'+(x.id===TPAP?"sel":"")+'" onclick="TPAP='+x.id+';tpFicha()">'+esc(x.n)+'</button>').join("")+'</div>':'')+
  (sel?'<p class="sub">Elegido: <b>'+esc(sel.n)+'</b></p>':'')+
  '<input placeholder="Link (opcional): https://…" value="'+esc(TPAL)+'" oninput="TPAL=this.value"><input placeholder="Nota (opcional)" maxlength="200" value="'+esc(TPAN)+'" oninput="TPAN=this.value">'+
  '<button type="button" class="neg"'+(TPABUSY?" disabled":"")+' onclick="tpAltAgregar()">Agregar</button></div>';
 return h}
async function tpAltAgregar(){if(!TPF||!TPF.d||TPABUSY)return;const id=TPF.id;TPABUSY=true;TPAMSG="";tpFicha();
 const r=await adm("prod_alt_agregar",{id:id,prov:TPAP,link:TPAL.trim(),nota:TPAN.trim()});TPABUSY=false;if(!TPF||TPF.id!==id)return;
 if(r.ok&&r.j){TPF.d=r.j;TPAQ="";TPAP=null;TPAL="";TPAN="";TPAMSG="Guardado.";tpAltLista(id,r.j)}else TPAMSG=(r.j&&r.j.error)||"No se pudo guardar.";tpFicha()}
async function tpAltQuitar(aid){if(!TPF||TPABUSY)return;const id=TPF.id;TPABUSY=true;TPAMSG="";tpFicha();const r=await adm("prod_alt_quitar",{id:aid});TPABUSY=false;if(!TPF||TPF.id!==id)return;
 if(r.ok&&r.j){TPF.d=r.j;TPAMSG="Quitado.";tpAltLista(id,r.j)}else TPAMSG=(r.j&&r.j.error)||"No se pudo quitar.";tpFicha()}
function tpAltLista(id,d){const x=(Array.isArray(TP)?TP:[]).find(p=>p.id===id);if(x){const n=(d.alternativas||[]).map(a=>a.prov||"link").join(", ");x.alt=n||null}}
function tpCerrar(){TPAQ="";TPAP=null;TPAL="";TPAN="";TPAMSG="";TPF=null;TPCN="";document.getElementById("capa").innerHTML=""}
function tpFicha(){if(!TPF)return;const d=TPF.d,p=d&&d.producto;let h='<div class="cmod" onclick="if(event.target===this)tpCerrar()"><div class="ecard skmod tpficha">';
 if(!d){h+=(TPFERR?'<p class="ok">'+esc(TPFERR)+'</p>':'<p class="sub">Cargando…</p>')+'<div class="opc" style="justify-content:flex-end"><button type="button" onclick="tpCerrar()">Cerrar</button></div></div></div>';document.getElementById("capa").innerHTML=h;return}
 const img=p.imagen_url||p.imagen_url_opcion;
 h+='<div class="tpcab">'+(img?'<img src="'+esc(img)+'" alt="">':'')+'<div><b>'+esc(p.nombre)+'</b><div class="sub">ID '+p.id_producto+' · <span class="tpe tpe'+esc(p.estado)+'">'+esc(tpEstN(p.estado))+'</span>'+(d.duplicado?' · Desactivado por duplicado':'')+'</div></div><button type="button" onclick="tpCerrar()">Cerrar</button></div>';
 h+=tpCorrHtml(p);
 if(d.padre)h+='<h3>Padre</h3><div class="tprel"><button type="button" onclick="tpAbrir('+d.padre.id+')">'+esc(d.padre.n)+' <span class="tpe tpe'+esc(d.padre.e)+'">'+esc(tpEstN(d.padre.e))+'</span> <span class="sub">Stock '+esc(d.padre.s==null?"—":Number(d.padre.s))+'</span></button></div>';
 else if(p.es_fraccion)h+='<h3>Padre</h3><p class="sub">Es fracción pero no tiene padre cargado.</p>';
 if(d.hijos&&d.hijos.length)h+='<h3>Fracciones</h3><div class="tprel">'+d.hijos.map(x=>'<button type="button" onclick="tpAbrir('+x.id+')">'+esc(x.n)+' <span class="tpe tpe'+esc(x.e)+'">'+esc(tpEstN(x.e))+'</span> <span class="sub">Stock '+esc(x.s==null?"—":Number(x.s))+'</span></button>').join("")+'</div>';
 h+='<h3>Datos del producto</h3>'+tpObj(p);
 h+='<h3>Precio</h3>'+tpObj(d.precio);
 h+='<h3>Ofertas</h3>'+tpLista(d.ofertas);
 h+='<h3>Proveedor</h3><p>'+esc(d.proveedor||"Sin proveedor")+'</p>'+tpAltHtml(d);
 h+='<h3>Lista del proveedor</h3>'+tpObj(d.lista);
 if(d.duplicado)h+='<h3>Desactivado por duplicado</h3>'+tpObj({usuario_responsable:d.duplicado.por,fecha_registro:d.duplicado.at});
 h+='<h3>Últimos movimientos de stock</h3>'+tpLista(d.movimientos);
 h+='<h3>Últimos costos</h3>'+tpLista(d.costos);
 h+='</div></div>';document.getElementById("capa").innerHTML=h}
/* Márgenes (Ly 22/12): subvista solo para el perfil absoluta, tabla margenes_categoria. Ly "Sí, editables": cada margen se guarda al cambiarlo; no recalcula precios. */
function tpVer(v){TPV=v;if(v==="margenes"&&TPM&&!Array.isArray(TPM))TPM=null;pintar()}
async function tpMargCargar(){const r=await adm("margenes_lista",{});TPM=r.ok&&Array.isArray(r.j)?r.j:{error:(r.j&&r.j.error)||"No se pudieron traer los márgenes."};if(vista==="todos"&&TPV==="margenes")pintar()}
function tpMargHtml(){if(!TPM)return '<p class="sub">Cargando…</p>';if(!Array.isArray(TPM))return '<p class="ok">'+esc(TPM.error)+'</p>';
 const cats=[];TPM.forEach(x=>{if(cats.indexOf(x.cat)<0)cats.push(x.cat)});
 return '<div class="sub" style="margin:6px 0 12px">Márgenes por categoría y presentación. '+TPM.length+' en total. Escribí el número y se guarda solo. Cambiar un margen no recalcula los precios.</div><div class="tpmg">'+cats.map(c=>'<section class="tpmc"><h3>'+esc(c)+'</h3><table><thead><tr><th>Presentación</th><th class="n">Margen</th></tr></thead><tbody>'+
  TPM.filter(x=>x.cat===c).map(x=>'<tr><td>'+esc(x.pres==="No"?"Entero (No)":x.pres)+'<div class="sub" id="tpmm'+x.id+'"></div></td><td class="n"><span class="tpmin"><input id="tpm'+x.id+'" inputmode="decimal" value="'+esc(String(Number(x.margen)).replace(".",","))+'" onfocus="this.select()" onchange="tpMargGuardar('+x.id+')"> %</span></td></tr>').join("")+'</tbody></table></section>').join("")+'</div>'}
async function tpMargGuardar(id){const el=document.getElementById("tpm"+id),msg=document.getElementById("tpmm"+id),x=Array.isArray(TPM)&&TPM.find(z=>z.id===id);if(!el||!x)return;
 const v=Number(String(el.value).trim().replace(",","."));if(!(v>=0&&v<=1000)||String(el.value).trim()===""){if(msg)msg.textContent="Escribí un número entre 0 y 1000";el.value=String(Number(x.margen)).replace(".",",");return}
 if(msg)msg.textContent="Guardando…";const r=await adm("margen_guardar",{id:id,margen:v});
 if(!(r.ok&&r.j)){if(msg)msg.textContent="No se guardó: "+((r.j&&r.j.error)||"error");el.value=String(Number(x.margen)).replace(".",",");return}
 x.margen=r.j.margen;el.value=String(Number(r.j.margen)).replace(".",",");if(msg)msg.textContent="Guardado ✓"}

/* Corregir y activar (Ly 22/12): por qué no está activo, cómo corregirlo, y dejarlo activo marcado como corregido. Solo Total. */
function tpMotivos(p){const m=[],fa=p.fa?fVto(String(p.fa).slice(0,10)):"",est=tpEstN(p.e).toLowerCase();
 m.push(["No tiene motivo guardado: quedó "+est+(fa?" desde el "+fa:""),p.e==="PENDIENTE"?"Venía así del sistema anterior. Revisá lo de abajo y, si está bien, dejalo activo.":"Revisá lo de abajo y, si lo seguís vendiendo, dejalo activo."]);
 if(p.fr&&p.pa!=null&&p.pe!=="ACTIVO")m.push(["Es fracción y su padre ("+(p.pn||"#"+p.pa)+") está "+tpEstN(p.pe).toLowerCase(),"Corregí y activá primero el padre."]);
 if(p.fr&&p.pa==null)m.push(["Es fracción pero no tiene padre","Hay que asignarle el padre, o dejarlo como producto entero."]);
 if(p.fr&&Number(p.s||0)!==0)m.push(["Es fracción y tiene stock guardado ("+Number(p.s)+")","Las fracciones no llevan stock propio: el stock va en el padre."]);
 if(!p.fr&&Number(p.s||0)>0)m.push(["Tiene stock ("+Number(p.s)+") pero no aparece en la tienda ni en Stock rápido","Si lo seguís vendiendo, dejalo activo."]);
 if(!p.pv)m.push(["No tiene proveedor","Después de activarlo, asignale el proveedor en Stock rápido."]);
 if(p.cost==null||Number(p.cost)===0)m.push(["No tiene costo","Cargá un comprobante o la lista del proveedor que lo traiga."]);
 if(p.pub==null||Number(p.pub)===0)m.push(["No tiene precio público","Cargale el precio antes de venderlo."]);
 if(p.dup)m.push(["Está desactivado por duplicado","Si no es duplicado, dejalo activo."]);
 if(Array.isArray(TP)){const nn=vnorm(p.n).trim(),o=TP.find(q=>q.id!==p.id&&q.e==="ACTIVO"&&vnorm(q.n).trim()===nn);if(o)m.push(["Hay un producto activo con el mismo nombre (ID "+o.id+")","Puede ser duplicado: revisá cuál queda y desactivá el otro por duplicado."])}
 if(m.length===1)m.push(["No encontré problemas en sus datos","Podés dejarlo activo."]);
 return m}
function tpCorrHtml(p){const c=TPC[p.id_producto],t=Array.isArray(TP)&&TP.find(x=>x.id===p.id_producto);
 if(p.estado==="ACTIVO")return c?'<div class="tpcorr ok"><b>Corregido</b><div class="sub">'+esc(fechaHora(c.fecha))+' por '+esc(c.por)+' · antes estaba '+esc(tpEstN(c.antes).toLowerCase())+(c.nota?' · '+esc(c.nota):'')+'</div></div>':'';
 const ms=t?tpMotivos(t):[["No tiene motivo guardado",""]];
 return '<div class="tpcorr"><h3 style="margin-top:0">Por qué no está activo y cómo corregirlo</h3><ol>'+ms.map(x=>'<li><b>'+esc(x[0])+'</b>'+(x[1]?'<div class="sub">'+esc(x[1])+'</div>':'')+'</li>').join("")+'</ol>'+
 '<label>Qué corregiste (opcional)</label><input id="tpcn" maxlength="500" value="'+esc(TPCN)+'" oninput="TPCN=this.value" placeholder="Ej.: revisé el nombre y el stock">'+
 (TPF&&TPF.err?'<div class="ok">'+esc(TPF.err)+'</div>':'')+
 '<button type="button" class="neg" style="width:100%;margin-top:10px;padding:12px" '+(TPF&&TPF.busy?"disabled":"")+' onclick="tpCorregir('+p.id_producto+')">'+(TPF&&TPF.busy?"Guardando…":"Dejar activo y marcar corregido")+'</button>'+
 '<div class="sub" style="margin-top:6px">Pasa a Activo: aparece en la tienda y en Stock rápido. Queda anotado con la fecha y tu usuario.</div></div>'}
async function tpCorregir(id){if(!TPF||TPF.busy)return;const t=Array.isArray(TP)&&TP.find(x=>x.id===id);if(!t)return;
 if(t.e==="BORRADO"&&!confirm("Este producto está Borrado. ¿Dejarlo activo igual?"))return;
 TPF.busy=true;TPF.err="";tpFicha();const r=await adm("prod_corregir",{id:id,nota:TPCN,motivos:tpMotivos(t).map(x=>x[0])});TPF.busy=false;
 if(!r.ok||!r.j){TPF.err=(r.j&&r.j.error)||"No se pudo guardar";tpFicha();return}
 t.e="ACTIVO";TPC[id]={id:id,antes:r.j.antes,nota:r.j.nota,fecha:r.j.fecha,por:(YO&&YO.nombre)||"vos"};TPCN="";
 Array.isArray(TP)&&TP.forEach(q=>{if(q.pa===id)q.pe="ACTIVO"});
 if(TPF.d&&TPF.d.producto)TPF.d.producto.estado="ACTIVO";if(vista==="todos")pintar();tpFicha()}
