/* Notas privadas (Ly 22/12): hoja que solo ven Ly (absoluta) y Sole (familia). Mismo estilo que Notas. */
let PRN=null,PRE=null,PRQ="",PRF="todas",PRC=null,PRSIG="amarillo",PRMSG="",PRERR="",PRORIG="";
async function prCargar(){const r=await adm("priv_lista",{});if(r.ok&&r.j){PRN=r.j.notas||[];PRSIG=r.j.sig||"amarillo";PRERR=""}else{PRN=[];PRERR=(r.j&&r.j.error)||"No se pudieron traer las notas"}if(vista==="privadas")pintar()}
function prToast(t){PRMSG=t;const k=Date.now();prToast.k=k;if(vista==="privadas")pintar();setTimeout(()=>{if(prToast.k===k){PRMSG="";if(vista==="privadas")pintar()}},3000)}
function prFiltradas(){const ws=vnorm(PRQ).split(" ").filter(Boolean);
 return PRN.filter(n=>(PRF==="todas"||(PRF==="hechas"&&n.hecha))&&(PRC===null||ntColK(n)===PRC)&&ws.every(w=>vnorm(n.nombre+" "+n.contenido).indexOf(w)>=0))
  .map((n,i)=>[n,i]).sort((x,y)=>((x[0].hecha?1:0)-(y[0].hecha?1:0))||(x[1]-y[1])).map(x=>x[0])}
function pintarPrivadas(m){
 if(!PRN){m.innerHTML='<h2>Notas privadas</h2><p class="sub">Cargando…</p>';prCargar();return}
 m.innerHTML='<div class="nts">'+(PRMSG?'<div class="ok ntok">'+esc(PRMSG)+'</div>':'')+(PRERR?'<div class="ok">'+esc(PRERR)+'</div>':'')+
  '<div class="cbar"><div><h2>Notas privadas</h2><p class="sub">Solo las ven Ly y Sole.</p></div><div class="tbtns"><button type="button" onclick="prNueva()">Nueva</button></div></div>'+
  '<input id="prq" type="search" class="ntq2" placeholder="Buscar por nombre o contenido" value="'+esc(PRQ)+'" oninput="PRQ=this.value;prLista()">'+
  '<div class="ntchips">'+ntChip(PRF==="todas","prFiltro(&quot;todas&quot;)","Todas",PRN.length)+ntChip(PRF==="hechas","prFiltro(&quot;hechas&quot;)","Hechas",PRN.filter(n=>n.hecha).length)+'</div>'+
  '<div class="ntchips">'+ntChip(PRC===null,"prColor(null)","Todos",null)+[""].concat(NTROT).map(k=>ntChip(PRC===k,"prColor(&quot;"+k+"&quot;)",ntCol(k)[0],null,ntCol(k))).join("")+'</div>'+
  '<div id="prls" class="ntgrid">'+prListaHtml(prFiltradas())+'</div></div>';
 if(PRE)prModal()}
function prFiltro(f){PRF=f;pintar()}
function prColor(k){PRC=k;pintar()}
function prListaHtml(ls){
 if(!PRN.length)return '<div class="ntvacio"><p>No hay notas</p><button type="button" class="neg" onclick="prNueva()">Nueva</button></div>';
 if(!ls.length)return '<div class="ntvacio"><p>Ninguna nota coincide.</p></div>';
 return ls.map(n=>{const c=ntCol(ntColK(n));
  return '<article class="ntk'+(n.hecha?" hecha":"")+'" tabindex="0" style="background:'+c[1]+';border-color:'+c[2]+'" onclick="prAbrir('+n.id+')">'+ntPin+
  '<div class="ntkt"><button type="button" class="ntcaja" title="'+(n.hecha?"Desmarcar":"Marcar hecha")+'" aria-label="'+(n.hecha?"Desmarcar":"Marcar hecha")+'" onclick="event.stopPropagation();prHecha('+n.id+')">'+(n.hecha?"✓":"")+'</button><button type="button" class="nttacho" title="Eliminar" aria-label="Eliminar" onclick="event.stopPropagation();prBorrar('+n.id+')">'+ntTacho+'</button></div>'+
  '<h3>'+esc(n.nombre)+'</h3>'+(String(n.contenido||"").trim()?'<div class="ntkc">'+esc(String(n.contenido).trim())+'</div>':'')+
  '<div class="ntked">Editada '+esc(ntEdit(n.editada))+(n.por?' · '+esc(n.por):'')+'</div></article>'}).join("")}
