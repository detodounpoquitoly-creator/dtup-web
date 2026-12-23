const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// 1) Costo-01 completo en cada renglón de Ver cálculo
R(`ren1=(nom,v,f,sin)=>"<tr><td><b>"+nom+'</b></td><td colspan="13"></td><td class="n">'`,
  `ren1=(nom,v,f,sin,c)=>"<tr><td><b>"+nom+'</b></td><td class="n">'+(v==null?'<span class="sub">'+sin+"</span>":c==null||!N(c)?'<span class="sub">Sin Costo-01</span>':pc(c))+'</td><td colspan="12"></td><td class="n">'`);
R(`ren1("Neto final",x.neto,x.neto_f,"Sin costo")`,`ren1("Neto final",x.neto,x.neto_f,"Sin costo",x.cb)`);
R(`ren1(w&&w.fuente==="lista"?"Lista":"Web",w?w.p:null,w&&w.f,w?"No encontrado":"Sin leer todav\\xEDa")`,`ren1(w&&w.fuente==="lista"?"Lista":"Web",w?w.p:null,w&&w.f,w?"No encontrado":"Sin leer todav\\xEDa",w&&w.p!=null?w.c01:null)`);
R(`" Web: el precio tal cual vino de la web."):"")`,`" Web: el precio tal cual vino de la web.")+" Su Costo-01 es ese precio sin impuestos"+(w.fuente==="lista"?" ni descuento habitual":"")+", seg\\xFAn el Tipo de costo de la ficha.":"")+(x.cb!=null&&N(x.cb)?" Costo-01 del Neto final: el guardado en el producto.":"")`);
// 2) los % de Lista y productos también piden confirmación antes de guardar
R(`PVPMSG="El porcentaje va de 0 a 100.",pvpRe();el.disabled=!0;`,
  `PVPMSG="El porcentaje va de 0 a 100.",pvpRe();if(!await ccConfirma("\\xBFGuardar "+c[2]+" "+(v==null?"vac\\xEDo":String(v).replace(".",",")+" %")+" en "+x.n+"?","S\\xED, guardar"))return el.value=x[k]==null?"":String(x[k]).replace(".",","),void 0;el.disabled=!0;`);
new Function(js);
fs.writeFileSync("/tmp/live_c01.js",live.slice(0,i+15)+JSON.stringify(js)+live.slice(j));fs.writeFileSync("/tmp/app_c01.js",js);console.log("ok");
