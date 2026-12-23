/* ===== Cargar comprobantes propia del panel (Ly 21/12, opción 1): misma lógica, efectos y comparación de costos que el tablero ===== */
const CG_NOM={FACTURA_A:"Factura A",FACTURA_C:"Factura C",FACTURA_X:"Factura X",COMPROBANTE_X:"Comprobante X",NOTA_CREDITO_A:"Nota de crédito A",NOTA_CREDITO_X:"Nota de crédito X",NOTA_DEBITO_A:"Nota de débito A",REMITO:"Remito",TRANSFERENCIA:"Transferencia",RECIBO:"Recibo",PEDIDO:"Pedido"};
const CG_ORD=Object.keys(CG_NOM);
const cgNomTipo=t=>CG_NOM[t]||String(t).replace(/_/g," ").toLowerCase().replace(/^./,c=>c.toUpperCase());
const cgResta=t=>/NOTA_CREDITO|RECIBO|TRANSFERENCIA|PAGO/i.test(t);
const cgAcc=v=>v==="suma"||v==="resta"?v:"sin_accion";
const CG_TXT={cta:{titulo:"Cuenta corriente",suma:"Suma deuda",resta:"Resta deuda",no:"No imputa"},stock:{titulo:"Stock",suma:"Suma stock",resta:"Resta stock",no:"No mueve"},costo:{titulo:"Costo",suma:"Aplica costo",resta:"Aplica costo",no:"No aplica"}};
const cgMoney=n=>new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS"}).format(Number(n)||0);
const cgR2=n=>Math.round(n*100)/100;
const cgNf=v=>(Math.round((Number(v)||0)*100)/100).toLocaleString("es-AR");
const cgNum=v=>{const n=CALC.leerImporte(String(v));return Number.isFinite(n)?n:0};
async function cgJ(u,o){let r;try{r=await fetch(u,o)}catch(_){return {ok:false,status:0,j:{error:"Sin conexión"}}}if(r.status===401){location.href="/";return {ok:false,status:401,j:{}}}let j={};try{j=await r.json()}catch(_){}return {ok:r.ok,status:r.status,j:j}}
const cgPost=(u,b)=>cgJ(u,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b||{})});
function cgMain(){const m=document.getElementById("main");return m}

/* --- Pantalla de carga --- */
let CG=null;
function cgNuevo(){return {d:null,prov:"",pq:"",file:null,hash:null,prev:null,ya:null,tipoComp:"",ef:null,conf:null,msg:"",busy:false,borr:null}}
function pintarComp(m){if(!CG){CG=cgNuevo();cgCargar()}m.innerHTML=cgHtml()}
function cgRe(){const m=cgMain();if(m&&vista==="comprobantes")m.innerHTML=cgHtml()}
async function cgCargar(){const r=await cgJ("/api/carga/datos");CG.d=r.ok?r.j:{error:(r.j&&r.j.error)||"No se pudo abrir la carga"};cgRe()}
function cgReglas(){return CG.d&&CG.d.reglas?CG.d.reglas.filter(r=>String(r.id_proveedor)===CG.prov):[]}
function cgTipos(){return [...new Set(cgReglas().map(r=>r.tipo_comprobante))].sort((a,b)=>(CG_ORD.indexOf(a)+1||99)-(CG_ORD.indexOf(b)+1||99))}
function cgRegla(){return cgReglas().find(r=>r.tipo_comprobante===CG.tipoComp)||null}
function cgSug(){if(!CG.tipoComp)return null;const r=cgRegla();return {cta:cgAcc(r&&r.accion_cta_cte),stock:cgAcc(r&&r.accion_stock),costo:r&&r.accion_costo==="suma"?"suma":"sin_accion"}}
function cgProvNom(id){const p=CG.d&&(CG.d.proveedores||[]).find(x=>String(x.id_proveedor)===String(id));return p?p.razon_social:"—"}
function cgHtml(){if(!CG.d)return '<p class="sub">Abriendo la carga…</p>';if(CG.d.error)return '<h2>Cargar comprobantes</h2><div class="ok">'+esc(CG.d.error)+'</div>';
 let h='<h2>Cargar comprobantes</h2><p class="sub">Sacá una foto o elegí el archivo, elegí el proveedor y tocá Continuar. Queda guardado como borrador y lo completás después desde Borradores sin terminar.</p>';
 h+='<div class="ecard cgsec"><p class="cgpaso">1 · Tipo de documento</p><div class="cgg2"><button type="button" class="cgtipo sel">Comprobante<span>Va a Ingresos</span></button></div></div>';
 h+='<div class="ecard cgsec"><p class="cgpaso">2 · Foto o archivo</p><div class="cgg2"><button type="button" class="cgop" onclick="camAbrir()"><b>Abrir cámara</b><span>Sacar la foto ahora</span></button><label class="cgop"><b>Buscar archivo</b><span>PDF o foto guardada</span><input id="cgfile" type="file" accept="image/*,application/pdf" style="display:none" onchange="cgElegirInput(this)"></label></div>';
 if(CG.file)h+='<div class="opc cgfila"><span class="cgnom">'+esc(CG.file.name)+' ('+(CG.file.type.indexOf("image/")===0?"foto":"archivo")+', '+(CG.file.size/1048576).toFixed(1)+' MB)</span><button type="button" onclick="cgElegir(null)">Descartar</button></div>';
 if(CG.ya)h+='<div class="ok cgfila"><span>Este archivo ya se cargó como <b>'+esc(CG.ya.numero_comprobante)+'</b> ('+esc(CG.ya.estado)+').</span> <button type="button" class="neg" onclick="ccAbrir('+Number(CG.ya.id_comprobante)+')">Abrir ese comprobante</button></div>';
 h+='</div>';
 if(CG.prev)h+='<div class="ecard cgsec"><p class="cgpaso">Documento</p><div class="cgprev"><img src="'+esc(CG.prev)+'" alt="Vista previa"></div></div>';
 h+='<div class="ecard cgsec"><p class="cgpaso">3 · Proveedor</p>';
 if(CG.prov)h+='<div class="opc cgfila"><b class="cgnom">'+esc(cgProvNom(CG.prov))+'</b><button type="button" onclick="cgProv(&quot;&quot;)">Cambiar</button></div>';
 else h+='<input id="cgpq" placeholder="Buscar proveedor…" value="'+esc(CG.pq)+'" oninput="CG.pq=this.value;cgProvLista()"><div id="cgprovs">'+cgProvBtns()+'</div><p class="sub">Obligatorio para continuar.</p>';
 h+='</div>';
 h+='<div class="ecard cgsec"><p class="cgpaso">4 · Tipo y efectos</p>'+cgEfHtml()+'</div>';
 h+='<div class="opc cgfila"><button type="button" class="neg cgbig" onclick="cgContinuar()"'+(CG.busy?" disabled":"")+'>'+(CG.busy?"Subiendo…":"Continuar")+'</button><span class="sub">Guarda el borrador y queda listo para cargar el próximo. Los efectos no son obligatorios: si no los tocás, quedan los guardados para ese proveedor.</span></div>';
 if(CG.msg)h+='<div class="ok" role="status">'+esc(CG.msg)+'</div>';
 const bs=CG.d.borradores||[];const bsAv=bs.filter(b=>b.lectura_aviso);
 if(bsAv.length)h=h.replace('</h2>','</h2><div class="ok cgaviso"><b>'+bsAv.length+(bsAv.length===1?' borrador no se pudo leer':' borradores no se pudieron leer')+' solo.</b> Están abajo, en Borradores sin terminar, con el motivo: abrilos y completá los datos y los renglones desde el papel.</div>');
 h+='<div class="ecard cgsec"><p class="cgpaso">Borradores sin terminar</p>'+(bs.length?bs.map(b=>'<div class="vrow"><span class="cgnom">'+esc(cgProvNom(b.id_proveedor))+' · '+esc(b.fecha_comprobante)+' · '+esc(b.numero_comprobante)+'</span><span class="opc"><button type="button" onclick="ccAbrir('+Number(b.id_comprobante)+')">Abrir</button><button type="button" onclick="cgBorrarB('+Number(b.id_comprobante)+')">Borrar</button></span></div>'+(b.lectura_aviso?'<p class="cgavl">'+esc(b.lectura_aviso)+'</p>':'')+(CG.borr===b.id_comprobante?'<div class="ok cgfila"><span>¿Borrar el borrador '+esc(b.numero_comprobante)+'? Se borra el comprobante y la imagen. El archivo original en Drive NO se toca.</span> <button type="button" class="neg" onclick="cgBorrarSi('+Number(b.id_comprobante)+')">Sí, borrar</button><button type="button" onclick="CG.borr=null;cgRe()">No</button></div>':'')).join(""):'<p class="sub">No hay borradores.</p>')+'</div>';
 return h}
function cgMsg(t){CG.msg=t;cgRe()}
/* Ly 21/12: proveedor en desplegable (con el buscador que achica la lista). */
function cgProvBtns(){const ws=vnorm(CG.pq).split(" ").filter(Boolean);const l=(CG.d.proveedores||[]).filter(p=>{const n=vnorm(p.razon_social);return ws.every(w=>n.indexOf(w)>=0)});return l.length?'<select class="cgsel" onchange="if(this.value)cgProv(this.value)"><option value="">Elegí el proveedor ('+l.length+')</option>'+l.map(p=>'<option value="'+Number(p.id_proveedor)+'">'+esc(p.razon_social)+'</option>').join("")+'</select>':'<span class="sub">Ningún proveedor con ese nombre.</span>'}
function cgProvLista(){const d=document.getElementById("cgprovs");if(d)d.innerHTML=cgProvBtns()}
function cgProv(v){CG.prov=String(v||"");CG.pq="";CG.tipoComp="";CG.ef=null;CG.conf=null;cgRe()}
function cgChks(ef,activo){/* Ly 21/12 (captura): efectos con checks Cuenta corriente / Stock / Costo */
 return '<div class="cgchks4">'+[["cta","Cuenta corriente"],["stock","Stock"],["costo","Costo"]].map(x=>'<label class="uschk"><input type="checkbox"'+(!ef||ef[x[0]]!=="sin_accion"?" checked":"")+(activo?"":" disabled")+' onchange="cgTocar(&quot;'+x[0]+'&quot;,this.checked?1:0)">'+x[1]+'</label>').join("")+'</div>'}
