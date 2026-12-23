const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const q0=JSON.parse(fs.readFileSync("/tmp/comp9.json","utf8"));
for(const x of q0.filas){x.activa=x.hijo?null:"ingreso";x.activa_g=false;x.rev=[676,395,1186,1280].includes(Number(x.id));x.cm=x.rev;x.nuevo="web";if(x.web)x.web.pd1=x.ing?x.ing.pd1:0}
let H="";const vista="proveedor",PVID=8;
let PVK=JSON.parse(JSON.stringify(q0)),PVKTODOS=false,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"};
const pvRe=()=>{H=pvqHtml()};
const adm=async(r,b)=>{const q=JSON.parse(JSON.stringify(PVK));const x=q.filas.find(f=>f.id==b.prod);x.rev=false;x.cm=false;x.activa="web";x.activa_g=true;x.neto=x.sis.fin;x.nuevo="neto";return{ok:true,j:q}};
eval(js.slice(i,j));
(async()=>{pvRe();const row=(n)=>{const k=H.indexOf(">"+n+"<");return k<0?"":H.slice(H.lastIndexOf("<tr>",k),H.indexOf("</tr>",k))};
 const r0=row("Whiskas Pescado x20k");const oc=r0.match(/onclick="(pvqPedir\(1186,0,&quot;aplicar&quot;,&quot;web&quot;\))"/);
 eval(oc[1].replace(/&quot;/g,'"'));const cartel=H.includes("pvqconf")&&H.includes("pvqConfirmar()");
 await pvqConfirmar();const r1=row("Whiskas Pescado x20k");
 console.log({boton:!!oc,cartel,sigue_a_la_vista:r1.length>0,listo:r1.includes("<b>Listo:</b> costo cambiado con Web. Neto final $ 73.689,90. Ya no queda para revisar."),activa_web:r1.includes('class="sel" disabled')&&r1.includes("sale de: <b>Web</b>"),otro_sigue:row("Whiskas Lata Atun").includes("Para revisar")});
})();
