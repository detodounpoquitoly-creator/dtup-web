const CSS = `
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fff;color:#111}
header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid #e5e5e5}
h1{font-size:18px;margin:0;font-weight:600}h2{font-size:17px;margin:0 0 4px}.sub{color:#777;font-size:13px}
.quien{font-size:13px;color:#555;margin-left:auto}
button{font:inherit;cursor:pointer;border:1px solid #d4d4d4;background:#fff;color:#111;border-radius:8px;padding:10px 14px}
button:hover{background:#f5f5f5}button.neg,button.sel{background:#111;color:#fff;border-color:#111}button:disabled{opacity:.45;cursor:default}
main{padding:16px 20px}.tabs{display:flex;gap:8px;padding:12px 20px 0;flex-wrap:wrap}
label{display:block;font-size:12px;color:#666;margin-bottom:5px}
input{width:100%;font:inherit;padding:10px 12px;border:1px solid #d4d4d4;border-radius:8px;background:#fff;color:#111}input:focus{outline:none;border-color:#111}
.opc{display:flex;gap:6px;flex-wrap:wrap}.opc button{padding:8px 10px;font-size:14px}.msg{font-size:14px;color:#555}
table{border-collapse:collapse;width:100%;font-size:14px}th{text-align:left;font-weight:500;color:#666;font-size:12px;border-bottom:1px solid #e5e5e5;padding:8px}
td{padding:8px;border-bottom:1px solid #f0f0f0;vertical-align:top}td.n{text-align:right;font-variant-numeric:tabular-nums}
.kpi{display:flex;gap:28px;margin:6px 0 14px;flex-wrap:wrap}.kpi b{display:block;font-size:20px}.kpi span{font-size:12px;color:#777}
.login{max-width:360px;margin:12vh auto;padding:0 20px}.login input{margin-bottom:12px}.err,.ok{color:#111;background:#f2f2f2;padding:10px 12px;border-radius:8px;margin-bottom:12px;font-size:14px}
.vlay{display:grid;grid-template-columns:1fr 340px;gap:20px;align-items:start}.vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.vc{border:1px solid #e5e5e5;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px}.vi{height:110px;background:#fafafa;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.vi img{max-width:100%;max-height:110px;object-fit:contain}.vn{font-size:14px;line-height:1.25;min-height:36px}.vcar{border:1px solid #e5e5e5;border-radius:10px;padding:14px;position:sticky;top:10px}
.vrow{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #f0f0f0;font-size:14px}
img.mini{width:56px;height:56px;object-fit:contain;background:#fafafa;border-radius:6px}
#print{display:none}.tk{width:72mm;padding:2mm;font:12px/1.35 monospace;color:#000;background:#fff}.tk hr{border:0;border-top:1px dashed #000;margin:2mm 0}
@page{margin:0}@media print{html,body{margin:0;padding:0}body>*:not(#print){display:none!important}#print{display:block!important}}
@media(max-width:760px){.vlay{grid-template-columns:1fr}}
`;

