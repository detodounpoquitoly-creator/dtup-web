const fs=require("fs");
const live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
R(`dec=x=>{if(igu(x))return"<b>NO HAY PARA DECIDIR</b>";if(x.hijo&&x.rev)`,`dec=x=>{if(igu(x)&&!x.rev)return"<b>NO HAY PARA DECIDIR</b>";if(x.hijo&&x.rev)`);
R(`const src=x.nuevo,g=x.ing,w=x.web;`,`const src=x.cm?"ingreso":x.nuevo,g=x.ing,w=x.web;`);
R(`up=x.res_nuevo==="Mayor",a="pvqPedir(`,`up=x.cm?N(g.fin)>N(x.neto):x.res_nuevo==="Mayor",a="pvqPedir(`);
R(`(iq.t?" \\u2014 Diferencia: "+iq.t:"")+"</td>"`,`(iq.t?" \\u2014 Diferencia: "+iq.t:"")+(x.cm&&g&&x.neto!=null&&Math.abs(N(x.neto)-N(g.fin))>1?'<div><b>A revisar:</b> el Neto final guardado ('+pesos(N(x.neto))+") es distinto del ingreso ("+pesos(N(g.fin))+").</div>":"")+"</td>"`);
R(`(x=>x?" \\xB7 "+x+" para revisar que son iguales con diferencia de descuento (no hay para decidir)":"")((q.filas||[]).filter(x=>x.rev&&igu(x)).length)`,
  `(N(q.neto_distinto)?" \\xB7 "+N(q.neto_distinto)+" con Web e Ingreso iguales pero el Neto final guardado distinto (para revisar)":"")`);
new Function(js);
fs.writeFileSync("/tmp/live_nd.js",live.slice(0,i+15)+JSON.stringify(js)+live.slice(j));fs.writeFileSync("/tmp/app_nd.js",js);console.log("ok");
