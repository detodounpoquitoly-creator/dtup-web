const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// Ly 24/12: manda la fecha más nueva entre Ingreso y Lista/Web; resultado arriba al lado del producto; botones al principio de cada renglón con precarga
R(`,pp=v=>pc(v).replace(/,00$/,""),ren=`,
`,pp=v=>pc(v).replace(/,00$/,""),mf=x=>{if(x.hijo)return{k:null,t1:"",t2:"Fraccionado: su costo sigue al producto padre.",est:"",ya:!1};const g=x.ing,w=x.web,hw=!!(w&&w.p!=null),dl=lw==="lista"?"la lista":"la web",gf=g&&g.f||"",wf=w&&w.f||"";let k=null,t1="",t2="";if(g&&hw){if(gf>wf){k="ingreso";t1="ACTUALIZAR "+LW.toUpperCase()+" ..!";t2="Costo por ingreso por fecha más actualizada en ingresos."}else if(gf<wf){k="web";t2="Costo por "+lw+" por fecha más actualizada en "+dl+"."}else{k="ingreso";t2="Costo por ingreso: misma fecha que "+dl+"."}}else if(g){k="ingreso";t2="Costo por ingreso: "+(w?"no está en "+dl:dl+" no se leyó todavía")+"."}else if(hw){k="web";t2="Costo por "+lw+": no hay ingreso."}else t2="Sin ingreso ni "+lw+".";const ob=k==="ingreso"?N(g.pred):k==="web"&&w.calc?N(w.fin):null,ya=ob!=null&&x.neto!=null&&Math.abs(N(x.neto)-ob)<=1;return{k,t1,t2,ob,ya,est:k&&ob!=null?ya?"El Neto final ya tiene este costo.":"El Neto final ("+(x.neto==null?"sin costo":pesos(N(x.neto)))+") no es el "+(k==="ingreso"?"del ingreso":"de la "+lw)+" ("+pesos(ob)+")."+(ly?" Tocá "+(k==="ingreso"?"Ingreso":LW)+" para cargarlo.":""):""}},bq=(x,M,k,t,ok)=>{const g=x.ing,on=!!M&&M.k===k;return'<button type="button" class="pvqbt'+(on?" sel":"")+'"'+(!ly||!ok||PVKBUSY||x.activa===k&&(!M||M.k!==k||M.ya)||on&&M.ya?" disabled":"")+' onclick="pvqPedir('+Number(x.id)+","+(k==="ingreso"&&g?Number(g.item):0)+",&quot;aplicar&quot;,&quot;"+k+'&quot;)">'+t+"</button>"},ren=`);
R(`fila=x=>{const g=x.ing,w=x.web,nv=NOM[x.nuevo]`,`fila=x=>{const g=x.ing,w=x.web,M=mf(x),nv=NOM[x.nuevo]`);
R(`"</td><td>"+esc(x.n)+(x.rev?'<div class="sub"><b>Para revisar</b></div>':"")`,
  `"</td><td>"+esc(x.n)+(x.rev?'<div class="sub"><b>Para revisar</b></div>':"")+(M&&M.t1?'<div class="pvqalerta"><b>'+M.t1+"</b> "+esc(M.t2)+"</div>":"")`);
R(`<tr><td colspan="7"><div class="pvqcalc"><table>`,
  `<tr><td colspan="7"><div class="pvqcalc"><div class="pvqcab"><div class="pvqnom">'+esc(x.n)+'</div><div class="pvqres">'+(M.t1?"<b>"+M.t1+"</b><br>":"")+esc(M.t2)+(M.est?'<div class="sub">'+esc(M.est)+"</div>":"")+'</div><button type="button" onclick="pvqVer('+Number(x.id)+')">Ocultar cálculo</button></div><table>`);
R(`ren("Ingreso",g,g&&g.f)`,`ren(x.hijo?"Ingreso":bq(x,M,"ingreso","Ingreso",!!g),g,g&&g.f)`);
R(`ren1(w&&w.fuente==="lista"?"Lista":"Web",w?w.p:null`,`ren1(x.hijo?(w&&w.fuente==="lista"?"Lista":"Web"):bq(x,M,"web",w&&w.fuente==="lista"?"Lista":"Web",!!(w&&w.calc)),w?w.p:null`);
R(`const src=x.ivad?"web":x.nuevo,g=x.ing,w=x.web;`,`const src=x.mfi?"ingreso":x.ivad?"web":x.nuevo,g=x.ing,w=x.web;`);
R(`up=x.ivad?!1:x.cm?`,`up=x.mfi?N(g.pred)>N(x.neto):x.ivad?!1:x.cm?`);
R(`+"</div>"},fila=`,`+(x.mfi&&x.ing?'<div><b>A revisar:</b> el ingreso ('+pvqF(x.ing.f)+") es más nuevo que la "+lw+" y con su Costo-01 el Neto final da "+pesos(N(x.ing.pred))+"; el guardado es "+pesos(N(x.neto))+".</div>":"")+"</div>"},fila=`);
R(`(N(q.iva_doble)?`,`(N(q.ingreso_nuevo_distinto)?" \\xB7 "+N(q.ingreso_nuevo_distinto)+" con el ingreso más nuevo que la "+lw+" y el Neto final distinto (para revisar)":"")+(N(q.iva_doble)?`);
R(`Mayor o Menor compara Costo-01 contra Costo-01.</p>"`,`Mayor o Menor compara Costo-01 contra Costo-01.</p>"+(c=>'<p class="sub"><b>Por fecha:</b> '+c.al+" con ACTUALIZAR "+LW.toUpperCase()+" (el ingreso es más nuevo que la "+lw+") \\xB7 "+c.lw+" con la "+lw+" más nueva \\xB7 "+c.mi+" con la misma fecha \\xB7 "+c.si+" solo con ingreso \\xB7 "+c.sl+" solo con "+lw+" \\xB7 "+c.nn+" sin ingreso ni "+lw+(c.hj?" \\xB7 "+c.hj+" fraccionados (siguen al padre)":"")+". En Ver cálculo, el botón resaltado es el que corresponde por fecha.</p>")((q.filas||[]).reduce((c,x)=>{const M=mf(x);x.hijo?c.hj++:M.t1?c.al++:M.k==="web"&&x.ing?c.lw++:M.k==="ingreso"&&x.web&&x.web.p!=null?c.mi++:M.k==="ingreso"?c.si++:M.k==="web"?c.sl++:c.nn++;return c},{al:0,lw:0,mi:0,si:0,sl:0,nn:0,hj:0}))`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
const css=".pvfte{margin-top:6px}";
if(out.split(css).length!==2)throw new Error("css");
out=out.replace(css,()=>css+".pvqcab{display:flex;align-items:flex-start;gap:16px;margin:4px 0 12px}.pvqnom{font-size:28px;font-weight:600;line-height:1.1}.pvqres{flex:1;font-size:15px;line-height:1.4}.pvqalerta{margin-top:4px}.pvqbt{min-width:72px;padding:6px 12px}");
fs.writeFileSync(process.argv[3],out);fs.writeFileSync(process.argv[4],js);console.log("ok");