function prLista(){const e=document.getElementById("prls");if(e)e.innerHTML=prListaHtml(prFiltradas())}
const prFirma=e=>JSON.stringify([e.nombre,e.contenido,e.color]);
function prBorrador(n){return {id:n?n.id:null,nombre:n?n.nombre:"",contenido:n?n.contenido:"",color:n?ntColK(n):PRSIG,err:""}}
function prNueva(){PRE=prBorrador(null);PRORIG=prFirma(PRE);prModal();setTimeout(()=>{const i=document.getElementById("prnom");if(i)i.focus()},30)}
function prAbrir(id){const n=(PRN||[]).find(x=>x.id===id);if(!n)return;PRE=prBorrador(n);PRORIG=prFirma(PRE);prModal()}
function prCerrar(){if(PRE&&prFirma(PRE)!==PRORIG&&!confirm("Salir sin guardar?"))return;PRE=null;document.getElementById("capa").innerHTML=""}
function prColFila(e){return '<div class="ntcolf"><span class="sub">Color</span>'+[""].concat(NTROT).map(k=>{const c=ntCol(k),sel=(e.color||"")===k;return '<button type="button" class="'+(sel?"sel":"")+'" style="background:'+c[1]+';border-color:'+(sel?"#111113":c[2])+'" onclick="PRE.color=&quot;'+k+'&quot;;prModal()">'+esc(c[0])+'</button>'}).join("")+'</div>'}
function prModal(){const e=PRE;if(!e)return;
 document.getElementById("capa").innerHTML='<div class="cmod ntfondo"><div class="ecard ntmod"><div class="nthead"><span class="ntch">Nota privada</span><input id="prnom" class="ntnom" placeholder="Nombre" value="'+esc(e.nombre)+'" oninput="PRE.nombre=this.value" maxlength="200"><button type="button" class="ntx" aria-label="Cerrar" onclick="prCerrar()">✕</button></div>'+prColFila(e)+
  '<textarea id="prcon" class="ntcon" placeholder="Escribí la nota…" oninput="PRE.contenido=this.value">'+esc(e.contenido)+'</textarea>'+
  (e.err?'<div class="ok">'+esc(e.err)+'</div>':'')+
  '<div class="ntpie"><button type="button" onclick="prCerrar()">Cerrar</button><button type="button" class="neg" onclick="prGuardar()">Guardar</button></div></div></div>'}
async function prGuardar(){const e=PRE;if(!e)return;
 const r=await adm("priv_guardar",{id:e.id,nombre:e.nombre,contenido:e.contenido,color:e.color});
 if(!r.ok||!r.j){e.err=(r.j&&r.j.error)||"No se pudo guardar";prModal();return}
 PRE=null;document.getElementById("capa").innerHTML="";
 const i=PRN.findIndex(x=>x.id===r.j.id);if(i>=0)PRN.splice(i,1);else PRSIG=NTROT[(NTROT.indexOf(PRSIG)+1)%NTROT.length];PRN.unshift(r.j);prToast("Nota guardada")}
async function prBorrar(id){const n=PRN.find(x=>x.id===id);if(!n||!confirm('¿Eliminar la nota "'+n.nombre+'"?'))return;const r=await adm("priv_borrar",{id:id});if(!r.ok){alert((r.j&&r.j.error)||"No se pudo eliminar");return}PRN=PRN.filter(x=>x.id!==id);prToast("Nota eliminada")}
async function prHecha(id){const n=PRN.find(x=>x.id===id);if(!n)return;const v=!n.hecha;const r=await adm("priv_hecha",{id:id,hecha:v});if(!r.ok){alert((r.j&&r.j.error)||"No se pudo marcar");return}n.hecha=v;pintar()}