function cgEfHtml(){if(!CG.prov)return '<div class="cgef4"><p class="sub">Elegí el proveedor para ver sus tipos y efectos.</p>'+cgChks(null,false)+'</div>';const tipos=cgTipos();
 let h='<div class="opc"><button type="button" class="'+(!CG.tipoComp?"sel":"")+'" onclick="cgTipo(&quot;&quot;)">Que lo lea el sistema</button>'+tipos.map(t=>'<button type="button" class="'+(CG.tipoComp===t?"sel":"")+'" onclick="cgTipo(&quot;'+esc(t)+'&quot;)">'+esc(cgNomTipo(t))+'</button>').join("")+'</div>';
 if(!CG.tipoComp)return h+'<div class="cgef4"><p class="sub">'+(tipos.length?"Si elegís el tipo, los efectos se precargan con la regla del proveedor y podés cambiar la excepción.":"Este proveedor no tiene reglas de efectos: el tipo y los efectos los toma la lectura y los ves en el comprobante.")+'</p>'+cgChks(null,false)+'</div>';
 const sug=cgSug(),ef=CG.ef;
 h+='<div class="cgef4"><span></span>'+cgChks(ef,true)+'</div>';
 ["cta","stock","costo"].forEach(c=>{const t=CG_TXT[c],pr=ef[c]!=="sin_accion";const dist=sug&&ef[c]!==sug[c];
  if(pr&&c!=="costo"&&ef[c]==="resta")h+='<p class="sub">'+t.titulo+': '+t.resta.toLowerCase()+'.</p>';
  if(dist)h+='<p class="sub">'+t.titulo+' cambiado: la regla dice '+(sug[c]==="sin_accion"?t.no.toLowerCase():(sug[c]==="resta"?t.resta:t.suma).toLowerCase())+'.</p>'});
 if(CG.conf){const c=CG.conf;h+='<div class="ok cgfila"><b>Esta '+esc(cgNomTipo(CG.tipoComp).toLowerCase())+' normalmente '+(sug[c]==="resta"?CG_TXT[c].resta:CG_TXT[c].suma).toLowerCase()+'. ¿Seguro que lo apagás?</b> <button type="button" class="neg" onclick="cgApagarSi()">Sí, apagar</button><button type="button" onclick="CG.conf=null;cgRe()">No, dejarlo</button></div>'}
 if(!cgRegla())h+='<p class="sub">Sin regla para este tipo: elegí los efectos a mano.</p>';
 if(ef.stock==="sin_accion"&&ef.costo==="sin_accion")h+='<p class="sub">Sin stock ni costo: el comprobante pide solo fecha, número y total, sin renglones.</p>';
 return h}
function cgTipo(t){CG.conf=null;if(!t||t===CG.tipoComp){CG.tipoComp="";CG.ef=null;cgRe();return}const r=cgReglas().find(x=>x.tipo_comprobante===t);CG.tipoComp=t;CG.ef={cta:cgAcc(r&&r.accion_cta_cte),stock:cgAcc(r&&r.accion_stock),costo:r&&r.accion_costo==="suma"?"suma":"sin_accion"};cgRe()}
function cgTocar(c,prender){const ef=CG.ef;if(!ef)return;const sug=cgSug();if(!prender&&ef[c]!=="sin_accion"&&sug&&sug[c]!=="sin_accion"){CG.conf=c;cgRe();return}
 const dir=c==="costo"?"suma":(sug&&sug[c]!=="sin_accion"?sug[c]:(cgResta(CG.tipoComp)?"resta":"suma"));ef[c]=prender?dir:"sin_accion";CG.conf=null;cgRe()}
function cgApagarSi(){if(!CG.ef||!CG.conf)return;CG.ef[CG.conf]="sin_accion";CG.conf=null;cgRe()}
async function cgHashDe(f){try{const d=await crypto.subtle.digest("SHA-256",await f.arrayBuffer());return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,"0")).join("")}catch(_){return null}}
async function cgAchicar(f){if(!f.type.startsWith("image/")||f.type==="image/gif")return f;try{const bmp=await createImageBitmap(f);const e=Math.min(1,2000/Math.max(bmp.width,bmp.height));if(e===1&&f.size<=1500000){bmp.close();return f}
 const c=document.createElement("canvas");c.width=Math.round(bmp.width*e);c.height=Math.round(bmp.height*e);const x=c.getContext("2d");if(!x){bmp.close();return f}x.drawImage(bmp,0,0,c.width,c.height);bmp.close();
 const b=await new Promise(ok=>c.toBlob(ok,"image/jpeg",0.85));if(!b||b.size>=f.size)return f;return new File([b],f.name.replace(/\.[^.]+$/,"")+".jpg",{type:"image/jpeg"})}catch(_){return f}}
function cgElegirInput(inp){const f=inp.files&&inp.files[0];inp.value="";cgElegir(f||null)}
async function cgElegir(orig){CG.msg="";CG.ya=null;const hash=orig?await cgHashDe(orig):null;CG.hash=hash;const f=orig?await cgAchicar(orig):null;CG.file=f;if(CG.prev)URL.revokeObjectURL(CG.prev);CG.prev=f&&f.type.startsWith("image/")?URL.createObjectURL(f):null;cgRe();if(!hash)return;
 const r=await cgJ("/api/carga/duplicado?hash="+hash);if(r.ok&&r.j.existe&&r.j.comprobante){CG.ya=r.j.comprobante;cgRe()}}
async function cgContinuar(){if(!CG.prov)return cgMsg("Elegí el proveedor.");if(!CG.file)return cgMsg("Sacá la foto o elegí el archivo.");
 if(CG.ya)return cgMsg("Ese archivo ya se cargó como "+CG.ya.numero_comprobante+" ("+CG.ya.estado+"). Podés abrirlo con el botón de arriba.");
 CG.busy=true;CG.msg="";cgRe();
 try{const fd=new FormData();fd.append("archivo",CG.file);const up=await cgJ("/api/carga/subir",{method:"POST",body:fd});if(!up.ok){CG.msg=up.j.error||"No se pudo subir el archivo";return}
  const hash=CG.hash||await cgHashDe(CG.file);const el=CG.tipoComp&&CG.ef?{tipo_comprobante:CG.tipoComp,efectos:CG.ef}:{};
  const r=await cgPost("/api/carga/borrador",Object.assign({id_proveedor:Number(CG.prov),imagen_path:up.j.path},hash?{hash_archivo:hash}:{},el));if(!r.ok){CG.msg=r.j.error||"No se pudo crear el borrador";return}
  /* Ly 21/12: Continuar guarda el borrador y NO abre el comprobante; la lectura sigue sola y se completa después. */
  const id=r.j.id_comprobante,nom=cgProvNom(CG.prov),manten=!!CG.tipoComp,d=CG.d;cgLeerFondo(id,manten);
  if(CG.prev)URL.revokeObjectURL(CG.prev);CG=cgNuevo();CG.d=d;CG.msg="Borrador guardado ("+nom+"). Se está leyendo el documento; lo completás desde Borradores sin terminar.";cgCargarDe()}finally{if(CG){CG.busy=false;if(vista==="comprobantes")cgRe()}}}
async function cgCargarDe(){const r=await cgJ("/api/carga/datos");if(CG&&r.ok){CG.d=r.j;if(vista==="comprobantes")cgRe()}}
function cgLeerFondo(id,manten){fetch("/api/carga/c/"+id+"/extraer",{method:"POST",credentials:"same-origin",keepalive:true,headers:{"content-type":"application/json"},body:JSON.stringify({mantener:manten})})
 .then(r=>r.json().catch(()=>({}))).then(async d=>{if(d&&d.duplicado&&d.id_existente){await cgPost("/api/carga/c/"+id+"/borrar-borrador",{});if(CG){CG.msg="Ese comprobante ya estaba cargado ("+(d.numero||"mismo número")+"): el borrador nuevo se borró.";if(vista==="comprobantes")cgRe()}}cgCargarDe()}).catch(()=>{})}
async function cgLeerYAbrir(id){CG.msg="Leyendo el documento… (puede tardar un poco)";cgRe();
 const l=await cgPost("/api/carga/c/"+id+"/extraer",{mantener:!!CG.tipoComp});const d=l.j||{};
 if(l.ok&&d.documento==="lista"){CG.msg="El documento es una lista de precios: usá el tipo \u201cLista de precios\u201d.";return}
 if(d.duplicado&&d.id_existente){await cgPost("/api/carga/c/"+id+"/borrar-borrador",{});const msg="Ese comprobante ya estaba cargado ("+(d.numero||"mismo número")+"): lo abrimos.";CG=null;ccAbrir(d.id_existente,msg);return}
 const aviso=!l.ok&&d.error?"El documento se cargó pero no se pudo leer automáticamente: completá los datos y los renglones a mano. Motivo: "+String(d.error).slice(0,200):"";
 CG=null;ccAbrir(id,aviso)}
function cgBorrarB(id){CG.borr=id;cgRe()}
async function cgBorrarSi(id){const r=await cgPost("/api/carga/c/"+id+"/borrar-borrador",{});CG.borr=null;CG.msg=r.ok?"Borrado.":(r.j.error||"No se pudo borrar");await cgCargar()}

/* --- Cámara con recuadro (igual que la del tablero) --- */
let CAM=null;
function camAbrir(){if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){camSin();return}CAM={st:"iniciando",stream:null,foto:null,url:null,n:(CAM&&CAM.n||0)+1};camPintar();camIniciar()}
function camPintar(){const c=document.getElementById("capa");if(!c||!CAM)return;const rev=CAM.st==="revision";
 let h='<div class="camfondo"><div class="camtop"><div><b>'+(rev?"¿Se lee bien?":"Sacá la foto")+'</b>'+(!rev&&CAM.st!=="sin"?'<span>Teléfono en vertical · encuadrá el comprobante dentro del recuadro</span>':'')+'</div><button type="button" onclick="camCerrar()">Cerrar</button></div>';
 if(rev)h+='<div class="camrev"><img src="'+CAM.url+'" alt="Foto recortada del comprobante"></div><div class="cambar3"><button type="button" onclick="camOtra()">Sacar otra</button><button type="button" onclick="camGirar()">Girar</button><button type="button" class="camusar" onclick="camUsar()">Usar esta</button></div>';
 else if(CAM.st==="sin")h+='<div class="camsin"><p>No hay cámara disponible o no diste permiso. Elegí la foto o el PDF desde el explorador de archivos.</p><button type="button" class="camusar" onclick="camSin()">Buscar archivo</button></div>';
 else h+='<div id="camvis" class="camvis"><video id="camvid" autoplay playsinline muted></video><div class="camguia-w"><div id="camguia" class="camguia"><i></i><i></i><i></i><i></i></div></div>'+(CAM.st==="iniciando"?'<p class="camini">Abriendo la cámara…</p>':'')+'</div><div class="cambar"><button type="button" class="camdisp" onclick="camSacar()" aria-label="Sacar foto"><span></span></button></div>';
 c.innerHTML=h+'</div>';if(!rev&&CAM.stream){const v=document.getElementById("camvid");if(v&&v.srcObject!==CAM.stream){v.srcObject=CAM.stream;v.play().catch(()=>{})}}}
