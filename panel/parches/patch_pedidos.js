const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const L=(a,b)=>{const n=live.split(a).length-1;if(n!==1)throw new Error("ancla live "+n+": "+a.slice(0,70));live=live.replace(a,()=>b)};
L(`prod_pct: () => Number.isInteger(b.prod)`,`ped_lista: () => typeof b.reg === "boolean" && ["panel_pedidos_web", { p_registro: b.reg }],
        ped_accion: () => Number.isInteger(b.id) && ["pagado", "entregado", "anular", "envio", "registro", "borrar"].includes(b.accion) && (b.valor == null || txt(b.valor, 200)) && ["panel_pedido_accion", { p_id: b.id, p_accion: b.accion, p_valor: b.valor == null ? null : b.valor }],
        prod_pct: () => Number.isInteger(b.prod)`);
L(`.pvqlis{margin:6px 0}`,`.pvqlis{margin:6px 0}.pdgrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));margin-top:12px}.pdcab{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.pdit{display:flex;justify-content:space-between;gap:8px;font-size:14px}.pdnota{background:#f4f4f5;border-radius:6px;padding:4px 8px;font-size:13px;margin:6px 0}.pdtot{display:flex;justify-content:space-between;font-weight:600;margin-top:6px}.pdenv{display:flex;gap:8px;align-items:center;margin-top:8px}.pdenv input{width:110px}.pdlnk{display:flex;gap:14px;margin-top:8px}.pdlnk button{background:none;border:0;padding:0;text-decoration:underline;cursor:pointer}`);
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// botones de la Tienda: Pedidos web y Tienda del cliente
R(`if(puede("clientes"))l.push(["clientes","Clientes"]);return l.length?botonesArriba(l):""}`,`if(puede("clientes"))l.push(["clientes","Clientes"]);if(puede("pedidos"))l.push(["pedidos","Pedidos web"+(PDCNT?" ("+PDCNT+")":"")]);return (l.length?botonesArriba(l):"").replace(/<\\/div>$/,"")+(l.length?"":'<div class="tbtns">')+'<button type="button" onclick="window.open(&quot;'+TIENDA_CLIENTE+'&quot;,&quot;_blank&quot;,&quot;noopener&quot;)">Tienda del cliente</button></div>'}`);
R(`const SECCION={vender:"vender",`,`const SECCION={pedidos:"pedidos",vender:"vender",`);
R(`PADRE={comprobante:"comprobantes",`,`PADRE={pedidos:"vender",comprobante:"comprobantes",`);
R(`["clientes","Clientes"]];`,`["clientes","Clientes"],["pedidos","Pedidos web"]];`);
R(`TEST={CONFIRMADA:"Pagado",`,`TEST={PENDIENTE:"Pendiente",PAGADA:"Pagado",CONFIRMADA:"Pagado",`);
R(`if(vista==="clientes")return pintarClientes(m);`,`if(vista==="clientes")return pintarClientes(m);
 if(vista==="pedidos")return pintarPedidos(m);`);
