const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8"),live=fs.readFileSync(process.argv[3],"utf8");
const a=js.indexOf("function pvLy("),fin='volvi\\xF3 a estar activo.",pintar()}';const b=js.indexOf(fin)+fin.length;if(a<0||b<fin.length)throw new Error("no bloque");
var YO={perfil:"absoluta"},PV=[{id:20,n:"Nestl\xE9",est:"ACTIVO"}],PVID=20,PVE={f:{}},PVBUSY=!1,PVMSG="",PVNUEVO=null,llam=[],resp=true,preg=[],pinto=0,abrio=null,cargo=0,R={};
const esc=s=>String(s),pesos=n=>"$"+n,pintar=()=>{pinto++},ccConfirma=async t=>{preg.push(t);return resp},pvDe=id=>PV.find(p=>p.id===id)||null,
pvAbrir=id=>{abrio=id;PVMSG=""},pvCargar=async()=>{cargo++;PV.push({id:66,n:"Prov Nuevo",est:"ACTIVO"})},
adm=async(r,body)=>{llam.push([r,body]);if(r==="prov_nuevo")return R.nuevo||{ok:true,j:{id:66}};if(r==="prov_borrar_info")return{ok:true,j:{prod:56,comp:42,saldo:-8110866.38}};if(r==="prov_borrar")return{ok:true,j:{id:body.id,est:body.borrar?"BORRADO":"ACTIVO"}};return{ok:false,j:{}}};
eval(js.slice(a,b));
// rutas reales del servidor
const ruta=n=>{const x=live.indexOf("        "+n+": () =>"),y=(()=>{const re=/\n        [a-z]/g;re.lastIndex=x+10;return re.exec(live).index})();let src=live.slice(x+("        "+n+": ").length,y).trim().replace(/,$/,"");return src};
const txt=(v,max)=>typeof v==="string"&&v.length<=max;
const run=(n,body)=>{const b=body;return eval("("+ruta(n)+")")()};
(async()=>{const r={};
 pvNuevoAbrir();r.abre=PVNUEVO&&PVNUEVO.rs===""&&pinto===1;
 const h=pvNuevoHtml();r.form=h.includes("Raz\xF3n social *")&&h.includes("pvNuevoCrear()")&&h.includes("Cancelar")&&!h.includes("<select");
 await pvNuevoCrear();r.falta_rs=llam.length===0&&PVMSG.includes("Falta");
 PVNUEVO.rs="  Prov Nuevo ";PVNUEVO.cuit="20-1";resp=false;await pvNuevoCrear();r.cancela=llam.length===0&&PVNUEVO!==null;
 resp=true;await pvNuevoCrear();r.crea=llam.length===1&&JSON.stringify(llam[0])==='["prov_nuevo",{"rs":"Prov Nuevo","cuit":"20-1","tel":"","cont":"","mail":""}]'&&preg.at(-1)==="\xBFCrear el proveedor Prov Nuevo?"&&PVNUEVO===null&&cargo===1&&abrio===66&&PVMSG.includes("Proveedor creado");
 PVNUEVO={rs:"Nestl\xE9"};R.nuevo={ok:false,j:{error:"Ya existe un proveedor con ese nombre: Nestl\xE9"}};await pvNuevoCrear();r.duplicado=PVMSG.includes("Ya existe")&&PVNUEVO!==null&&PVBUSY===false;R.nuevo=null;PVNUEVO=null;
 r.ficha_html=pvBorrarHtml(PV[0]).includes("pvBorrar(true)")&&pvBorrarHtml(PV[0]).includes("No se borra de la base");
 const n=llam.length;resp=false;await pvBorrar(true);r.borrar_cartel=preg.at(-1).includes("56 productos, 42 comprobantes y saldo $-8110866.38")&&llam.length===n+1&&PV[0].est==="ACTIVO";
 resp=true;await pvBorrar(true);r.borra=llam.at(-1)[0]==="prov_borrar"&&llam.at(-1)[1].borrar===true&&PV[0].est==="BORRADO"&&PVMSG.includes("qued\xF3 borrado");
 r.html_borrado=pvBorrarHtml(PV[0]).includes("Volver a activar")&&pvBorrarHtml(PV[0]).includes("pvBorrar(false)");
 await pvBorrar(false);r.reactiva=llam.at(-1)[1].borrar===false&&PV[0].est==="ACTIVO"&&preg.at(-1).includes("Volver a activar");
 YO={perfil:"administrador"};r.otro_perfil=pvBorrarHtml(PV[0])===""&&(pvNuevoAbrir(),true)&&PVNUEVO===null;YO={perfil:"absoluta"};
 r.lista_btn=js.includes(`(pvLy()&&!PVNUEVO?'<button type="button" class="neg" onclick="pvNuevoAbrir()">Agregar proveedor</button>':"")`)&&js.includes(`+(PVNUEVO?pvNuevoHtml():"")+'<input id="pvq"`)&&js.includes(`' <span class="pvtag">borrado</span>'`)&&js.includes(`+"</div>"+pvBorrarHtml(p),m.innerHTML=h}`);
 r.srv_nuevo=!!run("prov_nuevo",{rs:"X",cuit:"",tel:"",cont:"",mail:""})&&!run("prov_nuevo",{rs:"  "})&&run("prov_nuevo",{rs:"X"})[0]==="panel_proveedor_nuevo";
 r.srv_borrar=run("prov_borrar",{id:5,borrar:true})[0]==="panel_proveedor_borrar"&&!run("prov_borrar",{id:5,borrar:"si"})&&run("prov_borrar_info",{id:5})[0]==="panel_proveedor_borrar_info";
 console.log(r);console.log(Object.values(r).every(Boolean)?"TODO OK":"FALLA")})();