function camParar(){if(CAM&&CAM.stream){CAM.stream.getTracks().forEach(t=>t.stop());CAM.stream=null}}
async function camIniciar(){const n=CAM.n;camParar();try{const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:2560}}});if(!CAM||CAM.n!==n){s.getTracks().forEach(t=>t.stop());return}CAM.stream=s;CAM.st="vivo";camPintar()}catch(_){if(CAM&&CAM.n===n){CAM.st="sin";camPintar()}}}
function camCerrar(){camParar();if(CAM&&CAM.url)URL.revokeObjectURL(CAM.url);CAM=null;const c=document.getElementById("capa");if(c)c.innerHTML=""}
function camSin(){camCerrar();const i=document.getElementById("cgfile");if(i)i.click()}
function camSacar(){const v=document.getElementById("camvid"),vis=document.getElementById("camvis"),g=document.getElementById("camguia");if(!v||!vis||!g||!v.videoWidth)return;
 const a=vis.getBoundingClientRect(),b=g.getBoundingClientRect();const e=Math.max(a.width/v.videoWidth,a.height/v.videoHeight);const ox=(a.width-v.videoWidth*e)/2,oy=(a.height-v.videoHeight*e)/2;
 const c=document.createElement("canvas");c.width=Math.round(b.width/e);c.height=Math.round(b.height/e);const x=c.getContext("2d");if(!x)return;
 x.drawImage(v,(b.left-a.left-ox)/e,(b.top-a.top-oy)/e,b.width/e,b.height/e,0,0,c.width,c.height);
 c.toBlob(bl=>{if(!bl||!CAM)return;camParar();CAM.foto=bl;CAM.url=URL.createObjectURL(bl);CAM.st="revision";camPintar()},"image/jpeg",0.92)}
async function camGirar(){if(!CAM||!CAM.foto)return;const bmp=await createImageBitmap(CAM.foto);const c=document.createElement("canvas");c.width=bmp.height;c.height=bmp.width;const x=c.getContext("2d");if(!x){bmp.close();return}
 x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(bmp,0,0);bmp.close();const nb=await new Promise(ok=>c.toBlob(b=>ok(b||CAM.foto),"image/jpeg",0.92));if(!CAM)return;URL.revokeObjectURL(CAM.url);CAM.foto=nb;CAM.url=URL.createObjectURL(nb);camPintar()}
function camOtra(){if(!CAM)return;if(CAM.url)URL.revokeObjectURL(CAM.url);CAM.foto=null;CAM.url=null;CAM.st="iniciando";CAM.n++;camPintar();camIniciar()}
function camUsar(){if(!CAM||!CAM.foto)return;const f=new File([CAM.foto],"comprobante-"+Date.now()+".jpg",{type:"image/jpeg"});camCerrar();cgElegir(f)}

/* --- Pantalla del comprobante (la de "Completar" del tablero) --- */
let CC=null,CCID=null;
function ccAbrir(id,aviso){CCID=Number(id);CC={cargando:true,aviso:aviso||""};vista="comprobante";pintar();window.scrollTo(0,0);ccCargar(aviso||"")}
async function ccCargar(msg){const id=CCID;const r=await cgJ("/api/carga/c/"+id);if(CCID!==id)return;if(!r.ok){CC={error:(r.j&&r.j.error)||"No se pudo abrir el comprobante"};ccRe();return}ccIniciar(r.j,msg||"")}
function ccIniciar(d,msg){const c=d.comp;const items=d.items||[];
 const percIibbIni=String(!Number(c.perc_iibb)&&!Number(c.perc_iva)?(c.total_percepciones||0):(c.perc_iibb||0));
 CC={d:d,comp:c,items:items,orig:new Map(items.map(i=>[i.id_item,i])),idProveedor:c.id_proveedor,tipo:c.tipo_comprobante,numero:c.numero_comprobante,estado:c.estado,fecha:c.fecha_comprobante,
  subtotal:String(c.subtotal),iva:String(c.total_iva),percIibbIni:percIibbIni,percIibb:percIibbIni,percIva:String(c.perc_iva==null?0:c.perc_iva),descuento:c.descuento!=null?String(c.descuento):"",
  retencion:String(c.retenciones==null?0:c.retenciones),siRet:Number(c.retenciones||0)>0,total:String(c.total_comprobante),nota:c.nota_revision||"",
  ctaCte:!!c.imputa_cta_cte,stock:!!c.imputa_stock,costo:!!c.imputa_costo,verRenglones:false,percFila:{},siPerc:{},
  filas:items.map(i=>({id_item:i.id_item,descripcion:i.descripcion_original,id_producto:i.id_producto,cantidad:Number(i.cantidad),precio:Number(i.precio_unitario),dto:Number(i.descuento_pct),dto2:Number(i.descuento_02_pct||0),dto3:Number(i.descuento_03_pct||0),iva:Number(i.iva_pct==null?21:i.iva_pct),importe:Number(i.importe_total),factor:Number(i.factor_unidad)||1})),
  msg:msg,idCompara:null,verComp:false,verCalc:false,verRegla:false,aplicando:null,busy:"",previa:null,corr:null,corrAcc:{cta:"sin_accion",stock:"sin_accion",costo:false},corrBusy:false,corrMsg:"",motivo:"",prodBus:null,borrar:null,provBus:null};
 CC.nombreProd=new Map([...(d.catalogo||[]),...(d.productos||[])].map(p=>[p.id_producto,p.nombre]));
 CC.costoProd=new Map((d.costos||[]).map(x=>[x.id_producto,Number(x.costo_unitario)]));
 CC.prodPorId=new Map((d.productos||[]).map(p=>[p.id_producto,p]));
 CC.stockProd=new Map((d.productos||[]).filter(p=>p.stock_actual!=null).map(p=>[p.id_producto,Number(p.stock_actual)]));
 ccRe();
 if(c.estado==="APROBADO")cgPost("/api/carga/c/"+c.id_comprobante+"/corregir-efectos",{solo_previa:true}).then(r=>{if(!r.ok||!r.j.actual||!CC||!CC.comp||CC.comp.id_comprobante!==c.id_comprobante)return;CC.ctaCte=!!r.j.actual.ctaCte;CC.stock=!!r.j.actual.stock;CC.costo=!!r.j.actual.costo;ccRe()})}
async function ccReleer(){const id=CCID;if(!id||CC.leyendo)return;CC.leyendo=true;ccRe();
 const l=await cgPost("/api/carga/c/"+id+"/extraer",{mantener:true});const d=l.j||{};if(CCID!==id)return;
 if(d.duplicado&&d.id_existente){CC.leyendo=false;CC.msg="Ese comprobante ya estaba cargado ("+(d.numero||"mismo número")+"). Podés borrar este borrador.";ccRe();return}
 if(!l.ok){CC.leyendo=false;CC.msg="No se pudo leer el documento. Motivo: "+String(d.error||"sin respuesta").slice(0,200)+" Probá de nuevo en un rato o completalo a mano.";ccRe();return}
 ccCargar("Documento leído: revisá los datos y los renglones.")}
function ccRe(){const m=cgMain();if(m&&vista==="comprobante")m.innerHTML=ccHtml()}
function pintarCC(m){m.innerHTML=ccHtml()}
/* Derivados: los mismos cálculos que ComprobanteUnificado del tablero. */
function ccD(){const s=CC,c=s.comp;const aprobado=c.estado==="APROBADO",conEf=aprobado||!!c.cta_cte_aplicada_at;
 const dtoRen=CALC.descuentoRenglones(s.filas.map(f=>({cantidad:f.cantidad,precio_unitario:f.precio,descuento_pct:f.dto})));
 const dtoEsc=s.descuento.trim()===""?null:cgNum(s.descuento);const dtoGen=CALC.descuentoGeneral(dtoEsc,dtoRen);
 const sumaItems=cgR2(s.filas.reduce((a,f)=>a+f.importe,0));const subN=cgNum(s.subtotal),ivaN=cgNum(s.iva),piN=cgNum(s.percIibb),pvN=cgNum(s.percIva),totN=cgNum(s.total);
 const percTot=cgR2(piN+pvN);const cuT=CALC.cuadreTotal({subtotal:subN,escrito:dtoEsc,enRenglones:dtoRen,iva:ivaN,percepciones:percTot,total:totN});const totCalc=cuT.calc,dtoCua=cuT.descuento,restaRen=cuT.restaRenglones;
 const cuadre=CALC.cuadreItems(s.filas.map(f=>({importe:f.importe,dto:f.dto})),subN);const okItems=s.filas.length===0||cuadre.ok;const okTotal=cuT.ok;
 const faltaNumero=s.numero.trim().length===0||/^(BORRADOR|TRANSF)-/.test(s.numero.trim());const faltaTotal=s.ctaCte&&!(totN>0);
 const esTransf=/transferencia/i.test(s.tipo);const sinRen=!s.stock&&!s.costo;const exige=s.ctaCte&&!esTransf&&!sinRen;
 const mostrarRen=!sinRen||s.verRenglones||(s.filas.length>0&&conEf);const soloStock=s.stock&&!s.ctaCte&&!esTransf;
 const retSin=s.siRet&&!(cgNum(s.retencion)>0);
 const base=sumaItems||1;let ai=0,av=0;const perc=s.filas.map((f,idx)=>{const ult=idx===s.filas.length-1;const ib=ult?cgR2(piN-ai):cgR2(piN*(f.importe/base));const pv=ult?cgR2(pvN-av):cgR2(pvN*(f.importe/base));ai=cgR2(ai+ib);av=cgR2(av+pv);
  const g=conEf?s.orig.get(f.id_item):undefined;const pf=s.percFila[f.id_item];
  return {id_item:f.id_item,iibb:pf&&pf.iibb!=null?pf.iibb:(g&&s.percIibb===s.percIibbIni?Number(g.perc_iibb||0):ib),iva:pf&&pf.iva!=null?pf.iva:(g&&s.percIva===String(c.perc_iva==null?0:c.perc_iva)?Number(g.perc_iva||0):pv)}});
 const percSiSin=s.filas.some((f,idx)=>((s.siPerc[f.id_item+":iibb"]||false)&&!((perc[idx]&&perc[idx].iibb||0)>0))||((s.siPerc[f.id_item+":iva"]||false)&&!((perc[idx]&&perc[idx].iva||0)>0)));
 return {aprobado,conEf,dtoRen,dtoEsc,dtoGen,dtoCua,restaRen,sumaItems,subN,ivaN,piN,pvN,totN,percTot,totCalc,cuadre,okItems,okTotal,faltaNumero,faltaTotal,esTransf,sinRen,exige,mostrarRen,soloStock,retSin,perc,percSiSin,esBorrador:s.estado==="BORRADOR"}}
const ccComo=f=>({cantidad:f.cantidad,precio_unitario:f.precio,importe_total:f.importe,descuento_pct:f.dto,factor_unidad:f.factor});
function ccCadena(f,idx,D){const u=cgR2((f.cantidad||0)*(f.factor||1));const X=f.dto2>0||f.dto3>0?cgR2(f.precio*(f.cantidad||0)):cgR2(CALC.costoXDeRenglon(ccComo(f))*u);
 const pI=D.perc[idx]?D.perc[idx].iibb:0,pV=D.perc[idx]?D.perc[idx].iva:0;const c=CALC.calcular({X:X,descPct:f.dto,desc2Pct:f.dto2,desc3Pct:f.dto3,ivaPct:f.iva,piibbPct:0,pivaPct:0});
 const ft=cgR2(c.costo03+c.iva+pI+pV);return {unidades:u,X:X,pIibb:pI,pIva:pV,c:c,finalTotal:ft,unitFinal:u>0?ft/u:0}}
