let YO=null,V=null,vista="vender",vq="",vsec="",vtipo="publico",vmedio=null,CAR={},VS=null,vult=null,VTK={},sq="";
let HIJOS={},ESHIJO={},SECP={},CONT={},LISTA=[],NV=0,OBS=null,ABIERTO=false,MENU=false,ACORD={};
const LOTE=40;
const VEST=[["CONFIRMADA","Registrada"],["ENTREGADA","Entregada"],["ENVIADA","Enviada"],["ANULADA","Anulada"]];
const PERF={absoluta:"Total",administrador:"Administrador",vendedor_a:"Vendedor A",vendedor_b:"Vendedor B",familia:"Familia"};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pesos=v=>{if(v==null)return "—";const n=Number(v),d=Number.isInteger(n)?0:2;return "$ "+n.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:d})};
const vnorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ");
const estN=e=>{const x=VEST.find(z=>z[0]===e);return x?x[1]:e};
const conReventa=()=>YO&&YO.perfil!=="vendedor_a";
async function getJ(u){const r=await fetch(u);if(r.status===401){location.href="/";return null}return r.ok?r.json():null}
async function postJ(u,b){const r=await fetch(u,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});if(r.status===401){location.href="/";return {ok:false,j:{}}}let j={};try{j=await r.json()}catch(_){}return {ok:r.ok,j:j}}

/* ===== Secciones: las mismas reglas que la tienda (lib/secciones-tienda.ts) ===== */
const SECCIONES=[
 {k:"alimentos",n:"Alimentos balanceados",subs:[["perros-alimentos","Perros"],["cachorros-alimentos","Cachorros"],["gatos-alimentos","Gatos"],["gatitos-alimentos","Gatitos"],["otros-alimentos","Otros animales"]]},
 {k:"accesorios",n:"Accesorios para mascotas",subs:[["perros-accesorios","Perros"],["gatos-accesorios","Gatos"],["otros-accesorios","Otros animales"]]},
 {k:"hogar",n:"Artículos de limpieza"},{k:"limp-sueltos",n:"Limp. Sueltos"},{k:"jardin",n:"Artículos para el jardín"},
 {k:"pileta",n:"Artículos para pileta"},{k:"saphirus",n:"Saphirus"},{k:"walker",n:"Walker"}];
const SKEYS=[""];SECCIONES.forEach(s=>{SKEYS.push(s.k);(s.subs||[]).forEach(x=>SKEYS.push(x[0]))});SKEYS.push("fraccionados");
function nombreSec(k){if(k==="")return "Todas";if(k==="fraccionados")return "Fraccionados";for(const s of SECCIONES){if(s.k===k)return s.n;const x=(s.subs||[]).find(z=>z[0]===k);if(x)return s.n+" · "+x[1]}return k}
const nrm=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const ES_PILETA=/pileta|cloro|piscina|nataclor|alguicida/;
const ES_JARDIN=/rastrillo|floracion|fertifox|hortal|coxan|sacahoja|bulla|semilla|maceta|fertiliz|jardin/;
const ES_ALIMENTO=/alimento|racion|croqueta|pedigree|premium|sabrositos|dr\.? perrot|mr\.? pet/;
const ES_ACC_MASC=/bebedero|comedero|transportadora|\bcama\b|collar|correa|colchoneta|moises|juguete|rascador|pipeta|comprimido|antipulg|antipara|shampoo|champ|\bcana/;
const ES_OTROS=/\b(pajaros?|loros?|conejos?|hamsters?|guinea|ratones?|raton|tortugas?|peces|pez|roedores?|viruta|jaula|pecera)\b/;
const ES_HOGAR=/lavandina|detergente|\bcif\b|jabon|esponja|trapo|franela|mopa|balde|walker|harpic|\bvim\b|\bpoet\b|ayudin|limpia|mr musculo|virulana|\bvela|percha|saphirus|difusor|ambiental|aromatiz|sahumerio|fosforo|encendedor|naftalina|lampar|bolsas|papel higienico|raid|matamosca|fuyi|glade|lysoform|pulverizador|barrendero|secador|cubo|rejilla|sopapa|pinos/;
function animalDe(n){if(/\bcachorros?\b/.test(n))return "cachorros";if(/\bgatitos?\b/.test(n))return "gatitos";if(/\bgatos?\b/.test(n)||/felin/.test(n))return "gatos";if(/\badultos?\b/.test(n)||/\bperros?\b/.test(n))return "perros";if(ES_OTROS.test(n)||/\bcereales?\b/.test(n))return "otros";return null}
function subAli(n,a){if(a==="perros"&&!/\badultos?\b/.test(n))return null;return a+"-alimentos"}
function subAcc(a){return a==="perros"||a==="gatos"||a==="otros"?a+"-accesorios":null}
function seccionesDe(p){const n=nrm(p.n),m=nrm(p.m),o=[],a=animalDe(n);
 if(a){if(n.indexOf("-")>=0){o.push("alimentos");const s=subAli(n,a);if(s)o.push(s)}else{const k=subAcc(a);if(k)o.push("accesorios",k)}}
 else{if(String(p.c||"").toUpperCase().indexOf("ALIMENTO")===0||ES_ALIMENTO.test(n))o.push("alimentos");if(ES_ACC_MASC.test(n))o.push("accesorios")}
 const sa=/saphirus/.test(n)||/saphirus/.test(m),wa=/walker/.test(n)||/walker/.test(m);
 if(nrm(p.c).indexOf("quimico")===0)o.push("limp-sueltos");if(ES_HOGAR.test(n)&&!sa&&!wa)o.push("hogar");if(ES_JARDIN.test(n))o.push("jardin");if(ES_PILETA.test(n))o.push("pileta");if(sa)o.push("saphirus");if(wa)o.push("walker");
 return Array.from(new Set(o))}
function subFracPadre(nom){const n=nrm(nom);if(n.indexOf("-")<0)return null;if(/\badultos?\b/.test(n))return "perros-alimentos";if(/\bcachorros?\b/.test(n))return "cachorros-alimentos";if(/\bgatos?\b/.test(n))return "gatos-alimentos";if(/\bgatitos?\b/.test(n))return "gatitos-alimentos";return null}

function secDeClave(k){if(SKEYS.indexOf(k)<1||k==="fraccionados")return null;if(/-alimentos$/.test(k))return ["alimentos",k];if(/-accesorios$/.test(k))return ["accesorios",k];return [k]}
function calcSec(p){const pad=p.fr&&p.pa!=null?V.map[p.pa]:null;const fija=secDeClave(p.sec)||(pad?secDeClave(pad.sec):null);if(fija)return fija;
 let s=seccionesDe(p);if(pad){const sub=subFracPadre(pad.n);s=Array.from(new Set((sub?["alimentos",sub]:[]).concat(s.filter(x=>x.indexOf("alimentos")<0&&x.indexOf("accesorios")<0))))}return s}
function recalcCont(){CONT={};V.productos.forEach(p=>{if(ESHIJO[p.id])return;CONT[""]=(CONT[""]||0)+1;if(HIJOS[p.id]||p.fr)CONT.fraccionados=(CONT.fraccionados||0)+1;SECP[p.id].forEach(s=>{CONT[s]=(CONT[s]||0)+1})})}
function tabs(){const t=[];[["notas","Notas"],["privadas","Notas privadas"],["vender","Tienda"],["stock","Stock rápido"],["todos","Todos los productos"],["mostrador","Mostrador"],["deposito","Depósito"],["comprobantes","Cargar comprobantes"],["proveedores","Proveedores"],["asistente","Asistente"],["usuarios","Usuarios y permisos"]].forEach(x=>{if(puede(x[0]))t.push(x[0]==="usuarios"&&YO.pedidos>0?[x[0],x[1]+" ("+YO.pedidos+")"]:x)});return t}
/* Usuarios y permisos (Ly 21/12): cada usuario ve las secciones tildadas; Total ve todo. */
function puede(s){if(s==="todos")return !!(YO&&YO.perfil==="absoluta");if(s==="privadas")return !!(YO&&(YO.perfil==="absoluta"||YO.perfil==="familia"));return !!(YO&&Array.isArray(YO.secciones)&&YO.secciones.includes(s))}
const SECCION={vender:"vender",ventas:"tickets",mis:"tickets",catalogo:"catalogo",clientes:"clientes",stock:"stock",etiquetas:"etiquetas",mostrador:"mostrador",facturar:"mostrador",deposito:"deposito",comprobantes:"comprobantes",comprobante:"comprobantes",proveedores:"proveedores",proveedor:"proveedores",asistente:"asistente",usuarios:"usuarios",notas:"notas",todos:"todos",privadas:"privadas"};
/* Menú de la pizarra (Ly 21/12): Tickets, Catálogo y Clientes son botones de Tienda; Etiquetas es botón de Stock rápido; Facturar es botón de Mostrador; Depósito por ahora solo Total. */
const PADRE={comprobante:"comprobantes",proveedor:"proveedores",ventas:"vender",mis:"vender",catalogo:"vender",clientes:"vender",etiquetas:"stock",facturar:"mostrador"};
function esAdm(){return YO&&(YO.perfil==="administrador"||YO.perfil==="absoluta")}
async function refrescarYo(){const y=await getJ("/api/yo");if(!y||!YO||!Array.isArray(y.secciones))return;const antes=JSON.stringify([YO.secciones,YO.pedidos]);YO=y;if(antes===JSON.stringify([YO.secciones,YO.pedidos]))return;if(!puede(SECCION[vista]||vista)){document.getElementById("capa").innerHTML="";pintar();return}document.getElementById("tabs").innerHTML=tabs().map(t=>'<button type="button" class="ni'+((PADRE[vista]||vista)===t[0]?" sel":"")+'" onclick="ir(&quot;'+t[0]+'&quot;)">'+t[1]+'</button>').join("")}
function vTickets(){return YO&&(YO.perfil==="vendedor_a"||YO.perfil==="vendedor_b")?"mis":"ventas"}
function botonesArriba(l){return '<div class="tbtns">'+l.map(x=>'<button type="button" onclick="ir(&quot;'+x[0]+'&quot;)">'+x[1]+'</button>').join("")+'</div>'}
function volverA(v,txt){return '<div class="tvolver"><button type="button" onclick="ir(&quot;'+v+'&quot;)">← '+txt+'</button></div>'}
function btnsTienda(){const l=[];if(puede("tickets"))l.push([vTickets(),"Tickets"]);if(puede("catalogo"))l.push(["catalogo","Catálogo"]);if(puede("clientes"))l.push(["clientes","Clientes"]);return l.length?botonesArriba(l):""}
async function iniciar(){YO=await getJ("/api/yo");if(!YO)return;if(!conReventa())vtipo="publico";if(location.pathname==="/notas"){vista="notas";const id=Number(new URLSearchParams(location.search).get("id"));if(id)NTABRIR=id}pintar();if(YO.perfil!=="familia"){cargarV();ntAvisos();ntSw()}setInterval(refrescarYo,60000);window.addEventListener("focus",refrescarYo)}
async function cargarV(){const j=await getJ("/api/vender");V=j&&j.productos?j:{productos:[],medios:[],error:true};V.map={};HIJOS={};ESHIJO={};SECP={};CONT={};
 V.productos.forEach(p=>{V.map[p.id]=p});
 V.productos.forEach(p=>{if(p.fr&&p.pa!=null&&V.map[p.pa]){(HIJOS[p.pa]=HIJOS[p.pa]||[]).push(p);ESHIJO[p.id]=1}});
 Object.keys(HIJOS).forEach(k=>HIJOS[k].sort((a,b)=>Number(a.q||0)-Number(b.q||0)));
 V.productos.forEach(p=>{SECP[p.id]=calcSec(p)});
 V.productos.forEach(p=>{p.k=vnorm(p.n+" "+(p.m||"")+" "+(p.c||""))});
 recalcCont();
 V.productos.sort((a,b)=>a.n.localeCompare(b.n,"es",{sensitivity:"base",numeric:true}));
 pintar()}
async function cargarVentas(){const j=await getJ("/api/ventas"+(vista==="ventas"?"?todas=1":""));VS=Array.isArray(j)?j:[];pintar()}
function navAbre(v){document.body.classList.toggle("navab",!!v)}
function ir(v){vista=v;NTWAV=false;if(v==="notas"){NT=null;NTERR=""}else{NTE=null;NTSUB=null}try{if(location.pathname!==(v==="notas"?"/notas":"/"))history.replaceState(null,"",v==="notas"?"/notas":"/")}catch(_){}if(v==="asistente")AD=null;if(v==="catalogo")KC=null;if(v==="mostrador"||v==="facturar")CJ=null;if(v==="clientes"){KLS=null;KLMSG=""}if(v==="usuarios"){US=null;USMSG=""}if(v==="comprobantes"){CG=null;CC=null;CCID=null}if(v==="proveedores"){PV=null;PVID=null;PVE=null;PVMSG=""}if(v==="todos"){TP=null;TPF=null;TPM=null}if(v==="privadas"){PRN=null;PRE=null}ABIERTO=false;MENU=false;navAbre(0);if(v==="mis"||v==="ventas")VS=null;pintar();window.scrollTo(0,0)}
function pintar(){if(!YO)return;
 document.getElementById("quien").innerHTML=(YO.avatar&&/^\/avatar\/[a-z0-9]+\.jpg$/.test(YO.avatar)?'<i class="ava" style="background-image:url('+YO.avatar+')"></i>':'<i>'+esc(String(YO.nombre||"?").charAt(0).toUpperCase())+'</i>')+'<div><b>'+esc(YO.nombre)+'</b><span>'+esc(PERF[YO.perfil]||"")+'</span></div>';
 document.getElementById("tabs").innerHTML=tabs().map(t=>'<button type="button" class="ni'+((PADRE[vista]||vista)===t[0]?" sel":"")+'" onclick="ir(&quot;'+t[0]+'&quot;)">'+t[1]+'</button>').join("");
 const m=document.getElementById("main");
 document.getElementById("capa").innerHTML="";
 if(!puede(SECCION[vista]||vista)){const t=tabs();vista=t.length?t[0][0]:"notas"}
 if(vista==="usuarios")return pintarUsuarios(m);
 if(vista==="vender")return pintarVender(m);
 if(vista==="stock")return pintarStock(m);
 if(vista==="todos")return pintarTodos(m);
 if(vista==="privadas")return pintarPrivadas(m);
 if(vista==="etiquetas")return pintarEtiq(m);
 if(vista==="mostrador")return pintarCaja(m);
 if(vista==="facturar")return pintarFact(m);
 if(vista==="deposito")return pintarDep(m);
 if(vista==="notas")return pintarNotas(m);
 if(vista==="comprobantes")return pintarComp(m);
 if(vista==="comprobante")return pintarCC(m);
 if(vista==="proveedores")return pintarProv(m);
 if(vista==="proveedor")return pintarProvFicha(m);
 if(vista==="catalogo")return pintarCat(m);
 if(vista==="asistente")return pintarAsis(m);
 if(vista==="clientes")return pintarClientes(m);
 m.innerHTML=pintarVentas();if(!VS)cargarVentas()}

/* ===== Vender: vista de la tienda ===== */
function precioV(p){return vtipo==="reventa"?p.rev:p.pub}
function etiq(h){if(h.tf&&/^[0-9]/.test(h.tf))return h.tf;return h.q!=null&&h.tf?Number(h.q)+" "+h.tf:h.n}
function pintarVender(m){
 if(!V){m.innerHTML='<p class="sub">Cargando productos…</p>';return}
 if(V.error){m.innerHTML='<p class="sub">No se pudieron traer los productos. Tocá Vender de nuevo.</p>';V=null;cargarV();return}
 m.innerHTML=btnsTienda()+'<div class="tbus"><button type="button" class="tmenu" onclick="vMenu(1)">Categorías</button><input id="vq" type="search" placeholder="Buscar por nombre, marca o categoría" value="'+esc(vq)+'" oninput="vq=this.value;pintarGrid()"></div>'+
  '<div class="tlay"><aside class="tlat" id="tlat"></aside><div class="tcat"><div id="vinfo" class="sub" style="margin-bottom:10px"></div><div class="tg" id="vgrid"></div><div id="vfin" style="height:30px"></div></div></div>';
 pintarLat();pintarGrid();pintarCapa()}
function itemLat(k,nom,sub){const i=SKEYS.indexOf(k);return '<button type="button" class="tli'+(sub?" tsub":"")+(vsec===k?" sel":"")+'" onclick="vSec('+i+')"><span>'+esc(nom)+'</span><span class="tcn">'+(CONT[k]||0)+'</span></button>'}
function htmlLat(){let h=itemLat("","Todas")+itemLat("fraccionados","Fraccionados");
 SECCIONES.forEach((s,si)=>{if(s.subs){const ab=ACORD[s.k]||s.subs.some(x=>x[0]===vsec)||vsec===s.k;
  h+='<button type="button" class="tli'+(vsec===s.k?" sel":"")+'" onclick="vAcord('+si+')"><span>'+(ab?"▾ ":"▸ ")+esc(s.n)+'</span><span class="tcn">'+(CONT[s.k]||0)+'</span></button>';
  if(ab)h+=s.subs.map(x=>itemLat(x[0],x[1],true)).join("")}else h+=itemLat(s.k,s.n)});return h}
function pintarLat(){const l=document.getElementById("tlat");if(l)l.innerHTML=htmlLat()}
function vAcord(si){const s=SECCIONES[si];ACORD[s.k]=!ACORD[s.k];vsec=s.k;MENU=false;pintarLat();pintarGrid();pintarCapa();window.scrollTo(0,0)}
function vSec(i){vsec=SKEYS[i];MENU=false;pintarLat();pintarGrid();pintarCapa();window.scrollTo(0,0)}
function vMenu(v){MENU=!!v;pintarCapa()}
function enSec(p){if(ESHIJO[p.id])return false;if(vsec==="")return true;if(vsec==="fraccionados")return !!HIJOS[p.id]||!!p.fr;
 if(SECP[p.id].indexOf(vsec)>=0)return true;return (HIJOS[p.id]||[]).some(h=>SECP[h.id].indexOf(vsec)>=0)}
function pintarGrid(){const g=document.getElementById("vgrid");if(!g||!V)return;const ws=vnorm(vq).split(" ").filter(Boolean);
 const ok=p=>ws.every(w=>p.k.indexOf(w)>=0);
 LISTA=V.productos.filter(p=>enSec(p)&&(!ws.length||ok(p)||(HIJOS[p.id]||[]).some(ok)));
 NV=0;g.innerHTML="";
 document.getElementById("vinfo").textContent=nombreSec(vsec)+" · "+LISTA.length+" productos";
 if(!LISTA.length){g.innerHTML='<p class="sub">No hay productos con esa búsqueda.</p>';return}
 masGrid();
 if(OBS)OBS.disconnect();OBS=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))masGrid()},{rootMargin:"500px"});OBS.observe(document.getElementById("vfin"))}
function masGrid(){const g=document.getElementById("vgrid");if(!g||NV>=LISTA.length)return;const parte=LISTA.slice(NV,NV+LOTE);NV+=parte.length;g.insertAdjacentHTML("beforeend",parte.map(tarjeta).join(""))}
function txtBtn(id){return CAR[id]?"✓ En la venta · "+CAR[id]:"+ Agregar"}
function precioHtml(p){const pr=precioV(p);if(!pr)return '<span class="sub">Sin precio</span>';
 if(vtipo==="publico"&&p.of&&p.pp&&Number(p.pp)>Number(pr))return '<b class="tpr">'+pesos(pr)+'</b> <s class="sub">'+pesos(p.pp)+'</s>';return '<b class="tpr">'+pesos(pr)+'</b>'}
function tarjeta(p){const pr=precioV(p),hs=HIJOS[p.id]||[];
 let h='<article class="tc"><div class="tfo">'+(p.img?'<img loading="lazy" src="'+esc(p.img)+'" alt="">':'<span class="sub">Sin foto</span>')+'</div>'+
  '<div class="tcab"><span class="tct">'+esc(p.c||"")+(p.m?" · "+esc(p.m):"")+'</span>'+(p.fr?'<span class="tbd">'+(p.tf?"Por "+esc(p.tf):"Fraccionado")+'</span>':'')+'</div>'+
  '<div class="tn">'+esc(p.n)+'</div><div class="tab"><div class="sub">Stock '+(p.s==null?"—":esc(Number(p.s)))+'</div><div>'+precioHtml(p)+'</div>'+
  '<button type="button" id="b'+p.id+'" class="neg tag'+(CAR[p.id]?" en":"")+'" '+(pr?'onclick="vAdd('+p.id+')"':'disabled')+'>'+txtBtn(p.id)+'</button></div>';
 if(hs.length)h+='<div class="tfr"><div class="sub" style="font-weight:600">Fraccionados</div>'+hs.map(x=>{const xp=precioV(x);
  return '<div class="tfl"><span>'+esc(etiq(x))+'</span><span class="tfd"><span>'+(xp?pesos(xp):"Sin precio")+'</span><button type="button" id="f'+x.id+'" class="neg tmas'+(CAR[x.id]?" en":"")+'" '+(xp?'onclick="vAdd('+x.id+')"':'disabled')+'>'+(CAR[x.id]?"✓ "+CAR[x.id]:"+")+'</button></span></div>'}).join("")+'</div>';
 return h+'</article>'}
function actBtn(id){const b=document.getElementById("b"+id);if(b){b.textContent=txtBtn(id);b.classList.toggle("en",!!CAR[id])}
 const f=document.getElementById("f"+id);if(f){f.textContent=CAR[id]?"✓ "+CAR[id]:"+";f.classList.toggle("en",!!CAR[id])}}
function vAdd(id){CAR[id]=(CAR[id]||0)+1;vult=null;actBtn(id);pintarCapa()}
function vMas(id,d){CAR[id]=(CAR[id]||0)+d;if(CAR[id]<=0)delete CAR[id];actBtn(id);pintarCapa()}
function vQuitar(id){delete CAR[id];actBtn(id);pintarCapa()}
function vCant(){return Object.keys(CAR).reduce((a,id)=>a+CAR[id],0)}
function vTotal(){return Object.keys(CAR).reduce((a,id)=>{const p=V.map[id];return a+(p?(precioV(p)||0)*CAR[id]:0)},0)}
function vTipo(t){if(t==="reventa"&&!conReventa())return;vtipo=t;pintarGrid();pintarCapa()}
function vMed(i){vmedio=V.medios[i].id;pintarCapa()}
function vVaciar(){const ids=Object.keys(CAR);CAR={};ids.forEach(actBtn);pintarCapa()}
function vAbrir(v){ABIERTO=!!v;pintarCapa()}
function pintarCapa(){const c=document.getElementById("capa");if(!c||!V||vista!=="vender")return;let h="";
 const n=vCant();
 if(!ABIERTO)h+='<button type="button" class="neg tflo" onclick="vAbrir(1)">Venta'+(n?' · '+n+' · '+pesos(vTotal()):'')+'</button>';
 if(MENU)h+='<div class="tfondo" onclick="vMenu(0)"></div><aside class="tcaj tizq"><div class="tcajc"><b>Categorías</b><button type="button" onclick="vMenu(0)">Cerrar</button></div>'+htmlLat()+'</aside>';
 if(ABIERTO)h+='<div class="tfondo" onclick="vAbrir(0)"></div><aside class="tcaj tder">'+htmlCar()+'</aside>';
 c.innerHTML=h;if(ABIERTO&&CLIPK)vCliLista();if(KLED)klForm()}
