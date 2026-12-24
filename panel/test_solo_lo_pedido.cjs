const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const q=JSON.parse(fs.readFileSync("/tmp/fx/aym6.json","utf8"));
let PVK=q,PVKTODOS=true,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"},PVID=7,llam=[];const pvRe=()=>{},adm=async(r,b)=>{llam.push([r,b]);return{ok:true,j:q}};eval(js.slice(i,j));
const blk=(h,n)=>{const k=h.indexOf('<div class="pvqnom">'+n+"<");return h.slice(k,h.indexOf('</div></td></tr>',h.indexOf('class="pvqres"',k)+1)+300)};
const btn=(b,k)=>{const m=b.match(new RegExp('<button type="button" class="pvqbt[^"]*"[^>]*&quot;'+k+'&quot;\\)">[^<]*</button>'));return m?m[0]:""};
let h=pvqHtml();const car=blk(h,"Cardinas Plastica Chica");
const r={
 sin_fila_arriba:!h.includes("No hacer nada")&&!h.includes(">Bajar<")&&!h.includes(">Subir<")&&!h.includes("<th>Decidir</th>")&&!h.includes("El Neto final coincide con"),
 bloque_visible:car.includes("Costo por lista por fecha más actualizada en la lista.")&&car.includes("Ocultar cálculo")&&car.includes("<table>"),
 ingreso_habilitado:btn(car,"ingreso")!==""&&!btn(car,"ingreso").includes("disabled"),
 lista_habilitada_sel:btn(car,"web").includes("pvqbt sel")&&!btn(car,"web").includes("disabled"),
};
(async()=>{
 pvqPedir(428,1716,"aplicar","ingreso");h=pvqHtml();r.cartel=h.slice(h.indexOf('class="pvqnom">Cardinas')).split('class="pvqnom"')[1].includes("Sí, cambiar");
 await pvqConfirmar();r.guarda_ingreso=llam.length===1&&llam[0][0]==="prov_costo_ing"&&llam[0][1].prod===428&&llam[0][1].item===1716&&llam[0][1].accion==="aplicar";
 const x=q.filas.find(f=>f.id===428);x.activa_g=true;x.activa="ingreso";x.rev=false;PVKTODOS=false;h=pvqHtml();const c2=blk(h,"Cardinas Plastica Chica");
 r.queda_visible=c2.length>50;r.elegido=c2.includes("Costo elegido por vos: Ingreso. El Neto final ya tiene este costo.")&&/class="pvqbt sel" disabled/.test(btn(c2,"ingreso"))&&!btn(c2,"web").includes("disabled");
 pvqVer(428);h=pvqHtml();const c3=blk(h,"Cardinas Plastica Chica");r.ocultar=c3.includes("Ver cálculo")&&!c3.includes("<table>");pvqVer(428);r.ver=blk(pvqHtml(),"Cardinas Plastica Chica").includes("<table>");
 YO={perfil:"administrador"};r.no_ly=!/class="pvqbt[^"]*" onclick/.test(pvqHtml());
 console.log(r,Object.values(r).every(Boolean)?"TODO OK":"FALLA");
})();