function ccFh(v){if(!v)return "—";const z=/(z|[+-]\d\d(:?\d\d)?)$/i.test(v);const d=new Date(z?v:String(v).replace(" ","T")+"Z");if(isNaN(d.getTime()))return v;return d.toLocaleString("es-AR",{timeZone:z?"America/Argentina/Buenos_Aires":"UTC",hourCycle:"h23"})}
function ccFracNom(q,t){t=String(t||"").trim();const m=t.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);if(m)return "x"+m[1]+(m[2]?" "+m[2]:"");return "x"+cgNf(q)+(t?" "+t:"")}
function ccIn(campo,lab,val,extra){return '<label class="cglab">'+lab+'<input value="'+esc(val)+'" oninput="ccSet(&quot;'+campo+'&quot;,this.value)"'+(extra||"")+'></label>'}
function ccHtml(){if(!CC||CC.cargando)return '<p class="sub">Abriendo el comprobante…</p>'+(CC&&CC.aviso?'<div class="ok">'+esc(CC.aviso)+'</div>':'');
 if(CC.error)return volverA("comprobantes","Cargar comprobantes")+'<div class="ok">'+esc(CC.error)+'</div>';
 const s=CC,c=s.comp,d=s.d,D=ccD();
 let h=volverA("comprobantes","Cargar comprobantes")+'<div class="cgcab"><h2>'+esc(cgNomTipo(s.tipo))+' '+esc(s.numero)+'</h2><span class="cgest">'+esc(c.estado)+'</span>'+(c.cta_cte_aplicada_at?'<span class="cgest">cuenta corriente aplicada</span>':'')+'<span style="margin-left:auto"><button type="button" onclick="ccBorrarAbrir()">Borrar</button></span></div>'+(c.lectura_aviso&&c.estado==="BORRADOR"?'<div class="ok cgaviso"><b>Lectura automática:</b> '+esc(c.lectura_aviso)+'</div>':'');
 if(D.conEf)h+='<div class="ok">Podés editarlo igual. Al guardar, si cambia el total, proveedor, tipo o número se ajusta la deuda; si cambia una cantidad que ya ingresó stock, se ajusta la diferencia. '+(D.aprobado?"Los efectos ya aplicados (cuenta, stock y costo) se cambian con el botón «Corregir efectos» de la barra de abajo: la vista previa muestra qué cambia y el motivo queda en la auditoría. ":"Los efectos (cuenta, stock y costo) arrancan con la regla del proveedor y se pueden cambiar acá abajo, antes de aplicar. ")+'Los costos de los productos no se modifican solos.</div>';
 if(D.esBorrador)h+='<div class="ok">Borrador: '+(D.faltaNumero||D.faltaTotal?"completá "+[D.faltaNumero&&"el número",D.faltaTotal&&"el total"].filter(Boolean).join(" y "):"confirmá los datos y aplicá los efectos")+'.'+(s.filas.length===0?" Después agregá los renglones."+(d.imagenUrl?' <button type="button" onclick="ccReleer()"'+(CC.leyendo?" disabled":"")+'>'+(CC.leyendo?"Leyendo… (puede tardar)":"Leer el documento")+'</button>':""):"")+(D.soloStock?" No imputa a cuenta corriente: no hace falta el total.":"")+'</div>';
 const provSel=(d.proveedores||[]).find(p=>p.id_proveedor===s.idProveedor);
 h+='<div class="ecard cggrid">';
 h+='<div class="cglab cgw2">Proveedor *<button type="button" class="cgcampo" onclick="ccProvAbrir()">'+esc(provSel?provSel.razon_social:d.proveedor)+'</button></div>';
 h+='<label class="cglab">Cuit<input value="'+esc((provSel?provSel.cuit:d.cuit)||"—")+'" readonly></label>';
 h+='<div class="cglab cgw4">Tipo *<select class="cgsel" onchange="ccSetR(&quot;tipo&quot;,this.value)">'+(CALC.TIPOS_COMPROBANTE.indexOf(s.tipo)<0?'<option value="'+esc(s.tipo)+'" selected>'+esc(s.tipo)+'</option>':'')+CALC.TIPOS_COMPROBANTE.map(t=>'<option value="'+t+'"'+(s.tipo===t?" selected":"")+'>'+esc(CALC.labelTipoComprobante(t))+'</option>').join("")+'</select></div>';
 h+=ccIn("numero","Número *",s.numero);
 h+='<label class="cglab">Fecha comprobante *<input type="date" value="'+esc(s.fecha)+'" onchange="ccSetR(&quot;fecha&quot;,this.value)"></label>';
 h+='<div class="cglab cgw2">Estado *<select class="cgsel"'+(D.conEf?" disabled":"")+' onchange="ccSetR(&quot;estado&quot;,this.value)">'+(["BORRADOR","CARGADO","REVISAR"].indexOf(s.estado)<0?'<option value="'+esc(s.estado)+'" selected disabled>'+esc(s.estado)+'</option>':'')+["BORRADOR","CARGADO","REVISAR"].map(e=>'<option value="'+e+'"'+(s.estado===e?" selected":"")+'>'+e+'</option>').join("")+'</select></div>';
 h+=ccIn("nota","Nota",s.nota);
 h+='<label class="cglab">Fecha de registro<input value="'+esc(ccFh(c.fecha_registro))+'" readonly></label>';
 h+=ccIn("subtotal","Subtotal",s.subtotal,' inputmode="decimal" class="n"');
 h+='<label class="cglab">Descuento<input class="n" inputmode="decimal" value="'+esc(s.descuento)+'" placeholder="'+esc(cgMoney(D.dtoRen))+'" oninput="ccSet(&quot;descuento&quot;,this.value)"><span id="ccdto" class="sub">'+ccDtoTxt(D)+'</span></label>';
 h+=ccIn("iva","IVA",s.iva,' inputmode="decimal" class="n"');
 h+='<label class="cglab">Perc. IIBB<input id="ccpi" class="n" inputmode="decimal" value="'+esc(s.percIibb)+'" oninput="ccSet(&quot;percIibb&quot;,this.value)"></label>';
 h+='<label class="cglab">Perc. IVA<input id="ccpv" class="n" inputmode="decimal" value="'+esc(s.percIva)+'" oninput="ccSet(&quot;percIva&quot;,this.value)"></label>';
 h+='<div class="cglab">Retención<div class="opc"><button type="button" class="'+(s.siRet?"sel":"")+'" onclick="ccRet(1)">Sí</button><button type="button" class="'+(!s.siRet?"sel":"")+'" onclick="ccRet(0)">No</button></div>'+(s.siRet?'<input class="n" inputmode="decimal" value="'+esc(s.retencion)+'" placeholder="Importe (obligatorio si es Sí)" oninput="ccSet(&quot;retencion&quot;,this.value)">':'')+(D.retSin?'<span class="sub"><b>Si marcás Sí, cargá el importe (mayor a 0).</b></span>':'')+'</div>';
 h+='<label class="cglab cgw4 cgtot">Total'+(s.ctaCte?" *":"")+'<input class="n" inputmode="decimal" value="'+esc(s.total)+'" oninput="ccSet(&quot;total&quot;,this.value)"></label>';
 h+='</div><div class="cgaud sub"><span>Id comprobante: <b>'+c.id_comprobante+'</b></span><span>Modificación: <b>'+esc(ccFh(c.fecha_modificacion))+'</b></span><span>Usuario: <b>'+esc(c.usuario_modificacion||c.aprobado_por||c.usuario_responsable||"—")+'</b></span><span style="margin-left:auto">Solo lectura (auditoría)</span></div>';
 if(d.imagenUrl)h+='<div class="ecard cgdoc"><p class="cgpaso">Documento</p>'+(d.imagenUrl.indexOf(".pdf")>=0?'<iframe src="'+esc(d.imagenUrl)+'"></iframe>':'<img src="'+esc(d.imagenUrl)+'" alt="Comprobante">')+'<a href="'+esc(d.imagenUrl)+'" target="_blank" rel="noopener noreferrer">Abrir original</a></div>';
 if(!D.mostrarRen)h+='<div class="ecard opc cgfila"><span style="flex:1">Sin stock ni costo: alcanza con fecha, número y total. No hace falta cargar renglones.</span><button type="button" onclick="CC.verRenglones=true;ccRe()">Mostrar renglones</button></div>';
 else{h+=s.filas.map((f,idx)=>ccFilaHtml(f,idx,D)).join("");if(s.filas.length)h+='<div id="cccmp">'+ccCompHtml(D)+'</div>'}
 h+='<div id="cccta">'+ccCtaHtml(D)+'</div><div id="cccua">'+ccCuaHtml(D)+'</div>';
 h+='<div class="sub"><button type="button" onclick="CC.verRegla=!CC.verRegla;ccRe()">'+(s.verRegla?"Ocultar ayuda del descuento":"Ayuda: regla del descuento")+'</button>'+(s.verRegla?'<p>Regla del descuento: el subtotal ya viene con los descuentos de los renglones. Si escribís un Descuento (el total del comprobante), sólo se resta lo que supera a esos descuentos, así no se resta dos veces. Las retenciones no suman. No cambia costos. Las bonificaciones (Dto ≥ 90%) pueden venir dentro o fuera del subtotal del papel: se aceptan las dos.</p>':'')+'</div>';
 if(s.msg)h+='<div class="ok" role="status">'+esc(s.msg)+'</div>';
 h+='<div class="cgbarra"><button type="button" onclick="ccGuardar()"'+(s.busy?" disabled":"")+'>'+(s.busy==="guardar"?"Guardando…":"Guardar cambios")+'</button>';
 h+='<button type="button" class="neg" onclick="ccConfirmar()"'+(D.aprobado||s.estado==="CARGADO"||D.faltaTotal||D.faltaNumero||s.busy?" disabled":"")+'>'+(s.estado==="CARGADO"?"Datos confirmados ✓":"1 · Confirmar datos")+'</button>';
 h+='<button type="button" class="neg" onclick="ccAplicar()"'+(D.aprobado||s.estado!=="CARGADO"||s.busy?" disabled":"")+'>'+(s.busy==="aprobar"?"Aplicando…":"2 · Aplicar efectos")+'</button>';
 if(D.aprobado)h+='<button type="button" onclick="ccCorrAbrir()"'+(s.busy||s.corrBusy?" disabled":"")+'>'+(s.corrBusy?"Preparando…":"Corregir efectos")+'</button>';
 h+='<span class="cgchks">'+[["ctaCte","Cuenta corriente"],["stock","Stock"],["costo","Costo"]].map(x=>'<label class="uschk"><input type="checkbox"'+(s[x[0]]?" checked":"")+(D.conEf?" disabled":"")+' onchange="ccSetR(&quot;'+x[0]+'&quot;,this.checked)">'+x[1]+'</label>').join("")+'</span></div>';
 return h}
