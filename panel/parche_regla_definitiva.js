const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// 1) botón de fuente por producto, resaltado el activo
R(`,fila=x=>{const g=x.ing,w=x.web,nv=NOM[x.nuevo]||"Neto final",hay=x.neto!=null||g||w,iq=igu(x);`,
  `,fte=(x,iq)=>{if(x.hijo)return'<div class="sub">Fuente: sigue al producto padre</div>';const a=x.activa,g=x.ing,w=x.web,id=Number(x.id),b=(k,t,ok)=>'<button type="button" class="'+(a===k?"sel":"")+'"'+(!ly||a===k||!ok||PVKBUSY?" disabled":"")+' onclick="pvqPedir('+id+","+(k==="ingreso"&&g?Number(g.item):0)+",&quot;aplicar&quot;,&quot;"+k+'&quot;)">'+t+"</button>";return'<div class="pvfte"><span class="opc">'+b("web",LW,!!(w&&w.calc))+b("ingreso","Ingreso",!!g)+'</span><div class="sub">'+(a?(x.activa_g?"El Neto final sale de: ":"El Neto final coincide con: ")+"<b>"+NOM[a]+"</b>":"El Neto final no coincide con ninguna fuente")+"</div>"+(x.cm&&!iq&&x.sis?'<div><b>A revisar:</b> el Neto final guardado ('+pesos(N(x.neto))+") no es el que da su Costo-01 con el descuento del producto y los impuestos ("+pesos(N(x.sis.fin))+").</div>":"")+"</div>"},fila=x=>{const g=x.ing,w=x.web,nv=NOM[x.nuevo]||"Neto final",hay=x.neto!=null||g||w,iq=igu(x);`);
R(`esc(x.n)+(x.rev?'<div class="sub"><b>Para revisar</b></div>':"")+"</td>"`,`esc(x.n)+(x.rev?'<div class="sub"><b>Para revisar</b></div>':"")+fte(x,iq)+"</td>"`);
// 2) Subir/Bajar: misma fuente que manda; neto distinto se compara con el recalculado
R(`const src=x.cm?"ingreso":x.nuevo,`,`const src=x.nuevo,`);
R(`up=x.cm?N(g.fin)>N(x.neto):x.res_nuevo==="Mayor"`,`up=x.cm?N(x.sis&&x.sis.fin)>N(x.neto):x.res_nuevo==="Mayor"`);
R(`(x.cm&&g&&x.neto!=null&&Math.abs(N(x.neto)-N(g.fin))>1?'<div><b>A revisar:</b> el Neto final guardado ('+pesos(N(x.neto))+") es distinto del ingreso ("+pesos(N(g.fin))+").</div>":"")`,
  `(x.cm&&x.sis?'<div><b>A revisar:</b> el Neto final guardado ('+pesos(N(x.neto))+") no es el que da su Costo-01 con el descuento del producto y los impuestos ("+pesos(N(x.sis.fin))+").</div>":"")`);
// 3) carteles de confirmación
R(`", que es el precio de la "+lw+" sin IVA, y recalcular?`,`", que es el precio de la "+lw+" sin impuestos"+(lw==="lista"&&(N(w.pd1)||N(w.pd2))?" ni descuento habitual":"")+", y recalcular?`);
R(`(N(g.pd1)!==N(g.d1)||N(g.pd2)!==N(g.d2))&&(t+=" Ojo: el comprobante tiene Desc-01 "+N(g.d1)+" %"+(N(g.d2)?" y Desc-02 "+N(g.d2)+" %":"")+", y el producto hoy tiene "+N(g.pd1)+" %"+(N(g.pd2)?" y "+N(g.pd2)+" %":"")+". El descuento del comprobante tambi\\xE9n pasa al producto.")`,
  `t+=" Los descuentos del producto quedan como est\\xE1n ("+N(g.pd1)+" %"+(N(g.pd2)?" y "+N(g.pd2)+" %":"")+").",(N(g.pd1)!==N(g.d1)||N(g.pd2)!==N(g.d2))&&(t+=" El comprobante tuvo Desc-01 "+N(g.d1)+" %"+(N(g.d2)?" y Desc-02 "+N(g.d2)+" %":"")+": queda solo como referencia, no pasa al producto.")`);
// 4) resumen
R(`" con "+LW+" e Ingreso iguales pero el Neto final guardado distinto (para revisar)"`,`" con el Costo-01 igual pero el Neto final guardado distinto (para revisar)"`);
R(`". Subir o Bajar cambia el Costo-01 y recalcula el Neto final con los descuentos del comprobante y los impuestos del producto.</p>"`,
  `". Fuente del Neto final: "+N(q.activa_web)+" "+LW+" \\xB7 "+N(q.activa_ingreso)+" Ingreso"+(N(q.activa_ninguna)?" \\xB7 "+N(q.activa_ninguna)+" sin coincidir con ninguna":"")+". Elegir "+LW+" o Ingreso, o Subir o Bajar, toma solo el Costo-01 de esa fuente, le aplica el descuento habitual del producto y le suma sus impuestos. Mayor o Menor compara Costo-01 contra Costo-01.</p>"`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
const css=".pvqwrap,.pvqcalc{overflow-x:auto}";
if(out.split(css).length!==2)throw new Error("css ancla");
out=out.replace(css,()=>css+".pvfte{margin-top:6px}.pvfte .opc button{padding:4px 10px;font-size:13px}.pvfte button.sel:disabled{opacity:1}");
fs.writeFileSync("/tmp/live_regla.js",out);fs.writeFileSync("/tmp/app_regla.js",js);console.log("ok");