function htmlCar(){const ids=Object.keys(CAR),sinP=ids.some(id=>!precioV(V.map[id]));
 let h='<div class="tcajc"><b style="font-size:17px">Venta</b><button type="button" onclick="vAbrir(0)">Cerrar</button></div><div class="tcajl">';
 if(vult)h+='<div class="ok">Venta #'+vult.id+' registrada · '+pesos(vult.total)+'<div style="margin-top:8px"><button type="button" onclick="vTicket('+vult.id+')">Imprimir ticket</button></div></div>';
 h+=ids.length?ids.map(id=>{const p=V.map[id],pr=precioV(p);return '<div class="vrow"><div style="min-width:0">'+esc(p.n)+'<div class="sub">'+(pr?pesos(pr)+' c/u · '+pesos(pr*CAR[id]):'Sin precio')+'</div></div><div class="opc" style="flex-wrap:nowrap"><button type="button" onclick="vMas('+id+',-1)">−</button><b style="min-width:26px;text-align:center;align-self:center">'+CAR[id]+'</b><button type="button" onclick="vMas('+id+',1)">+</button><button type="button" onclick="vQuitar('+id+')">Quitar</button></div></div>'}).join(""):(vult?'':'<p class="sub">Todavía no agregaste productos.</p>');
 h+='</div><div class="tcajp">'+htmlCli();
 if(conReventa())h+='<label>Precio</label><div class="opc">'+[["publico","Público"],["reventa","Reventa"]].map(t=>'<button type="button" class="'+(vtipo===t[0]?"sel":"")+'" onclick="vTipo(&quot;'+t[0]+'&quot;)">'+t[1]+'</button>').join("")+'</div>';
 h+='<label style="margin-top:12px">Medio de pago</label><div class="opc">'+V.medios.map((x,i)=>'<button type="button" class="'+(vmedio===x.id?"sel":"")+'" onclick="vMed('+i+')">'+esc(x.n)+'</button>').join("")+'</div>';
 h+='<div class="kpi" style="margin:14px 0 10px"><div><b>'+pesos(vTotal())+'</b><span>Total'+(vtipo==="reventa"?" · precio reventa":"")+'</span></div></div>';
 const ok=ids.length&&vmedio&&!sinP;
 h+='<button type="button" class="neg" style="width:100%" id="bcob" '+(ok?'onclick="vCobrar()"':'disabled')+'>'+(!ids.length||ok?"Cobrar":sinP?"Hay un producto sin precio":"Elegí el medio de pago")+'</button>'+(ids.length?'<button type="button" style="width:100%;margin-top:8px" onclick="vVaciar()">Vaciar</button>':'')+'<div class="msg" id="vmsg" style="margin-top:8px"></div></div>';
 return h}
async function vCobrar(){const s=document.getElementById("vmsg"),b=document.getElementById("bcob");if(b)b.disabled=true;s.textContent="Registrando…";
 const items=Object.keys(CAR).map(id=>({id:Number(id),cant:CAR[id]}));
 const res=await postJ("/api/venta",{tipo:vtipo,medio:vmedio,items:items,cliente:VCLI?VCLI.id:null});
 if(!res.ok){if(b)b.disabled=false;s.textContent="No se registró: "+(res.j.error||"error");return}const j=res.j;
 const med=(V.medios.find(x=>x.id===vmedio)||{}).n;
 VTK[j.id]={id:j.id,fecha:new Date().toISOString(),tipo:vtipo,medio:med,total:j.total,estado:"CONFIRMADA",cli:VCLI?{n:VCLI.n,t:VCLI.t,d:VCLI.d}:null,items:items.map(x=>({nombre:V.map[x.id].n,cant:x.cant,precio:precioV(V.map[x.id])}))};
 items.forEach(x=>{const p=V.map[x.id];if(p&&p.s!=null)p.s=Number(p.s)-x.cant});
 vult=j;CAR={};vmedio=null;VCLI=null;VS=null;pintarGrid();pintarCapa()}
const fUTC=s=>new Date(/(Z|[+-]\d\d:?\d\d)$/.test(String(s))?s:s+"Z");
const fAR=s=>fUTC(s).toLocaleString("es-AR",{timeZone:"America/Argentina/Buenos_Aires",dateStyle:"short",timeStyle:"short",hourCycle:"h23"});
const NEG={n:'Forraje DE TODO "un poquito"',dir:"Av. San Martín 2566, Villa Gobernador Gálvez",tel:"0341-3171337",wa:"+54 9 341 504-0620",hor:"Lunes a sábados de 8:30 a 12:30 y de 16:00 a 20:00"};
const TEST={CONFIRMADA:"Pagado",ENTREGADA:"Entregado",ENVIADA:"Enviado",ANULADA:"Anulado"};
let TKV=null,TKENV=false,TKMSG="";
const tkCant=n=>Number(n).toLocaleString("es-AR",{maximumFractionDigits:3});
function tkDatos(v,env){const it=(v.items||[]).map(i=>({t:tkCant(i.cant)+(i.tf?" "+i.tf:"")+" × "+i.nombre,imp:Number(i.cant)*Number(i.precio),pu:Number(i.precio)}));
 return {tit:env?"COMPROBANTE DE ENVÍO":v.estado==="ANULADA"?"VENTA ANULADA":"COMPROBANTE DE VENTA",num:"Venta #"+v.id,filas:[["Fecha",fAR(v.fecha)],[env?"Destinatario":"Cliente",v.cli&&v.cli.n?v.cli.n:"Consumidor final"]].concat(v.cli&&v.cli.t?[["Teléfono",v.cli.t]]:[]).concat(env&&v.cli&&v.cli.d?[["Dirección",v.cli.d]]:[]).concat([["Estado",TEST[v.estado]||v.estado]]),it:it,total:Number(v.total),medio:v.medio||""}}
function vTicket(id){const v=VTK[id]||(VS||[]).find(x=>x.id===id);if(!v)return;TKV=v;TKENV=false;TKMSG="";tkPintar()}
function tkHtml(d){const F=(a,b,s)=>'<div style="display:flex;justify-content:space-between;gap:6px'+(s?';font-weight:700':'')+'"><span>'+esc(a)+'</span><span style="text-align:right">'+esc(b)+'</span></div>';
 return '<div class="tk"><img src="/logo.png" alt="" style="display:block;margin:0 auto;height:56px" onerror="this.remove()"><div style="text-align:center;font-weight:700;font-size:13px;margin-top:4px">'+esc(d.tit)+'</div><div style="text-align:center">'+esc(d.num)+'</div><hr>'+d.filas.map(f=>F(f[0],f[1])).join("")+'<hr>'+
 (d.it.length?d.it.map(i=>F(i.t,pesos(i.imp))+'<div style="font-size:10px;padding-left:6px">'+pesos(i.pu)+' c/u</div>').join(""):'<div style="text-align:center">Sin detalle de productos</div>')+'<hr>'+
 '<div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px"><span>TOTAL</span><span>'+pesos(d.total)+'</span></div>'+(d.medio?F("Medio de pago",d.medio):'')+
 '<hr><div style="text-align:center;font-size:10px">Comprobante no fiscal<br>No válido como factura</div><div style="text-align:center;margin-top:3px">¡Gracias por tu compra!</div><hr>'+
 '<div style="text-align:center;font-size:10px"><b>'+esc(NEG.n)+'</b><br>'+esc(NEG.dir)+'<br>Tel. '+esc(NEG.tel)+' · WhatsApp '+esc(NEG.wa)+'<br>'+esc(NEG.hor)+'</div></div>'}
function tkPintar(){const c=document.getElementById("capa");if(!c||!TKV)return;const d=tkDatos(TKV,TKENV);
 c.innerHTML='<div class="cmod" onclick="if(event.target===this)tkCerrar()"><div class="tkcaja"><div class="opc" style="margin-bottom:10px"><button type="button" class="'+(!TKENV?"sel":"")+'" onclick="TKENV=false;tkPintar()">Ticket de venta</button><button type="button" class="'+(TKENV?"sel":"")+'" onclick="TKENV=true;tkPintar()">Ticket de envío</button></div>'+
 '<div class="tkpap">'+tkHtml(d)+'</div>'+(TKMSG?'<p class="sub" style="text-align:center">'+esc(TKMSG)+'</p>':'')+
 '<div class="opc" style="margin-top:10px;justify-content:center"><button type="button" class="neg" onclick="tkImprimir()">Imprimir</button><button type="button" onclick="tkDescargar()">Descargar</button><button type="button" onclick="tkCompartir()">Compartir</button><button type="button" onclick="tkCerrar()">Cerrar</button></div></div></div>'}
function tkCerrar(){TKV=null;const c=document.getElementById("capa");if(c)c.innerHTML="";if(vista==="vender")pintarCapa()}
function tkImprimir(){document.getElementById("print").innerHTML=tkHtml(tkDatos(TKV,TKENV));setTimeout(()=>window.print(),150)}
async function tkLogo(){try{const r=await fetch("/logo.png");if(!r.ok)return null;const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>ok(null);f.readAsDataURL(b)})}catch(_){return null}}
async function tkPdf(){let jsPDF;try{jsPDF=(await import("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/+esm")).jsPDF}catch(_){return null}
 const d=tkDatos(TKV,TKENV),W=80,M=4,U=W-2*M,logo=await tkLogo(),med=new jsPDF({unit:"mm",format:[W,200]});med.setFontSize(9);
 let alto=M+(logo?16:0)+12+d.filas.length*4.2+6;d.it.forEach(i=>{alto+=med.splitTextToSize(i.t,U-22).length*3.8+3.4});alto+=10+(d.medio?4.2:0)+14+20+M;
 const pdf=new jsPDF({unit:"mm",format:[W,Math.max(alto,120)]});let y=M;
 const T=(t,x,al,sz,b)=>{pdf.setFont("helvetica",b?"bold":"normal");pdf.setFontSize(sz);pdf.text(t,x,y,{align:al})};const SEP=()=>{y+=1.5;pdf.setLineDashPattern([0.8,0.8],0);pdf.line(M,y,W-M,y);y+=4};
 if(logo){try{pdf.addImage(logo,"PNG",W/2-12,y,24,14);y+=16}catch(_){}}
 y+=3;T(d.tit,W/2,"center",11,true);y+=4.5;T(d.num,W/2,"center",9);y+=1;SEP();
 d.filas.forEach(f=>{T(f[0],M,"left",9);T(String(f[1]),W-M,"right",9);y+=4.2});SEP();
 d.it.forEach(i=>{pdf.setFontSize(9);const ls=pdf.splitTextToSize(i.t,U-22);T(pesos(i.imp),W-M,"right",9);ls.forEach(l=>{T(l,M,"left",9);y+=3.8});T(pesos(i.pu)+" c/u",M+2,"left",7.5);y+=3.4});SEP();
 T("TOTAL",M,"left",12,true);T(pesos(d.total),W-M,"right",12,true);y+=5;if(d.medio){T("Medio de pago",M,"left",9);T(d.medio,W-M,"right",9);y+=4.2}SEP();
 T("Comprobante no fiscal - No válido como factura",W/2,"center",7.5);y+=4;T("¡Gracias por tu compra!",W/2,"center",9);y+=1;SEP();
 T(NEG.n,W/2,"center",8,true);y+=3.6;T(NEG.dir,W/2,"center",7.5);y+=3.4;T("Tel. "+NEG.tel+" · WhatsApp "+NEG.wa,W/2,"center",7.5);y+=3.4;T(NEG.hor,W/2,"center",7);
 return pdf}
function tkNombre(){return (TKENV?"envio-":"ticket-")+TKV.id+".pdf"}
async function tkDescargar(){TKMSG="Armando el PDF…";tkPintar();const pdf=await tkPdf();if(!pdf){TKMSG="No se pudo cargar el generador de PDF. Revisá la conexión.";tkPintar();return}pdf.save(tkNombre());TKMSG="PDF descargado.";tkPintar()}
function tkTexto(){const d=tkDatos(TKV,TKENV);return d.tit+" - "+d.num+"\n"+d.filas.map(f=>f[0]+": "+f[1]).join("\n")+"\n\n"+d.it.map(i=>i.t+"  "+pesos(i.imp)).join("\n")+"\n\nTOTAL "+pesos(d.total)+"\n\n"+NEG.n+" · "+NEG.dir+" · WhatsApp "+NEG.wa}
async function tkCompartir(){TKMSG="Preparando…";tkPintar();const pdf=await tkPdf();
 try{if(pdf&&navigator.canShare){const f=new File([pdf.output("blob")],tkNombre(),{type:"application/pdf"});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"Ticket #"+TKV.id});TKMSG="Compartido.";tkPintar();return}}
  if(navigator.share){await navigator.share({title:"Ticket #"+TKV.id,text:tkTexto()});TKMSG="Compartido.";tkPintar();return}}catch(e){if(e&&e.name==="AbortError"){TKMSG="";tkPintar();return}}
 const a=document.createElement("a");a.href="https://wa.me/?text="+encodeURIComponent(tkTexto());a.target="_blank";a.rel="noopener";document.body.appendChild(a);a.click();a.remove();TKMSG="Se abrió WhatsApp con el ticket.";tkPintar()}

/* ===== Ventas / Mis ventas ===== */
function pintarVentas(){const todas=vista==="ventas";let h=volverA("vender","Tienda")+'<h2>Tickets</h2><div class="sub">'+(todas?"Ventas de mostrador de todos, las últimas 200.":"Tus ventas, las últimas 200.")+(puedeEst()?' Un toque cambia el estado y se guarda solo. Anular devuelve el stock y no se puede deshacer.':' El estado de cada venta lo cambia el encargado.')+'</div>';
 if(!VS)return h+'<p class="sub">Cargando…</p>';if(!VS.length)return h+'<p class="sub">Todavía no hay ventas.</p>';
 VS.forEach(v=>{VTK[v.id]=v});const cnt={};VS.forEach(v=>{cnt[v.estado]=(cnt[v.estado]||0)+1});
 h+='<div class="kpi" style="margin-top:12px">'+VEST.map(e=>'<div><b>'+(cnt[e[0]]||0)+'</b><span>'+e[1]+'</span></div>').join("")+'</div>';
 return h+'<div style="overflow:auto"><table><thead><tr><th>Estado</th><th>#</th><th>Fecha</th>'+(todas?'<th>Vendedor</th>':'')+'<th>Productos</th><th>Pago</th><th>Total</th><th></th></tr></thead><tbody>'+
  VS.map(v=>'<tr><td><div class="opc" style="flex-wrap:nowrap">'+(!puedeEst()?VEST.map(e=>e[0]===v.estado?'<span class="vb'+(e[0]==="CONFIRMADA"?" on":"")+'">'+e[1]+'</span>':'<span class="vb vac"></span>').join(""):v.estado==="ANULADA"?'<button type="button" class="sel" disabled>'+esc(estN(v.estado))+'</button>':VEST.map((e,ei)=>'<button type="button" class="'+(v.estado===e[0]?"sel":"")+'" onclick="vEst('+v.id+','+ei+')">'+e[1]+'</button>').join(""))+'</div></td><td>'+v.id+'</td><td>'+fAR(v.fecha)+'</td>'+(todas?'<td>'+esc(v.usuario)+'</td>':'')+'<td>'+(v.items||[]).map(i=>esc(Number(i.cant))+' × '+esc(i.nombre)).join("<br>")+'</td><td>'+esc(v.medio||"—")+'<div class="sub">'+(v.tipo==="reventa"?"Reventa":"Público")+'</div></td><td class="n"><b>'+pesos(v.total)+'</b></td><td><button type="button" onclick="vTicket('+v.id+')">Ticket</button></td></tr>').join("")+'</tbody></table></div>'}
function puedeEst(){return YO&&YO.perfil!=="vendedor_a"}
async function vEst(id,ei){if(!puedeEst())return;const v=(VS||[]).find(x=>x.id===id),e=VEST[ei][0];if(!v||v.estado===e)return;
 if(e==="ANULADA"&&!confirm("¿Anular la venta #"+id+"? El stock vuelve y no se puede deshacer."))return;
 const ant=v.estado;v.estado=e;pintar();const res=await postJ("/api/venta-estado",{id:id,estado:e});
 if(!res.ok){v.estado=ant;pintar();alert("No se guardó: "+(res.j.error||"error"));return}
 if(e==="ANULADA")V=null,cargarV()}

/* ===== Stock rápido: tarjeta (capturas de Ly 19/12) ===== */
let SLISTA=[],SNV=0,SOBS=null,STIM={},SPROV="",SDUP=false;
const SEC_OPC=[["","Automática (por el nombre)"],["alimentos","Alimentos balanceados"],["perros-alimentos","Alimentos · Perros"],["cachorros-alimentos","Alimentos · Cachorros"],["gatos-alimentos","Alimentos · Gatos"],["gatitos-alimentos","Alimentos · Gatitos"],["otros-alimentos","Alimentos · Otros animales"],["accesorios","Accesorios para mascotas"],["perros-accesorios","Accesorios · Perros"],["gatos-accesorios","Accesorios · Gatos"],["otros-accesorios","Accesorios · Otros animales"],["hogar","Artículos de limpieza"],["limp-sueltos","Limp. Sueltos"],["jardin","Artículos para el jardín"],["pileta","Artículos para pileta"],["saphirus","Saphirus"],["walker","Walker"]];
function quienCorto(u){u=String(u||"");return u.indexOf("@")>0?u.slice(0,u.indexOf("@")):u}
function fechaHora(f){if(!f)return "";const d=new Date(f);return d.toLocaleDateString("es-AR",{day:"2-digit",month:"2-digit",year:"2-digit"})+" "+d.toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hourCycle:"h23"})}
function ultimo(p){return p.uf?"Último cambio: "+fechaHora(p.uf)+(p.uu?" · "+esc(quienCorto(p.uu)):""):"Sin cambios registrados"}
function secTexto(p){const s=SECP[p.id]||[];const subs=s.filter(k=>SECCIONES.some(x=>(x.subs||[]).some(z=>z[0]===k)));
 const usa=subs.length?subs:s;return usa.length?usa.map(nombreSec).join(", "):"Sin sección"}
function pintarStock(m){if(!V){m.innerHTML='<p class="sub">Cargando productos…</p>';return}
 m.innerHTML='<div class="cbar"><h2>Stock rápido</h2>'+(puede("etiquetas")?botonesArriba([["etiquetas","Etiquetas"]]):"")+'</div><div class="sub">Tocá − o + y se guarda solo, o escribí la cantidad contada. Cambia el stock real. Las fracciones no llevan stock: se carga en el producto entero.</div><input id="sq" type="search" placeholder="Buscar producto o marca" value="'+esc(sq)+'" oninput="sq=this.value;pintarSGrid()" style="margin:12px 0;border-radius:999px;padding-left:16px">'+dupFiltro()+filtroProv()+'<div id="sinfo" class="sub" style="margin-bottom:10px"></div><div class="skg" id="sgrid"></div><div id="sfin" style="height:30px"></div>';pintarSGrid()}
/* Filtro por proveedor (Ly 19/12): un toque elige, "Sin proveedor" junta los que no tienen.
   Color por proveedor (Ly 19/12, como en AppSheet): al elegir un proveedor se le puede asignar un color o dejarlo sin color; sus tarjetas se tiñen. */
const PCOL={amarillo:["Amarillo","#fef9c3","#eab308"],celeste:["Celeste","#e0f2fe","#38bdf8"],verde:["Verde","#dcfce7","#22c55e"],rosa:["Rosa","#fce7f3","#ec4899"],naranja:["Naranja","#ffedd5","#f97316"],violeta:["Violeta","#ede9fe","#8b5cf6"],gris:["Gris","#f4f4f5","#71717a"]};
let SCMSG="";
function provDe(p){return p.pv==null?"_sin":String(p.pv)}
function provObj(id){return (V.proveedores||[]).find(x=>String(x.id)===String(id))}
/* Stock rápido (Ly 21/12): tocar la imagen para cambiarla (archivo o link) y cambiar el proveedor del producto. */
let SKM=null;const prodDe=id=>V.productos.find(x=>x.id===id);
function skRepintar(p){const k=document.getElementById("k"+p.id);if(k)k.outerHTML=tarjetaS(p)}
function skCerrar(){SKM=null;document.getElementById("capa").innerHTML=""}
function imgAbrir(id){const p=prodDe(id);if(!p)return;SKM={k:"img",id:id,err:"",busy:false};imgPintar()}
function imgPintar(){const p=prodDe(SKM.id);if(!p)return;
 document.getElementById("capa").innerHTML='<div class="cmod" onclick="if(event.target===this)skCerrar()"><div class="ecard skmod"><b>Imagen de '+esc(p.n)+'</b><div class="skprev">'+(p.img?'<img src="'+esc(p.img)+'" alt="">':'<span class="sub">Sin foto</span>')+'</div>'+
  '<label class="neg skbtn">'+(SKM.busy?"Subiendo…":"Subir archivo o sacar foto")+'<input type="file" accept="image/*" onchange="imgArchivo(this)"'+(SKM.busy?" disabled":"")+'></label>'+
  '<label>O pegá el link de la imagen</label><div class="opc"><input id="sklink" type="url" placeholder="https://…" style="flex:1;min-width:0"><button type="button" onclick="imgLink()">Usar link</button></div>'+
  (SKM.err?'<div class="ok">'+esc(SKM.err)+'</div>':'')+'<div class="opc" style="justify-content:flex-end;margin-top:12px"><button type="button" onclick="skCerrar()">Cerrar</button></div></div></div>'}
async function imgGuardado(url){const p=prodDe(SKM.id);if(p){p.img=url;skRepintar(p)}skCerrar()}
async function imgLink(){const u=((document.getElementById("sklink")||{}).value||"").trim();if(!/^https:\/\/\S+$/.test(u)){SKM.err="El link tiene que empezar con https://";imgPintar();return}
 const r=await adm("prod_imagen",{id:SKM.id,url:u});if(r.ok&&r.j)imgGuardado(r.j.img);else{SKM.err=(r.j&&r.j.error)||"No se pudo guardar.";imgPintar()}}
async function imgArchivo(inp){const f=inp.files&&inp.files[0];inp.value="";if(!f||!SKM)return;if(!/^image\//.test(f.type)){SKM.err="Elegí una imagen.";imgPintar();return}
 SKM.busy=true;SKM.err="";imgPintar();const d=await skAchicar(f);if(!SKM)return;if(!d){SKM.busy=false;SKM.err="No se pudo leer la imagen.";imgPintar();return}
 const r=await postJ("/api/img",{id:SKM.id,datos:d});if(!SKM)return;SKM.busy=false;if(r.ok&&r.j&&r.j.img)imgGuardado(r.j.img);else{SKM.err=(r.j&&r.j.error)||"No se pudo subir la imagen.";imgPintar()}}
function skAchicar(f){return new Promise(ok=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);let lado=1200,q=0.85,d="";for(let k=0;k<6;k++){const s=Math.min(1,lado/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);d=c.toDataURL("image/jpeg",q);if(d.length<=1100000)return ok(d);lado=Math.round(lado*0.8);q=Math.max(0.6,q-0.06)}ok(null)};im.onerror=()=>{URL.revokeObjectURL(u);ok(null)};im.src=u})}
function provAbrir(id){const p=prodDe(id);if(!p)return;SKM={k:"prov",id:id,err:""};provPintar()}
function provPintar(){const p=prodDe(SKM.id);if(!p)return;
 document.getElementById("capa").innerHTML='<div class="cmod" onclick="if(event.target===this)skCerrar()"><div class="ecard skmod"><b>Proveedor de '+esc(p.n)+'</b><div class="sub">Ahora: '+esc((provObj(p.pv)||{}).n||"Sin proveedor")+'. Tocá el nuevo.</div><div class="skprovs">'+
  (V.proveedores||[]).map(x=>'<button type="button" class="'+(String(x.id)===String(p.pv)?"sel":"")+'" onclick="provElegir('+x.id+')">'+esc(x.n)+'</button>').join("")+'</div>'+
  (SKM.err?'<div class="ok">'+esc(SKM.err)+'</div>':'')+'<div class="opc" style="justify-content:flex-end;margin-top:12px"><button type="button" onclick="skCerrar()">Cerrar</button></div></div></div>'}