function ccDtoTxt(D){return D.dtoEsc===null?"Vacío = renglones "+cgMoney(D.dtoRen):"General "+cgMoney(D.dtoGen)}
function ccFilaHtml(f,idx,D){const s=CC;const act=f.id_producto?s.costoProd.get(f.id_producto):undefined;const unit=CALC.costoXDeRenglon(ccComo(f));
 const iSi=s.siPerc[f.id_item+":iibb"]!=null?s.siPerc[f.id_item+":iibb"]:((D.perc[idx]&&D.perc[idx].iibb||0)>0);const vSi=s.siPerc[f.id_item+":iva"]!=null?s.siPerc[f.id_item+":iva"]:((D.perc[idx]&&D.perc[idx].iva||0)>0);
 const ni=(k,lab,v)=>'<label class="cglab">'+lab+'<input id="ccf'+k+f.id_item+'" class="n" inputmode="decimal" value="'+esc(String(v))+'" oninput="ccFila('+f.id_item+',&quot;'+k+'&quot;,this.value)"></label>';
 let h='<div class="ecard cgren"><div id="ccrc'+f.id_item+'" class="cgrc">'+ccRcHtml(f,idx,D,act,unit)+'</div>';
 h+='<button type="button" class="cgcampo cgprod" onclick="ccProdAbrir('+f.id_item+')">'+(f.id_producto?esc(s.nombreProd.get(f.id_producto)||"Producto")+' <span class="sub">#'+f.id_producto+'</span>':'<span class="sub">Sin vincular: tocá para buscar</span>')+'</button>';
 h+='<input class="cgdesc" maxlength="250" value="'+esc(f.descripcion)+'" oninput="ccDesc('+f.id_item+',this.value)" aria-label="Descripción del renglón">';
 h+='<div class="cgg8">'+ni("cantidad","Cantidad",f.cantidad)+ni("factor","Factor",f.factor)+ni("precio","Precio",f.precio)+ni("dto","Descuento %",f.dto)+ni("dto2","Dto2 %",f.dto2)+ni("dto3","Dto3 % (promo)",f.dto3)+
  '<div class="cglab">IVA<div class="opc">'+([0,10.5,21,27].indexOf(f.iva)<0?'<button type="button" class="sel">Sí '+cgNf(f.iva)+'%</button>':'')+[[0,"No"],[10.5,"10,5%"],[21,"21%"],[27,"27%"]].map(x=>'<button type="button" class="'+(f.iva===x[0]?"sel":"")+'" onclick="ccFila('+f.id_item+',&quot;iva&quot;,&quot;'+x[0]+'&quot;,1)">'+x[1]+'</button>').join("")+'</div></div>'+ni("importe","Importe",f.importe)+'</div>';
 h+='<div class="cgg2">'+[["iibb","P.IIBB",iSi],["iva","P.IVA",vSi]].map(x=>'<div class="cgperc"><div class="opc"><b>'+x[1]+'</b><button type="button" class="'+(x[2]?"sel":"")+'" onclick="ccPercSi('+f.id_item+',&quot;'+x[0]+'&quot;,1)">Sí</button><button type="button" class="'+(!x[2]?"sel":"")+'" onclick="ccPercSi('+f.id_item+',&quot;'+x[0]+'&quot;,0)">No</button></div>'+(x[2]?'<input id="ccp'+x[0]+f.id_item+'" class="n" inputmode="decimal" value="'+esc(String(D.perc[idx]?D.perc[idx][x[0]]:0))+'" oninput="ccPerc('+f.id_item+',&quot;'+x[0]+'&quot;,this.value)">':'')+'</div>').join("")+'</div>';
 h+='<p class="sub">Stock del producto: <b>'+(f.id_producto?(s.stockProd.has(f.id_producto)?cgNf(s.stockProd.get(f.id_producto)):"—"):"sin vincular")+'</b></p></div>';
 return h}
function ccRcHtml(f,idx,D,act,unit){const s=CC;const k=ccCadena(f,idx,D);const fa=f.id_producto?Number((s.prodPorId.get(f.id_producto)||{}).costo_final||0):0;const dif=k.unitFinal>0&&fa>0?(k.unitFinal/fa-1)*100:null;
 let der;const o=s.orig.get(f.id_item);
 if(!f.id_producto)der='<span class="sub">sin vincular</span>';else if(!o||f.id_producto!==o.id_producto)der='<span class="sub">guardá primero</span>';else if(!(unit>0))der='<span class="sub">sin precio</span>';
 else if(act!=null&&(act<=0||Math.abs(act-unit)>0.01))der='<button type="button" onclick="ccCosto('+f.id_item+')"'+(s.aplicando!==null?" disabled":"")+'>'+(s.aplicando===f.id_item?"…":"Actualizar costo a "+cgMoney(k.unitFinal))+'</button>';else der='<span class="sub">costo al día</span>';
 return '<span>Costo actual: <b>'+(fa>0?cgMoney(fa):"—")+'</b></span><span>Costo final unitario: <b>'+(k.unitFinal>0?cgMoney(k.unitFinal):"—")+'</b></span>'+(dif!=null?'<span'+(dif>0?' style="font-weight:700"':' class="sub"')+'>Dif. '+(dif>0?"+":"")+dif.toFixed(1)+'%</span>':'')+'<span style="margin-left:auto">'+der+'</span>'}
function ccCompHtml(D){const s=CC;const f=s.filas.find(x=>x.id_item===s.idCompara)||s.filas[0];const idx=s.filas.indexOf(f);const k=ccCadena(f,idx,D),c=k.c;
 const pI=c.costo03>0?cgR2(k.pIibb/c.costo03*100):0,pV=c.costo03>0?cgR2(k.pIva/c.costo03*100):0;const st=f.id_producto&&s.stockProd.has(f.id_producto)?s.stockProd.get(f.id_producto):null;const fr=f.id_producto?((s.prodPorId.get(f.id_producto)||{}).fracciones||[]):[];
 const L=(a,b)=>'<div class="cgl"><span class="sub">'+a+'</span><span class="n">'+b+'</span></div>';
 let h='<div class="ecard"><button type="button" class="cgacord" onclick="CC.verComp=!CC.verComp;ccRe()"><b>COMPARACIÓN DE COSTOS</b><span>'+(s.verComp?"Cerrar":"Abrir")+'</span></button>';
 if(!s.verComp)return h+'</div>';
 if(s.filas.length>1)h+='<div class="opc">'+s.filas.map(x=>'<button type="button" class="'+(x.id_item===f.id_item?"sel":"")+'" onclick="CC.idCompara='+x.id_item+';ccRe()">'+esc(x.descripcion||"Renglón "+x.id_item)+'</button>').join("")+'</div>';
 h+=L("Precio sin impuestos",cgMoney(c.costo01))+L("Descuentos",cgMoney(cgR2(c.desc01+c.desc02+c.desc03)))+L("IVA y percepciones",cgMoney(cgR2(c.iva+k.pIibb+k.pIva)))+L("Costo final unitario","<b>"+cgMoney(k.unitFinal)+"</b>");
 if(st!=null)h+=L("Stock actual · "+(s.stock?"suma "+cgNf(k.unidades):"sin efecto")+" · queda",cgNf(st)+" → "+cgNf(cgR2(st+(s.stock?k.unidades:0))));
 h+='<button type="button" onclick="CC.verCalc=!CC.verCalc;ccRe()">'+(s.verCalc?"Ocultar cálculo completo":"Ver cálculo completo")+'</button>';
 if(s.verCalc){h+=L("Sin impuestos (sin descuentos)",cgMoney(c.costo01))+L("Descuento 1 ("+cgNf(f.dto)+" %)",cgMoney(c.desc01))+L("Descuento 2 ("+cgNf(f.dto2)+" %)",cgMoney(c.desc02))+L("Con descuentos 1 y 2",cgMoney(c.costo02))+L("Descuento 3 ("+cgNf(f.dto3)+" %)",cgMoney(c.desc03))+L("Con descuentos",cgMoney(c.costo03))+L("IVA ("+cgNf(f.iva)+" %)",cgMoney(c.iva))+L("Percepción IIBB ("+cgNf(pI)+" %)",cgMoney(k.pIibb))+L("Percepción IVA ("+cgNf(pV)+" %)",cgMoney(k.pIva))+L("Con impuestos","<b>"+cgMoney(k.finalTotal)+"</b>")+L("Cantidad",cgNf(k.unidades))+L("Costo final unitario","<b>"+cgMoney(k.unitFinal)+"</b>");
  fr.forEach(x=>{h+=L(esc(ccFracNom(x.cantidad,x.tipo)),cgMoney(k.unitFinal*x.cantidad))})}
 if(f.dto3>0)h+='<p class="sub">El descuento 3 es ocasional (promo) para cuadrar el costo final; dejalo en 0 si no corresponde.</p>';
 return h+'</div>'}
function ccCtaHtml(D){const s=CC;if(D.esTransf)return "";let h='<div class="ecard"><p class="cgpaso">Cuenta corriente</p>';const sal=s.d.saldoProveedor;
 if(sal==null)h+='<p class="sub">El proveedor no tiene saldo cargado en cuentas_proveedor.</p>';
 else{const sg=/NOTA_CREDITO|RECIBO/i.test(s.tipo)?-1:1;const ef=s.ctaCte?cgR2(sg*D.totN):0;const L=(a,b)=>'<div class="cgl"><span class="sub">'+a+'</span><span class="n">'+b+'</span></div>';
  h+=L("Saldo actual",cgMoney(sal))+L("Este comprobante "+(s.ctaCte?(ef>=0?"(suma deuda)":"(resta deuda)"):"(no imputa)"),(ef>=0?"+":"")+cgMoney(ef))+L("Saldo nuevo","<b>"+cgMoney(cgR2(sal+ef))+"</b>")}
 h+='<p class="sub">El signo lo fija la regla del proveedor para este tipo (comprobante: suma deuda; nota de crédito o recibo: resta).</p></div>';
 if(!s.ctaCte)h+='<p class="sub">No imputa a cuenta corriente: el total y el cuadre de abajo son informativos, no frenan.</p>';return h}
function ccCuaHtml(D){const s=CC;return '<div class="cgcua"><p>Suma de ítems: <b>'+cgMoney(D.sumaItems)+'</b> / Subtotal: <b>'+cgMoney(D.subN)+'</b> '+(s.filas.length===0?'<b class="sub">sin renglones cargados</b>':'<b>'+(D.okItems?"CUADRA":"NO CUADRA")+'</b>')+(D.cuadre.excluyeBonificaciones?' <span class="sub">(sin las bonificaciones de '+cgMoney(D.cuadre.bonificaciones)+'; el subtotal del papel las deja afuera)</span>':'')+'</p>'+
 '<p>Subtotal'+(D.restaRen?" − descuento de los renglones "+cgMoney(D.dtoCua):(D.dtoGen>0?" − descuento general "+cgMoney(D.dtoGen):""))+' + IVA + percepciones: <b>'+cgMoney(D.totCalc)+'</b> / Total: <b>'+cgMoney(D.totN)+'</b> <b>'+(D.okTotal?"CUADRA":"NO CUADRA")+'</b>'+(D.restaRen?' <span class="sub">(el subtotal del papel viene sin el descuento de los renglones)</span>':'')+'</p></div>'}
