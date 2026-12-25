const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const live=fs.readFileSync(process.argv[3],"utf8");
const cut=(a,b)=>{const x=js.indexOf(a),y=js.indexOf(b,x+1);if(x<0||y<0)throw new Error("no "+a);return js.slice(x,y)};
var PVE={f:{costo_fuente:null,lista_on:false,web_on:false}},PVBUSY=!1,PVID=7,PVMSG="",vista="proveedor",llam=[],resp=true,preg=[],P={n:"Prueba",f:{}},re=0,pre=0,qc=0;
const mm=live.match(/every\(\(\[k, v\]\) => \/(.+?)\/\.test\(k\)/)||live.match(/\|\| \(\/(.+?)\/\.test\(k\)/);const rx=new RegExp(mm[1]);
const pvDe=()=>P,pvRe=()=>{re++},pvpRe=()=>{pre++},pvqCargar=()=>{qc++},ccConfirma=async t=>{preg.push(t);return resp},
adm=async(r,body)=>{llam.push([r,body]);const ok=Object.keys(body.f).every(k=>rx.test(k));return ok?{ok:true,j:Object.assign({},P.f,body.f)}:{ok:false,j:{error:"rechazado"}}};
eval(cut("async function pvFichaParcial(","function pvDato(")+cut("async function pvFuente(","function pvFuenteHtml("));
(async()=>{const r={};
 resp=false;await pvFuente("lista");r.cancela=llam.length===0&&PVE.f.costo_fuente===null;
 resp=true;await pvFuente("lista");r.lista=llam.length===1&&JSON.stringify(llam[0][1])==='{"id":7,"f":{"costo_fuente":"lista","lista_on":true}}'&&PVE.f.costo_fuente==="lista"&&PVE.f.lista_on===true&&P.f.costo_fuente==="lista"&&qc===1&&preg.at(-1).includes("Prueba")&&preg.at(-1).includes("Lista")&&PVMSG.includes("Guardado");
 await pvFuente("lista");r.mismo_no_repite=llam.length===1;
 await pvFuente("web");r.web=llam.length===2&&llam[1][1].f.costo_fuente==="web"&&llam[1][1].f.web_on===true&&PVE.f.costo_fuente==="web";
 await pvFuente("ingreso");r.ingreso=llam.length===3&&JSON.stringify(llam[2][1].f)==='{"costo_fuente":"ingreso"}'&&PVE.f.costo_fuente==="ingreso";
 PVBUSY=!0;await pvFuente("lista");r.ocupado=llam.length===3;PVBUSY=!1;
 r.servidor_acepta=["costo_fuente","lista_on","web_on"].every(k=>rx.test(k));
 r.boton=js.includes('"pvFuente(&quot;"+x+"&quot;)"');
 console.log(r);console.log(Object.values(r).every(Boolean)?"TODO OK":"FALLA")})();
