const fs=require('fs');const cli=fs.readFileSync('client.js','utf8');
const els={capa:{innerHTML:''}};const head={appendChild(){}};
const D={getElementById:k=>els[k]||null,createElement:()=>({}),head,execCommand(){}};
const out=[];
const base=()=>({items:[{id:70,n:"Bloque",stock:622,cant:1,pv:null,por:"Dylan",at:"2026-12-29T00:48:51Z",ult:null,provs:[{pv:25,ficha:true,web:{c:26612.16,f:"2026-12-28",fu:"web",link:"https://sv/x"},alt:null,ing:null},{pv:14,ficha:false,ing:{c:25000,f:"2026-11-01"},web:null,alt:{link:null,nota:"Sin stock en el proveedor, según Ly"}}]},{id:983,n:"Detergente",stock:28,cant:1,pv:null,por:"Ly",at:"2026-12-29T00:48:51Z",ult:{pv:41,f:"2026-12-03"},provs:[{pv:41,ficha:false,ing:{c:3650,f:"2026-12-03"},web:{c:3300,f:"2026-08-13",fu:"lista",link:"https://drive/x"},alt:null}]}],provs:{"25":{n:"Salas",web:"https://sv/",realiza:null,costo_on:false,costo:null,listo:false},"14":{n:"Reino",web:null,realiza:null,costo_on:false,costo:null,listo:false},"41":{n:"Indulimp",web:null,realiza:true,costo_on:true,costo:5000,listo:false}}});
let DB;
const adm=async(fn,a)=>{out.push(fn+' '+JSON.stringify(a));
 if(fn==="compra_lista")return {ok:true,j:JSON.parse(JSON.stringify(DB))};
 if(fn==="compra_ids")return {ok:true,j:DB.items.map(i=>i.id)};
 if(fn==="compra_marcar"){const it=DB.items.find(i=>i.id===a.id);it.pv=a.prov;it.cant=a.cant;return {ok:true,j:JSON.parse(JSON.stringify(DB))}}
 if(fn==="compra_pedido"){DB.provs[a.prov].listo=a.on;return {ok:true,j:JSON.parse(JSON.stringify(DB))}}
 if(fn==="compra_envio"){Object.assign(DB.provs[a.prov],{realiza:a.realiza,costo_on:a.costo_on,costo:a.costo});return {ok:true,j:JSON.parse(JSON.stringify(DB))}}
 if(fn==="compra_poner"){if(!a.on)DB.items=DB.items.filter(i=>i.id!==a.id);return {ok:true,j:DB.items.map(i=>i.id)}}
};
const main={innerHTML:''};
const ctx=`let vista="compras";const document=D;let YO={perfil:"absoluta"};const esc=s=>String(s).replace(/</g,"&lt;");const plata2=a=>"$"+Number(a).toFixed(2);const fVto=d=>{const m=String(d).match(/^(\\d{4})-(\\d{2})-(\\d{2})/);return m?m[3]+"/"+m[2]+"/"+m[1].slice(2):""};const fechaHora=f=>"29/12";const quienCorto=u=>u;const puede=s=>s==="compras";const prodDe=id=>({id,n:"P"+id});const tarjetaS=p=>"T";const alert=m=>out.push("ALERT "+m);const navigator={};
function tpChip(sel,on,txt,n){return'<button class="'+(sel?"sel":"")+'" onclick="'+on+'">'+txt+(n!=null?' '+n:'')+'</button>'}
function pintar(){pintarCompras(main)}`;
const f=new Function('D','adm','out','els','main',ctx+cli+`;return (async()=>{
for(const pase of [1,2]){
 CMP=null;SCMP=null;pintarCompras(main);await new Promise(r=>setTimeout(r,5));
 out.push("para: "+/Para compras 2/.test(main.innerHTML)+" barato:"+/Más barato/.test(main.innerHTML)+" sinstock:"+/Sin stock en el proveedor/.test(main.innerHTML)+" ult:"+/Indulimp, 03\\/12\\/26/.test(main.innerHTML)+" envio41:"+/Costo de envío: \\$5000/.test(main.innerHTML));
 cmpMarcarAbrir(70,25);els.cmpcant={value:"1"};cmpPaso(1);out.push("cartel marcar: "+/Marcar para comprar/.test(els.capa.innerHTML)+" cant="+CMPM.cant);els.cmpcant={value:String(CMPM.cant)};els.cmpok={disabled:false};await cmpMarcar(false);
 out.push("tras marcar para="+CMP.items.filter(i=>i.pv==null).length);
 CMPV="compras";pintar();out.push("compras: "+/Salas/.test(main.innerHTML)+" 2 Bloque:"+/<b>2<\\/b> Bloque/.test(main.innerHTML)+" sinmsg:"+!/Mensaje para copiar/.test(main.innerHTML));
 cmpPedidoAbrir(25,true);els.cmpok={disabled:false};await cmpPedido(25,true);out.push("msg: "+/Hola, te paso el pedido:\\n2 x Bloque/.test(main.innerHTML)+" link:"+/https:\\/\\/sv\\/x/.test(main.innerHTML)+" noenc:"+/No encontrados en la web \\(0\\)/.test(main.innerHTML));
 cmpEnvioAbrir(25);CMPM.realiza=true;CMPM.costo_on=true;CMPM.costo="1.500";els.cmpok={disabled:false};await cmpEnvioGuardar();out.push("envio: "+globalThis.__db().provs["25"].costo);
 cmpMarcarAbrir(70,25);els.cmpcant={value:"2"};els.cmpok={disabled:false};await cmpMarcar(true);out.push("desmarcado pv="+CMP.items.find(i=>i.id===70).pv);
 cmpPedidoAbrir(25,false);els.cmpok={disabled:false};await cmpPedido(25,false);
 YO.perfil="administrador";CMPV="para";pintar();out.push("dylan sin boton envio: "+!/cmpEnvioAbrir/.test(main.innerHTML));YO.perfil="absoluta";
 sCmpTog(983);out.push("cartel sacar: "+/Sacar <b>P983/.test(els.capa.innerHTML));els.cmpok={disabled:false};await sCmpGuardar(983,false);
 await new Promise(r=>setTimeout(r,5));out.push("quedan "+globalThis.__db().items.length+" --- fin pase "+pase);
 globalThis.__reset();
}})()`);
globalThis.__db=()=>DB;globalThis.__reset=()=>{DB=base()};DB=base();f(D,adm,out,els,main).then(()=>console.log(out.filter(l=>!/^compra_/.test(l)).join("\n"))).catch(e=>console.log("ERR",e));