async function provElegir(pid){const p=prodDe(SKM.id);if(!p)return;if(String(pid)===String(p.pv)){skCerrar();return}
 const r=await adm("prod_proveedor",{id:p.id,prov:pid});if(!(r.ok&&r.j)){SKM.err=(r.j&&r.j.error)||"No se pudo guardar.";provPintar();return}
 p.pv=r.j.pv;skCerrar();if(SPROV&&provDe(p)!==SPROV){const k=document.getElementById("k"+p.id);if(k)k.remove();SLISTA=SLISTA.filter(x=>x.id!==p.id);const si=document.getElementById("sinfo");if(si)si.textContent=SLISTA.length+" productos"}else skRepintar(p)}
function colDe(p){if(p.pv==null)return null;const o=provObj(p.pv);return o&&PCOL[o.col]?PCOL[o.col]:null}
function estiloCol(c){return c?' style="background:'+c[1]+';border-color:'+c[2]+'"':''}
function filtroProv(){const cnt={};V.productos.forEach(p=>{if(!ESHIJO[p.id]){const k=provDe(p);cnt[k]=(cnt[k]||0)+1}});
 const ls=(V.proveedores||[]).filter(x=>cnt[String(x.id)]);if(SPROV&&!cnt[SPROV])SPROV="";
 const b=(k,t,n,c)=>'<button type="button" class="'+(SPROV===k?"sel":"")+'"'+(SPROV===k?"":estiloCol(c))+' onclick="sProv(&quot;'+k+'&quot;)">'+esc(t)+(n!=null?' <span class="sub">'+n+'</span>':'')+'</button>';
 let h='<div id="sprov"><div class="opc sprov">'+b("","Todos los proveedores",null,null)+ls.map(x=>b(String(x.id),x.n,cnt[String(x.id)],PCOL[x.col])).join("")+(cnt._sin?b("_sin","Sin proveedor",cnt._sin,null):"")+'</div>';
 const o=SPROV&&SPROV!=="_sin"?provObj(SPROV):null;
 if(o){const pb=(k,t,c)=>'<button type="button" class="'+((o.col||"")===k?"spsel":"")+'"'+estiloCol(c)+' onclick="sColor(&quot;'+k+'&quot;)">'+esc(t)+'</button>';
  h+='<div class="opc spal"><span class="sub">Color de '+esc(o.n)+':</span>'+pb("","Sin color",null)+Object.keys(PCOL).map(k=>pb(k,PCOL[k][0],PCOL[k])).join("")+(SCMSG?'<span class="sub">'+esc(SCMSG)+'</span>':'')+'</div>'}
 return h+'</div>'}
function sProv(k){SPROV=k;SCMSG="";const f=document.getElementById("sprov");if(f)f.outerHTML=filtroProv();pintarSGrid()}
async function sColor(k){const o=provObj(SPROV);if(!o||(k&&!PCOL[k]))return;SCMSG="Guardando…";let f=document.getElementById("sprov");if(f)f.outerHTML=filtroProv();
 const res=await postJ("/api/prov-color",{id:o.id,color:k});
 if(res.ok){o.col=res.j.col||null;SCMSG="Guardado ✓"}else SCMSG="No se guardó: "+(res.j.error||"error");
 f=document.getElementById("sprov");if(f)f.outerHTML=filtroProv();if(res.ok)pintarSGrid()}
function pintarSGrid(){const g=document.getElementById("sgrid");if(!g||!V)return;const ws=vnorm(sq).split(" ").filter(Boolean);
 SLISTA=V.productos.filter(p=>!ESHIJO[p.id]&&(!SDUP||p.dup)&&(!SPROV||provDe(p)===SPROV)&&ws.every(w=>p.k.indexOf(w)>=0));SNV=0;g.innerHTML="";
 document.getElementById("sinfo").textContent=SLISTA.length+" productos";
 if(!SLISTA.length){g.innerHTML='<p class="sub">'+(SDUP?"No hay productos desactivados por duplicado":"No hay productos")+' con '+(SPROV?"ese proveedor y esa búsqueda":"esa búsqueda")+'.</p>';return}
 masSGrid();if(SOBS)SOBS.disconnect();SOBS=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))masSGrid()},{rootMargin:"500px"});SOBS.observe(document.getElementById("sfin"))}
function masSGrid(){const g=document.getElementById("sgrid");if(!g||SNV>=SLISTA.length)return;const parte=SLISTA.slice(SNV,SNV+LOTE);SNV+=parte.length;g.insertAdjacentHTML("beforeend",parte.map(tarjetaS).join(""))}
function tarjetaS(p){return '<article class="sk'+(p.dup?' skdup':'')+'" id="k'+p.id+'"'+(p.dup?'':estiloCol(colDe(p)))+'>'+cuerpoS(p)+'</article>'}
/* Vencimiento (Ly 22/12, su captura): debajo de Último cambio, calendario y botón Vencimiento; guarda productos.vencimiento. */
function fVto(d){if(!d)return "";const m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+"/"+m[2]+"/"+m[1].slice(2):""}
function vtoLinea(p){if(!puede("stock"))return p.vto?'<div class="skvto"><span class="skcal" aria-hidden="true">📅</span><span class="sub">Vence '+fVto(p.vto)+'</span></div>':'';
 return '<div class="skvto"><span class="skcal" aria-hidden="true">📅</span><button type="button" class="skvb'+(p.vto?' on':'')+'" onclick="vtoAbrir('+p.id+')">Vencimiento'+(p.vto?' '+fVto(p.vto):'')+'</button></div>'}
function vtoAbrir(id){const p=prodDe(id);if(!p)return;SKM={k:"vto",id:id,err:"",busy:false};vtoPintar()}
function vtoPintar(){const p=prodDe(SKM.id);if(!p)return;
 document.getElementById("capa").innerHTML='<div class="cmod" onclick="if(event.target===this)skCerrar()"><div class="ecard skmod"><b>Vencimiento de '+esc(p.n)+'</b><div class="sub">'+(p.vto?"Ahora vence el "+fVto(p.vto)+".":"Todavía no tiene fecha.")+'</div>'+
  '<label>Fecha de vencimiento</label><input id="skvtoin" type="date" value="'+esc(p.vto?String(p.vto).slice(0,10):"")+'">'+
  (SKM.err?'<div class="ok">'+esc(SKM.err)+'</div>':'')+'<div class="opc" style="justify-content:flex-end;margin-top:12px">'+(p.vto?'<button type="button" onclick="vtoGuardar(true)"'+(SKM.busy?" disabled":"")+'>Quitar fecha</button>':'')+'<button type="button" onclick="skCerrar()">Cerrar</button><button type="button" class="neg" onclick="vtoGuardar(false)"'+(SKM.busy?" disabled":"")+'>'+(SKM.busy?"Guardando…":"Guardar")+'</button></div></div></div>'}
async function vtoGuardar(quitar){const p=prodDe(SKM.id);if(!p)return;const v=quitar?null:((document.getElementById("skvtoin")||{}).value||"");
 if(!quitar&&!/^\d{4}-\d{2}-\d{2}$/.test(v)){SKM.err="Elegí la fecha.";vtoPintar();return}
 SKM.busy=true;SKM.err="";vtoPintar();const r=await adm("prod_vencimiento",{id:p.id,fecha:v});if(!SKM)return;SKM.busy=false;
 if(!(r.ok&&r.j)){SKM.err=(r.j&&r.j.error)||"No se pudo guardar.";vtoPintar();return}
 p.vto=r.j.vto||null;skCerrar();skRepintar(p)}
/* Desactivar por duplicado (Ly 21/12): marca sin borrar, con quién y cuándo; se revierte con Reactivar. No cambia stock ni ventas. */
function dupFiltro(){const n=V.productos.filter(p=>p.dup&&!ESHIJO[p.id]).length;return '<div class="opc" id="sdupf" style="margin-bottom:8px"><button type="button" class="'+(SDUP?"sel":"")+'" onclick="sDupVer()">Desactivados por duplicado <span class="sub">'+n+'</span></button></div>'}
function sDupVer(){SDUP=!SDUP;const f=document.getElementById("sdupf");if(f)f.outerHTML=dupFiltro();pintarSGrid()}
function dupLinea(p){if(p.dup)return '<div class="skdupl"><span class="sub">Desactivado por duplicado'+(p.du?" · "+esc(quienCorto(p.du)):"")+(p.df?" · "+fechaHora(p.df):"")+'</span>'+(puede("stock")?'<button type="button" class="skdb" onclick="sDup('+p.id+',false)">Reactivar</button>':'')+'</div>';
 return puede("stock")?'<div class="skdupl"><button type="button" class="skdb" onclick="sDup('+p.id+',true)">Desactivar por duplicado</button></div>':''}
async function sDup(id,m){const p=prodDe(id);if(!p)return;const r=await adm("prod_duplicado",{id:id,marcar:m});
 if(!(r.ok&&r.j)){alert((r.j&&r.j.error)||"No se pudo guardar.");return}
 p.dup=!!r.j.dup;p.df=r.j.df;p.du=r.j.du;const f=document.getElementById("sdupf");if(f)f.outerHTML=dupFiltro();
 if(SDUP&&!p.dup){const k=document.getElementById("k"+p.id);if(k)k.remove();SLISTA=SLISTA.filter(x=>x.id!==p.id);const si=document.getElementById("sinfo");if(si)si.textContent=SLISTA.length+" productos"}else{const k=document.getElementById("k"+p.id);if(k)k.outerHTML=tarjetaS(p)}}
function cuerpoS(p){const s=p.s==null?0:Number(p.s);
 return '<div class="skm"><div class="skf'+(puede("stock")?' skfx" onclick="imgAbrir('+p.id+')" title="Cambiar imagen"':'"')+'>'+(p.img?'<img loading="lazy" src="'+esc(p.img)+'" alt="">':'<span class="sub">'+(puede("stock")?"Sin foto · tocá para cargar":"Sin foto")+'</span>')+'</div>'+
  '<div class="skr"><div class="skh"><div class="skn">'+esc(p.n)+'</div><b class="skp">'+(p.pub?pesos(p.pub):"Sin precio")+'</b></div>'+
  (p.rev!=null?'<div class="sub">Reventa '+pesos(p.rev)+'</div>':'')+
  '<div class="skc"><span class="skt">Stock</span><button type="button" onclick="sMas('+p.id+',-1)">−</button><input id="c'+p.id+'" inputmode="decimal" value="'+esc(s)+'" onchange="sTipeo('+p.id+')" onfocus="this.select()"><button type="button" onclick="sMas('+p.id+',1)">+</button></div>'+
  '<div class="skur"><div class="sub sku" id="u'+p.id+'">'+ultimo(p)+'</div>'+(p.pv!==undefined&&puede("stock")?'<button type="button" class="skprov" onclick="provAbrir('+p.id+')" title="Cambiar proveedor">'+esc((provObj(p.pv)||{}).n||"Sin proveedor")+'</button>':'')+'</div>'+vtoLinea(p)+dupLinea(p)+'</div></div>'+
  '<div class="skd"><label>Sección<select onchange="sSel('+p.id+',&quot;seccion&quot;,this.value)">'+SEC_OPC.map(o=>'<option value="'+esc(o[0])+'"'+((p.sec||"")===o[0]?" selected":"")+'>'+esc(o[0]?o[1]:"Automática · "+secTexto(p))+'</option>').join("")+'</select></label>'+
  '<label>Categoría<select onchange="sSel('+p.id+',&quot;categoria&quot;,this.value)">'+(V.categorias||[]).map(x=>'<option value="'+esc(x)+'"'+(p.c===x?" selected":"")+'>'+esc(x)+'</option>').join("")+'</select></label></div>'}
function repintarS(id){const k=document.getElementById("k"+id),p=V.map[id];if(k&&p)k.innerHTML=cuerpoS(p)}
async function sSel(id,campo,val){const p=V.map[id];if(!p)return;
 if(campo==="seccion"&&!SEC_OPC.some(o=>o[0]===val))return;if(campo==="categoria"&&(V.categorias||[]).indexOf(val)<0)return;
 const u=document.getElementById("u"+id);if(u)u.textContent="Guardando…";
 const res=await postJ("/api/editar",{id:id,campo:campo,valor:val});
 if(!res.ok){repintarS(id);const u2=document.getElementById("u"+id);if(u2)u2.textContent="No se guardó: "+(res.j.error||"error");return}
 if(campo==="seccion"){p.sec=res.j.valor||null;SECP[id]=calcSec(p);(HIJOS[id]||[]).forEach(h=>{SECP[h.id]=calcSec(h)})}else p.c=res.j.valor;
 p.k=vnorm(p.n+" "+(p.m||"")+" "+(p.c||""));recalcCont();repintarS(id);const u3=document.getElementById("u"+id);if(u3)u3.innerHTML="Guardado ✓ · "+(campo==="seccion"?"sección":"categoría")}
function sMas(id,d){const el=document.getElementById("c"+id);if(!el)return;const n=Math.max(0,(Number(String(el.value).replace(",","."))||0)+d);el.value=n;
 document.getElementById("u"+id).textContent="Se guarda en un momento…";clearTimeout(STIM[id]);STIM[id]=setTimeout(()=>contar(id),900)}
function sTipeo(id){clearTimeout(STIM[id]);contar(id)}
async function contar(id){const el=document.getElementById("c"+id),u=document.getElementById("u"+id),v=String(el.value||"").trim().replace(",",".");if(v==="")return;
 const n=Number(v);if(!(n>=0)){u.textContent="Cantidad inválida";return}
 const p=V.map[id];if(p&&Number(p.s)===n&&p.uf){u.innerHTML=ultimo(p);return}
 u.textContent="Guardando…";
 const res=await postJ("/api/contar",{id:id,cant:n});if(!res.ok){u.textContent="No se guardó: "+(res.j.error||"error");el.value=p?Number(p.s):"";return}
 if(p){p.s=res.j.s;p.uf=res.j.uf;p.uu=res.j.uu}u.innerHTML="Guardado ✓ · "+ultimo(p)}
/* ===== Etiquetas (de Vercel /panel/etiquetas, con los estilos de la pizarra de Ly) ===== */
const EST={bolsa:{n:"Bolsas abiertas",a:8,h:16,f:"arriba",ln:24,lp:54},cuadrada:{n:"Cuadradas grandes",a:8,h:8,f:"arriba",ln:22,lp:46},mediana:{n:"Medianas",a:8,h:3.8,f:"linea",ln:20,lp:22},chica:{n:"Chicas",a:5.7,h:3.8,f:"linea",ln:16,lp:18},libre:{n:"Libre",a:8,h:8,f:"libre",ln:28,lp:28}};
const ECFG0={estilo:"cuadrada",ancho:8,alto:8,precio:"publico"};
let ECFG=(()=>{try{const c=Object.assign({},ECFG0,JSON.parse(localStorage.getItem("etiquetas_cfg")||"{}"));if(!EST[c.estilo])c.estilo="cuadrada";return c}catch(_){return Object.assign({},ECFG0)}})();
let EQ="",ETIPO="todos",ESEL=[],ED=null,EMSG="",ELT="",ELL=28;
const plata=n=>"$"+Math.round(Number(n)||0).toLocaleString("es-AR");
function eGuardaCfg(){try{localStorage.setItem("etiquetas_cfg",JSON.stringify(ECFG))}catch(_){}}
function eE(){return EST[ECFG.estilo]||EST.cuadrada}
function ePrecio(p){return Number((ECFG.precio==="reventa"?p&&p.rev:p&&p.pub)||0)}
function eNombre(p){return p.n+(p.fr&&p.tf&&p.n.toLowerCase().indexOf(String(p.tf).toLowerCase())<0?" x "+p.tf:"")}
function eRenglones(s){if(s.libre)return {libre:true,lineas:String(s.texto||"").split("\n"),ln:s.ln};const p=V.map[s.id];return {nombre:s.nombre,precio:ePrecio(p),ln:s.ln,lp:s.lp,lineas:s.hijos.map(id=>V.map[id]).filter(Boolean).map(h=>({c:Number(h.q||0),pr:ePrecio(h)})).sort((a,b)=>a.c-b.c).map(l=>"x"+l.c+" "+plata(l.pr))}}
async function eCargar(){const j=await getJ("/api/etiquetas");ED=j&&j.codigos?j:{codigos:{},cambios:[]};if(vista==="etiquetas")pintar()}
function pintarEtiq(m){if(!V){m.innerHTML='<p class="sub">Cargando productos…</p>';return}if(!ED){m.innerHTML='<p class="sub">Cargando…</p>';eCargar();return}const es=eE();
 m.innerHTML=volverA("stock","Stock rápido")+'<h2>Etiquetas</h2><div class="sub">Rollo térmico de 8 cm. Los fraccionados salen en el mismo ticket del producto entero.</div>'+(EMSG?'<div class="ok" style="margin-top:10px">'+esc(EMSG)+'</div>':'')+
 '<section class="ecard" style="margin-top:14px"><div class="etit">1. Estilo</div><div class="opc">'+Object.keys(EST).map(k=>'<button type="button" class="'+(ECFG.estilo===k?"sel":"")+'" onclick="eEstilo(&quot;'+k+'&quot;)">'+EST[k].n+' '+String(EST[k].a).replace(".",",")+' × '+String(EST[k].h).replace(".",",")+'</button>').join("")+'</div>'+
 '<div class="eg2" style="margin-top:10px"><label>Ancho (cm)<input type="number" step="0.1" value="'+ECFG.ancho+'" onchange="eNum(&quot;ancho&quot;,this.value)"></label><label>Alto (cm)<input type="number" step="0.1" value="'+ECFG.alto+'" onchange="eNum(&quot;alto&quot;,this.value)"></label></div>'+
 (es.f!=="libre"?'<label style="margin-top:10px">Precio a imprimir</label><div class="opc">'+[["publico","Precio público"],["reventa","Precio de reventa"]].map(t=>'<button type="button" class="'+(ECFG.precio===t[0]?"sel":"")+'" onclick="ECFG.precio=&quot;'+t[0]+'&quot;;eGuardaCfg();pintar()">'+t[1]+'</button>').join("")+'</div>':'')+'</section>'+
 '<div class="eg"><div>'+(es.f==="libre"?
 '<section class="ecard"><div class="etit">2. Etiqueta libre</div><div class="sub">Escribí lo que va en la etiqueta. Cada renglón sale en una línea.</div><textarea id="elt" rows="5" oninput="ELT=this.value;ePrevLibre()" style="margin-top:8px">'+esc(ELT)+'</textarea><label style="margin-top:8px">Letra (pt)<input type="number" value="'+ELL+'" oninput="ELL=Math.max(4,Number(this.value)||28);ePrevLibre()"></label><button type="button" class="neg" style="width:100%;margin-top:10px" onclick="eAgregarLibre()">Agregar a imprimir</button></section>':
 '<section class="ecard"><div class="etit">2. Buscar y agregar productos</div><input id="eq" type="search" placeholder="Nombre o código…" value="'+esc(EQ)+'" oninput="EQ=this.value;eResultados()">'+
 '<div class="opc" style="margin-top:8px">'+[["todos","Todos"],["fraccion","Fraccionados"],["unidad","Sin fraccionar"]].map(t=>'<button type="button" class="'+(ETIPO===t[0]?"sel":"")+'" onclick="ETIPO=&quot;'+t[0]+'&quot;;pintar()">'+t[1]+'</button>').join("")+'</div><div id="eres"></div></section>'+
 '<section class="ecard"><div class="etit">Últimas modificaciones de precio (para reimprimir)</div><div id="ecam"></div></section>')+'</div>'+
 '<div><section class="ecard"><div class="etit">Vista previa</div><div class="eprev" id="eprev"></div><div class="sub">Si el texto no entra, el PDF achica todo para que quepa.</div></section>'+
 '<section class="ecard"><div class="etit" id="etot"></div><div id="esel"></div><div class="sub" style="margin:6px 0 10px">Todo se edita solo para la etiqueta; no cambia el producto.</div><button type="button" class="neg" style="width:100%" onclick="eGenerar()">Generar PDF</button></section></div></div>';
 eResultados();eCambios();ePrev();eSel()}
function eEstilo(k){const e=EST[k];ECFG.estilo=k;ECFG.ancho=e.a;ECFG.alto=e.h;ESEL.forEach(s=>{if(!s.libre){s.ln=e.ln;s.lp=e.lp}});EVER=0;eGuardaCfg();pintar()}
function eNum(k,v){ECFG[k]=Math.max(0,Number(String(v).replace(",","."))||0);eGuardaCfg();ePrev()}
function eFilaProd(p,extra){const hs=HIJOS[p.id]||[];return '<tr><td>'+esc(eNombre(p))+(hs.length?'<div class="sub">'+hs.map(h=>"x"+Number(h.q||0)+" "+(ePrecio(h)>0?plata(ePrecio(h)):"sin precio")).join(" · ")+'</div>':'')+'</td>'+(extra||'')+'<td class="n">'+plata(ePrecio(p))+'</td><td class="n"><button type="button" onclick="eAgregar('+p.id+')">'+(ESEL.some(s=>s.id===p.id)?"✓ Agregada":"Agregar")+'</button></td></tr>'}
function eResultados(){const d=document.getElementById("eres");if(!d)return;const t=vnorm(EQ).trim();if(!t){d.innerHTML="";return}
 const ws=t.split(" ").filter(Boolean),ps=V.productos.filter(p=>!ESHIJO[p.id]&&(ETIPO==="todos"||(ETIPO==="fraccion")===!!p.fr)&&ws.every(w=>vnorm(p.n+" "+(ED.codigos[p.id]||"")).indexOf(w)>=0)).slice(0,40);
 d.innerHTML=ps.length?'<div style="max-height:320px;overflow:auto;margin-top:8px"><table><thead><tr><th>Producto</th><th style="text-align:right">Precio</th><th></th></tr></thead><tbody>'+ps.map(p=>eFilaProd(p)).join("")+'</tbody></table></div>':'<p class="sub">Ningún producto coincide con la búsqueda.</p>'}
function eCambios(){const d=document.getElementById("ecam");if(!d)return;const cs=(ED.cambios||[]).filter(c=>V.map[c.id]&&!ESHIJO[c.id]);
 d.innerHTML=cs.length?'<div style="max-height:320px;overflow:auto"><table><thead><tr><th>Producto</th><th>Modificado</th><th style="text-align:right">Precio</th><th></th></tr></thead><tbody>'+cs.map(c=>eFilaProd(V.map[c.id],'<td>'+new Date(c.f).toLocaleString("es-AR",{dateStyle:"short",timeStyle:"short",hourCycle:"h23"})+'</td>')).join("")+'</tbody></table></div>':'<p class="sub">Sin cambios de precio registrados.</p>'}