R(`function botonesArriba(l){`,`const TIENDA_CLIENTE="https://dtup-web.detodounpoquito-ly-0cf.workers.dev";let PD=null,PDREG=!1,PDMSG="",PDBUSY=!1,PDANU=null,PDCNT=0;
async function pdCargar(){const r=await adm("ped_lista",{reg:PDREG});PD=r.ok&&r.j&&Array.isArray(r.j.pedidos)?r.j:{error:r.j&&r.j.error||"No se pudieron traer los pedidos web."};if(r.ok&&r.j)PDCNT=(r.j.pedidos||[]).filter(p=>p.estado==="PENDIENTE"&&!p.reg).length||PDCNT;if(vista==="pedidos")pintar()}
function pdEst(e){return{PENDIENTE:"Pendiente",PAGADA:"Pagado",ENTREGADA:"Entregado",ANULADA:"Anulado"}[e]||e}
function pdCard(p){const id=Number(p.id),cli=p.cli&&p.cli.n?p.cli.n:p.usuario||"Sin nombre",ab=p.estado==="PENDIENTE"||p.estado==="PAGADA",dis=PDBUSY?" disabled":"";
 let h='<div class="ecard"><div class="pdcab"><b>#'+id+' · '+esc(cli)+'</b><span>'+esc(pdEst(p.estado))+'</span></div><div class="sub">'+esc(fAR(p.fecha))+(p.medio?" · "+esc(p.medio):"")+(p.cli&&p.cli.t?" · "+esc(p.cli.t):"")+'</div>';
 h+=(p.items||[]).map(i=>'<div class="pdit"><span>'+tkCant(i.cant)+(i.tf?" "+esc(i.tf):"")+' × '+esc(i.nombre)+'</span><span>'+pesos(Number(i.imp))+'</span></div>').join("")||'<div class="sub">Sin detalle de productos</div>';
 if(p.nota)h+='<div class="pdnota">'+esc(p.nota)+'</div>';if(p.estado==="ANULADA"&&p.motivo)h+='<div class="sub">Motivo: '+esc(p.motivo)+'</div>';
 h+='<div class="pdtot"><span>Total</span><span>'+pesos(Number(p.total))+'</span></div>';
 if(!p.reg)h+='<div class="pdenv"><span class="sub">Envío $</span><input class="pvin" inputmode="decimal" id="pdenv'+id+'" value="'+esc(Number(p.envio)?String(p.envio).replace(".",","):"")+'" placeholder="0"'+dis+'><button type="button"'+dis+' onclick="pdEnvio('+id+')">Guardar</button></div>';
 if(ab&&!p.reg)h+='<div class="opc" style="margin-top:8px">'+(p.estado==="PENDIENTE"?'<button type="button"'+dis+' onclick="pdAcc('+id+',&quot;pagado&quot;)">Marcar pagado</button>':'')+'<button type="button"'+dis+' onclick="pdAcc('+id+',&quot;entregado&quot;)">Marcar entregado</button><button type="button"'+dis+' onclick="PDANU='+id+';pintar()">Anular</button></div>';
 if(PDANU===id)h+='<div class="pvqconf"><b>¿Anular el pedido #'+id+'? El stock vuelve a quedar disponible.</b><input class="pvin" id="pdmot'+id+'" placeholder="Motivo (opcional)" style="width:100%;margin:6px 0"><span class="opc"><button type="button" class="sel"'+dis+' onclick="pdAnular('+id+')">Sí, anular</button><button type="button" onclick="PDANU=null;pintar()">Cancelar</button></span></div>';
 h+='<div class="opc" style="margin-top:8px"><button type="button"'+dis+' onclick="pdAcc('+id+',&quot;registro&quot;)">'+(p.reg?"Volver a pedidos web":"Mover a registro")+'</button>'+((p.estado==="PENDIENTE"||p.estado==="ANULADA")&&!p.pagos?'<button type="button"'+dis+' onclick="pdAcc('+id+',&quot;borrar&quot;)">Borrar</button>':'')+'</div>';
 h+='<div class="pdlnk"><button type="button" onclick="pdTicket('+id+',!1)">Ticket</button><button type="button" onclick="pdTicket('+id+',!0)">Ticket de envío</button></div></div>';return h}
function pintarPedidos(m){let h=volverA("vender","Tienda")+'<h2>Pedidos web</h2><div class="sub">Los pedidos que hacen los clientes en la tienda web. Cada cambio pide confirmación.</div>';
 if(!PD){m.innerHTML=h+'<p class="sub">Cargando…</p>';pdCargar();return}
 if(PD.error){m.innerHTML=h+'<p class="sub">'+esc(PD.error)+'</p>';PD=null;return}
 h+='<div class="opc" style="margin-top:10px"><button type="button" class="'+(!PDREG?"sel":"")+'" onclick="PDREG=!1;PD=null;pintar()">Pedidos activos ('+Number(PD.activos)+')</button><button type="button" class="'+(PDREG?"sel":"")+'" onclick="PDREG=!0;PD=null;pintar()">Registro ('+Number(PD.en_registro)+')</button></div>';
 if(PDMSG)h+='<p><b>'+esc(PDMSG)+'</b></p>';
 const L=PD.pedidos||[];h+=L.length?'<div class="pdgrid">'+L.map(pdCard).join("")+'</div>':'<p class="sub">'+(PDREG?"No hay pedidos en el registro.":"No hay pedidos web activos.")+'</p>';m.innerHTML=h}
const PDTXT={pagado:["¿Marcar pagado el pedido #","? Se registra el pago con su medio.","Sí, marcar pagado"],entregado:["¿Marcar entregado el pedido #","?","Sí, marcar entregado"],registro:["¿Mover el pedido #"," al registro?","Sí, mover"],volver:["¿Volver el pedido #"," a pedidos web?","Sí, volver"],borrar:["¿Borrar el pedido #"," definitivamente? No se puede deshacer.","Sí, borrar"]};
async function pdHacer(id,acc,valor,ok){if(PDBUSY)return;PDBUSY=!0;pintar();const r=await adm("ped_accion",{id,accion:acc,valor:valor==null?null:String(valor)});PDBUSY=!1;if(r.ok&&r.j&&Array.isArray(r.j.pedidos)){PD=r.j;PDMSG=ok;PDANU=null}else PDMSG=r.j&&r.j.error||"No se pudo guardar.";pintar()}
async function pdAcc(id,acc){const p=(PD&&PD.pedidos||[]).find(x=>x.id===id);if(!p)return;const k=acc==="registro"&&p.reg?"volver":acc,t=PDTXT[k];if(!await ccConfirma(t[0]+id+t[1]+(acc==="borrar"&&p.estado==="PENDIENTE"?" Se devuelve el stock de sus productos.":""),t[2]))return;pdHacer(id,acc,null,{pagado:"Pedido #"+id+" marcado pagado.",entregado:"Pedido #"+id+" marcado entregado.",registro:p.reg?"Pedido #"+id+" volvió a pedidos web.":"Pedido #"+id+" movido al registro.",borrar:"Pedido #"+id+" borrado."}[acc])}
async function pdAnular(id){const el=document.getElementById("pdmot"+id);pdHacer(id,"anular",el?el.value.trim():"","Pedido #"+id+" anulado. El stock volvió a quedar disponible.")}
async function pdEnvio(id){const el=document.getElementById("pdenv"+id);if(!el)return;const t=el.value.replace(",",".").trim(),v=t===""?0:Number(t);if(!Number.isFinite(v)||v<0){PDMSG="Monto de envío inválido.";pintar();return}if(!await ccConfirma("¿Guardar envío "+pesos(v)+" en el pedido #"+id+"?","Sí, guardar"))return;pdHacer(id,"envio",v,"Envío guardado en el pedido #"+id+".")}
function pdTicket(id,env){const p=(PD&&PD.pedidos||[]).find(x=>x.id===id);if(!p)return;const e=Number(p.envio)||0;TKV={id:p.id,fecha:p.fecha,estado:p.estado,cli:p.cli,medio:p.medio||"",total:Number(p.total)+e,items:(p.items||[]).map(i=>({nombre:i.nombre,cant:i.cant,precio:i.precio,tf:i.tf})).concat(e?[{nombre:"Envío",cant:1,precio:e}]:[])};TKENV=!!env;TKMSG="";tkPintar()}
function botonesArriba(l){`);
// cargar el conteo al entrar
R(`if(YO.perfil!=="familia"){cargarV();`,`if(YO.perfil!=="familia"){cargarV();if(puede("pedidos"))pdCargar();`);
// al entrar a la vista, recargar
R(`function ir(v){vista=v;`,`function ir(v){vista=v;if(v==="pedidos"){PD=null;PDMSG="";PDANU=null}`);
new Function(js);
const out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],out);fs.writeFileSync(process.argv[4],js);console.log("ok");
