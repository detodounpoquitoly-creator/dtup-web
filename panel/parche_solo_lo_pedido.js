const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// Ly 24/12 02:23: dejar solo lo que pidió (bloque con nombre, resultado, Ocultar cálculo y renglones con botones); los dos botones funcionan
R(`function pvqVer(id){PVKVER[id]=!PVKVER[id],pvRe()}`,`function pvqVer(id){PVKVER[id]=PVKVER[id]===!1,pvRe()}`);
R(`const ob=k==="ingreso"?N(g.pred):k==="web"&&w.calc?N(w.fin):null,ya=ob!=null&&x.neto!=null&&Math.abs(N(x.neto)-ob)<=1;return{k,`,
  `const el=x.activa_g&&(x.activa==="ingreso"&&g||x.activa==="web"&&w&&w.calc)?x.activa:null;k=el||k;const ob=k==="ingreso"?N(g.pred):k==="web"&&w.calc?N(w.fin):null,ya=ob!=null&&x.neto!=null&&Math.abs(N(x.neto)-ob)<=1;return{k,el,`);
R(`est:k&&ob!=null?ya?"El Neto final ya tiene este costo."`,`est:(el?"Costo elegido por vos: "+(el==="ingreso"?"Ingreso":LW)+". ":"")+(k&&ob!=null?ya?"El Neto final ya tiene este costo."`);
R(`" para cargarlo.":""):""}}`,`" para cargarlo.":""):"")}}`);
R(`(!ly||!ok||PVKBUSY||x.activa===k&&(!M||M.k!==k||M.ya)||on&&M.ya?" disabled":"")`,`(!ly||!ok||PVKBUSY||on&&M.ya&&!!M.el?" disabled":"")`);
R(`<div class="pvqwrap"><table><thead><tr><th>Decidir</th><th>Producto</th><th class="n">Neto final</th><th class="n">Ingreso</th><th>Resultado</th><th>Web / Lista</th><th></th></tr></thead><tbody>`,`<div class="pvqwrap"><table><tbody>`);
R(`". Elegir "+LW+" o Ingreso, o Subir o Bajar, toma`,`". Elegir "+LW+" o Ingreso toma`);
// fila nueva: solo el bloque
const a=js.indexOf(`,fila=x=>{const g=x.ing,w=x.web,M=mf(x),nv=`),b=js.indexOf(`,h};return'<div class="ecard pvsec">`,a);
const old=js.slice(a,b+3),t0=old.indexOf(`<table><thead><tr><th>Rengl`),t1=old.indexOf(`</p></div></td></tr>"),h}`);
if(a<0||b<0||t0<0||t1<0)throw new Error("fila");
const calc=old.slice(t0,t1+4); // '<table>...</p>'
const nueva=`,fila=x=>{const g=x.ing,w=x.web,M=mf(x),hay=x.neto!=null||g||w,ab=PVKVER[x.id]!==!1;let h='<tr><td colspan="7"><div class="pvqcalc"><div class="pvqcab"><div class="pvqnom">'+esc(x.n)+'</div><div class="pvqres">'+(M.t1?"<b>"+M.t1+"</b><br>":"")+esc(M.t2)+(M.au?"<div>"+esc(M.au)+"</div>":"")+(M.est?'<div class="sub">'+esc(M.est)+"</div>":"")+"</div>"+(hay?'<button type="button" onclick="pvqVer('+Number(x.id)+')">'+(ab?"Ocultar cálculo":"Ver cálculo")+"</button>":"")+"</div>"+(ab&&hay?'`+calc+`":"")+"</div></td></tr>"+conf(x);return h}`;
js=js.slice(0,a)+nueva+js.slice(b+3);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],out);fs.writeFileSync(process.argv[4],js);console.log("ok");