function eAgregar(id){if(ESEL.some(s=>s.id===id))return;const p=V.map[id],e=eE();ESEL.push({id:id,nombre:eNombre(p),copias:1,ln:e.ln,lp:e.lp,hijos:(HIJOS[id]||[]).filter(h=>ePrecio(h)>0).map(h=>h.id)});EMSG="";eResultados();eCambios();eSel();ePrev(ESEL.length-1)}
function eAgregarLibre(){if(!ELT.trim()){EMSG="Escribí el texto de la etiqueta libre.";pintar();return}ESEL.push({libre:true,texto:ELT,ln:ELL,copias:1});EMSG="";eSel();ePrev(ESEL.length-1)}
function eCambiar(i,k,v){const s=ESEL[i];if(!s)return;if(k==="copias")s.copias=Math.max(1,Number(v)||1);else if(k==="ln"||k==="lp")s[k]=Math.max(4,Number(v)||4);else s[k]=v;eTotal();ePrev(i)}
function eQuitar(i){ESEL.splice(i,1);eResultados();eCambios();eSel();ePrev()}
function eTotal(){const t=document.getElementById("etot");if(t)t.textContent="3. Etiquetas a imprimir ("+ESEL.reduce((a,s)=>a+Math.max(1,s.copias),0)+")"}
function eSel(){const d=document.getElementById("esel");if(!d)return;eTotal();const lin=eE().f==="linea";
 d.innerHTML=ESEL.length?ESEL.map((s,i)=>{const N=(k,v,t)=>'<label class="esn">'+t+'<input type="number" min="4" value="'+v+'" oninput="eCambiar('+i+',&quot;'+k+'&quot;,this.value)"></label>';
  if(s.libre)return '<div class="esb"><textarea rows="3" oninput="eCambiar('+i+',&quot;texto&quot;,this.value)">'+esc(s.texto)+'</textarea><div class="esf">'+N("ln",s.ln,"Letra")+'<label class="esn">Copias<input type="number" min="1" value="'+s.copias+'" oninput="eCambiar('+i+',&quot;copias&quot;,this.value)"></label><button type="button" onclick="ePrev('+i+')">Ver</button><button type="button" onclick="eQuitar('+i+')">Quitar</button></div></div>';
  const r=eRenglones(s);return '<div class="esb"><input value="'+esc(s.nombre)+'" oninput="eCambiar('+i+',&quot;nombre&quot;,this.value)"><div class="esf">'+N("ln",s.ln,"Letra nombre")+N("lp",s.lp,"Letra precio")+'<label class="esn">Copias<input type="number" min="1" value="'+s.copias+'" oninput="eCambiar('+i+',&quot;copias&quot;,this.value)"></label><button type="button" onclick="ePrev('+i+')">Ver</button><button type="button" onclick="eQuitar('+i+')">Quitar</button></div>'+(!lin&&s.hijos.length?'<div class="sub">Ticket con '+s.hijos.length+' presentaciones: '+esc(r.lineas.join(" · "))+'</div>':'')+'</div>'}).join(""):'<p class="sub">Todavía no agregaste etiquetas.</p>'}
let EVER=0;
function ePrevLibre(){ePrev(-1)}
function ePrev(i){const d=document.getElementById("eprev");if(!d)return;if(i!==undefined)EVER=i;const e=eE();let s=EVER>=0?ESEL[EVER]||ESEL[0]:null;
 if(EVER<0||(!s&&e.f==="libre"))s={libre:true,texto:ELT||"Texto libre",ln:ELL};if(!s)s={nombre:"Ropita Talle 10",ln:e.ln,lp:e.lp,hijos:[],ej:true};
 const r=s.ej?{nombre:s.nombre,precio:12500,lineas:[],ln:s.ln,lp:s.lp}:eRenglones(s),k=260/(ECFG.ancho*10||1),px=pt=>pt*0.3528*k,D=(t,pt,b)=>'<div style="font-size:'+px(pt)+'px;line-height:1.15;font-weight:'+(b?700:400)+'">'+esc(t)+'</div>';let h;
 if(r.libre)h=r.lineas.map((t,j)=>D(t||" ",r.ln,j===0)).join("");
 else if(e.f==="linea")h='<div style="font-size:'+px(r.ln)+'px;line-height:1.15;font-weight:700">'+esc(r.nombre)+' <span style="font-size:'+px(r.lp)+'px">'+plata(r.precio)+'</span></div>';
 else h=D(plata(r.precio),r.lp,true)+D(r.nombre,r.ln,true)+r.lineas.map(t=>D(t,r.lp*0.55,false)).join("");
 d.innerHTML='<div class="etk" style="width:'+(ECFG.ancho*10*k)+'px;height:'+(ECFG.alto*10*k)+'px;padding:'+(3*k)+'px">'+h+'</div>'}
async function eGenerar(){if(!ESEL.length){EMSG="Elegí al menos una etiqueta.";pintar();return}
 EMSG="Generando PDF…";pintar();let jsPDF;
 try{jsPDF=(await import("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/+esm")).jsPDF}catch(_){EMSG="No se pudo cargar el generador de PDF. Revisá la conexión y probá de nuevo.";pintar();return}
 const W=ECFG.ancho*10,H=ECFG.alto*10,orient=W>H?"landscape":"portrait",pdf=new jsPDF({unit:"mm",format:[W,H],orientation:orient}),lh=pt=>pt*0.3528*1.15,linea1=eE().f==="linea";let primera=true;
 for(const s of ESEL){const r=eRenglones(s);for(let c=0;c<Math.max(1,s.copias);c++){if(!primera)pdf.addPage([W,H],orient);primera=false;
  const margen=Math.min(3,W*0.08,H*0.08),util=W-margen*2;let k=1,B=[];
  for(let i=0;i<60;i++){B=[];
   if(r.libre)r.lineas.forEach((t,j)=>{pdf.setFont("helvetica",j===0?"bold":"normal");pdf.setFontSize(r.ln*k);pdf.splitTextToSize(t||" ",util).forEach(x=>B.push([x,r.ln*k,j===0]))});
   else if(linea1){pdf.setFont("helvetica","bold");pdf.setFontSize(r.ln*k);pdf.splitTextToSize(r.nombre+"  "+plata(r.precio),util).forEach(x=>B.push([x,r.ln*k,true]))}
   else{B.push([plata(r.precio),r.lp*k,true]);pdf.setFont("helvetica","bold");pdf.setFontSize(r.ln*k);pdf.splitTextToSize(r.nombre,util).forEach(x=>B.push([x,r.ln*k,true]));r.lineas.forEach(t=>B.push([t,r.lp*0.55*k,false]))}
   const alto=B.reduce((a,b)=>a+lh(b[1]),0)+(r.lineas.length&&!r.libre&&!linea1?2:0);const ancho=B.every(b=>{pdf.setFont("helvetica",b[2]?"bold":"normal");pdf.setFontSize(b[1]);return pdf.getTextWidth(b[0])<=util});
   if(alto<=H-margen*2&&ancho)break;k*=0.95}
  const alto=B.reduce((a,b)=>a+lh(b[1]),0);let y=(H-alto)/2;B.forEach(b=>{pdf.setFont("helvetica",b[2]?"bold":"normal");pdf.setFontSize(b[1]);y+=lh(b[1]);pdf.text(b[0],W/2,y-b[1]*0.3528*0.25,{align:"center"})})}}
 pdf.save("etiquetas-"+new Date().toISOString().slice(0,10)+".pdf");EMSG="PDF generado: "+ESEL.reduce((a,s)=>a+Math.max(1,s.copias),0)+" etiquetas.";pintar()}


/* ===== Notas con recordatorio (Ly 21/12). WhatsApp queda pendiente de conexión: se guarda, no se envía. ===== */
const VAPID_PUB="BJUQKyDgxakHJ3VdYqFMyouzXEer_6wOFmwOWMNi3DREmHbO21tfWbrXmMzagYK4WZpee8mTOnDPudBIZJrPa7w";
let NT=null,NTQ="",NTP=null,NTE=null,NTORIG="",NTSUB=null,NTMSG="",NTMSGT=0,NTAV=[],NTPUSH=null,NTWA="",NTWAMSG="",NTABRIR=null,NTERR="";
const NTREP={nunca:"Nunca",diario:"Diario",semanal:"Semanal",mensual:"Mensual"};
const ntCampana='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="vertical-align:-3px"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1Z"/></svg>';
const ntFecha=f=>{if(!f)return"";const p=String(f).split("-");return p[2]+"/"+p[1]};
const ntRecTxt=n=>n.fecha&&n.hora?ntFecha(n.fecha)+" "+n.hora+(n.rep&&n.rep!=="nunca"?" · "+NTREP[n.rep]:""):"";
const ntEdit=s=>{const d=new Date(s);return d.toLocaleDateString("es-AR",{day:"2-digit",month:"2-digit",timeZone:"America/Argentina/Cordoba"})+" "+d.toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"America/Argentina/Cordoba"})};
const ntInstante=(f,h)=>new Date(f+"T"+h+":00-03:00");
const ntPrimera=t=>(String(t||"").split("\n").find(x=>x.trim())||"").trim();
function ntToast(t){NTMSG=t;NTMSGT=Date.now();if(vista==="notas")pintar();setTimeout(()=>{if(Date.now()-NTMSGT>=2900){NTMSG="";if(vista==="notas")pintar()}},3000)}
async function ntSigColor(){const r=await adm("nota_color_sig",{});if(r.ok&&typeof r.j==="string")NTCSIG=r.j}
async function ntCargar(){ntSigColor();const r=await adm("notas_lista",{});NT=r.ok&&Array.isArray(r.j)?r.j:[];if(!r.ok)NTERR=(r.j&&r.j.error)||"No se pudieron cargar las notas";if(vista==="notas")pintar();if(NTABRIR){const id=NTABRIR;NTABRIR=null;ntAbrir(id)}}
async function ntEstado(){const r=await adm("push_estado",{});if(r.ok){NTPUSH=r.j;NTWA=r.j.wa||""}if(vista==="notas")pintar()}
function ntPermiso(){return typeof Notification!=="undefined"?Notification.permission:"no"}
/* Notas con el estilo de Stock rápido (Ly 22/12, vista previa aprobada): grilla de papelitos con pinche, tonos de la paleta de Stock, filtros por persona y color, nota hecha. */
let NTF="todas",NTC=null,NTWAV=false,NTCSIG="amarillo";
const NTROT=["amarillo","celeste","verde","rosa","naranja","violeta","gris"];
const ntCol=k=>k&&PCOL[k]?PCOL[k]:["Sin color","#ffffff","#d4d4d8"];
const ntColK=n=>n&&n.color!=null?n.color:"";
const ntPin='<svg class="ntpin" viewBox="0 0 30 34" aria-hidden="true"><line x1="15" y1="18" x2="11" y2="33" stroke="#71717a" stroke-width="2" stroke-linecap="round"/><ellipse cx="15" cy="18" rx="10" ry="3.2" fill="#111113"/><path d="M10 6h10l-2 11h-6z" fill="#27272a"/><ellipse cx="15" cy="6" rx="7" ry="3.5" fill="#111113"/><ellipse cx="13" cy="5" rx="2.5" ry="1.2" fill="#71717a"/></svg>';
const ntTacho='<svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M2 4h12M6 4V2h4v2M3.5 4l.8 12h7.4l.8-12" fill="none" stroke="#111113" stroke-width="1.6" stroke-linejoin="round"/><path d="M6.5 7v6M9.5 7v6" stroke="#111113" stroke-width="1.4"/></svg>';
function ntFalta(){const per=ntPermiso(),tel=NTPUSH&&NTPUSH.telefonos>0;return !NTWA||!(per==="granted"&&tel)}
function ntPersonasF(){const m={};(NT||[]).forEach(n=>(n.personas||[]).forEach(p=>{m[p.nombre]=(m[p.nombre]||0)+1}));return Object.keys(m).sort((x,y)=>x.localeCompare(y,"es")).map(k=>[k,m[k]])}
function ntFiltradas(){const ws=vnorm(NTQ).split(" ").filter(Boolean);
 return NT.filter(n=>(NTF==="todas"||(NTF==="rec"&&n.fecha&&n.hora)||(NTF==="hechas"&&n.hecha)||(NTF.indexOf("p:")===0&&(n.personas||[]).some(p=>p.nombre===NTF.slice(2))))&&(NTC===null||ntColK(n)===NTC)&&ws.every(w=>vnorm(n.nombre+" "+n.contenido+" "+(n.lista||[]).map(x=>x.t).join(" ")).indexOf(w)>=0))
  .map((n,i)=>[n,i]).sort((x,y)=>((x[0].hecha?1:0)-(y[0].hecha?1:0))||((y[0].fijada?1:0)-(x[0].fijada?1:0))||(x[1]-y[1])).map(x=>x[0])}
function ntChip(sel,on,txt,n,c){return '<button type="button" class="'+(sel?"sel":"")+'"'+(c?' style="background:'+c[1]+';border-color:'+(sel?"#111113":c[2])+'"':'')+' onclick="'+on+'">'+esc(txt)+(n!=null?' <span class="sub">'+n+'</span>':'')+'</button>'}
function pintarNotas(m){
 if(!NT){m.innerHTML='<h2>Notas</h2><p class="sub">Cargando…</p>';ntCargar();ntEstado();return}
 const cnt=f=>NT.filter(f).length;
 let h='<div class="nts">'+(NTMSG?'<div class="ok ntok">'+esc(NTMSG)+'</div>':'')+(NTERR?'<div class="ok">'+esc(NTERR)+'</div>':'')+
  '<div class="cbar"><h2>Notas</h2><div class="tbtns"><button type="button" class="ntbw" onclick="ntWaAbrir()">WhatsApp y alarma'+(ntFalta()?'<span class="ntpto" title="Falta cargar el WhatsApp o activar la alarma"></span>':'')+'</button><button type="button" onclick="ntNueva()">Nueva</button></div></div>'+
  '<input id="ntq" type="search" class="ntq2" placeholder="Buscar por nombre o contenido" value="'+esc(NTQ)+'" oninput="NTQ=this.value;ntLista()">'+
  '<div class="ntchips">'+ntChip(NTF==="todas","ntFiltro(&quot;todas&quot;)","Todas",NT.length)+ntChip(NTF==="rec","ntFiltro(&quot;rec&quot;)","Con recordatorio",cnt(n=>n.fecha&&n.hora))+ntChip(NTF==="hechas","ntFiltro(&quot;hechas&quot;)","Hechas",cnt(n=>n.hecha))+
   ntPersonasF().map(p=>ntChip(NTF==="p:"+p[0],"ntFiltro(&quot;p:"+esc(p[0])+"&quot;)",p[0],p[1])).join("")+'</div>'+
  '<div class="ntchips">'+ntChip(NTC===null,"ntColor(null)","Todos",null)+[""].concat(NTROT).map(k=>ntChip(NTC===k,"ntColor(&quot;"+k+"&quot;)",ntCol(k)[0],null,ntCol(k))).join("")+'</div>'+
  '<div id="ntls" class="ntgrid">'+ntListaHtml(ntFiltradas())+'</div></div>';
 m.innerHTML=h;if(NTE)ntPintarModal();else if(NTWAV)ntWaPintar()}
function ntFiltro(f){NTF=f;pintar()}
function ntColor(k){NTC=k;pintar()}
function ntListaHtml(ls){
 if(!NT.length)return '<div class="ntvacio"><p>No hay notas</p><button type="button" class="neg" onclick="ntNueva()">Nueva</button></div>';
 if(!ls.length)return '<div class="ntvacio"><p>Ninguna nota coincide.</p></div>';
 const tot=YO&&YO.perfil==="absoluta";
 const tarj=n=>{const c=ntCol(ntColK(n));
  return '<article class="ntk'+(n.hecha?" hecha":"")+'" tabindex="0" style="background:'+c[1]+';border-color:'+c[2]+'" onclick="ntAbrir('+n.id+')">'+(n.fijada?ntPin:"")+
  '<div class="ntkt"><button type="button" class="ntcaja" title="'+(n.hecha?"Desmarcar":"Marcar hecha")+'" aria-label="'+(n.hecha?"Desmarcar":"Marcar hecha")+'" onclick="event.stopPropagation();ntHecha('+n.id+')">'+(n.hecha?"✓":"")+'</button><div class="ntder"><button type="button" class="ntfij'+(n.fijada?" on":"")+'" title="'+(n.fijada?"Desfijar":"Fijar")+'" aria-label="'+(n.fijada?"Desfijar":"Fijar")+'" onclick="event.stopPropagation();ntFijar('+n.id+')">'+ntMiniPin(n.fijada)+'</button><button type="button" class="nttacho" title="Eliminar" aria-label="Eliminar" onclick="event.stopPropagation();ntBorrar('+n.id+')">'+ntTacho+'</button></div></div>'+
  (tot?'<span class="ntde'+(n.mia?" yo":"")+'">'+(n.mia?"Mía":"De "+esc(n.creado_por))+'</span>':(!n.mia?'<span class="ntde">De '+esc(n.creado_por)+'</span>':''))+
  '<h3>'+esc(n.nombre)+'</h3>'+(String(n.contenido||"").trim()?'<div class="ntkc">'+esc(String(n.contenido).trim())+'</div>':'')+ntChkHtml(n)+
  '<div class="ntked">Editada '+esc(ntEdit(n.editada))+'</div><div class="ntetqs">'+
  (n.personas&&n.personas.length?'<span class="ntetq">Avisa a: '+esc(n.personas.map(p=>p.nombre).join(", "))+'</span>':'')+
  (n.fecha&&n.hora?'<span class="ntetq">'+ntCampana+' '+esc(ntRecTxt(n))+'</span>':'')+
  (n.imgs>0?'<span class="ntetq">🖼 '+n.imgs+(n.imgs>1?" imágenes":" imagen")+'</span>':'')+'</div></article>'};
 if(!tot)return ls.map(tarj).join("");
 const g=[["","Mis notas",ls.filter(n=>n.mia)]];[...new Set(ls.filter(n=>!n.mia).map(n=>n.creado_por))].sort((a,b)=>String(a).localeCompare(String(b),"es")).forEach(k=>g.push([k,"De "+k,ls.filter(n=>!n.mia&&n.creado_por===k)]));
 return g.filter(x=>x[2].length).map(x=>'<div class="ntsec">'+esc(x[1])+' <span class="sub">'+x[2].length+'</span></div>'+x[2].map(tarj).join("")).join("")}
/* Fijar y lista para tildar (Ly 22/12, vista previa aprobada). */
const ntMiniPin=on=>'<svg width="14" height="18" viewBox="0 0 30 34" aria-hidden="true"><line x1="15" y1="18" x2="11" y2="33" stroke="'+(on?"#fff":"#111113")+'" stroke-width="3" stroke-linecap="round"/><ellipse cx="15" cy="18" rx="10" ry="3.2" fill="'+(on?"#fff":"none")+'" stroke="'+(on?"#fff":"#111113")+'" stroke-width="2"/><path d="M10 6h10l-2 11h-6z" fill="'+(on?"#fff":"none")+'" stroke="'+(on?"#fff":"#111113")+'" stroke-width="2"/></svg>';
function ntChkHtml(n){const l=n.lista||[];if(!l.length)return "";const ok=l.filter(x=>x.ok).length;
 return '<ul class="ntchk">'+l.slice(0,3).map((x,i)=>'<li class="'+(x.ok?"ok":"")+'"><button type="button" aria-label="'+(x.ok?"Destildar":"Tildar")+'" onclick="event.stopPropagation();ntTild('+n.id+','+i+')">'+(x.ok?"✓":"")+'</button><span>'+esc(x.t)+'</span></li>').join("")+'</ul><div class="ntchkn">'+ok+' de '+l.length+' tildados'+(l.length>3?" · "+(l.length-3)+" más":"")+'</div>'}
async function ntFijar(id){const n=NT.find(x=>x.id===id);if(!n)return;const v=!n.fijada;n.fijada=v;pintar();
 const r=await adm("nota_fijar",{id:id,fijada:v});if(!r.ok){n.fijada=!v;pintar();alert((r.j&&r.j.error)||"No se pudo guardar")}}
async function ntTild(id,i){const n=NT.find(x=>x.id===id);if(!n||!n.lista||!n.lista[i])return;const ant=n.lista;n.lista=ant.map((x,k)=>k===i?{t:x.t,ok:!x.ok}:x);pintar();
 const r=await adm("nota_lista",{id:id,lista:n.lista});if(!r.ok){n.lista=ant;pintar();alert((r.j&&r.j.error)||"No se pudo guardar")}}
function ntChkModal(e){return '<div class="ntchkm"><span class="sub">Lista para tildar</span><ul class="ntchk">'+e.lista.map((x,i)=>'<li class="'+(x.ok?"ok":"")+'"><button type="button" aria-label="'+(x.ok?"Destildar":"Tildar")+'" onclick="NTE.lista['+i+'].ok=!NTE.lista['+i+'].ok;ntPintarModal()">'+(x.ok?"✓":"")+'</button><span>'+esc(x.t)+'</span><button type="button" class="ntchkx" aria-label="Sacar ítem" onclick="NTE.lista.splice('+i+',1);ntPintarModal()">✕</button></li>').join("")+'</ul>'+
 '<div class="ntagr"><input id="ntitem" placeholder="Agregar un ítem" maxlength="300" onkeydown="if(event.key===&quot;Enter&quot;){event.preventDefault();ntItem()}"><button type="button" onclick="ntItem()">Agregar</button></div></div>'}
function ntItem(){const i=document.getElementById("ntitem");const t=i?i.value.trim():"";if(!t||!NTE)return;if(NTE.lista.length>=100){NTE.err="Máximo 100 ítems por nota";ntPintarModal();return}NTE.lista.push({t:t,ok:false});ntPintarModal();const j=document.getElementById("ntitem");if(j)j.focus()}
function ntLista(){const e=document.getElementById("ntls");if(e)e.innerHTML=ntListaHtml(ntFiltradas())}
async function ntHecha(id){const n=NT.find(x=>x.id===id);if(!n)return;const v=!n.hecha;n.hecha=v;pintar();
 const r=await adm("nota_hecha",{id:id,hecha:v});if(!r.ok){n.hecha=!v;pintar();alert((r.j&&r.j.error)||"No se pudo guardar")}}
