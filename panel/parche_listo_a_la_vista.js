const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// lo decidido sigue a la vista con "Listo", aunque ya no quede para revisar
R(`function pvqPedir(id,item,acc,src){`,`let PVKHECHO={};function pvqPedir(id,item,acc,src){`);
R(`r.ok&&r.j?(PVK=r.j,PVKCONF=null,`,`r.ok&&r.j?(PVK=r.j,PVKHECHO[c.id]={acc:c.acc,src:c.src},PVKCONF=null,`);
R(`fs=(q.filas||[]).filter(x=>PVKTODOS||x.rev),`,`fs=(q.filas||[]).filter(x=>PVKTODOS||x.rev||PVKHECHO[x.id]),`);
R(`+fte(x,iq)+"</td>"`,`+fte(x,iq)+(k=>k?'<div class="pvhecho"><b>Listo:</b> '+(k.acc==="aplicar"?"costo cambiado con "+NOM[k.src]+". Neto final "+(x.neto==null?"sin costo":pesos(N(x.neto))):"se dej\\xF3 como estaba")+(x.rev?"":". Ya no queda para revisar")+".</div>":"")(PVKHECHO[x.id])+"</td>"`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
const css=".pvfte{margin-top:6px}";
if(out.split(css).length!==2)throw new Error("css ancla");
out=out.replace(css,()=>css+".pvhecho{margin-top:6px;padding:6px 8px;border:1px solid #111113;border-radius:8px}");
fs.writeFileSync("/tmp/live_hecho.js",out);fs.writeFileSync("/tmp/app_hecho.js",js);console.log("ok");
