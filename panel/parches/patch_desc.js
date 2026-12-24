const fs=require("fs");let live=fs.readFileSync(process.argv[2],"utf8");
const L=(a,b)=>{const n=live.split(a).length-1;if(n!==1)throw new Error("ancla "+n);live=live.replace(a,()=>b)};
// el servidor no dejaba pasar la casilla nueva "Descuento incluido" (lista_desc_con)
L(`|costo_fuente|ingreso_iva_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/`,`|costo_fuente|ingreso_iva_con|lista_desc_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/`);
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla js "+n);js=js.replace(a,()=>b)};
// "Guardar cambios" mandaba datos_comp y el servidor rechazaba toda la ficha: mandar solo los campos que la ficha guarda
R(`Object.keys(f).forEach(k=>{k!=="modificado_at"&&k!=="modificado_por"&&(fi[k]=f[k])})`,`Object.keys(f).forEach(k=>{/^(alta|lista_on|lista_fuente|lista_link|web_on|web_link|web_usuario|actualizar|recordatorio_dias|costo_fuente|ingreso_iva_con|lista_desc_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/.test(k)&&(fi[k]=f[k])})`);
new Function(js);live=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],live);fs.writeFileSync(process.argv[4],js);console.log("ok");