function ntWaAbrir(){NTWAV=true;ntWaPintar()}
function ntWaCerrar(){NTWAV=false;document.getElementById("capa").innerHTML="";pintar()}
function ntWaPintar(){const per=ntPermiso(),tel=NTPUSH&&NTPUSH.telefonos>0;
 document.getElementById("capa").innerHTML='<div class="cmod" onclick="if(event.target===this)ntWaCerrar()"><div class="ecard skmod ntwav"><b>WhatsApp y alarma</b>'+
  '<section class="ntbar"><div class="ntbarf"><b>Mi WhatsApp</b><input id="ntmiwa" inputmode="tel" placeholder="Ej. 341 504 0620" value="'+esc(NTWA?NTWA.replace(/^549/,""):"")+'" maxlength="30"><button type="button" onclick="ntMiWa()">Guardar</button></div>'+
  '<div class="sub">'+(NTWAMSG?esc(NTWAMSG):NTWA?'Cargado: +'+esc(NTWA)+'. Así te pueden elegir en "Avisar a".':'Cargalo para que te puedan elegir en "Avisar a".')+'</div>'+
  '<div class="ntbarf" style="margin-top:10px"><b>Alarma en este teléfono</b>'+(per==="granted"&&tel?'<span class="ntactiva">Activada</span><button type="button" onclick="ntPushActivar()">Volver a activar</button>':'<button type="button" class="neg" onclick="ntPushActivar()">Activar alarma</button>')+'</div>'+
  '<div class="sub" id="ntpushmsg">'+(per==="denied"?'El teléfono bloqueó los avisos del panel: habilitalos en los permisos del navegador.':'En iPhone: primero Compartir → Agregar a inicio, y activala desde el ícono.')+'</div></section>'+
  '<div class="opc" style="justify-content:flex-end;margin-top:12px"><button type="button" class="neg" onclick="ntWaCerrar()">Listo</button></div></div></div>'}
function ntColFila(e){return '<div class="ntcolf"><span class="sub">Color</span>'+[""].concat(NTROT).map(k=>{const c=ntCol(k),sel=(e.color||"")===k;return '<button type="button" class="'+(sel?"sel":"")+'" style="background:'+c[1]+';border-color:'+(sel?"#111113":c[2])+'" onclick="NTE.color=&quot;'+k+'&quot;;ntPintarModal()">'+esc(c[0])+'</button>'}).join("")+'</div>'}
async function ntBorrar(id){const n=NT.find(x=>x.id===id);if(!n||!confirm('¿Eliminar la nota "'+n.nombre+'"?'))return;const r=await adm("nota_borrar",{id:id});if(!r.ok){alert((r.j&&r.j.error)||"No se pudo eliminar");return}NT=NT.filter(x=>x.id!==id);ntToast("Nota eliminada")}
function ntBorrador(n){return {id:n?n.id:null,nombre:n?n.nombre:"",contenido:n?n.contenido:"",fecha:n?n.fecha:null,hora:n?n.hora:null,rep:n&&n.fecha?n.rep:"nunca",wa:n?n.wa!==false:true,tel:n?n.tel!==false:true,personas:n?(n.personas||[]).map(p=>({tipo:p.tipo,id:p.id,nombre:p.nombre,wa:p.wa})):[],err:"",imgs:[],imgBorrar:[],imgCarga:!!(n&&n.imgs>0),color:n?ntColK(n):NTCSIG,color0:n?ntColK(n):NTCSIG,lista:n&&Array.isArray(n.lista)?n.lista.map(x=>({t:x.t,ok:!!x.ok})):[],lista0:JSON.stringify(n&&Array.isArray(n.lista)?n.lista.map(x=>({t:x.t,ok:!!x.ok})):[])}}
const ntFirma=e=>JSON.stringify([e.nombre,e.contenido,e.fecha,e.hora,e.rep,e.wa,e.tel,e.personas.map(p=>p.tipo+p.id).sort(),(e.imgs||[]).filter(x=>!x.id).length,(e.imgBorrar||[]).length,e.color,e.lista]);
function ntNueva(){NTE=ntBorrador(null);NTORIG=ntFirma(NTE);NTSUB=null;ntPintarModal();setTimeout(()=>{const i=document.getElementById("ntnom");if(i)i.focus()},30)}
function ntAbrir(id){const n=(NT||[]).find(x=>x.id===id);if(!n){if(!NT)NTABRIR=id;return}NTE=ntBorrador(n);NTORIG=ntFirma(NTE);NTSUB=null;ntPintarModal();if(NTE.imgCarga)ntImgsTraer(NTE)}
function ntCerrar(){if(NTE&&ntFirma(NTE)!==NTORIG&&!confirm("Salir sin guardar?"))return;NTE=null;NTSUB=null;document.getElementById("capa").innerHTML="";try{if(location.pathname==="/notas"&&location.search)history.replaceState(null,"","/notas")}catch(_){}}
function ntPintarModal(){const e=NTE;if(!e)return;
 let h='<div class="cmod ntfondo"><div class="ecard ntmod" onpaste="ntPegar(event)"><div class="nthead"><span class="ntch">Nota</span><input id="ntnom" class="ntnom" placeholder="Nombre" value="'+esc(e.nombre)+'" oninput="NTE.nombre=this.value" maxlength="200"><button type="button" class="ntx" aria-label="Cerrar" onclick="ntCerrar()">✕</button></div>'+
  '<div class="ntavisar"><span class="sub">Avisar a</span>'+e.personas.map((p,i)=>'<span class="ntchip">'+esc(p.nombre)+'<button type="button" aria-label="Sacar" onclick="NTE.personas.splice('+i+',1);ntPintarModal()">✕</button></span>').join("")+'<button type="button" onclick="ntSelAbrir()">+ Elegir persona</button></div>'+ntColFila(e)+
  '<textarea id="ntcon" class="ntcon" placeholder="Escribí la nota…" oninput="NTE.contenido=this.value">'+esc(e.contenido)+'</textarea>'+ntChkModal(e)+ntImgsHtml(e)+
  (e.err?'<div class="ok">'+esc(e.err)+'</div>':'')+
  '<div class="ntpie"><button type="button" onclick="ntRecAbrir()">'+ntCampana+' '+(e.fecha&&e.hora?esc(ntRecTxt(e)):"Recordatorio")+'</button><button type="button" class="neg" onclick="ntGuardar()">Guardar</button></div></div></div>';
 if(NTSUB&&NTSUB.k==="sel")h+=ntSelHtml();if(NTSUB&&NTSUB.k==="img"&&e.imgs[NTSUB.i])h+='<div class="cmod ntver" onclick="NTSUB=null;ntPintarModal()"><img src="'+e.imgs[NTSUB.i].datos+'" alt="Imagen de la nota"><button type="button" class="ntx" aria-label="Cerrar">✕</button></div>';if(NTSUB&&NTSUB.k==="rec")h+=ntRecHtml();
 document.getElementById("capa").innerHTML=h}
async function ntGuardar(){const e=NTE;if(!e)return;
 if(e.fecha&&e.hora&&!e.personas.length){e.err="Elegí a quién avisar";ntPintarModal();return}
 const r=await adm("nota_guardar",{id:e.id,nombre:e.nombre,contenido:e.contenido,fecha:e.fecha||null,hora:e.hora||null,rep:e.fecha?e.rep:"nunca",wa:e.wa,tel:e.tel,personas:e.personas.map(p=>({tipo:p.tipo,id:p.id}))});
 if(!r.ok){e.err=(r.j&&r.j.error)||"No se pudo guardar";ntPintarModal();return}
 let fall=0,lf=0;for(const id of e.imgBorrar){const x=await adm("nota_img_borrar",{id:id});if(!x.ok)fall++}
 for(const im of e.imgs.filter(x=>!x.id)){const x=await adm("nota_img_agregar",{nota:r.j.id,datos:im.datos});if(x.ok&&x.j)im.id=x.j.id;else fall++}
 if(e.color!=null&&(e.id==null?e.color!==ntColK(r.j):e.color!==e.color0)){const x=await adm("nota_color",{id:r.j.id,color:e.color});if(x.ok)r.j.color=e.color;else fall++}
 if(JSON.stringify(e.lista)!==e.lista0){const x=await adm("nota_lista",{id:r.j.id,lista:e.lista});if(x.ok&&x.j)r.j.lista=x.j.lista;else lf=1}
 if(e.id==null)ntSigColor();
 r.j.imgs=e.imgs.filter(x=>x.id).length;if(e.imgCarga)r.j.imgs=Math.max(r.j.imgs,(NT.find(x=>x.id===r.j.id)||{}).imgs||0);
 NTE=null;NTSUB=null;document.getElementById("capa").innerHTML="";try{if(location.pathname==="/notas"&&location.search)history.replaceState(null,"","/notas")}catch(_){};
 const i=NT.findIndex(x=>x.id===r.j.id);if(i>=0)NT.splice(i,1);NT.unshift(r.j);ntToast(lf?"Nota guardada, pero la lista para tildar no se pudo guardar":fall?"Nota guardada, pero "+fall+(fall>1?" imágenes no se pudieron guardar":" imagen no se pudo guardar"):"Nota guardada")}
/* Imágenes en la nota (Ly 21/12): pegar, sacar foto o subir; se guardan con la nota y las ven todos los que ven la nota. */
async function ntImgsTraer(e){const r=await adm("nota_imgs",{id:e.id});if(NTE!==e)return;e.imgCarga=false;if(r.ok&&Array.isArray(r.j))e.imgs=r.j.map(x=>({id:x.id,datos:x.datos}));else e.err="No se pudieron traer las imágenes";ntPintarModal()}
function ntImgsHtml(e){let h='<div class="ntimgs">';
 if(e.imgCarga)h+='<span class="sub">Cargando imágenes…</span>';
 h+=e.imgs.map((x,i)=>'<div class="ntimg"><img src="'+x.datos+'" alt="Imagen '+(i+1)+'" onclick="NTSUB={k:&quot;img&quot;,i:'+i+'};ntPintarModal()"><button type="button" aria-label="Sacar imagen" onclick="ntImgSacar('+i+')">✕</button></div>').join("");
 h+='</div><div class="ntimgb"><label class="ntbtn">Sacar foto<input type="file" accept="image/*" capture="environment" onchange="ntArchivos(this)"></label><label class="ntbtn">Subir imagen<input type="file" accept="image/*" multiple onchange="ntArchivos(this)"></label><span class="sub">o pegala con Ctrl+V</span></div>';return h}
function ntImgSacar(i){const e=NTE;if(!e)return;const x=e.imgs[i];if(!x)return;if(x.id&&!confirm("¿Sacar esta imagen de la nota?"))return;if(x.id)e.imgBorrar.push(x.id);e.imgs.splice(i,1);ntPintarModal()}
function ntPegar(ev){const it=ev.clipboardData&&ev.clipboardData.items;if(!it)return;const fs=[];for(const x of it)if(x.kind==="file"&&/^image\//.test(x.type)){const f=x.getAsFile();if(f)fs.push(f)}if(!fs.length)return;ev.preventDefault();ntSumar(fs)}
function ntArchivos(inp){const fs=[...(inp.files||[])].filter(f=>/^image\//.test(f.type));inp.value="";ntSumar(fs)}
async function ntSumar(fs){const e=NTE;if(!e)return;for(const f of fs){if(e.imgs.length>=10){e.err="Máximo 10 imágenes por nota";break}const d=await ntAchicar(f);if(NTE!==e)return;if(d)e.imgs.push({datos:d});else e.err="No se pudo leer la imagen"}ntPintarModal()}
function ntAchicar(f){return new Promise(ok=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);let lado=1600,q=0.82,d="";for(let k=0;k<6;k++){const s=Math.min(1,lado/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);d=c.toDataURL("image/jpeg",q);if(d.length<=700000)return ok(d);lado=Math.round(lado*0.8);q=Math.max(0.6,q-0.06)}ok(null)};im.onerror=()=>{URL.revokeObjectURL(u);ok(null)};im.src=u})}
/* Elegir persona */
async function ntSelAbrir(){NTSUB={k:"sel",q:"",nuevo:null};if(!NTP){ntPintarModal();const r=await adm("notas_personas",{});NTP=r.ok?r.j:{usuarios:[],contactos:[]}}ntPintarModal();setTimeout(()=>{const i=document.getElementById("ntsq");if(i)i.focus()},30)}
function ntSelHtml(){const s=NTSUB,e=NTE;if(!NTP)return '<div class="cmod ntfondo2"><div class="ecard ntmod2"><p class="sub">Cargando…</p></div></div>';
 const q=s.q.trim().toLowerCase(),f=p=>!q||(p.nombre+" "+(p.wa||"")).toLowerCase().includes(q);
 const usu=NTP.usuarios||[],wasU=new Set(usu.filter(u=>u.wa).map(u=>u.wa));
 const con=(NTP.contactos||[]).filter(c=>!wasU.has(c.wa));
 const elegido=(t,id)=>e.personas.some(p=>p.tipo===t&&String(p.id)===String(id));
 const fila=(t,p)=>{const sel=elegido(t,p.id),sin=t==="usuario"&&!p.wa;
  return '<div class="ntfila'+(sin?" ntsin":"")+'"><button type="button" class="ntelegir'+(sel?" sel":"")+'"'+(sin?" disabled":"")+' onclick="ntSelToggle(&quot;'+t+'&quot;,&quot;'+esc(String(p.id))+'&quot;)"><b>'+esc(p.nombre)+'</b><span>'+(sin?"Sin WhatsApp":"+"+esc(p.wa))+'</span></button>'+
  (t==="contacto"?'<button type="button" onclick="ntConEditar(&quot;'+esc(String(p.id))+'&quot;)">Editar</button><button type="button" onclick="ntConBorrar(&quot;'+esc(String(p.id))+'&quot;)">Eliminar</button>':'')+'</div>'};
 let h='<div class="cmod ntfondo2"><div class="ecard ntmod2"><div class="nthead"><b>Elegir persona</b><button type="button" class="ntx" aria-label="Cerrar" onclick="NTSUB=null;ntPintarModal()">✕</button></div>'+
  '<input id="ntsq" placeholder="Buscar" value="'+esc(s.q)+'" oninput="NTSUB.q=this.value;ntSelRef()">'+
  '<div id="ntsell">'+'<div class="ntsec">USUARIOS DEL PANEL</div>'+(usu.filter(f).map(u=>fila("usuario",u)).join("")||'<p class="sub">Sin resultados.</p>')+
  '<div class="ntsec">MIS CONTACTOS</div>'+(con.filter(f).map(c=>fila("contacto",c)).join("")||'<p class="sub">'+(con.length?"Sin resultados.":"Todavía no hay contactos.")+'</p>')+'</div>';
 if(s.nuevo){h+='<div class="ntnuevoc"><label>Nombre</label><input id="ntcn" value="'+esc(s.nuevo.nombre)+'" oninput="NTSUB.nuevo.nombre=this.value" maxlength="120"><label>WhatsApp</label><input id="ntcw" inputmode="tel" placeholder="Ej. 341 504 0620" value="'+esc(s.nuevo.wa)+'" oninput="NTSUB.nuevo.wa=this.value" maxlength="40">'+
  (s.nuevo.err?'<div class="ok">'+esc(s.nuevo.err)+'</div>':'')+'<div class="ntpie"><button type="button" onclick="NTSUB.nuevo=null;ntPintarModal()">Cancelar</button><button type="button" class="neg" onclick="ntConGuardar()">Guardar contacto</button></div></div>'}
 else h+='<button type="button" style="margin-top:10px" onclick="NTSUB.nuevo={id:null,nombre:&quot;&quot;,wa:&quot;&quot;,err:&quot;&quot;};ntPintarModal()">+ Nuevo contacto</button>';
 return h+'<div class="ntpie"><span></span><button type="button" class="neg" onclick="NTSUB=null;ntPintarModal()">Listo</button></div></div></div>'}
function ntSelRef(){const q=document.getElementById("ntsq"),pos=q?q.selectionStart:0;ntPintarModal();const n=document.getElementById("ntsq");if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}}
function ntSelToggle(t,id){const e=NTE,i=e.personas.findIndex(p=>p.tipo===t&&String(p.id)===String(id));
 if(i>=0)e.personas.splice(i,1);else{const src=t==="usuario"?NTP.usuarios:NTP.contactos,p=(src||[]).find(x=>String(x.id)===String(id));if(!p||(t==="usuario"&&!p.wa))return;e.personas.push({tipo:t,id:String(p.id),nombre:p.nombre,wa:p.wa})}
 if(e.err==="Elegí a quién avisar")e.err="";ntPintarModal()}
function ntConEditar(id){const c=(NTP.contactos||[]).find(x=>String(x.id)===String(id));if(!c)return;NTSUB.nuevo={id:c.id,nombre:c.nombre,wa:c.wa.replace(/^549/,""),err:""};ntPintarModal()}
async function ntConGuardar(){const n=NTSUB.nuevo;if(!n.nombre.trim()){n.err="Poné el nombre";ntPintarModal();return}
 const r=await adm("contacto_guardar",{id:n.id==null?null:Number(n.id),nombre:n.nombre,wa:n.wa});if(!r.ok){n.err=(r.j&&r.j.error)||"No se pudo guardar";ntPintarModal();return}
 const ls=NTP.contactos||(NTP.contactos=[]),i=ls.findIndex(x=>String(x.id)===String(r.j.id));if(i>=0)ls[i]=r.j;else ls.push(r.j);ls.sort((a,b)=>a.nombre.localeCompare(b.nombre));
 NTE.personas.forEach(p=>{if(p.tipo==="contacto"&&String(p.id)===String(r.j.id)){p.nombre=r.j.nombre;p.wa=r.j.wa}});NTSUB.nuevo=null;ntPintarModal()}
async function ntConBorrar(id){const c=(NTP.contactos||[]).find(x=>String(x.id)===String(id));if(!c||!confirm('¿Eliminar el contacto "'+c.nombre+'"?'))return;
 const r=await adm("contacto_borrar",{id:Number(id)});if(!r.ok){alert((r.j&&r.j.error)||"No se pudo eliminar");return}
 NTP.contactos=NTP.contactos.filter(x=>String(x.id)!==String(id));NTE.personas=NTE.personas.filter(p=>!(p.tipo==="contacto"&&String(p.id)===String(id)));ntPintarModal()}
/* Recordatorio */
function ntRecAbrir(){const e=NTE,hoy=new Date(Date.now()+60*60000).toLocaleString("sv-SE",{timeZone:"America/Argentina/Cordoba"});
 NTSUB={k:"rec",fecha:e.fecha||hoy.slice(0,10),hora:e.hora||hoy.slice(11,16),rep:e.fecha?e.rep:"nunca",wa:e.wa,tel:e.tel,err:""};ntPintarModal()}
function ntRecHtml(){const s=NTSUB;
 return '<div class="cmod ntfondo2"><div class="ecard ntmod2"><div class="nthead"><b>Recordatorio</b><button type="button" class="ntx" aria-label="Cerrar" onclick="NTSUB=null;ntPintarModal()">✕</button></div>'+
  '<div class="ntrecf"><div><label>Fecha</label><input type="date" value="'+esc(s.fecha)+'" oninput="NTSUB.fecha=this.value"></div><div><label>Hora</label><input type="time" value="'+esc(s.hora)+'" oninput="NTSUB.hora=this.value"></div></div>'+
  '<label>Repetición</label><div class="opc ntrep">'+Object.keys(NTREP).map(k=>'<button type="button" class="'+(s.rep===k?"sel":"")+'" onclick="NTSUB.rep=&quot;'+k+'&quot;;ntPintarModal()">'+NTREP[k]+'</button>').join("")+'</div>'+
  '<label class="ntcheck"><input type="checkbox"'+(s.wa?" checked":"")+' onchange="NTSUB.wa=this.checked"> Avisar por WhatsApp <span class="sub">(pendiente: falta conectar WhatsApp)</span></label>'+
  '<label class="ntcheck"><input type="checkbox"'+(s.tel?" checked":"")+' onchange="NTSUB.tel=this.checked"> Hacer sonar alarma en el teléfono</label>'+
  (s.err?'<div class="ok">'+esc(s.err)+'</div>':'')+
  '<div class="ntpie">'+(NTE.fecha?'<button type="button" onclick="ntRecQuitar()">Quitar recordatorio</button>':'<span></span>')+'<button type="button" class="neg" onclick="ntRecGuardar()">Guardar</button></div></div></div>'}
function ntRecGuardar(){const s=NTSUB;if(!/^\d{4}-\d{2}-\d{2}$/.test(s.fecha)||!/^\d{2}:\d{2}$/.test(s.hora)){s.err="Completá fecha y hora";ntPintarModal();return}
 const cambia=s.fecha!==NTE.fecha||s.hora!==NTE.hora||s.rep!==NTE.rep;
 if(cambia&&ntInstante(s.fecha,s.hora).getTime()<=Date.now()){s.err="Esa fecha y hora ya pasó";ntPintarModal();return}
 Object.assign(NTE,{fecha:s.fecha,hora:s.hora,rep:s.rep,wa:s.wa,tel:s.tel});NTSUB=null;ntPintarModal()}
function ntRecQuitar(){Object.assign(NTE,{fecha:null,hora:null,rep:"nunca"});if(NTE.err==="Elegí a quién avisar")NTE.err="";NTSUB=null;ntPintarModal()}
/* Mi WhatsApp */
async function ntMiWa(){const i=document.getElementById("ntmiwa");const r=await adm("mi_wa",{wa:i?i.value:""});
 if(!r.ok){NTWAMSG=(r.j&&r.j.error)||"No se pudo guardar";pintar();return}NTWA=r.j.wa||"";NTWAMSG=NTWA?"Guardado: +"+NTWA:"Borrado";NTP=null;pintar();setTimeout(()=>{NTWAMSG="";if(vista==="notas")pintar()},3000)}
/* Alarma en el teléfono (push) */
function ntB64(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function ntSw(){if(!("serviceWorker" in navigator))return null;try{return await navigator.serviceWorker.register("/sw.js",{scope:"/"})}catch(_){return null}}
async function ntPushActivar(){const msg=t=>{const e=document.getElementById("ntpushmsg");if(e)e.textContent=t};
 if(!("serviceWorker" in navigator)||!("PushManager" in window)||typeof Notification==="undefined"){msg("Este navegador no permite avisos. En iPhone: Compartir → Agregar a inicio y abrir el panel desde ese ícono.");return}
 const per=await Notification.requestPermission();if(per!=="granted"){msg("No se dio el permiso de avisos.");return}
 const reg=await ntSw();if(!reg){msg("No se pudo preparar el aviso en este teléfono.");return}await navigator.serviceWorker.ready;
 let sub=await reg.pushManager.getSubscription();
 try{if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ntB64(VAPID_PUB)})}catch(_){msg("No se pudo activar la alarma en este teléfono.");return}
 const k=sub.toJSON().keys||{};const r=await adm("push_guardar",{endpoint:sub.endpoint,p256dh:k.p256dh||"",auth:k.auth||""});
 if(!r.ok){msg((r.j&&r.j.error)||"No se pudo guardar el teléfono");return}NTPUSH={telefonos:r.j.telefonos};ntToast("Alarma activada en este teléfono")}
/* Avisos dentro del panel: revisa cada 1 minuto y al volver a la pantalla */
async function ntAvisos(){if(!YO)return;const r=await adm("mis_avisos",{});if(!r.ok||!Array.isArray(r.j))return;NTAV=r.j;ntAvPintar()}
function ntAvPintar(){let c=document.getElementById("ntav");if(!c){c=document.createElement("div");c.id="ntav";document.body.appendChild(c)}
 c.innerHTML=NTAV.map(a=>'<div class="ntaviso"><b>'+ntCampana+' Recordatorio: '+esc(a.nombre)+'</b>'+(ntPrimera(a.contenido)?'<div class="sub">'+esc(ntPrimera(a.contenido))+'</div>':'')+
  '<div class="ntavb"><button type="button" class="neg" onclick="ntAvAbrir('+a.id+','+a.nota+')">Abrir nota</button><button type="button" onclick="ntAvResp('+a.id+',&quot;posponer&quot;)">Posponer 10 min</button><button type="button" onclick="ntAvResp('+a.id+',&quot;hecho&quot;)">Hecho</button></div></div>').join("")}