/* Actualiza solo los números calculados (sin redibujar los campos, así no se pierde lo que se está escribiendo). */
function ccCalc(){const D=ccD(),s=CC;const q=id=>document.getElementById(id);
 const a=q("ccdto");if(a)a.textContent=ccDtoTxt(D);const b=q("cccua");if(b)b.innerHTML=ccCuaHtml(D);const c=q("cccta");if(c)c.innerHTML=ccCtaHtml(D);const e=q("cccmp");if(e)e.innerHTML=ccCompHtml(D);
 s.filas.forEach((f,idx)=>{const r=q("ccrc"+f.id_item);if(r)r.innerHTML=ccRcHtml(f,idx,D,f.id_producto?s.costoProd.get(f.id_producto):undefined,CALC.costoXDeRenglon(ccComo(f)))})}
function ccSet(k,v){CC[k]=v;ccCalc()}
function ccSetR(k,v){CC[k]=v;ccRe()}
function ccRet(si){CC.siRet=!!si;if(!si)CC.retencion="0";ccRe()}
function ccDesc(id,v){const f=CC.filas.find(x=>x.id_item===id);if(f)f.descripcion=v}
function ccFila(id,campo,valor,redibujar){const f=CC.filas.find(x=>x.id_item===id);if(!f)return;const n=campo==="iva"?Math.min(100,Math.max(0,cgNum(valor))):Math.max(0,cgNum(valor));
 if(campo==="cantidad"&&n!==f.cantidad){const u=f.cantidad>0?f.importe/f.cantidad:f.precio;f.importe=cgR2(n*u);const el=document.getElementById("ccfimporte"+id);if(el)el.value=String(f.importe)}
 f[campo]=n;if(redibujar)ccRe();else ccCalc()}
function ccPerc(id,campo,valor){const D=ccD(),s=CC;const v=Math.max(0,cgNum(valor));const act=D.perc.find(p=>p.id_item===id)||{iibb:0,iva:0};
 const nx=Object.assign({},s.percFila);nx[id]={iibb:act.iibb,iva:act.iva};nx[id][campo]=v;s.percFila=nx;
 const tot=k=>cgR2(s.filas.reduce((a,f)=>a+(nx[f.id_item]&&nx[f.id_item][k]!=null?nx[f.id_item][k]:((D.perc.find(p=>p.id_item===f.id_item)||{})[k]||0)),0));
 s.percIibb=String(tot("iibb"));s.percIva=String(tot("iva"));const pi=document.getElementById("ccpi"),pv=document.getElementById("ccpv");if(pi)pi.value=s.percIibb;if(pv)pv.value=s.percIva;ccCalc()}
