const fs=require("fs");let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,60));js=js.replace(a,()=>b)};
// Ly 25/12: sin casilla "Descuento incluido"; el descuento sale siempre de la columna de cada producto
R(`if(b==="lista")h+='<div class="pvimpc">'+pvChkHtml("lista_desc_con",f.lista_desc_con!==!1,"Descuento incluido")+'<span class="sub">Marcado: la lista ya trae el descuento habitual del producto.</span></div>';`,``);
R(`'. Cada cambio se guarda solo, con cartel de confirmaci\\xF3n.</p>`,`'. Cada cambio se guarda solo, con cartel de confirmaci\\xF3n. El descuento sale siempre de la columna de cada producto.</p>`);
new Function(js);live=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],live);fs.writeFileSync(process.argv[4],js);console.log("ok");