async function ntAvResp(id,acc){const r=await adm("aviso_resp",{id:id,accion:acc});if(!r.ok){alert((r.j&&r.j.error)||"No se pudo");return}NTAV=NTAV.filter(a=>a.id!==id);ntAvPintar();NT=null;if(vista==="notas")pintar()}
function ntAvAbrir(id,nota){if(vista!=="notas")ir("notas");if(NT)ntAbrir(nota);else NTABRIR=nota}
let NTAVT=0;function ntAvRevisar(){if(Date.now()-NTAVT<20000)return;NTAVT=Date.now();ntAvisos()}
setInterval(()=>{NTAVT=0;ntAvRevisar()},60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")ntAvRevisar()});
window.addEventListener("focus",ntAvRevisar);

iniciar();
/* ===== Utilidades de las pantallas del administrador ===== */
const VERCEL="https://detodounpoquito.vercel.app";
async function adm(fn,args){const r=await postJ("/api/adm",Object.assign({fn:fn},args||{}));return r}
const plata2=a=>(a<0?"-":"")+"$"+Math.abs(Number(a)||0).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2});
function camAbrir(cb){if(!("BarcodeDetector" in window)){alert("Este navegador no lee códigos con la cámara. Escribí el código.");return}
 const d=document.createElement("div");d.className="cam";d.innerHTML='<div class="camc"><video playsinline muted></video><button type="button" class="neg">Cerrar cámara</button></div>';document.body.appendChild(d);
 const v=d.querySelector("video");let st=null,vivo=true,tm=0;const fin=()=>{vivo=false;clearTimeout(tm);if(st)st.getTracks().forEach(t=>t.stop());d.remove()};d.querySelector("button").onclick=fin;
 const det=new window.BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e","code_128","code_39","qr_code"]});
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}}}).then(s=>{st=s;if(!vivo){fin();return}v.srcObject=s;v.play();const paso=async()=>{if(!vivo)return;try{const r=await det.detect(v);if(r&&r[0]&&r[0].rawValue){const c=r[0].rawValue;fin();cb(c);return}}catch(_){}tm=setTimeout(paso,300)};paso()}).catch(()=>{fin();alert("No hay permiso para usar la cámara.")})}

/* ===== Mostrador (traído del tablero /tablero/mostrador): caja con PIN ===== */
let CTK=(()=>{try{return sessionStorage.getItem("caja_tk")||""}catch(_){return ""}})(),CJ=null,CPIN="",CPMSG="",CBUSY=false;
let CCUR="0",CACC=null,COP=null,CFRESH=false,CNOTA="",CMSG="",CERR="",CVER=true,CMOD=null,CFV="",CP1="",CP2="",CPE="",CPO="";
function cGuardaTk(t){CTK=t||"";try{t?sessionStorage.setItem("caja_tk",t):sessionStorage.removeItem("caja_tk")}catch(_){}}
async function cCargar(){if(!CTK){CJ={pin:true};pintar();return}const r=await adm("caja_datos",{tk:CTK});CJ=r.ok?r.j:{pin:true};if(CJ.pin)cGuardaTk("");if((vista==="mostrador"||vista==="facturar"))pintar()}
function pintarCaja(m){if(!CJ){m.innerHTML='<p class="sub">Cargando caja…</p>';cCargar();return}if(CJ.pin)return pintarPin(m);
 const t=CJ.fecha?CJ.fecha.split("-").reverse().join("/"):"",K=(k,txt,cls,al)=>'<button type="button" class="'+(cls||"ck")+'"'+(al?' aria-label="'+al+'"':'')+' onclick="'+k+'">'+txt+'</button>';
 const val=cVal();let h='<div class="caja"><div class="cbar"><h2>Mostrador</h2><div class="opc">'+(vista==="mostrador"?'<button type="button" class="tbtn1" onclick="ir(&quot;facturar&quot;)">Facturar</button>':'')+'<button type="button" onclick="cModal(&quot;pin&quot;)">PIN</button><button type="button" onclick="cCerrar()">CON PIN</button></div></div>'+
 '<section class="ecard"><div class="cfila"><div><div class="sub">'+esc(t)+'</div><div class="ctot"><b>CAJA</b> <span>'+plata2(CJ.fondo)+'</span></div><div class="sub">Fondo inicial · tocá para editar</div></div><button type="button" onclick="cModal(&quot;fondo&quot;)">Editar</button></div></section>'+
 ((CMSG||CERR)?'<div class="ok" style="margin-top:10px">'+esc(CERR||CMSG)+'</div>':'')+
 '<div class="cfila" style="margin-top:14px"><b>Movimientos</b><button type="button" onclick="CVER=!CVER;pintar()">'+(CVER?"OCULTAR":"VER")+'</button></div>';
 const ms=CJ.movs||[];
 h+=!CVER?'<p class="cvacio">Lista oculta.</p>':!ms.length?'<p class="cvacio">Todavía no hay movimientos hoy.</p>':'<div class="ecard cmov">'+ms.map(x=>'<div class="cm"><span class="ch">'+esc(x.hora||"")+'</span><span><b'+(Number(x.importe)<0?' class="sub"':'')+'>'+plata2(x.importe)+'</b>'+(x.nota?'<div class="sub">'+esc(x.nota)+'</div>':'')+'</span></div>').join("")+'</div>';
 h+='<section class="ecard" style="margin-top:14px"><div class="cdisp"><span class="sub">'+(COP?esc(cV2s(CACC||0)+" "+COP):"Importe")+'</span><b>'+esc(CCUR===""?"0":CCUR)+'</b></div>'+(COP!==null?'<div class="sub" style="text-align:right">= '+plata2(cVal())+'</div>':'')+
 '<div class="sub" style="margin:6px 0">Para un gasto, empezá con −. ANOTAR toma el resultado.</div><div class="ckp">'+
 K("cBorrar()","BORRAR","ck c2")+K("cOp(&quot;÷&quot;)","÷","ck co","Dividir")+K("cOp(&quot;×&quot;)","×","ck co","Multiplicar")+
 K("cDig(&quot;7&quot;)","7")+K("cDig(&quot;8&quot;)","8")+K("cDig(&quot;9&quot;)","9")+K("cOp(&quot;-&quot;)","−","ck co","Restar")+
 K("cDig(&quot;4&quot;)","4")+K("cDig(&quot;5&quot;)","5")+K("cDig(&quot;6&quot;)","6")+K("cOp(&quot;+&quot;)","+","ck co","Sumar")+
 K("cDig(&quot;1&quot;)","1")+K("cDig(&quot;2&quot;)","2")+K("cDig(&quot;3&quot;)","3")+K("cX2()","*2","ck","Multiplicar por dos")+
 K("cDig(&quot;0&quot;)","0","ck c2")+K("cComa()",",","ck","Coma decimal")+K("cBorrar()","⌫","ck","Borrar")+'</div>'+
 '<input id="cnota" maxlength="200" placeholder="ESCRIBIR… (nota opcional)" value="'+esc(CNOTA)+'" oninput="CNOTA=this.value" style="margin-top:8px">'+
 '<button type="button" class="neg" style="width:100%;margin-top:8px;padding:14px" '+(CBUSY?"disabled":"")+' onclick="cAnotar()">'+(CBUSY?"Anotando…":"✓ ANOTAR")+'</button></section>'+
 '<p class="sub" style="text-align:center;margin-top:10px">'+esc(CJ.nombre||"")+' · la caja es solo control de efectivo, no descuenta stock.</p></div>';
 if(CMOD==="fondo")h+='<div class="cmod"><div class="ecard"><b>Fondo inicial del '+esc(t)+'</b><input inputmode="decimal" value="'+esc(CFV)+'" oninput="CFV=this.value" style="font-size:22px;font-weight:700;margin:10px 0"><div class="opc" style="justify-content:flex-end"><button type="button" onclick="cModal(null)">Cancelar</button><button type="button" class="neg" onclick="cFondo()">Guardar</button></div></div></div>';
 if(CMOD==="pin")h+='<div class="cmod"><div class="ecard"><b>Cambiar PIN de la caja</b><input inputmode="numeric" placeholder="PIN nuevo (4 a 8 dígitos)" value="'+esc(CP1)+'" oninput="this.value=this.value.replace(/[^0-9]/g,&quot;&quot;).slice(0,8);CP1=this.value" style="margin-top:10px"><input inputmode="numeric" placeholder="Repetir PIN nuevo" value="'+esc(CP2)+'" oninput="this.value=this.value.replace(/[^0-9]/g,&quot;&quot;).slice(0,8);CP2=this.value" style="margin-top:8px">'+(CPE?'<p><b>'+esc(CPE)+'</b></p>':'')+(CPO?'<p class="sub">'+esc(CPO)+'</p>':'')+'<div class="opc" style="justify-content:flex-end;margin-top:8px"><button type="button" onclick="cModal(null)">Cerrar</button><button type="button" class="neg" onclick="cPin()">Cambiar</button></div></div></div>';
 m.innerHTML=h}
function cVal(){const a=Number(String(CCUR).replace(",","."))||0;if(CACC===null||COP===null)return a;switch(COP){case "+":return CACC+a;case "-":return CACC-a;case "×":return CACC*a;case "÷":return a===0?CACC:CACC/a}return a}
function cV2s(x){return String(Math.round(100*x)/100).replace(".",",")}
function cDig(d){CERR="";if(CFRESH){CCUR=d;CFRESH=false}else CCUR=CCUR==="0"?d:CCUR.length<12?CCUR+d:CCUR;pintar()}
function cOp(o){CERR="";const v=cVal();CACC=v;COP=o;CCUR=cV2s(v);CFRESH=true;pintar()}
function cBorrar(){CCUR="0";CACC=null;COP=null;CFRESH=false;CERR="";pintar()}
function cX2(){const v=2*cVal();CACC=null;COP=null;CCUR=cV2s(v);CFRESH=true;CERR="";pintar()}
function cComa(){CERR="";if(CFRESH){CCUR="0,";CFRESH=false}else if(CCUR.indexOf(",")<0)CCUR+=",";pintar()}
async function cAnotar(){const v=Math.round(100*cVal())/100;if(!v){CERR="Escribí un importe distinto de 0.";pintar();return}CBUSY=true;CERR="";CMSG="";pintar();
 const r=await adm("caja_anotar",{tk:CTK,importe:v,nota:CNOTA});CBUSY=false;
 if(r.ok&&r.j&&r.j.id){CJ.movs=(CJ.movs||[]).concat([r.j]);CMSG=plata2(v)+" anotado.";CCUR="0";CACC=null;COP=null;CFRESH=false;CNOTA=""}else{CERR=(r.j&&r.j.error)||"No se pudo anotar el movimiento.";if(/PIN/.test(CERR)){cGuardaTk("");CJ={pin:true}}}pintar()}
function cModal(x){CMOD=x;CPE="";CPO="";if(x==="fondo")CFV=cV2s(Number(CJ.fondo)||0);if(x==="pin"){CP1="";CP2=""}pintar()}
async function cFondo(){const b=Number(String(CFV).replace(",","."));if(!isFinite(b)||b<0){CERR="El fondo tiene que ser un número mayor o igual a 0.";CMOD=null;pintar();return}
 const r=await adm("caja_fondo",{tk:CTK,fondo:b});if(!r.ok){CERR=(r.j&&r.j.error)||"No se pudo guardar el fondo.";CMOD=null;pintar();return}CJ.fondo=b;CMOD=null;CMSG="Fondo del día guardado.";CERR="";pintar()}
async function cPin(){CPE="";CPO="";if(!/^\d{4,8}$/.test(CP1)){CPE="El PIN tiene entre 4 y 8 dígitos.";pintar();return}if(CP1!==CP2){CPE="Los dos PIN no coinciden.";pintar();return}
 const r=await adm("caja_pin",{tk:CTK,nuevo:CP1});if(!r.ok){CPE=(r.j&&r.j.error)||"No se pudo cambiar el PIN.";pintar();return}CPO="PIN cambiado.";CP1="";CP2="";pintar()}
async function cCerrar(){if(CTK)await adm("caja_cerrar",{tk:CTK});cGuardaTk("");CJ={pin:true};CPIN="";CPMSG="";pintar()}
function pintarPin(m){const B=(k,t,c)=>'<button type="button" class="'+(c||"cp")+'" onclick="'+k+'">'+t+'</button>';
 m.innerHTML='<div class="cpin"><div class="cpico">🔒</div><h2>Caja con PIN</h2><div class="sub">Ingresá el PIN para abrir la caja del día.</div><div class="cdots">'+Array.from({length:8}).map((_,i)=>'<i class="'+(i<CPIN.length?"on":"")+'"></i>').join("")+'</div>'+
 '<div class="cpkp">'+["1","2","3","4","5","6","7","8","9"].map(d=>B("pDig(&quot;"+d+"&quot;)",d)).join("")+B("pDig(&quot;0&quot;)","0")+B("pBor()","⌫")+'<button type="button" class="cp neg" '+(CPIN.length<4||CBUSY?"disabled":"")+' onclick="pEntrar()">'+(CBUSY?"…":"Entrar")+'</button></div>'+
 (CPMSG?'<p style="text-align:center"><b>'+esc(CPMSG)+'</b></p>':'')+
 '<div class="cplinks"><button type="button" onclick="cuAbrir(&quot;alta&quot;)">Crear usuario</button><button type="button" onclick="cuAbrir(&quot;recupero&quot;)">Recuperar PIN</button></div>'+(CUINFO?'<p class="sub" style="text-align:center">'+esc(CUINFO)+'</p>':'')+'</div>'+cuModal()}
/* Usuario de caja por persona (Ly 21/12): se pide acá y Ly lo autoriza en Usuarios y permisos. Recuperar PIN también lo confirma Ly. */
let CU=null,CUINFO="";
async function cuAbrir(t){const r=await adm("caja_mio",{});const st=r.ok&&r.j?r.j:{estado:null};
 if(t==="recupero"&&st.estado!=="activo"){CUINFO=st.estado==="pendiente"?"Tu usuario de caja todavía espera la autorización de Ly.":"Primero pedí tu usuario de caja con Crear usuario.";pintar();return}
 if(t==="alta"&&st.estado==="activo"){CUINFO="Ya tenés usuario de caja. Si no te acordás el PIN, tocá Recuperar PIN.";pintar();return}
 CU={t:t,err:"",pend:st.estado==="pendiente"||st.recupero};CUINFO="";pintar();setTimeout(()=>{const i=document.getElementById("cu1");if(i)i.focus()},30)}
function cuModal(){if(!CU)return "";const al=CU.t==="alta";
 return '<div class="cmod" onclick="if(event.target===this){CU=null;pintar()}"><div class="ecard cumod"><b>'+(al?"Crear usuario de caja":"Recuperar PIN")+'</b><div class="sub">'+(al?"Elegí tu PIN para abrir la caja, de 4 a 8 números. Ly lo tiene que autorizar en Usuarios y permisos.":"Elegí un PIN nuevo, de 4 a 8 números. Ly lo tiene que confirmar en Usuarios y permisos.")+(CU.pend?" Ya tenés un pedido esperando: si mandás otro, reemplaza al anterior.":"")+'</div>'+
  '<label>PIN</label><input id="cu1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8"><label>Repetí el PIN</label><input id="cu2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8">'+
  (CU.err?'<div class="ok">'+esc(CU.err)+'</div>':'')+'<div class="opc" style="justify-content:flex-end;margin-top:12px"><button type="button" onclick="CU=null;pintar()">Cancelar</button><button type="button" class="neg" onclick="cuEnviar()">Enviar pedido</button></div></div></div>'}
async function cuEnviar(){if(!CU)return;const a=(document.getElementById("cu1")||{}).value||"",b=(document.getElementById("cu2")||{}).value||"";
 if(!/^\d{4,8}$/.test(a)){CU.err="El PIN tiene entre 4 y 8 números.";pintar();return}if(a!==b){CU.err="Los dos PIN no coinciden.";pintar();return}
 const r=await adm("caja_pedir",{pin:a});if(!r.ok){CU.err=(r.j&&r.j.error)||"No se pudo enviar.";pintar();return}
 CU=null;CUINFO=r.j&&r.j.tipo==="recupero"?"Pedido de PIN nuevo enviado. Cuando Ly lo confirme, entrás con el PIN nuevo.":"Pedido enviado. Cuando Ly lo autorice, entrás con tu PIN.";pintar()}
/* Pantalla Usuarios y permisos */
let US=null,USMSG="";const SECS=[["vender","Tienda"],["notas","Notas"],["stock","Stock"],["mostrador","Mostrador"],["deposito","Depósito"],["comprobantes","Cargar comprobantes"],["proveedores","Proveedores"],["asistente","Asistente"],["usuarios","Usuarios y permisos"],["etiquetas","Etiqueta"],["catalogo","Catálogo"],["tickets","Tickets"],["clientes","Clientes"]];
async function usCargar(){const r=await adm("usuarios_lista",{});US=r.ok&&Array.isArray(r.j)?r.j:[];if(!r.ok)USMSG=(r.j&&r.j.error)||"No se pudo traer la lista.";if(vista==="usuarios")pintar()}
function usFecha(f){try{return new Date(f).toLocaleString("es-AR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",timeZone:"America/Argentina/Cordoba"})}catch(_){return ""}}
function pintarUsuarios(m){if(US===null){m.innerHTML='<p class="sub">Cargando usuarios…</p>';usCargar();return}const yoT=YO.perfil==="absoluta";
 let h='<div class="cbar"><h2>Usuarios y permisos</h2>'+(yoT?'<div class="tbtns"><button type="button" class="neg" onclick="ucAbrir(null)">Crear usuario</button></div>':'')+'</div>'+(yoT?'<div class="sub">Crear usuario y Cambiar clave no mandan ningún mail: la contraseña se la pasás vos a la persona.</div>':'')+'<div class="sub">Tildá lo que cada usuario puede usar; al destildar, pierde el acceso al instante.'+(yoT?"":" Solo Total puede cambiarlo.")+'</div>'+(USMSG?'<div class="ok" style="margin-top:10px">'+esc(USMSG)+'</div>':'');
 h+=US.map((u,i)=>{const tot=u.perfil==="absoluta",c=u.caja;let cj='<span class="sub">Caja: sin usuario propio (usa el PIN de la caja)</span>';
  if(c&&c.estado==="pendiente")cj='<span><b>Pidió usuario de caja</b> <span class="sub">'+esc(usFecha(c.pedido))+'</span></span>'+(yoT?'<span class="opc"><button type="button" class="neg" onclick="usCaja('+i+',&quot;alta&quot;,true)">Autorizar</button><button type="button" onclick="usCaja('+i+',&quot;alta&quot;,false)">Rechazar</button></span>':'');
  else if(c&&c.estado==="activo")cj='<span class="sub">Caja: usuario propio activo</span>';
  if(c&&c.recupero)cj+='<span><b>Pidió recuperar el PIN</b> <span class="sub">'+esc(usFecha(c.recupero))+'</span></span>'+(yoT?'<span class="opc"><button type="button" class="neg" onclick="usCaja('+i+',&quot;recupero&quot;,true)">Confirmar</button><button type="button" onclick="usCaja('+i+',&quot;recupero&quot;,false)">Rechazar</button></span>':'');
  return '<section class="ecard uscard"><div class="ushead"><div><b>'+esc(u.nombre)+'</b><div class="sub">'+esc(u.email)+' · '+esc(PERF[u.perfil]||u.perfil)+(u.cuenta===false?' · <b>sin cuenta para entrar</b>':'')+'</div></div>'+(yoT&&!tot?'<button type="button" onclick="ucAbrir('+i+')">'+(u.cuenta===false?"Crear cuenta":"Cambiar clave")+'</button>':'')+'</div>'+
   (tot?'<div class="sub" style="margin-top:8px">Total: acceso a todo.</div>':u.perfil==="familia"?'<div class="sub" style="margin-top:8px">Familia: solo ve Notas privadas.</div>':'<div class="usgrid">'+SECS.map(s=>'<label class="uschk"><input type="checkbox" '+(u.secciones.includes(s[0])?"checked":"")+(yoT?"":" disabled")+' onchange="usTildar('+i+',&quot;'+s[0]+'&quot;,this.checked)"><span>'+s[1]+'</span></label>').join("")+'</div>')+
   '<div class="uscaja">'+cj+'</div></section>'}).join("");
 m.innerHTML=h;if(UC)ucPintar()}
async function usTildar(i,s,si){const u=US[i];if(!u)return;const r=await adm("usuario_seccion",{email:u.email,seccion:s,si:si});if(r.ok&&r.j&&Array.isArray(r.j.secciones)){u.secciones=r.j.secciones;USMSG=""}else USMSG=(r.j&&r.j.error)||"No se pudo guardar.";pintar()}
async function usCaja(i,que,si){const u=US[i];if(!u)return;if(!si&&!confirm(que==="alta"?"¿Rechazar el pedido de usuario de caja de "+u.nombre+"?":"¿Rechazar el PIN nuevo de "+u.nombre+"?"))return;
 const r=await adm("caja_resolver",{email:u.email,que:que,si:si});USMSG=r.ok?(si?(que==="alta"?"Usuario de caja autorizado: ":"PIN nuevo confirmado: "):"Pedido rechazado: ")+u.nombre:((r.j&&r.j.error)||"No se pudo guardar.");US=null;await refrescarYo();usCargar()}
/* Crear usuario y cambiar clave (Ly 22/12): solo Total; sin mails. */
let UC=null;
function ucAbrir(i){const u=i==null?null:US[i];UC={modo:u&&u.cuenta!==false?"clave":"crear",nuevo:!u,email:u?u.email:"",nombre:u&&u.nombre!==u.email?u.nombre:"",perfil:u?u.perfil:"",err:"",busy:false};ucPintar();setTimeout(()=>{const x=document.getElementById(UC&&UC.nuevo?"ucnom":"ucp1");if(x)x.focus()},30)}
function ucCerrar(){UC=null;document.getElementById("capa").innerHTML=""}
function ucPintar(){const e=UC;if(!e)return;const cl=e.modo==="clave";
 document.getElementById("capa").innerHTML='<div class="cmod ntfondo"><div class="ecard ntmod"><div class="nthead"><b>'+(cl?"Cambiar clave":"Crear usuario")+'</b><button type="button" class="ntx" aria-label="Cerrar" onclick="ucCerrar()">✕</button></div>'+
 (cl?'<p>'+esc(e.nombre||e.email)+' <span class="sub">'+esc(e.email)+'</span></p>':
  '<label>Nombre</label><input id="ucnom" maxlength="80" value="'+esc(e.nombre)+'" oninput="UC.nombre=this.value">'+
  (e.nuevo?'<label>Email</label><input id="ucmail" type="email" value="'+esc(e.email)+'" oninput="UC.email=this.value">':'<p class="sub">'+esc(e.email)+'</p>')+
  (e.nuevo?'<label>Perfil</label><div class="opc">'+[["vendedor_a","Vendedor A"],["vendedor_b","Vendedor B"],["administrador","Administrador"],["familia","Familia"]].map(x=>'<button type="button" class="'+(e.perfil===x[0]?"sel":"")+'" onclick="UC.perfil=&quot;'+x[0]+'&quot;;ucPintar()">'+x[1]+'</button>').join("")+'</div>':''))+
 '<label>Contraseña nueva (6 o más)</label><input id="ucp1" type="password" autocomplete="new-password"><label>Repetila</label><input id="ucp2" type="password" autocomplete="new-password">'+
 '<p class="sub">No le llega ningún mail. Pasale vos la contraseña'+(cl?"; la anterior deja de servir.":".")+'</p>'+
 (e.err?'<div class="ok">'+esc(e.err)+'</div>':'')+
 '<div class="ntpie"><button type="button" onclick="ucCerrar()">Cerrar</button><button type="button" class="neg" '+(e.busy?"disabled":"")+' onclick="ucGuardar()">'+(e.busy?"Guardando…":(cl?"Cambiar clave":"Crear usuario"))+'</button></div></div></div>'}
