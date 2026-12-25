const fs=require("fs");let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,60));js=js.replace(a,()=>b)};
// Ly 25/12: el botón Ingreso / Lista / Web de la ficha se guarda solo, con cartel (antes quedaba solo en pantalla)
R(`function pvFuente(x){PVE&&(PVE.f.costo_fuente=x,(x==="lista"||x==="web")&&(PVE.f[x+"_on"]=!0),pvRe(),pvpRe())}`,
`async function pvFuente(x){if(!PVE||PVBUSY)return;const N={ingreso:"Ingreso",lista:"Lista",web:"Web"},s=PVE.f.costo_fuente;if(s===x&&(x==="ingreso"||PVE.f[x+"_on"]))return;const p=pvDe(PVID),nom=p?p.n:"este proveedor";if(!await ccConfirma("\\xBFGuardar en "+nom+": el costo sale de "+N[x]+"?","S\\xED, guardar"))return pvRe();const o={costo_fuente:x};(x==="lista"||x==="web")&&(o[x+"_on"]=!0);await pvFichaParcial(o,"Costo: "+N[x]+". Guardado.")}`);
new Function(js);live=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],live);fs.writeFileSync(process.argv[4],js);console.log("ok");