const APP_JS = `
let YO=null,V=null,vista="vender",vq="",vcat="",vtipo="publico",vmedio=null,CAR={},VS=null,vult=null,VTK={},VCATS=[],sq="",SMSG={};
const VEST=[["CONFIRMADA","Registrada"],["ENTREGADA","Entregada"],["ENVIADA","Enviada"],["ANULADA","Anulada"]];
const PERF={absoluta:"Total",administrador:"Administrador",vendedor_a:"Vendedor A",vendedor_b:"Vendedor B"};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pesos=v=>{if(v==null)return "—";const n=Number(v),d=Number.isInteger(n)?0:2;return "$ "+n.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:d})};
const vnorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g,"");
const estN=e=>{const x=VEST.find(z=>z[0]===e);return x?x[1]:e};
async function getJ(u){const r=await fetch(u);if(r.status===401){location.href="/";return null}return r.ok?r.json():null}
async function postJ(u,b){const r=await fetch(u,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});if(r.status===401){location.href="/";return {ok:false,j:{}}}let j={};try{j=await r.json()}catch(_){}return {ok:r.ok,j:j}}
function tabs(){const p=YO.perfil,t=[["vender","Vender"]];if(p==="vendedor_a"||p==="vendedor_b")t.push(["mis","Mis ventas"]);else t.push(["ventas","Ventas"]);if(p!=="vendedor_a")t.push(["stock","Stock rápido"]);return t}
async function iniciar(){YO=await getJ("/api/yo");if(!YO)return;pintar();cargarV()}
async function cargarV(){const j=await getJ("/api/vender");V=j&&j.productos?j:{productos:[],medios:[],error:true};V.map={};
 V.productos.forEach(p=>{p.k=vnorm(p.n+" "+(p.m||""));V.map[p.id]=p});VCATS=[""].concat(Array.from(new Set(V.productos.map(p=>p.c).filter(Boolean))).sort());pintar()}
async function cargarVentas(){const j=await getJ("/api/ventas"+(vista==="ventas"?"?todas=1":""));VS=Array.isArray(j)?j:[];pintar()}
function ir(v){vista=v;if(v==="mis"||v==="ventas")VS=null;pintar()}
function pintar(){if(!YO)return;
 document.getElementById("quien").textContent=YO.nombre+" · "+(PERF[YO.perfil]||"");
 document.getElementById("tabs").innerHTML=tabs().map(t=>'<button class="'+(vista===t[0]?"sel":"")+'" onclick="ir(&quot;'+t[0]+'&quot;)">'+t[1]+'</button>').join("");
 const m=document.getElementById("main");
 if(vista==="vender")return pintarVender(m);
 if(vista==="stock")return pintarStock(m);
 m.innerHTML=pintarVentas();if(!VS)cargarVentas()}
function precioV(p){return vtipo==="reventa"?p.rev:p.pub}
function vCat(i){vcat=VCATS[i];pintar()}
function pintarVender(m){
 if(!V){m.innerHTML='<p class="sub">Cargando productos…</p>';return}
 if(V.error){m.innerHTML='<p class="sub">No se pudieron traer los productos. Tocá Vender de nuevo.</p>';V=null;cargarV();return}
 m.innerHTML='<div class="vlay"><div><input id="vq" placeholder="Buscar producto o marca" value="'+esc(vq)+'" oninput="vq=this.value;pintarGrid()" style="margin-bottom:10px"><div class="opc" style="margin-bottom:12px">'+VCATS.map((c,i)=>'<button type="button" class="'+(vcat===c?"sel":"")+'" onclick="vCat('+i+')">'+(c?esc(c):"Todas")+'</button>').join("")+'</div><div id="vgrid"></div></div><div class="vcar" id="vcar"></div></div>';
 pintarGrid();pintarCar()}
function pintarGrid(){const g=document.getElementById("vgrid");if(!g||!V)return;const ws=vnorm(vq).split(" ").filter(Boolean);
 const ps=V.productos.filter(p=>(!vcat||p.c===vcat)&&ws.every(w=>p.k.indexOf(w)>=0)),ver=ps.slice(0,60);
 g.innerHTML='<div class="sub" style="margin-bottom:8px">'+ps.length+' productos'+(ps.length>60?' · se ven 60, escribí en el buscador para achicar':'')+'</div><div class="vg">'+ver.map(p=>{const pr=precioV(p);
  return '<div class="vc"><div class="vi">'+(p.img?'<img loading="lazy" src="'+esc(p.img)+'" alt="">':'<span class="sub">Sin foto</span>')+'</div><div class="vn">'+esc(p.n)+'</div><div class="sub">Stock '+(p.s==null?"—":esc(Number(p.s)))+(p.of&&vtipo==="publico"?' · Oferta':'')+'</div><b>'+(pr?pesos(pr):"Sin precio")+'</b><button type="button" class="neg" '+(pr?'onclick="vAdd('+p.id+')"':'disabled')+'>'+(CAR[p.id]?"Agregar · "+CAR[p.id]+" en la venta":"Agregar")+'</button></div>'}).join("")+'</div>'}
function vAdd(id){CAR[id]=(CAR[id]||0)+1;vult=null;pintarGrid();pintarCar()}
function vMas(id,d){CAR[id]=(CAR[id]||0)+d;if(CAR[id]<=0)delete CAR[id];pintarGrid();pintarCar()}
function vTotal(){return Object.keys(CAR).reduce((a,id)=>{const p=V.map[id];return a+(p?(precioV(p)||0)*CAR[id]:0)},0)}
function vTipo(t){vtipo=t;pintarGrid();pintarCar()}
function vMed(i){vmedio=V.medios[i].id;pintarCar()}
function vVaciar(){CAR={};pintarGrid();pintarCar()}
function pintarCar(){const c=document.getElementById("vcar");if(!c||!V)return;const ids=Object.keys(CAR),sinP=ids.some(id=>!precioV(V.map[id]));
 let h='<h3 style="margin:0 0 10px;font-size:15px">Venta</h3>';
 if(vult)h+='<div class="ok">Venta #'+vult.id+' registrada · '+pesos(vult.total)+'<div style="margin-top:8px"><button type="button" onclick="vTicket('+vult.id+')">Imprimir ticket</button></div></div>';
 h+=ids.length?ids.map(id=>{const p=V.map[id],pr=precioV(p);return '<div class="vrow"><div>'+esc(p.n)+'<div class="sub">'+(pr?pesos(pr)+' c/u':'Sin precio')+'</div></div><div class="opc" style="flex-wrap:nowrap"><button type="button" onclick="vMas('+id+',-1)">−</button><b style="min-width:26px;text-align:center;align-self:center">'+CAR[id]+'</b><button type="button" onclick="vMas('+id+',1)">+</button></div></div>'}).join(""):'<p class="sub">Tocá Agregar en un producto.</p>';
 h+='<label style="margin-top:14px">Precio</label><div class="opc">'+[["publico","Público"],["reventa","Reventa"]].map(t=>'<button type="button" class="'+(vtipo===t[0]?"sel":"")+'" onclick="vTipo(&quot;'+t[0]+'&quot;)">'+t[1]+'</button>').join("")+'</div>';
 h+='<label style="margin-top:12px">Medio de pago</label><div class="opc">'+V.medios.map((x,i)=>'<button type="button" class="'+(vmedio===x.id?"sel":"")+'" onclick="vMed('+i+')">'+esc(x.n)+'</button>').join("")+'</div>';
 h+='<div class="kpi" style="margin:16px 0 10px"><div><b>'+pesos(vTotal())+'</b><span>Total</span></div></div>';
 const ok=ids.length&&vmedio&&!sinP;
 h+='<button type="button" class="neg" style="width:100%" id="bcob" '+(ok?'onclick="vCobrar()"':'disabled')+'>'+(!ids.length||ok?"Cobrar":sinP?"Hay un producto sin precio":"Elegí el medio de pago")+'</button>'+(ids.length?'<button type="button" style="width:100%;margin-top:8px" onclick="vVaciar()">Vaciar</button>':'')+'<div class="msg" id="vmsg" style="margin-top:8px"></div>';
 c.innerHTML=h}
async function vCobrar(){const s=document.getElementById("vmsg"),b=document.getElementById("bcob");if(b)b.disabled=true;s.textContent="Registrando…";
 const items=Object.keys(CAR).map(id=>({id:Number(id),cant:CAR[id]}));
 const res=await postJ("/api/venta",{tipo:vtipo,medio:vmedio,items:items});
 if(!res.ok){if(b)b.disabled=false;s.textContent="No se registró: "+(res.j.error||"error");return}const j=res.j;
 const med=(V.medios.find(x=>x.id===vmedio)||{}).n;
 VTK[j.id]={id:j.id,fecha:new Date().toISOString(),tipo:vtipo,medio:med,total:j.total,estado:"CONFIRMADA",items:items.map(x=>({nombre:V.map[x.id].n,cant:x.cant,precio:precioV(V.map[x.id])}))};
 items.forEach(x=>{const p=V.map[x.id];if(p&&p.s!=null)p.s=Number(p.s)-x.cant});
 vult=j;CAR={};vmedio=null;VS=null;pintarGrid();pintarCar()}
function vTicket(id){const v=VTK[id]||(VS||[]).find(x=>x.id===id);if(!v)return;
 document.getElementById("print").innerHTML='<div class="tk"><div style="text-align:center;font-weight:700;font-size:15px">De Todo Un Poquito</div><div style="text-align:center">Venta #'+v.id+' · '+new Date(v.fecha).toLocaleString("es-AR")+'</div><hr>'+(v.items||[]).map(i=>'<div>'+esc(i.nombre)+'</div><div style="display:flex;justify-content:space-between"><span>'+esc(Number(i.cant))+' x '+pesos(i.precio)+'</span><span>'+pesos(Number(i.cant)*Number(i.precio))+'</span></div>').join("")+'<hr><div style="display:flex;justify-content:space-between;font-weight:700;font-size:15px"><span>TOTAL</span><span>'+pesos(v.total)+'</span></div><div>Pago: '+esc(v.medio||"—")+' · Precio '+(v.tipo==="reventa"?"reventa":"público")+'</div><div>Estado: '+esc(estN(v.estado))+'</div></div>';
 window.print()}
function pintarVentas(){const todas=vista==="ventas";let h='<h2>'+(todas?"Ventas":"Mis ventas")+'</h2><div class="sub">'+(todas?"Ventas de mostrador de todos, las últimas 200.":"Tus ventas, las últimas 200.")+' Un toque cambia el estado y se guarda solo. Anular devuelve el stock y no se puede deshacer.</div>';
 if(!VS)return h+'<p class="sub">Cargando…</p>';if(!VS.length)return h+'<p class="sub">Todavía no hay ventas.</p>';
 VS.forEach(v=>{VTK[v.id]=v});const cnt={};VS.forEach(v=>{cnt[v.estado]=(cnt[v.estado]||0)+1});
 h+='<div class="kpi" style="margin-top:12px">'+VEST.map(e=>'<div><b>'+(cnt[e[0]]||0)+'</b><span>'+e[1]+'</span></div>').join("")+'</div>';
 return h+'<div style="overflow:auto"><table><thead><tr><th>Estado</th><th>#</th><th>Fecha</th>'+(todas?'<th>Vendedor</th>':'')+'<th>Productos</th><th>Pago</th><th>Total</th><th></th></tr></thead><tbody>'+
  VS.map(v=>'<tr><td><div class="opc" style="flex-wrap:nowrap">'+(v.estado==="ANULADA"?'<button type="button" class="sel" disabled>Anulada</button>':VEST.map((e,ei)=>'<button type="button" class="'+(v.estado===e[0]?"sel":"")+'" onclick="vEst('+v.id+','+ei+')">'+e[1]+'</button>').join(""))+'</div></td><td>'+v.id+'</td><td>'+new Date(v.fecha).toLocaleString("es-AR",{dateStyle:"short",timeStyle:"short"})+'</td>'+(todas?'<td>'+esc(v.usuario)+'</td>':'')+'<td>'+(v.items||[]).map(i=>esc(Number(i.cant))+' × '+esc(i.nombre)).join("<br>")+'</td><td>'+esc(v.medio||"—")+'<div class="sub">'+(v.tipo==="reventa"?"Reventa":"Público")+'</div></td><td class="n"><b>'+pesos(v.total)+'</b></td><td><button type="button" onclick="vTicket('+v.id+')">Ticket</button></td></tr>').join("")+'</tbody></table></div>'}
async function vEst(id,ei){const v=(VS||[]).find(x=>x.id===id),e=VEST[ei][0];if(!v||v.estado===e)return;
 if(e==="ANULADA"&&!confirm("¿Anular la venta #"+id+"? El stock vuelve y no se puede deshacer."))return;
 const ant=v.estado;v.estado=e;pintar();const res=await postJ("/api/venta-estado",{id:id,estado:e});
 if(!res.ok){v.estado=ant;pintar();alert("No se guardó: "+(res.j.error||"error"));return}
 if(e==="ANULADA")V=null,cargarV()}
function pintarStock(m){if(!V){m.innerHTML='<p class="sub">Cargando productos…</p>';return}
 m.innerHTML='<h2>Stock rápido</h2><div class="sub">Contá lo que hay, escribí la cantidad y tocá Guardar. Cambia el stock real.</div><input id="sq" placeholder="Buscar producto o marca" value="'+esc(sq)+'" oninput="sq=this.value;pintarSGrid()" style="margin:12px 0"><div id="sgrid"></div>';pintarSGrid()}
function pintarSGrid(){const g=document.getElementById("sgrid");if(!g||!V)return;const ws=vnorm(sq).split(" ").filter(Boolean);
 const ps=V.productos.filter(p=>ws.every(w=>p.k.indexOf(w)>=0)),ver=ps.slice(0,60);
 g.innerHTML='<div class="sub" style="margin-bottom:8px">'+ps.length+' productos'+(ps.length>60?' · se ven 60, escribí en el buscador para achicar':'')+'</div><div style="overflow:auto"><table><thead><tr><th>Contar</th><th>Foto</th><th>Producto</th><th>Stock</th><th>Público</th><th>Reventa</th></tr></thead><tbody>'+
  ver.map(p=>'<tr><td><div style="display:flex;gap:6px;align-items:center"><input id="c'+p.id+'" inputmode="decimal" style="width:80px"><button type="button" class="neg" onclick="contar('+p.id+')">Guardar</button></div><div class="sub">'+esc(SMSG[p.id]||"")+'</div></td><td>'+(p.img?'<img class="mini" loading="lazy" src="'+esc(p.img)+'" alt="">':'<span class="sub">Sin foto</span>')+'</td><td>'+esc(p.n)+'</td><td class="n"><b>'+(p.s==null?"—":esc(Number(p.s)))+'</b></td><td class="n">'+(p.pub?pesos(p.pub):"—")+'</td><td class="n">'+(p.rev?pesos(p.rev):"—")+'</td></tr>').join("")+'</tbody></table></div>'}
async function contar(id){const el=document.getElementById("c"+id),v=String(el.value||"").trim().replace(",",".");if(v===""){el.focus();return}
 const n=Number(v);if(!(n>=0)){SMSG[id]="Cantidad inválida";pintarSGrid();return}
 const res=await postJ("/api/contar",{id:id,cant:n});if(!res.ok){SMSG[id]="No se guardó: "+(res.j.error||"error");pintarSGrid();return}
 V.map[id].s=res.j.s;SMSG[id]="Guardado ✓";pintarSGrid()}
iniciar();
`;