async function ucGuardar(){const e=UC;if(!e||e.busy)return;const g=id=>(document.getElementById(id)||{}).value||"";const p1=g("ucp1"),p2=g("ucp2");
 if(e.modo==="crear"){e.nombre=e.nombre.trim();e.email=e.email.trim();if(!e.nombre){e.err="Falta el nombre";ucPintar();return}if(e.nuevo&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.email)){e.err="Email inválido";ucPintar();return}if(e.nuevo&&!e.perfil){e.err="Elegí el perfil";ucPintar();return}}
 if(p1.length<6){e.err="La contraseña tiene que tener 6 caracteres o más";ucPintar();return}if(p1!==p2){e.err="Las dos contraseñas no son iguales";ucPintar();return}
 e.busy=true;e.err="";ucPintar();const r=await postJ("/api/usuarios_admin",{accion:e.modo,email:e.email,password:p1,nombre:e.nombre,perfil:e.perfil});e.busy=false;
 if(!r.ok){e.err=(r.j&&r.j.error)||"No se pudo guardar";ucPintar();const a=document.getElementById("ucp1");if(a)a.value=p1;const b=document.getElementById("ucp2");if(b)b.value=p2;return}
 USMSG=(e.modo==="clave"?"Clave cambiada: ":"Usuario creado: ")+(e.nombre||e.email)+". No se mandó ningún mail.";UC=null;document.getElementById("capa").innerHTML="";US=null;usCargar()}
function pDig(d){if(CPIN.length>=8)return;CPMSG="";CPIN+=d;pintar()}
function pBor(){CPIN=CPIN.slice(0,-1);CPMSG="";pintar()}
async function pEntrar(){if(CPIN.length<4||CBUSY)return;CBUSY=true;CPMSG="";pintar();const r=await adm("caja_abrir",{pin:CPIN});CBUSY=false;CPIN="";
 if(r.ok&&r.j&&r.j.ok){cGuardaTk(r.j.token);CJ=null;CMSG="";CERR="";pintar()}else{CPMSG=(r.j&&r.j.error)||"No se pudo desbloquear la caja.";pintar()}}

/* ===== Depósito (traído del tablero /tablero/deposito) ===== */
let DQ="",DRES=null,DMSG="",DERR="",DED={},DBUSY=null,DTM=0,DCARGA=false;
function pintarDep(m){let h='<h2>Depósito</h2><div class="sub">Buscá por nombre o código, controlá el stock o restá una unidad para fraccionar.</div>'+
 '<div class="dbus"><input id="dq" type="search" placeholder="Buscar producto, código o EAN…" autocomplete="off" enterkeyhint="search" value="'+esc(DQ)+'" oninput="DQ=this.value;clearTimeout(DTM);DTM=setTimeout(dBuscar,450)" onkeydown="if(event.key===&quot;Enter&quot;){clearTimeout(DTM);dBuscar()}"><button type="button" onclick="camAbrir(function(c){DQ=c;dBuscar()})">Cámara</button></div>'+
 ((DMSG||DERR)?'<div class="ok" style="margin-top:10px">'+esc(DERR||DMSG)+'</div>':'')+'<div id="dres"></div><p class="sub" style="text-align:center;margin-top:14px">Cada cambio de stock queda registrado con tu usuario.</p>';
 m.innerHTML=h;dPintarRes()}
function dPintarRes(){const d=document.getElementById("dres");if(!d)return;
 if(DCARGA){d.innerHTML='<p class="sub" style="margin-top:12px">Buscando…</p>';return}
 if(DRES===null){d.innerHTML='<p class="cvacio">Escribí un nombre o código, o usá la cámara.</p>';return}
 if(!DRES.length){d.innerHTML='<p class="cvacio">No hay productos activos para “'+esc(DQ)+'”.</p>';return}
 d.innerHTML=DRES.map(p=>{const v=DED[p.id]!==undefined?DED[p.id]:String(Number(p.s)||0);return '<article class="ecard dcard"><div class="dfila"><div class="dimg">'+(p.img?'<img src="'+esc(p.img)+'" alt="">':'📦')+'</div><div style="flex:1;min-width:0"><b>'+esc(p.n)+'</b><div class="sub">'+esc(p.ci||"sin código")+(p.ean?" · EAN "+esc(p.ean):"")+'</div><div style="margin-top:4px">Stock: <b>'+esc(Number(p.s)||0)+'</b>'+(Number(p.pr)>0?'<span class="sub" style="margin-left:12px">'+plata2(p.pr)+'</span>':'')+'</div></div></div>'+
 '<div class="dacc"><button type="button" class="dbt" '+(Number(p.s)<=0?"disabled":"")+' onclick="dPoner('+p.id+','+(Number(p.s)-1)+')">−</button><input class="dval" inputmode="decimal" value="'+esc(v)+'" oninput="DED['+p.id+']=this.value" onblur="dBlur('+p.id+')" onkeydown="if(event.key===&quot;Enter&quot;)this.blur()"><button type="button" class="dbt" onclick="dPoner('+p.id+','+(Number(p.s)+1)+')">+</button>'+
 (p.fr?'<button type="button" class="dfr" '+(DBUSY===p.id||Number(p.s)<1?"disabled":"")+' onclick="dFrac('+p.id+')">✂ '+(DBUSY===p.id?"Restando…":"Restar 1 para fraccionar")+'</button>':'')+'</div></article>'}).join("")}
