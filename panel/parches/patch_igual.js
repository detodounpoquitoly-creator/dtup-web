const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// Ly 24/12 16:15-16:26: sin renglón Neto final; arriba "Ingreso = Lista - Costo: X - Neto: Y" o "REVISAR - LISTA ≠ INGRESO"
R(`let k=null,t1="",t2="";if(g&&hw){if(gf>wf){k="ingreso";t1="ACTUALIZAR "+LW.toUpperCase()+" ..!";t2="Costo por ingreso por fecha más actualizada en ingresos."}else if(gf<wf){k="web";t2="Costo por "+lw+" por fecha más actualizada en "+dl+"."}else{k="ingreso";t2="Costo por ingreso: misma fecha que "+dl+"."}}`,
  `let k=null,t1="",t2="",eq=null;if(g&&hw){k=gf>=wf?"ingreso":"web";eq=g.c01!=null&&w.c01!=null&&Math.abs(N(g.c01)-N(w.c01))<=1;t1=eq?"Ingreso = "+LW+" - Costo: "+pc(w.c01)+" - Neto: "+pp(w.calc?w.calc.fin:w.p):"REVISAR - "+LW.toUpperCase()+" ≠ INGRESO"}`);
R(`return{k,el,t1,t2,ob,ya,au:t1&&g.c01!=null`,`return{k,el,eq,t1,t2,ob,ya,au:!1&&g.c01!=null`);
R(`'+ren1("Neto final",x.neto,x.neto_f,"Sin costo",x.cb)+ren(`,`'+ren(`);
R(`'</tbody></table><p class="sub">Neto final: el guardado en el sistema.'+(g?" Ingreso: del`,`'</tbody></table><p class="sub">'+(g?"Ingreso: del`);
R(`+(x.cb!=null&&N(x.cb)?" Costo-01 del Neto final: el guardado en el producto.":"")+"</p>":"")`,`+"</p>":"")`);
R(`'<p class="sub"><b>Por fecha:</b> '+c.al+" con ACTUALIZAR "+LW.toUpperCase()+" (el ingreso es más nuevo que la "+lw+") \\xB7 "+c.lw+" con la "+lw+" más nueva \\xB7 "+c.mi+" con la misma fecha \\xB7 "`,
  `'<p class="sub"><b>Ingreso y '+LW+':</b> '+c.al+" con Ingreso = "+LW+" \\xB7 "+c.lw+" con REVISAR - "+LW.toUpperCase()+" ≠ INGRESO \\xB7 "`);
R(`M.t1?c.al++:M.k==="web"&&x.ing?c.lw++:M.k==="ingreso"&&x.web&&x.web.p!=null?c.mi++:`,`M.eq===!0?c.al++:M.eq===!1?c.lw++:`);
R(`est:(el?"Costo elegido por vos: "`,`est:(el&&eq!==!0?"Costo elegido por vos: "`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],out);fs.writeFileSync(process.argv[4],js);console.log("ok");