function page(title, body, script = "") {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body>${body}${script ? `<script>${script}</script>` : ""}</body></html>`;
}
function loginPage(error) {
  return page("Entrar · De Todo Un Poquito", `<div class="login"><h1>De Todo Un Poquito</h1><p class="sub">Entrá con tu usuario.</p>
${error ? `<div class="err">${error}</div>` : ""}
<form method="post" action="/entrar"><label>Email</label><input name="email" type="email" autocomplete="username" required>
<label>Contraseña</label><input name="password" type="password" autocomplete="current-password" required>
<button class="neg" type="submit" style="width:100%">Entrar</button></form></div>`);
}
function appPage() {
  return page("De Todo Un Poquito · Panel", `<header><h1>De Todo Un Poquito</h1><span class="quien" id="quien"></span><form method="post" action="/salir"><button>Salir</button></form></header>
<nav class="tabs" id="tabs"></nav><main id="main"><p class="sub">Cargando…</p></main><div id="print"></div>`, APP_JS);
}
function cookies(req) {
  const o = {};
  (req.headers.get("cookie") || "").split(";").forEach(c => { const i = c.indexOf("="); if (i > 0) o[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
  return o;
}
const ck = (n, v, max) => `${n}=${encodeURIComponent(v)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${max}`;
function sesionCookies(s) { return [ck("pn_at", s.access_token, 60 * 60 * 24 * 7), ck("pn_rt", s.refresh_token, 60 * 60 * 24 * 30)]; }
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
  if (!c.pn_at) return { status: 401 };
  let r = await rpc(env, c.pn_at, fn, args);
  if (r.status === 401 && c.pn_rt) {
    const s = await auth(env, "refresh_token", { refresh_token: c.pn_rt });
    if (!s) return { status: 401 };
    set = sesionCookies(s); r = await rpc(env, s.access_token, fn, args);
  }
  const txt = await r.text();
  if (r.status === 401) return { status: 401, set };
  if (!r.ok) {
    let m = ""; try { m = String(JSON.parse(txt).message || ""); } catch {}
    if (/sin acceso/.test(m)) return { status: 403, body: { error: "Tu usuario no tiene permiso para esto" }, set };
    return { status: 400, body: { error: m && m.length < 160 && !/[<>]/.test(m) ? m : "no se pudo guardar" }, set };
  }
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
const out = r => json(r.body || { error: "sin sesión" }, r.status, r.set || []);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "POST" && !mismoOrigen(req, url)) return new Response("Origen no permitido", { status: 403 });
    if (url.pathname === "/entrar" && req.method === "POST") {
      const f = await req.formData();
      const s = await auth(env, "password", { email: String(f.get("email") || ""), password: String(f.get("password") || "") });
      if (!s) return html(loginPage("Email o contraseña incorrectos."), 401);
      const t = await rpc(env, s.access_token, "panel_yo");
      if (!t.ok) return html(loginPage("Ese usuario todavía no tiene un perfil en el panel."), 403);
      return new Response(null, { status: 303, headers: [["location", "/"], ...sesionCookies(s).map(x => ["set-cookie", x])] });
    }
    if (url.pathname === "/salir" && req.method === "POST") {
      return new Response(null, { status: 303, headers: [["location", "/"], ["set-cookie", ck("pn_at", "", 0)], ["set-cookie", ck("pn_rt", "", 0)]] });
    }
    if (url.pathname === "/api/yo" && req.method === "GET") return out(await conSesion(req, env, "panel_yo", {}));
    if (url.pathname === "/api/vender" && req.method === "GET") return out(await conSesion(req, env, "panel_vender_datos", {}));
    if (url.pathname === "/api/ventas" && req.method === "GET") return out(await conSesion(req, env, "panel_ventas", { p_todas: url.searchParams.get("todas") === "1" }));
    if (url.pathname === "/api/venta" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!["publico", "reventa"].includes(b.tipo) || !Number.isInteger(b.medio) || !Array.isArray(b.items) || !b.items.length || b.items.length > 200 || !b.items.every(x => x && Number.isInteger(x.id) && typeof x.cant === "number" && x.cant > 0 && x.cant <= 9999)) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, "panel_crear_venta", { p_tipo: b.tipo, p_id_medio: b.medio, p_items: b.items.map(x => ({ id: x.id, cant: x.cant })) }));
    }
    if (url.pathname === "/api/venta-estado" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || !["CONFIRMADA", "ENTREGADA", "ENVIADA", "ANULADA"].includes(b.estado)) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, "panel_estado_venta", { p_id: b.id, p_estado: b.estado }));
    }
    if (url.pathname === "/api/contar" && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json({ error: "datos inválidos" }, 400); }
      if (!Number.isInteger(b.id) || typeof b.cant !== "number" || !(b.cant >= 0) || b.cant > 999999) return json({ error: "datos inválidos" }, 400);
      return out(await conSesion(req, env, "panel_contar_stock", { p_id: b.id, p_cant: b.cant }));
    }
    if (url.pathname === "/" && req.method === "GET") return cookies(req).pn_at ? html(appPage()) : html(loginPage(""));
    return new Response("No encontrado", { status: 404 });
  }
};