function ccPercSi(id,campo,si){CC.siPerc[id+":"+campo]=!!si;if(!si)ccPerc(id,campo,"0");ccRe()}
/* Buscar producto del renglón (en lugar de la lista desplegable del tablero). También busca por código de barras o interno. */
function ccProdAbrir(id){CC.prodBus={id:id,q:""};ccProdPintar()}
function ccProdPintar(){const c=document.getElementById("capa");if(!c||!CC||!CC.prodBus)return;const f=CC.filas.find(x=>x.id_item===CC.prodBus.id);
 if(CC.prodBus.crear){c.innerHTML=ccCrearHtml(f);const i=document.getElementById("cccn");if(i&&!CC.prodBus.crear.foco){CC.prodBus.crear.foco=1;i.focus()}return}
 c.innerHTML='<div class="cmod" onclick="if(event.target===this)ccProdCerrar()"><div class="ecard skmod"><b>Producto del renglón</b><span class="sub">'+esc(f?f.descripcion:"")+'</span><input id="ccpq" placeholder="Escribí el nombre o el código" value="'+esc(CC.prodBus.q)+'" oninput="CC.prodBus.q=this.value;ccProdRes()"><div id="ccpres" class="cgpres">'+ccProdResHtml()+'</div><div class="opc" style="justify-content:flex-end"><button type="button" onclick="ccCrearAbrir()">Crear producto</button>'+(f&&f.id_producto?'<button type="button" onclick="ccProdElegir(null)">Quitar vínculo</button>':'')+'<button type="button" onclick="ccProdCerrar()">Cerrar</button></div></div></div>';
 const i=document.getElementById("ccpq");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
function ccProdResHtml(){const t=String(CC.prodBus.q||"").trim();if(!t)return '<span class="sub">Escribí para buscar.</span>';const cat=CC.d.catalogo||[];
 const cod=cat.filter(p=>String(p.codigo_ean||"").trim()===t||String(p.codigo_interno||"").trim()===t);const ws=vnorm(t).split(" ").filter(Boolean);
 const l=cod.concat(cat.filter(p=>cod.indexOf(p)<0&&(String(p.id_producto)===t.replace("#","")||ws.every(w=>vnorm(p.nombre).indexOf(w)>=0)))).slice(0,40);
 return l.length?l.map(p=>'<button type="button" onclick="ccProdElegir('+p.id_producto+')">'+esc(p.nombre)+' <span class="sub">#'+p.id_producto+'</span></button>').join(""):'<span class="sub">No encontré productos con eso.</span>'}
function ccProdRes(){const d=document.getElementById("ccpres");if(d)d.innerHTML=ccProdResHtml()}
function ccProdElegir(pid){const f=CC.filas.find(x=>x.id_item===CC.prodBus.id);if(f)f.id_producto=pid;ccProdCerrar();ccRe()}
/* Ly 21/12 ("SII"): crear el producto desde el renglón sin vincular. Antes de crear muestra los parecidos para elegir uno.
   Proveedor = el del comprobante; el costo lo aplica la aprobación como a cualquier renglón. */
function ccProvNomC(){const p=(CC.d.proveedores||[]).find(x=>String(x.id_proveedor)===String(CC.idProveedor));return p?p.razon_social:(CC.d.proveedor||"—")}
const CC_CATS=["ARTÍCULOS","ALIMENTOS","QUÍMICOS"];
function ccCrearAbrir(){const f=CC.filas.find(x=>x.id_item===CC.prodBus.id);CC.prodBus.crear={n:String((f&&f.descripcion)||CC.prodBus.q||"").replace(/\s+/g," ").trim(),cat:"",ean:"",busy:false,msg:""};ccProdPintar()}
function ccParecidos(n){const ws=vnorm(n).split(" ").filter(w=>w.length>=3);if(!ws.length)return [];
 return (CC.d.catalogo||[]).map(p=>{const v=vnorm(p.nombre);return [p,ws.filter(w=>v.indexOf(w)>=0).length]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||String(a[0].nombre).localeCompare(String(b[0].nombre))).slice(0,8).map(x=>x[0])}
function ccCrearHtml(f){const k=CC.prodBus.crear,par=ccParecidos(k.n);
 return '<div class="cmod" onclick="if(event.target===this)ccProdCerrar()"><div class="ecard skmod"><b>Crear producto</b><span class="sub">Renglón: '+esc(f?f.descripcion:"")+'</span>'+
  '<p class="cgpaso" style="margin-top:10px">Parecidos</p><div id="cccpar" class="cgpres">'+ccParHtml(par)+'</div>'+
  '<label class="cglab">Nombre<input id="cccn" value="'+esc(k.n)+'" oninput="CC.prodBus.crear.n=this.value;ccParRe()"></label>'+
  '<p class="cglab" style="margin:8px 0 4px">Categoría</p><div class="opc">'+CC_CATS.map(c=>'<button type="button" class="'+(k.cat===c?"sel":"")+'" onclick="CC.prodBus.crear.cat=&quot;'+c+'&quot;;ccProdPintar()">'+c.charAt(0)+c.slice(1).toLowerCase()+'</button>').join("")+'</div>'+
  '<label class="cglab" style="margin-top:8px">Código de barras (opcional)<input inputmode="numeric" value="'+esc(k.ean)+'" oninput="CC.prodBus.crear.ean=this.value"></label>'+
  '<p class="sub">Proveedor: '+esc(ccProvNomC())+'. El costo se aplica al aprobar el comprobante, como en cualquier renglón.</p>'+
  (k.msg?'<div class="ok">'+esc(k.msg)+'</div>':'')+
  '<div class="opc" style="justify-content:flex-end"><button type="button" class="neg"'+(k.busy?" disabled":"")+' onclick="ccCrearSi()">'+(k.busy?"Creando…":"Crear y vincular")+'</button><button type="button" onclick="CC.prodBus.crear=null;ccProdPintar()">Volver a buscar</button><button type="button" onclick="ccProdCerrar()">Cerrar</button></div></div></div>'}
function ccParHtml(par){return par.length?'<span class="sub">¿Es alguno de estos? Tocalo para vincularlo en lugar de crear uno nuevo.</span>'+par.map(p=>'<button type="button" onclick="ccProdElegir('+p.id_producto+')">'+esc(p.nombre)+' <span class="sub">#'+p.id_producto+'</span></button>').join(""):'<span class="sub">No hay productos parecidos.</span>'}
function ccParRe(){const d=document.getElementById("cccpar");if(d&&CC&&CC.prodBus&&CC.prodBus.crear)d.innerHTML=ccParHtml(ccParecidos(CC.prodBus.crear.n))}
async function ccCrearSi(){const k=CC&&CC.prodBus&&CC.prodBus.crear;if(!k||k.busy)return;const n=String(k.n).replace(/\s+/g," ").trim();
 if(!n){k.msg="Escribí el nombre.";return ccProdPintar()}if(!k.cat){k.msg="Elegí la categoría.";return ccProdPintar()}
 k.busy=true;k.msg="";ccProdPintar();const r=await adm("prod_crear",{nombre:n,categoria:k.cat,ean:String(k.ean||"").trim(),prov:CC.idProveedor?Number(CC.idProveedor):null});
 if(!CC||!CC.prodBus||CC.prodBus.crear!==k)return;k.busy=false;
 if(!r.ok||!r.j||!r.j.id_producto){k.msg=(r.j&&r.j.error)||"No se pudo crear el producto.";return ccProdPintar()}
 const p={id_producto:r.j.id_producto,nombre:r.j.nombre,codigo_ean:r.j.codigo_ean,codigo_interno:r.j.codigo_interno};(CC.d.catalogo=CC.d.catalogo||[]).push(p);if(CC.nombreProd)CC.nombreProd.set(p.id_producto,p.nombre);
 CC.msg="Producto creado: "+p.nombre+". Quedó vinculado al renglón; tocá Guardar cambios para guardarlo.";ccProdElegir(p.id_producto)}
function ccProdCerrar(){if(CC)CC.prodBus=null;const c=document.getElementById("capa");if(c)c.innerHTML=""}
/* Proveedor del comprobante (botones en lugar del desplegable). */
function ccProvAbrir(){CC.provBus={q:""};ccProvPintar()}
function ccProvPintar(){const c=document.getElementById("capa");if(!c||!CC||!CC.provBus)return;c.innerHTML='<div class="cmod" onclick="if(event.target===this)ccProdCerrar()"><div class="ecard skmod"><b>Proveedor</b><input id="ccvq" placeholder="Buscar proveedor…" value="'+esc(CC.provBus.q)+'" oninput="CC.provBus.q=this.value;ccProvRes()"><div id="ccvres" class="skprovs">'+ccProvResHtml()+'</div><div class="opc" style="justify-content:flex-end"><button type="button" onclick="ccProdCerrar()">Cerrar</button></div></div></div>'}
function ccProvResHtml(){const ws=vnorm(CC.provBus.q).split(" ").filter(Boolean);return (CC.d.proveedores||[]).filter(p=>ws.every(w=>vnorm(p.razon_social).indexOf(w)>=0)).map(p=>'<button type="button" class="'+(p.id_proveedor===CC.idProveedor?"sel":"")+'" onclick="CC.idProveedor='+p.id_proveedor+';CC.provBus=null;ccProdCerrar();ccRe()">'+esc(p.razon_social)+'</button>').join("")}
function ccProvRes(){const d=document.getElementById("ccvres");if(d)d.innerHTML=ccProvResHtml()}
/* Avisos con botones (en lugar de las ventanas de confirmación del navegador). */
function ccPreguntar(txt,si,siTxt){const c=document.getElementById("capa");if(!c)return;window.__ccSi=si;c.innerHTML='<div class="cmod"><div class="ecard skmod"><p style="white-space:pre-line">'+esc(txt)+'</p><div class="opc" style="justify-content:flex-end"><button type="button" onclick="ccProdCerrar();window.__ccSiR&&window.__ccSiR(false)">Cancelar</button><button type="button" class="neg" onclick="ccProdCerrar();window.__ccSiR&&window.__ccSiR(true)">'+esc(siTxt||"Sí, seguir")+'</button></div></div></div>'}
function ccConfirma(txt,siTxt){return new Promise(ok=>{window.__ccSiR=v=>{window.__ccSiR=null;ok(v)};ccPreguntar(txt,null,siTxt)})}
async function ccCosto(idItem){const s=CC,D=ccD();const idx=s.filas.findIndex(x=>x.id_item===idItem);const it=s.filas[idx];if(!it)return;const costo=CALC.costoXDeRenglon(ccComo(it));if(!(costo>0))return;const cf=ccCadena(it,idx,D).unitFinal;
 const pn=it.id_producto?s.nombreProd.get(it.id_producto)||"el producto":"el producto";const act=it.id_producto?s.costoProd.get(it.id_producto):undefined;const af=it.id_producto?Number((s.prodPorId.get(it.id_producto)||{}).costo_final||0):0;
 if(!await ccConfirma("Vas a REEMPLAZAR el costo de "+pn+".\nCosto final: "+(af>0?cgMoney(af):"sin costo")+" → "+cgMoney(cf)+".\nCosto base (sin descuento ni IVA): "+(act!=null?cgMoney(act):"sin costo")+" → "+cgMoney(costo)+".\n\n¿Es a propósito o fue sin querer? Solo a futuro: no modifica comprobantes ni historial anteriores.","Sí, reemplazar"))return;
 s.aplicando=idItem;s.msg="";ccRe();const r=await cgPost("/api/carga/c/"+s.comp.id_comprobante+"/costos",{id_item:idItem});s.aplicando=null;
 if(!r.ok){s.msg=r.j.error||"No se pudo actualizar el costo";ccRe();return}ccCargar("Costo actualizado: "+cgMoney(cf))}
async function ccGuardar(){const s=CC,c=s.comp,D=ccD();
 const tx=[["Subtotal",s.subtotal],["Descuento",s.descuento],["IVA",s.iva],["Perc. IIBB",s.percIibb],["Perc. IVA",s.percIva],["Retención",s.retencion],["Total",s.total]];const malos=tx.filter(x=>String(x[1]).trim()!==""&&!Number.isFinite(CALC.leerImporte(String(x[1])))).map(x=>x[0]);
 if(malos.length){s.msg="Revisá estos importes, no son un número: "+malos.join(", ")+".";ccRe();return false}
 if(D.conEf){const av=[];if(D.totN!==Number(c.total_comprobante)||s.idProveedor!==c.id_proveedor||s.tipo!==c.tipo_comprobante||s.numero!==c.numero_comprobante)av.push(c.cta_cte_aplicada_at?"Cambiaste total, proveedor, tipo o número: se ajustan la deuda y su movimiento en la cuenta corriente.":"Cambiaste total, proveedor, tipo o número (no está en la cuenta corriente: la deuda no cambia).");
  if(s.filas.some(f=>{const o=s.orig.get(f.id_item);return f.cantidad!==Number(o.cantidad)||f.factor!==(Number(o.factor_unidad)||1)}))av.push("Cambiaste cantidades: si ese renglón ya ingresó stock, se ajusta la diferencia.");
  if(D.exige&&(!D.okItems||!D.okTotal))av.push("Atención: los importes NO CUADRAN.");
  if(!await ccConfirma("Este comprobante ya está "+(D.aprobado?"APROBADO":"en la cuenta corriente")+". ¿Guardar los cambios?\n\n"+av.join("\n")+(av.length?"\n\n":"")+"Los costos de los productos no cambian solos.","Sí, guardar"))return false}
 s.busy="guardar";s.msg="";ccRe();
 const body={tipo_comprobante:s.tipo,numero_comprobante:s.numero,fecha_comprobante:s.fecha,id_proveedor:s.idProveedor,subtotal:D.subN};
 if(s.estado!==c.estado)body.estado=s.estado;if(c.descuento!==undefined||D.dtoEsc!==null)body.descuento=D.dtoEsc;
 Object.assign(body,{total_iva:D.ivaN,perc_iibb:D.piN,perc_iva:D.pvN,retenciones:s.siRet?cgNum(s.retencion):0,total_comprobante:D.totN,nota_revision:s.nota,imputa_costo:s.costo,imputa_cta_cte:s.ctaCte,imputa_stock:s.stock});
 body.items=s.filas.map((f,idx)=>{const o=s.orig.get(f.id_item);const it={id_item:f.id_item,cantidad:f.cantidad,precio_unitario:f.precio,descuento_pct:f.dto,descuento_02_pct:f.dto2,descuento_03_pct:f.dto3,importe_total:f.importe,iva_pct:f.iva,perc_iibb:D.perc[idx].iibb,perc_iva:D.perc[idx].iva};
  if(f.descripcion!==o.descripcion_original)it.descripcion_original=f.descripcion;if(f.factor!==(Number(o.factor_unidad)||1))it.factor_unidad=f.factor;if(f.id_producto!==o.id_producto)it.id_producto=f.id_producto;return it});
 const r=await cgPost("/api/carga/c/"+c.id_comprobante+"/editar",body);s.busy="";
 if(!r.ok&&r.status!==207){s.msg=r.j.error||"No se pudo guardar (HTTP "+r.status+")";ccRe();return false}
 if(r.status===207){await ccCargar("Guardado con avisos: "+(r.j.errores||[]).join("; "));return true}
 const dd=r.j.deuda||[],st=r.j.stock||[];await ccCargar(D.conEf?"Cambios guardados."+(dd.length?" Deuda ajustada: "+dd.map(x=>(x.cambio>=0?"+":"")+cgMoney(x.cambio)).join(" / ")+".":"")+(st.length?" Stock ajustado en "+st.length+" producto(s).":""):"Cambios guardados.");return true}
async function ccConfirmar(){const D=ccD();if(D.faltaNumero){CC.msg=D.esTransf?"Falta el número de operación de la transferencia: no se puede avanzar.":"Falta el número del comprobante: no se puede avanzar.";ccRe();return}
 if(D.faltaTotal){CC.msg="Falta el total: no se puede avanzar.";ccRe();return}
 if(!await ccGuardar())return;const s=CC;s.busy="aprobar";s.msg="";ccRe();const r=await cgPost("/api/carga/c/"+s.comp.id_comprobante+"/aprobar",{paso:1});s.busy="";
 if(!r.ok){s.msg=r.j.error||"No se pudo confirmar los datos";ccRe();return}ccCargar("Datos confirmados (paso 1). Ahora podés aplicar los efectos (paso 2).")}
function ccPaso2(extra){const s=CC;return cgPost("/api/carga/c/"+s.comp.id_comprobante+"/aprobar",Object.assign({aprobar:true,nota:s.nota,efectos:{ctaCte:s.ctaCte,stock:s.stock,costo:s.costo}},extra||{}))}
async function ccAplicar(){const s=CC,D=ccD();const M=t=>{s.msg=t;ccRe()};
 if(D.faltaNumero)return M("Falta el número del comprobante: no se puede avanzar.");if(D.faltaTotal)return M("Falta el total: sin total no se imputa a la cuenta corriente.");
 if(D.retSin)return M("La retención está en Sí sin importe: cargá el importe (mayor a 0) o dejala en No.");if(D.percSiSin)return M("Hay percepciones marcadas en Sí sin importe: cargá el importe (mayor a 0) o dejalas en No.");
 if(D.exige&&!D.okTotal)return M("Subtotal − descuento general + IVA + percepciones no es igual al total: revisá los importes.");
 if(D.soloStock){const act=s.filas.filter(f=>["DESCARTADO","IGNORAR"].indexOf((s.orig.get(f.id_item)||{}).estado_coincidencia||"")<0);if(!act.length||act.some(f=>!f.id_producto))return M("Para sumar stock, el comprobante tiene que tener renglones y todos vinculados a un producto.")}
 const costo=s.costo,esT=D.esTransf;if(!await ccGuardar())return;
 if(!costo||esT){await ccEnviar("");return}
 CC.busy="aprobar";CC.msg="";ccRe();const r=await ccPaso2({previa_costos:true});
 if(!r.ok||!r.j.previa){CC.busy="";CC.msg=r.j.error||"No se pudo revisar los costos: no se aplicó ningún efecto.";ccRe();return}
 const p=r.j.previa;if(p.total===0||!p.aplica){await ccEnviar("No hay costos para aplicar (renglones sin precio, regla sin costo o comprobante que no actualiza costos).");return}
 CC.previa=p;ccPreviaPintar()}
function ccPreviaPintar(){const p=CC.previa,c=document.getElementById("capa");if(!c||!p)return;
 c.innerHTML='<div class="cmod"><div class="ecard skmod"><b>Aplicar efectos: costos de este comprobante</b><div class="cgg2"><span>Suben: <b>'+p.sube+'</b></span><span>Bajan: <b>'+p.baja+'</b></span><span>Sin cambio: <b>'+p.igual+'</b></span><span>Nuevos (sin costo previo): <b>'+p.nuevo+'</b></span></div><p>Se aplican solos los costos que suben y los nuevos (costo base sin descuento ni IVA). Los que bajan no se aplican: decidilos después con el botón Actualizar de cada renglón. No modifica comprobantes ni historial anteriores.</p><div class="opc" style="justify-content:flex-end"><button type="button" onclick="ccCancelarEf()">Cancelar (no aplicar nada)</button><button type="button" class="neg" onclick="ccEnviar(&quot;&quot;)">Aprobar</button></div></div></div>'}
async function ccEnviar(aviso){ccProdCerrar();CC.previa=null;CC.busy="aprobar";CC.msg="";ccRe();const r=await ccPaso2({});CC.busy="";
 if(!r.ok){CC.msg=r.j.error||"No se pudieron aplicar los efectos";ccRe();return}ccCargar("Efectos aplicados (paso 2). "+(aviso?aviso+" ":"")+(r.j.pasos||[]).map(p=>p.detalle).join(" · "))}
function ccCancelarEf(){ccProdCerrar();CC.previa=null;CC.busy="";CC.msg="Cancelado: no se aplicó ningún efecto (los cambios editados quedaron guardados).";ccRe()}
/* Corregir efectos de un comprobante aprobado: vista previa, botones y motivo obligatorio. */
async function ccCorrPedir(acc){const s=CC;s.corrBusy=true;s.corrMsg="";ccCorrPintar();
 const r=await cgPost("/api/carga/c/"+s.comp.id_comprobante+"/corregir-efectos",acc?{ctaAccion:acc.cta,stockAccion:acc.stock,costo:acc.costo,solo_previa:true}:{solo_previa:true});s.corrBusy=false;
 if(!r.ok){s.corrMsg=r.j.error||"No se pudo preparar la corrección";s.msg=s.corrMsg;if(!s.corr){ccRe();return}ccCorrPintar();return}
 const d=r.j;s.corr=d;s.corrAcc={cta:d.acciones&&d.acciones.cta||"sin_accion",stock:d.acciones&&d.acciones.stock||"sin_accion",costo:acc?acc.costo:d.actual.costo};ccCorrPintar()}
function ccCorrAbrir(){CC.motivo="";CC.corrMsg="";ccCorrPedir()}
function ccCorrAcc(campo,v){const a=Object.assign({},CC.corrAcc);a[campo]=v;CC.corrAcc=a;ccCorrPedir(a)}
function ccCorrPintar(){const s=CC,k=s.corr,c=document.getElementById("capa");if(!c)return;if(!k){c.innerHTML=s.corrBusy?'<div class="cmod"><div class="ecard skmod"><p class="sub">Preparando…</p></div></div>':"";return}
 const D=ccD();let h='<div class="cmod"><div class="ecard skmod cgcorr"><b>Corregir efectos de este comprobante aprobado</b><p class="sub">Aplicado hoy: <b>cuenta '+(k.actual.ctaCte?"SÍ":"NO")+'</b> · <b>stock '+(k.actual.stock?"SÍ":"NO")+'</b> · <b>costo '+(k.actual.costo?"SÍ":"NO")+'</b>. Elegí libremente por ESTE comprobante (la regla del proveedor es solo la sugerencia inicial). Lo que falta se aplica y lo que sobra se revierte. No cambia la regla del proveedor.</p>';
 [["cta","Cuenta corriente",[["sin_accion","No imputa"],["suma","Suma deuda"],["resta","Resta deuda"]]],["stock","Stock",[["sin_accion","No mueve"],["suma","Suma stock"],["resta","Resta stock"]]]].forEach(x=>{h+='<p class="sub">'+x[1]+'</p><div class="cgg3">'+x[2].map(o=>'<button type="button" class="'+(s.corrAcc[x[0]]===o[0]?"sel":"")+'"'+(s.corrBusy?" disabled":"")+' onclick="if(CC.corrAcc.'+x[0]+'!==&quot;'+o[0]+'&quot;)ccCorrAcc(&quot;'+x[0]+'&quot;,&quot;'+o[0]+'&quot;)">'+o[1]+'</button>').join("")+'</div>'});
 h+='<p class="sub">Costo (aplica el costo de este comprobante)</p><div class="cgg2">'+[[false,"No aplica"],[true,"Aplica costo"]].map(o=>'<button type="button" class="'+(s.corrAcc.costo===o[0]?"sel":"")+'"'+(s.corrBusy?" disabled":"")+' onclick="if(CC.corrAcc.costo!=='+o[0]+')ccCorrAcc(&quot;costo&quot;,'+o[0]+')">'+o[1]+'</button>').join("")+'</div>';
 if(k.cuenta)h+='<p>Deuda del proveedor: <b>'+cgMoney(k.cuenta.antes)+' → '+cgMoney(k.cuenta.despues)+'</b> ('+(k.propuesto.ctaCte?(k.actual.ctaCte?"se da vuelta: ahora ":"")+(k.cuenta.signo>=0?"suma":"resta"):"se deshace")+' el total '+cgMoney(D.totN)+').</p>';
 if(k.stock&&k.stock.length)h+='<p><b>Stock '+(k.propuesto.stock?"a aplicar":"a quitar")+':</b></p>'+k.stock.map(x=>'<p class="sub">'+esc(x.nombre)+': '+cgNf(x.antes)+' → <b>'+cgNf(x.despues)+'</b> ('+(x.delta>0?"+":"")+cgNf(x.delta)+')</p>').join("");
 if(k.costos&&k.costos.modo==="aplicar"){h+='<p>Costos (base, sin descuento ni IVA): suben <b>'+k.costos.sube+'</b> · bajan <b>'+k.costos.baja+'</b> · nuevos <b>'+k.costos.nuevo+'</b> · sin cambio <b>'+k.costos.igual+'</b>.</p>'+(k.costos.detalle||[]).map(x=>'<p class="sub">'+esc(x.nombre)+': '+cgMoney(x.antes)+' → <b>'+cgMoney(x.despues)+'</b></p>').join("")}
 if(k.costos&&k.costos.modo==="revertir"&&(k.costos.detalle||[]).length)h+='<p><b>Se devuelve el costo anterior de:</b></p>'+k.costos.detalle.map(x=>'<p class="sub">'+esc(x.nombre)+': '+cgMoney(x.antes)+' → <b>'+cgMoney(x.despues)+'</b>'+(x.omite?" (no se revierte: otro lo cambió después)":"")+'</p>').join("");
 if((k.avisos||[]).length)h+='<div class="ok">'+k.avisos.map(a=>"• "+esc(a)).join("<br>")+'</div>';
 if((k.bloqueos||[]).length)h+='<p><b>'+k.bloqueos.map(esc).join("<br>")+'</b></p>';
 if(k.faltanRenglones)h+='<button type="button" onclick="CC.corr=null;ccProdCerrar();CC.verRenglones=true;ccRe()">Cargar los renglones</button>';
 h+='<label class="cglab">Motivo *<textarea id="ccmot" rows="2" oninput="CC.motivo=this.value" placeholder="Por qué se corrigen los efectos (queda en la auditoría)"'+(s.corrBusy?" disabled":"")+'>'+esc(s.motivo)+'</textarea></label>';
 if(s.corrMsg)h+='<p><b>'+esc(s.corrMsg)+'</b></p>';
 h+='<div class="opc" style="justify-content:flex-end"><button type="button" onclick="CC.corr=null;ccProdCerrar()"'+(s.corrBusy?" disabled":"")+'>Cancelar</button><button type="button" class="neg" onclick="ccCorregir()"'+(s.corrBusy||k.bloqueado?" disabled":"")+'>'+(s.corrBusy?"Corrigiendo…":"Corregir efectos")+'</button></div></div></div>';
 c.innerHTML=h}
async function ccCorregir(){const s=CC;if(String(s.motivo).trim().length<3){s.corrMsg="Escribí el motivo de la corrección (queda en la auditoría).";ccCorrPintar();return}
 s.corrBusy=true;s.corrMsg="";ccCorrPintar();const r=await cgPost("/api/carga/c/"+s.comp.id_comprobante+"/corregir-efectos",{ctaAccion:s.corrAcc.cta,stockAccion:s.corrAcc.stock,costo:s.corrAcc.costo,motivo:String(s.motivo).trim()});s.corrBusy=false;
 if(!r.ok){s.corrMsg=r.j.error||"No se pudieron corregir los efectos";ccCorrPintar();return}s.corr=null;s.motivo="";ccProdCerrar();ccCargar("Efectos corregidos. "+(r.j.pasos||[]).join(" · "))}
/* Borrar comprobante (con el detalle de lo que se revierte). */
async function ccBorrarAbrir(){const s=CC;const r=await cgJ("/api/carga/c/"+s.comp.id_comprobante+"/borrar-previa");if(!r.ok){s.msg=r.j.error||"No se pudo preparar el borrado";ccRe();return}
 const p=r.j.disponible?r.j.previa:null;const c=document.getElementById("capa");if(!c)return;const q=n=>new Intl.NumberFormat("es-AR",{maximumFractionDigits:3}).format(Number(n)||0);
 let h='<div class="cmod"><div class="ecard skmod"><b>¿Borrar el comprobante'+(p?" "+esc(p.tipo)+" "+esc(p.numero):"")+'?</b>';
 if(p){h+='<p><b>Deuda con el proveedor:</b> '+(Math.abs(p.deuda_cambio)<0.005?"no cambia ("+cgMoney(p.deuda_actual)+").":(p.deuda_cambio>0?"sube ":"baja ")+cgMoney(Math.abs(p.deuda_cambio))+": de "+cgMoney(p.deuda_actual)+" a "+cgMoney(p.deuda_final)+".")+'</p>';
  if(p.pagos_conservados>0)h+='<p class="sub">Hay '+p.pagos_conservados+' pago(s) o nota(s) cargados a mano con este número: no se borran.</p>';
  h+='<p><b>Stock:</b> se revierten '+p.movimientos_stock+' movimiento(s) y se quitan '+p.ingresos_en_espera+' ingreso(s) en espera.</p>';
  (p.stock||[]).forEach(x=>{h+='<p class="sub">• '+esc(x.nombre)+': '+(Number(x.cambio)!==0?(Number(x.cambio)>0?"+":"")+q(x.cambio)+" (de "+q(x.stock_actual)+" a "+q(x.stock_final)+")":"")+(Number(x.en_espera)!==0?" en espera "+q(x.en_espera)+" (se quita)":"")+(x.contado_despues?" · <b>ojo: se contó a mano después de este ingreso, revisá el stock</b>":"")+'</p>'});
  if(p.costos_aplicados)h+='<p class="sub">Los costos y precios de los productos no cambian al borrar.</p>';if(p.aviso)h+='<p><b>'+esc(p.aviso)+'</b></p>';if(p.bloqueo)h+='<p><b>No se puede borrar: '+esc(p.bloqueo)+'</b></p>'}
 else h+='<p>Todavía no se puede calcular el detalle (falta correr la actualización de la base). Si el comprobante movió stock no se va a borrar; si no, se borra junto con su movimiento de cuenta corriente.</p>';
 h+='<p><b>Esto no se puede deshacer.</b></p><div class="opc" style="justify-content:flex-end"><button type="button" onclick="ccProdCerrar()">Cancelar</button>'+(!(p&&p.bloqueo)?'<button type="button" class="neg" onclick="ccBorrarSi()">Sí, borrar</button>':'')+'</div></div></div>';c.innerHTML=h}
async function ccBorrarSi(){const s=CC;ccProdCerrar();const r=await cgJ("/api/carga/c/"+s.comp.id_comprobante,{method:"DELETE"});if(!r.ok){s.msg=r.j.error||"No se pudo borrar";ccRe();return}CG=null;CC=null;CCID=null;ir("comprobantes")}