async function dBuscar(){const q=DQ.trim();DMSG="";DERR="";if(!q){DRES=null;pintar();return}DCARGA=true;dPintarRes();const r=await adm("dep_buscar",{q:q});DCARGA=false;
 if(!r.ok){DRES=[];DERR=(r.j&&r.j.error)||"No se pudo buscar.";pintar();return}DRES=Array.isArray(r.j)?r.j:[];DED={};pintar();const i=document.getElementById("dq");if(i&&q===DQ){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
function dBlur(id){const b=DED[id];if(b===undefined)return;delete DED[id];const p=(DRES||[]).find(x=>x.id===id);const c=Number(String(b).replace(",","."));if(String(b).trim()===""||!isFinite(c)){DERR=p.n+": ingresá un número válido.";pintar();return}dPoner(id,c)}
async function dPoner(id,c){const p=(DRES||[]).find(x=>x.id===id);if(!p)return;if(!isFinite(c)||c<0){DERR=p.n+": el stock no puede ser negativo.";pintar();return}const ant=Number(p.s)||0;if(c===ant){pintar();return}
 p.s=c;DMSG="";DERR="";pintar();const r=await postJ("/api/contar",{id:id,cant:c});if(!r.ok){p.s=ant;DERR=p.n+": "+((r.j&&r.j.error)||"no se pudo guardar");pintar();return}DMSG=p.n+": "+ant+" → "+c;pintar()}
async function dFrac(id){const p=(DRES||[]).find(x=>x.id===id);if(!p)return;const s=Number(p.s)||0;if(!confirm("¿Restar 1 de \""+p.n+"\" para fraccionar?\n\nStock actual: "+s+". Va a quedar en "+(s-1)+"."))return;
 DBUSY=id;DMSG="";DERR="";pintar();const r=await adm("dep_fraccionar",{id:id});DBUSY=null;if(!r.ok){DERR=p.n+": "+((r.j&&r.j.error)||"no se pudo restar");pintar();return}p.s=r.j.s;DMSG=p.n+": "+s+" → "+r.j.s+" (1 unidad para fraccionar).";pintar()}

/* ===== Catálogo (traído de Vercel /panel/catalogo) ===== */
let KL="publico",KE="",KT="Todo para tu mascota, hasta la puerta de casa",KX="Alimento, juguetes, higiene y accesorios. Armá tu pedido y mandanoslo.",KC=null,KFL="",KFE="todos",KMSG="",KBUSY=false;
const kfh=d=>new Date(d).toLocaleString("es-AR",{dateStyle:"short",timeStyle:"short",hourCycle:"h23"});
async function kCargar(){const r=await adm("cat_lista",{});KC=r.ok&&Array.isArray(r.j)?r.j:[];if(vista==="catalogo")pintar()}
function pintarCat(m){if(KC===null){m.innerHTML='<p class="sub">Cargando…</p>';kCargar();return}
 const ahora=new Date(),fs=KC.filter(c=>{const venc=new Date(c.vence_en)<ahora;return (!KFL||c.lista===KFL)&&(KFE==="todos"||(KFE==="vigentes"&&!venc)||(KFE==="vencidos"&&venc)||(KFE==="abiertos"&&!!c.abierto_en)||(KFE==="sin_abrir"&&!c.abierto_en))});
 const O=(arr,cur,set)=>'<div class="opc">'+arr.map(x=>'<button type="button" class="'+(cur===x[0]?"sel":"")+'" onclick="'+set+'=&quot;'+x[0]+'&quot;;pintar()">'+x[1]+'</button>').join("")+'</div>';
 let h=volverA("vender","Tienda")+'<h2>Catálogo para enviar</h2>'+(KMSG?'<div class="ok" style="margin-top:10px">'+esc(KMSG)+'</div>':'')+
 '<section class="ecard" style="margin-top:14px"><label>Lista</label>'+O([["publico","Catálogo público"],["reventa","Catálogo reventa"]],KL,"KL")+
 '<label style="margin-top:10px">Para quién es (solo para vos, ayuda a reconocerlo)</label><input value="'+esc(KE)+'" oninput="KE=this.value" placeholder="Ej.: Lucía – veterinaria">'+
 '<label style="margin-top:10px">Título de la portada</label><input value="'+esc(KT)+'" oninput="KT=this.value">'+
 '<label style="margin-top:10px">Texto de la portada</label><textarea rows="2" oninput="KX=this.value">'+esc(KX)+'</textarea>'+
 '<button type="button" class="neg" style="width:100%;margin-top:12px;padding:12px" '+(KBUSY?"disabled":"")+' onclick="kCrear()">'+(KBUSY?"Creando…":"Crear y descargar catalogo.html")+'</button>'+
 '<p class="sub" style="margin-top:8px">Dura 24 horas y queda atado al primer dispositivo que lo abre. Los precios y productos se cargan en vivo al abrirlo. Cada pedido entra como pedido web pendiente.</p></section>'+
 '<section class="ecard" style="margin-top:14px"><div class="etit">Últimos catálogos ('+fs.length+(fs.length!==KC.length?" de "+KC.length:"")+')</div>'+
 '<div class="kfil"><span class="sub">Lista</span>'+O([["","Todas"],["publico","Público"],["reventa","Reventa"]],KFL,"KFL")+'<span class="sub">Estado</span>'+O([["todos","Todos"],["vigentes","Vigentes"],["vencidos","Vencidos"],["abiertos","Abiertos"],["sin_abrir","Sin abrir"]],KFE,"KFE")+'</div>';
 if(!KC.length)h+='<p class="sub">Todavía no creaste ninguno.</p>';else if(!fs.length)h+='<p class="sub">Ningún catálogo cumple el filtro.</p>';
 else h+='<div style="overflow:auto;margin-top:8px"><table><thead><tr><th></th><th>Lista</th><th>Para quién</th><th>Creado</th><th>Vence</th><th>Apertura</th><th style="text-align:right">Pedidos</th><th>Creado por</th></tr></thead><tbody>'+fs.map(c=>{const venc=new Date(c.vence_en)<ahora;return '<tr><td style="white-space:nowrap"><button type="button" onclick="kCopiar(&quot;'+esc(c.id)+'&quot;)">Copiar link</button> <a href="'+VERCEL+'/catalogo/'+esc(c.id)+'" target="_blank" rel="noopener noreferrer">Abrir</a></td><td>'+(c.lista==="publico"?"Público":"Reventa")+'</td><td>'+esc(c.etiqueta||"—")+'</td><td>'+kfh(c.creado_en)+'</td><td>'+(venc?'<span class="sub">Vencido</span>':kfh(c.vence_en))+'</td><td>'+(c.abierto_en?"Abierto":"Sin abrir")+'</td><td class="n">'+esc(c.pedidos)+'</td><td>'+esc(c.creado_por||"—")+'</td></tr>'}).join("")+'</tbody></table></div>';
 m.innerHTML=h+'</section>'}
async function kCrear(){KBUSY=true;KMSG="";pintar();const r=await adm("cat_crear",{lista:KL,etiqueta:KE,titulo:KT,texto:KX});KBUSY=false;
 if(!r.ok){KMSG=(r.j&&r.j.error)||"No se pudo crear";pintar();return}const url=VERCEL+"/catalogo/"+r.j.id,base="Catálogo "+KL+" creado. ";
 try{await navigator.clipboard.writeText(url);KMSG=base+"Link copiado: "+url+" · Vence el "+kfh(r.j.vence_en)+"."}catch(_){KMSG=base+"Link: "+url+" · Vence el "+kfh(r.j.vence_en)+"."}
 const a=document.createElement("a");a.href="/api/catalogo-html?id="+encodeURIComponent(r.j.id)+"&n="+encodeURIComponent("catalogo-"+KL+(KE?"-"+KE.replace(/[^\w-]+/g,"_"):""));document.body.appendChild(a);a.click();a.remove();KC=null;pintar()}
async function kCopiar(id){const url=VERCEL+"/catalogo/"+id;try{await navigator.clipboard.writeText(url);KMSG="Link copiado: "+url}catch(_){KMSG="Link: "+url}pintar()}

/* ===== Asistente (traído de Vercel /panel/asistente, sin el chat con IA) ===== */
let AD=null,AE=null,AC="",AERR="";
const anorm=t=>String(t==null?"":t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
function aPresQ(l){return l<1?Math.round(l*1000)+" cc":l===1?"1 litro":l+" litros"}
function aMargen(M,cat,fr,tipo,cant){const c=anorm(cat).replace(/s$/,""),rows=M.filter(x=>anorm(x[0]).replace(/s$/,"")===c);let r;
 if(fr){r=(cant?rows.find(x=>anorm(x[1])==="x"+Number(cant)):undefined)||(c==="quimico"&&cant?rows.find(x=>anorm(x[1])===aPresQ(Number(cant))):undefined)||rows.find(x=>anorm(x[1])===anorm(tipo))}else r=rows.find(x=>x[1]==="No");return r?Number(r[2]):null}
function aRevisar(M,p){const cat=p[0],tipo=p[1],cant=p[2]==null?null:Number(p[2]),padre=p[3],imp=Number(p[4])||0,costo=Number(p[5]),pub=Number(p[6]);if(!(pub>0)||!(costo>0))return false;
 const cci=Math.round(costo*(1+imp/100)*100)/100;if(pub<=cci)return true;const m=aMargen(M,cat,!!padre,tipo,cant);if(m==null)return false;const s=Math.ceil(Math.round(cci*(1+m/100)*1e6)/1e6/100)*100;return pub<s*0.95}
async function aCargar(){const r=await adm("asis",{});AD=r.ok?r.j:{error:(r.j&&r.j.error)||"No se pudo cargar"};if(vista==="asistente")pintar()}
function pintarAsis(m){if(!AD){m.innerHTML='<p class="sub">Cargando…</p>';aCargar();return}if(AD.error){m.innerHTML='<h2>Asistente del administrador</h2><div class="ok">'+esc(AD.error)+'</div>';return}
 const rev=(AD.prods||[]).filter(p=>aRevisar(AD.margenes||[],p)).length,bajo=AD.bajo||[];
 const T=[[rev,"productos con el precio por debajo del costo o del sugerido (subió el costo): revisar precio","/panel/productos?filtro=revisar"],[AD.costobajo,"productos con un comprobante o lista más barato que el costo actual: confirmar baja, oferta o error","/panel/productos?filtro=bajo"],[AD.lista,"productos con costo distinto al de la última lista del proveedor: controlar","/panel/productos?filtro=lista"],[AD.pedidos,"pedidos web pendientes de pago o gestión","/panel/pedidos"],[bajo.length,"productos en o bajo el stock mínimo","/panel/productos?filtro=stockbajo"],[AD.negativos,"productos con stock negativo (se vendió sin stock: revisar o ingresar mercadería)","/panel/productos?filtro=negativo"],[AD.propuestas,"propuestas de compra por revisar","/panel/propuestas"],[AD.sincosto,"productos activos con precio de referencia (falta cargar costo real)","/panel/productos"],[AD.ofvenc,"ofertas vencidas todavía activas","/panel/ofertas"],[AD.inactivos,"productos inactivos por revisar y activar","/panel/productos"]].filter(x=>Number(x[0])>0);
 let h='<h2>Asistente del administrador</h2><section class="ecard" style="margin-top:14px"><div class="etit">Escanear un código</div><div class="dbus" style="margin-top:0"><input id="aq" placeholder="Código de barras o código interno" value="'+esc(AC)+'" oninput="AC=this.value" onkeydown="if(event.key===&quot;Enter&quot;)aBuscar(AC)"><button type="button" onclick="aBuscar(AC)">Buscar</button><button type="button" onclick="camAbrir(function(c){AC=c;aBuscar(c)})">Cámara</button></div>'+
 (AERR?'<p><b>'+esc(AERR)+'</b></p>':'')+(AE?(AE.n?'<div class="aesc"><b>'+esc(AE.n)+'</b><div class="sub">Código '+esc(AE.ci||AE.c)+(AE.e&&AE.e!=="ACTIVO"?" · "+esc(AE.e):"")+'</div><div>Precio: <b>'+(AE.pr!=null?plata2(AE.pr):"sin precio")+'</b> · Stock: <b>'+esc(Number(AE.s)||0)+'</b></div></div>':'<p class="sub">Ningún producto con el código '+esc(AE.c)+'.</p>'):'')+'</section>';
 h+=T.length?'<div class="alis">'+T.map(x=>'<a href="'+VERCEL+x[2]+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></a>').join("")+'</div><p class="sub">Cada aviso abre su pantalla en Vercel.</p>':'<p class="sub" style="margin-top:14px">Todo al día, no hay pendientes.</p>';
 if(bajo.length)h+='<section class="ecard" style="margin-top:14px"><div class="etit">Stock bajo</div>'+bajo.slice(0,15).map(p=>'<div>'+esc(p.n)+': '+esc(Number(p.s))+' (mín. '+esc(Number(p.m))+')</div>').join("")+'</section>';
 m.innerHTML=h}
async function aBuscar(c){c=String(c||"").trim();AERR="";AE=null;if(!/^[A-Za-z0-9._-]{1,50}$/.test(c)){AERR="El código tiene caracteres no válidos.";pintar();return}const r=await adm("escaner",{c:c});if(!r.ok){AERR=(r.j&&r.j.error)||"No se pudo buscar el producto.";pintar();return}AE=r.j;pintar()}

/* ===== Clientes (registro de Ly: nombre, teléfono, dirección, público o reventa, y sus compras) ===== */
let KLS=null,KLQ="",KLED=null,KLMSG="",KLCOMP=null,VCLI=null,CLIPK=false,CLQ="";
const puedeCli=()=>puede("clientes");
async function klCargar(){const [r,p]=await Promise.all([adm("cli_lista",{q:""}),adm("cli_pendientes",{})]);KLS=r.ok&&Array.isArray(r.j)?r.j:[];KLPEN=p.ok&&Array.isArray(p.j)?p.j:[];if(vista==="clientes")pintar();else if(vista==="vender"&&CLIPK)pintarCapa()}
function klFiltra(q){const ws=vnorm(q).split(" ").filter(Boolean);return (KLS||[]).filter(c=>ws.every(w=>vnorm(c.n+" "+(c.t||"")+" "+(c.d||"")).indexOf(w)>=0))}
/* CRM v1 (pedido de Ly 20/12): WhatsApp por wa.me con texto precargado, invitaciones y último contacto. Sin API ni envío automático. */
let KLF="todos";
function telWa(t){let d=String(t||"").replace(/\D/g,"");if(!d)return null;
 if(d.length===13&&d.indexOf("549")===0)return d;
 if(d.indexOf("54")===0&&d.length>=12){d=d.slice(2);if(d.charAt(0)==="9"&&d.length===11)d=d.slice(1)}
 if(d.charAt(0)==="0")d=d.slice(1);
 if(d.length===12){for(const a of [2,3,4]){if(d.substr(a,2)==="15"){d=d.slice(0,a)+d.slice(a+2);break}}}
 return d.length===10?"549"+d:null}
const KLGEN=["cliente","clientes","consumidor","final","prueba","test","sin","nombre","nn","s/n","x","-","."];
function klNombre(c){const p=String(c.n||"").trim().split(/\s+/)[0]||"";const k=p.toLowerCase();
 if(!p||KLGEN.indexOf(k)>=0||/[0-9@]/.test(p)||p.length<2)return "";return p.charAt(0).toUpperCase()+p.slice(1).toLowerCase()}
/* Ventana de Invitar (pedido de Ly 20/12): opciones según la lista del cliente, nombre editable, producto cuando hace falta y vista previa. */
const KLMSJ={promo_rev:["Promo reventa",1],novedades:["Novedades",1],pedido:["Pedido",0],redes:["Seguir redes",0],promo:["Promo",1],mascota:["Registrar mascota",0]};
const klOpciones=c=>c.l==="reventa"?["promo_rev","novedades","pedido"]:["redes","promo","mascota"];
function klTexto(tipo,nom,prod){nom=String(nom||"").trim();prod=String(prod||"").trim();const h=nom?"Hola "+nom+",":"Hola,";const yo=' soy de De Todo "un poquito".';
 if(tipo==="promo_rev")return h+yo+" Esta semana hay promo para reventa en "+prod+". ¿Querés que te pase precio y condiciones?";
 if(tipo==="novedades")return h+yo+" Entró mercadería nueva para reventa: "+prod+". ¿Querés que te pase la lista?";
 if(tipo==="pedido")return h+yo+" ¿Necesitás reponer algo esta semana? Pasame tu pedido y te lo preparo.";
 if(tipo==="redes")return h+yo+" Seguinos en Facebook e Instagram para ver promos y novedades del local.";
 if(tipo==="promo")return h+yo+" Tenemos una promo en "+prod+". ¿Querés que te pase el precio?";
 return h+yo+" ¿Querés registrar a tu mascota? Pasame nombre, si es perro o gato y cumpleaños aproximado."}
let KLINV=null;
function klInvAbrir(id){const c=(KLS||[]).find(x=>x.id===id);if(!c||!telWa(c.t)||!klAct(c))return;KLINV={id:id,tipo:klOpciones(c)[0],nom:klNombre(c),prod:""};klInvPintar()}
function klInvListo(){const k=KLINV;return !!k&&(!KLMSJ[k.tipo][1]||String(k.prod).trim()!=="")}
function klInvPintar(){const k=KLINV;if(!k)return;const c=(KLS||[]).find(x=>x.id===k.id);if(!c)return;const pide=KLMSJ[k.tipo][1];
 document.getElementById("capa").innerHTML='<div class="cmod" onclick="if(event.target===this)klInvCerrar()"><div class="ecard klinv"><b class="klinvt">Invitar a '+esc(c.n)+'</b><div class="sub">Cliente de '+(c.l==="reventa"?"reventa":"público")+' · Elegí el mensaje</div>'+
  '<div class="klinvop">'+klOpciones(c).map(t=>'<button type="button" class="'+(k.tipo===t?"sel":"")+'" onclick="KLINV.tipo=&quot;'+t+'&quot;;klInvPintar()">'+KLMSJ[t][0]+'</button>').join("")+'</div>'+
  '<label>Nombre</label><input id="klin" value="'+esc(k.nom)+'" oninput="KLINV.nom=this.value;klInvVista()" maxlength="40">'+
  (pide?'<label>Producto</label><input id="klip" value="'+esc(k.prod)+'" oninput="KLINV.prod=this.value;klInvVista()" maxlength="80" placeholder="Ej.: Dog Chow 21 kg">':'')+
  '<label>Vista previa</label><div class="klprev" id="klprev"></div>'+
  '<div class="klinvb"><button type="button" onclick="klInvCerrar()">Cancelar</button><button type="button" class="neg" id="klwab" onclick="klInvEnviar()">Abrir WhatsApp</button></div></div></div>';klInvVista()}
function klInvVista(){const k=KLINV;if(!k)return;const p=document.getElementById("klprev");if(p)p.textContent=klTexto(k.tipo,k.nom,KLMSJ[k.tipo][1]?(String(k.prod).trim()||"…"):"");const b=document.getElementById("klwab");if(b)b.disabled=!klInvListo()}
function klInvCerrar(){KLINV=null;klMenuCerrar()}
function klInvEnviar(){const k=KLINV;if(!k||!klInvListo())return;const c=(KLS||[]).find(x=>x.id===k.id);const txt=klTexto(k.tipo,k.nom,k.prod);const tipo=k.tipo;klInvCerrar();if(!c||!klAbrirWa(c,txt))return;klPendPoner(c,tipo)}
function klPend(c){if(!telWa(c.t))return false;if(!c.uc)return true;return Date.now()-fUTC(c.uc).getTime()>30*864e5}
function klUc(c){if(!c.uc)return "Nunca";return fUTC(c.uc).toLocaleDateString("es-AR",{timeZone:"America/Argentina/Buenos_Aires",day:"2-digit",month:"2-digit"})}
const klAct=c=>c.ac!==false;
function klDesTxt(c){return '<span class="kldes">Desactivado'+(c.da?" "+klUc({uc:c.da}):"")+'</span>'}
function klBotones(c){const ok=!!telWa(c.t)&&klAct(c);
 return '<div class="opc klac"><button type="button" class="neg kwa"'+(ok?'':' disabled')+' onclick="klWa('+c.id+')">WhatsApp</button><button type="button" class="kinv"'+(ok?'':' disabled')+' onclick="klInvAbrir('+c.id+')">Invitar</button>'+(klAct(c)?'':'<button type="button" onclick="klActivar('+c.id+',true)">Reactivar</button>')+'<button type="button" aria-label="Más opciones" onclick="klMenu('+c.id+',&quot;mas&quot;)">···</button></div>'}
function pintarClientes(m){if(KLS===null){m.innerHTML='<p class="sub">Cargando clientes…</p>';klCargar();return}
 m.innerHTML=volverA("vender","Tienda")+'<div class="cbar"><div><h2>Clientes</h2><div class="sub">CRM: WhatsApp, invitaciones y último contacto.</div></div><button type="button" class="neg" onclick="klEditar(0)">+ Nuevo cliente</button></div>'+(KLMSG?'<div class="ok">'+esc(KLMSG)+'</div>':'')+
 '<input id="klq" type="search" placeholder="Buscar por nombre, teléfono o dirección…" value="'+esc(KLQ)+'" oninput="KLQ=this.value;klLista()"><div class="opc" id="klf" style="margin-top:10px"></div><div id="klav"></div><div id="kll"></div>';klLista();if(KLED)klForm();if(KLCOMP)klCompras()}
function klLista(){const d=document.getElementById("kll");if(!d)return;klAviso();
 const f=document.getElementById("klf");if(f)f.innerHTML=[["todos","Todos"],["pend","Para contactar"],["sintel","Sin teléfono"],["des","Desactivados"]].map(x=>'<button type="button" class="'+(KLF===x[0]?"sel":"")+'" onclick="KLF=&quot;'+x[0]+'&quot;;klLista()">'+x[1]+'</button>').join("");
 const cs=klFiltra(KLQ).filter(c=>KLF==="des"?!klAct(c):klAct(c)&&(KLF==="pend"?klPend(c):KLF==="sintel"?!telWa(c.t):true));
 if(!cs.length){d.innerHTML='<p class="cvacio">'+(!KLS.length?"Todavía no hay clientes cargados.":KLF==="pend"?"No hay clientes para contactar.":KLF==="sintel"?"Todos los clientes tienen teléfono válido.":KLF==="des"?"No hay clientes desactivados.":"Ningún cliente coincide con la búsqueda.")+'</p>';return}
 const lis=c=>c.l==="reventa"?"Reventa":"Público",comp=c=>esc(c.k)+(Number(c.tot)>0?'<div class="sub">'+pesos(c.tot)+'</div>':'');
 d.innerHTML='<div class="kltab" style="overflow:auto;margin-top:10px"><table><thead><tr><th>Cliente</th><th>Teléfono</th><th>Lista</th><th style="text-align:right">Compras</th><th>Última compra</th><th>Último contacto</th><th>Acciones</th></tr></thead><tbody>'+
  cs.map(c=>'<tr'+(klAct(c)?'':' class="klgris"')+'><td><b>'+esc(c.n)+'</b>'+(klAct(c)?'':' '+klDesTxt(c))+'</td><td>'+esc(c.t||"—")+'</td><td>'+lis(c)+'</td><td class="n">'+comp(c)+'</td><td>'+(c.u?fAR(c.u):"—")+'</td><td>'+klUc(c)+'</td><td style="white-space:nowrap">'+klBotones(c)+'</td></tr>').join("")+'</tbody></table></div>'+
  '<div class="klcards">'+cs.map(c=>'<article class="ecard klcard'+(klAct(c)?'':' klgris')+'"><div class="cfila"><b>'+esc(c.n)+'</b>'+(klAct(c)?'':klDesTxt(c))+'<span class="sub">'+lis(c)+'</span></div><div class="sub">'+esc(c.t||"Sin teléfono")+'</div><div class="klds"><span>Compras: <b>'+esc(c.k)+'</b>'+(Number(c.tot)>0?' · '+pesos(c.tot):'')+'</span><span>Última compra: '+(c.u?fAR(c.u):"—")+'</span><span>Último contacto: '+klUc(c)+'</span></div>'+klBotones(c)+'</article>').join("")+'</div>'}
let KLMN=null;
function klMenu(id,tipo){const c=(KLS||[]).find(x=>x.id===id);if(!c)return;if(tipo==="inv")return klInvAbrir(id);KLMN={id,tipo};
 const op=[["Editar","klMenuCerrar();klEditar("+id+")"],["Compras","klMenuCerrar();klVerCompras("+id+")"]].concat(klAct(c)?[["Marcar contactado hoy","klMarcarHoy("+id+")"],["Borrar último contacto","klBorrarUc("+id+")",!c.uc],["Desactivar cliente","klDesPedir("+id+")"]]:[]);
 document.getElementById("capa").innerHTML='<div class="cmod" onclick="if(event.target===this)klMenuCerrar()"><div class="ecard klmenu"><b>'+esc(c.n)+'</b><div class="sub" style="margin-bottom:8px">'+(tipo==="inv"?"Invitar por WhatsApp":"Opciones")+'</div>'+
  op.map(o=>'<button type="button"'+(o[2]?' disabled':'')+' onclick="'+o[1]+'">'+o[0]+'</button>').join("")+'<button type="button" class="klcan" onclick="klMenuCerrar()">Cancelar</button></div></div>'}
function klMenuCerrar(){KLMN=null;const c=document.getElementById("capa");if(c)c.innerHTML=""}
function klAbrirWa(c,texto){const n=telWa(c.t);if(!n)return false;window.open("https://wa.me/"+n+(texto?"?text="+encodeURIComponent(texto):""),"_blank","noopener");return true}
function klWa(id){const c=(KLS||[]).find(x=>x.id===id);if(!c||!klAbrirWa(c,""))return;klPendPoner(c,"whatsapp")}
/* Corrección de Ly 20/12 (2): el aviso pendiente va en el servidor. Tocar WhatsApp o Invitar crea o actualiza un pendiente en la base
   (cliente, hora del toque, tipo y usuario), uno por cliente. Cualquier tablet lo ve al abrir Clientes y al volver a la pantalla.
   Sí: último contacto = hora del toque. No: se borra sin marcar. A las 24 horas vence solo. */
let KLPEN=[];
async function klPendCargar(){const r=await adm("cli_pendientes",{});KLPEN=r.ok&&Array.isArray(r.j)?r.j:[];if(vista==="clientes")klAviso()}
async function klPendPoner(c,tipo){await adm("cli_pend_poner",{id:c.id,tipo:tipo});await klPendCargar()}
function klHora(at){const d=fUTC(at),o={timeZone:"America/Argentina/Buenos_Aires"};const h=d.toLocaleTimeString("es-AR",Object.assign({hour:"2-digit",minute:"2-digit",hourCycle:"h23"},o));
 const dia=x=>x.toLocaleDateString("es-AR",Object.assign({day:"2-digit",month:"2-digit"},o));return dia(d)===dia(new Date())?h:h+" del "+dia(d)}
function klAviso(){const a=document.getElementById("klav");if(!a)return;if(!KLPEN.length){a.innerHTML="";return}
 a.innerHTML=KLPEN.filter(p=>{const c=(KLS||[]).find(x=>x.id===p.id);return !c||klAct(c)}).map(p=>{const c=(KLS||[]).find(x=>x.id===p.id);return '<div class="ecard klaviso"><div><b>¿Se mandó el mensaje a '+esc(c?c.n:p.n)+'?</b><div class="sub">Lo tocó '+esc(p.u||"alguien")+' a las '+esc(klHora(p.at))+'.</div></div><div class="opc"><button type="button" class="neg" onclick="klAvisoResp('+p.id+',true)">Sí, marcar contactado</button><button type="button" onclick="klAvisoResp('+p.id+',false)">No</button></div></div>'}).join("")}
async function klAvisoResp(id,si){const r=await adm("cli_pend_resp",{id:id,si:si});KLPEN=KLPEN.filter(p=>p.id!==id);const c=(KLS||[]).find(x=>x.id===id);
 if(r.ok&&r.j){if(c)c.uc=r.j.uc||null;KLMSG=r.j.vencido?"El aviso ya había vencido o lo respondieron en otra tablet.":si&&c?"Contactado: "+c.n:""}else KLMSG="No se pudo guardar la respuesta.";
 if(vista==="clientes")pintar();klPendCargar()}
async function klMarcarHoy(id){const c=(KLS||[]).find(x=>x.id===id);klMenuCerrar();if(!c)return;await klContacto(c)}
let KLT=0;
function klRefrescar(){if(vista!=="clientes"||KLS===null||Date.now()-KLT<1500)return;KLT=Date.now();klCargar()}
if(typeof document.addEventListener==="function")document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")klRefrescar()});
if(typeof window.addEventListener==="function")window.addEventListener("focus",klRefrescar);
async function klContacto(c){const r=await adm("cli_contacto",{id:c.id,borrar:false});const ok=!!(r.ok&&r.j);if(ok){c.uc=r.j.uc;KLMSG="Contactado hoy: "+c.n}else KLMSG="No se guardó el último contacto de "+c.n+".";if(vista==="clientes")pintar();return ok}
async function klBorrarUc(id){const c=(KLS||[]).find(x=>x.id===id);klMenuCerrar();if(!c||!c.uc)return;const r=await adm("cli_contacto",{id:id,borrar:true});
 if(r.ok){c.uc=null;KLMSG="Último contacto borrado: "+c.n}else KLMSG="No se pudo borrar el último contacto.";if(vista==="clientes")pintar()}
function klEditar(id){const c=id?(KLS||[]).find(x=>x.id===id):null;KLED={id:c?c.id:null,n:c?c.n:"",t:c?c.t||"":"",d:c?c.d||"":"",l:c?c.l||"publico":"publico",err:""};klForm()}
function klForm(){const c=document.getElementById("capa");if(!c||!KLED)return;const e=KLED;
 c.innerHTML='<div class="cmod"><div class="ecard"><b>'+(e.id?"Editar cliente":"Nuevo cliente")+'</b>'+
 '<label style="margin-top:10px">Nombre</label><input value="'+esc(e.n)+'" oninput="KLED.n=this.value" maxlength="120">'+
 '<label style="margin-top:8px">Teléfono</label><input inputmode="tel" value="'+esc(e.t)+'" oninput="KLED.t=this.value" maxlength="40">'+
 '<label style="margin-top:8px">Dirección</label><input value="'+esc(e.d)+'" oninput="KLED.d=this.value" maxlength="200">'+
 '<label style="margin-top:8px">Lista</label><div class="opc">'+[["publico","Público"],["reventa","Reventa"]].map(t=>'<button type="button" class="'+(e.l===t[0]?"sel":"")+'" onclick="KLED.l=&quot;'+t[0]+'&quot;;klForm()">'+t[1]+'</button>').join("")+'</div>'+
 (e.err?'<p><b>'+esc(e.err)+'</b></p>':'')+'<div class="opc" style="justify-content:flex-end;margin-top:12px"><button type="button" onclick="klCerrar()">Cancelar</button><button type="button" class="neg" onclick="klGuardar()">Guardar</button></div></div></div>'}
function klCerrar(){KLED=null;KLCOMP=null;const c=document.getElementById("capa");if(c)c.innerHTML="";if(vista==="vender")pintarCapa()}
async function klGuardar(){const e=KLED;if(!e.n.trim()){e.err="Falta el nombre del cliente.";klForm();return}
 const r=await adm("cli_guardar",{id:e.id,nombre:e.n,tel:e.t,dir:e.d,lista:e.l});if(!r.ok){e.err=(r.j&&r.j.error)||"No se pudo guardar.";klForm();return}
 const nuevo={id:r.j.id,n:e.n.trim(),t:e.t.trim(),d:e.d.trim(),l:e.l};KLMSG=(e.id?"Cliente actualizado: ":"Cliente guardado: ")+nuevo.n;const desdeVenta=vista==="vender";KLED=null;KLS=null;
 if(desdeVenta){vCliElegirObj(nuevo);klCargar();return}klCerrar();pintar()}
async function klVerCompras(id){const c=(KLS||[]).find(x=>x.id===id);KLCOMP={c:c,v:null};klCompras();const r=await adm("cli_compras",{id:id});if(!KLCOMP)return;KLCOMP.v=r.ok&&Array.isArray(r.j)?r.j:[];klCompras()}
function klCompras(){const c=document.getElementById("capa");if(!c||!KLCOMP)return;const k=KLCOMP;
 c.innerHTML='<div class="cmod" onclick="if(event.target===this)klCerrar()"><div class="ecard" style="max-width:560px;max-height:88vh;overflow:auto"><div class="cfila"><b>Compras de '+esc(k.c?k.c.n:"")+'</b><button type="button" onclick="klCerrar()">Cerrar</button></div>'+
 (k.v===null?'<p class="sub">Cargando…</p>':!k.v.length?'<p class="cvacio">Todavía no tiene compras registradas.</p>':k.v.map(v=>'<div class="esb"><div class="cfila"><b>#'+v.id+' · '+fAR(v.fecha)+'</b><b>'+pesos(v.total)+'</b></div><div class="sub">'+(v.canal==="WEB"?"Pedido web":"Mostrador")+' · '+esc(TEST[v.estado]||v.estado)+'</div><div>'+(v.items||[]).map(i=>esc(Number(i.cant))+' × '+esc(i.nombre)).join("<br>")+'</div></div>').join(""))+'</div></div>'}
function vCliAbrir(){CLIPK=true;CLQ="";if(KLS===null)klCargar();pintarCapa();const i=document.getElementById("vclq");if(i)i.focus()}
function vCliLista(){const d=document.getElementById("vcll");if(!d)return;if(KLS===null){d.innerHTML='<p class="sub">Cargando…</p>';return}const cs=klFiltra(CLQ).filter(klAct).slice(0,30);
 d.innerHTML='<button type="button" class="vcli" onclick="vCliElegir(0)">Consumidor final</button>'+cs.map(c=>'<button type="button" class="vcli" onclick="vCliElegir('+c.id+')"><b>'+esc(c.n)+'</b><span class="sub">'+esc([c.t,c.l==="reventa"?"Reventa":"Público"].filter(Boolean).join(" · "))+'</span></button>').join("")+'<button type="button" class="vcli" onclick="klEditar(0)">+ Nuevo cliente</button>'}
function vCliElegir(id){if(!id){VCLI=null;CLIPK=false;pintarCapa();return}const c=(KLS||[]).find(x=>x.id===id);if(c&&klAct(c))vCliElegirObj(c)}
function vCliElegirObj(c){VCLI={id:c.id,n:c.n,t:c.t||"",d:c.d||"",l:c.l};CLIPK=false;KLED=null;vtipo=c.l==="reventa"&&conReventa()?"reventa":"publico";pintarGrid();pintarCapa()}
function htmlCli(){if(!puedeCli())return "";if(CLIPK)return '<label>Cliente</label><input id="vclq" type="search" placeholder="Buscar cliente…" value="'+esc(CLQ)+'" oninput="CLQ=this.value;vCliLista()"><div id="vcll" class="vcll"></div><button type="button" style="margin-top:6px" onclick="CLIPK=false;pintarCapa()">Cerrar</button><div style="height:12px"></div>';
 return '<label>Cliente</label><div class="opc" style="margin-bottom:12px"><button type="button" class="sel">'+esc(VCLI?VCLI.n:"Consumidor final")+'</button><button type="button" onclick="vCliAbrir()">Cambiar</button></div>'}

/* ===== Facturar: igual que /tablero/facturar (Ly 19/12) =====
   Facturación ARCA del módulo fiscal (Apps Script, Mercado Pago y Clover) al lado de la caja del Mostrador.
   El cuadro de facturación no se vuelve a cargar cuando cambia la caja. */
const FACT_URL="https://script.google.com/macros/s/AKfycbxCVw6koUZMclow47gXbzeTPWBYlHaHmK6AApmTW1fFOdxpis9AbKfeWDmVlKcyq-hV/exec?vista=facturab";
let FCLADO="facturar";
function pintarFact(m){let cj=document.getElementById("fccaja");
 if(!cj||!document.getElementById("fcfr")){
  m.innerHTML=volverA("mostrador","Mostrador")+'<h2>Facturar</h2><div class="opc fcnav"><button type="button" id="fcb1" onclick="fcLado(&quot;facturar&quot;)">Facturar</button><button type="button" id="fcb2" onclick="fcLado(&quot;mostrador&quot;)">Mostrador</button></div>'+
   '<div class="fcg" id="fcg"><section class="fcf"><div class="fch" id="fch"></div>'+
   '<iframe id="fcfr" class="fcfr" src="'+fcUrl()+'" title="Facturación ARCA"></iframe>'+
   '<p class="sub" style="text-align:center;margin-top:6px">Emisión en ARCA desde el módulo fiscal · sin PDF ni adjunto si PAGOS_SIN_PDF está activo.</p></section>'+
   '<section class="fcc" id="fccaja"></section></div>';
  cj=document.getElementById("fccaja")}
 fcMarcar();fcCab();pintarCaja(cj)}
/* Factura A (Ly 21/12): mismo Apps Script, vista facturaa. Botón Facturar A dentro de Facturar. */
const FACTA_URL=FACT_URL.replace("vista=facturab","vista=facturaa");let FCTIPO="b";
function fcUrl(){return FCTIPO==="a"?FACTA_URL:FACT_URL}
function fcCab(){const c=document.getElementById("fch");if(!c)return;
 c.innerHTML=FCTIPO==="a"?'<b>Factura A</b><div class="opc"><button type="button" onclick="fcRecargar()">Recargar</button><button type="button" onclick="fcTipo(&quot;b&quot;)">Volver a Factura B</button></div>'
 :'<b>Factura B · Pagos</b><div class="opc"><button type="button" onclick="fcBajar(&quot;mp&quot;)">Mercado Pago</button><button type="button" onclick="fcBajar(&quot;clover&quot;)">Clover</button><button type="button" onclick="fcRecargar()">Recargar</button><button type="button" class="tbtn1" onclick="fcTipo(&quot;a&quot;)">Facturar A</button></div>'}
function fcTipo(t){FCTIPO=t;fcCab();const fr=document.getElementById("fcfr");if(fr)fr.src=fcUrl()}
function fcMarcar(){const g=document.getElementById("fcg");if(g)g.setAttribute("data-lado",FCLADO);const a=document.getElementById("fcb1"),b=document.getElementById("fcb2");if(a)a.className=FCLADO==="facturar"?"sel":"";if(b)b.className=FCLADO==="mostrador"?"sel":""}
function fcLado(l){FCLADO=l;fcMarcar()}
function fcBajar(acc){const fr=document.getElementById("fcfr");const w=fr&&fr.contentWindow;if(!w)return;const msg={dtup:"bajar",accion:acc};
 const env=(x,n)=>{if(n>4)return;try{x.postMessage(msg,"*")}catch(_){}try{for(let i=0;i<x.frames.length;i++)env(x.frames[i],n+1)}catch(_){}};env(w,0)}
function fcRecargar(){const fr=document.getElementById("fcfr");if(fr)fr.src=fcUrl()}

/* Desactivar clientes (pedido de Ly 20/12): no se borra nada. Desactivado = solo en el filtro Desactivados, en gris, sin WhatsApp ni Invitar, y no se ofrece para vender. */
function klDesPedir(id){const c=(KLS||[]).find(x=>x.id===id);if(!c)return;
 document.getElementById("capa").innerHTML='<div class="cmod" onclick="if(event.target===this)klMenuCerrar()"><div class="ecard klmenu"><b>¿Desactivar a '+esc(c.n)+'?</b><div class="sub">No va a aparecer en Todos ni para vender. Podés reactivarlo desde Desactivados.</div><div class="opc" style="justify-content:flex-end;margin-top:12px"><button type="button" onclick="klMenuCerrar()">Cancelar</button><button type="button" class="neg" onclick="klActivar('+id+',false)">Desactivar</button></div></div></div>'}
async function klActivar(id,act){const c=(KLS||[]).find(x=>x.id===id);klMenuCerrar();if(!c)return;const r=await adm("cli_activar",{id:id,activo:act});
 if(r.ok&&r.j){c.ac=!!r.j.ac;c.da=r.j.da||null;KLMSG=(act?"Cliente reactivado: ":"Cliente desactivado: ")+c.n;if(!act){KLPEN=KLPEN.filter(p=>p.id!==id);if(VCLI&&VCLI.id===id)VCLI=null}}else KLMSG=(r.j&&r.j.error)||"No se pudo guardar.";
 if(vista==="clientes")pintar()}

