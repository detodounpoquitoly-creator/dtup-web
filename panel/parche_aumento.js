const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// Ly 24/12 02:12-02:16: lista menor y más vieja que el ingreso = aumento (las listas son con IVA); renglón Lista completo como el de Ingreso
R(`return{k,t1,t2,ob,ya,`,`return{k,t1,t2,ob,ya,au:t1&&g.c01!=null&&w.c01!=null?N(g.c01)>N(w.c01)+1?"Aumentó: el ingreso tiene Costo-01 "+pesos(N(g.c01))+" y la "+lw+" "+pesos(N(w.c01))+".":N(g.c01)<N(w.c01)-1?"Bajó: el ingreso tiene Costo-01 "+pesos(N(g.c01))+" y la "+lw+" "+pesos(N(w.c01))+".":"Mismo Costo-01 en el ingreso y en la "+lw+".":"",`);
R(`esc(M.t2)+(M.est?`,`esc(M.t2)+(M.au?"<div>"+esc(M.au)+"</div>":"")+(M.est?`);
R(`'<div class="pvqalerta"><b>'+M.t1+"</b> "+esc(M.t2)+"</div>"`,`'<div class="pvqalerta"><b>'+M.t1+"</b> "+esc(M.t2)+(M.au?" "+esc(M.au):"")+"</div>"`);
R(`"<b>"+esc(w2.res)+(w2.res==="Mayor"?`,`"<b>"+esc(w2.res)+(M&&M.t1?" \\xB7 "+lw+" vieja":w2.res==="Mayor"?`);
R(`ren1(x.hijo?(w&&w.fuente==="lista"?"Lista":"Web"):bq(`,`(w&&w.calc&&!x.hijo?ren(bq(x,M,"web",w.fuente==="lista"?"Lista":"Web",!0),w.calc,w.f):ren1(x.hijo?(w&&w.fuente==="lista"?"Lista":"Web"):bq(`);
R(`w&&w.p!=null?w.c01:null)`,`w&&w.p!=null?w.c01:null))`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],out);fs.writeFileSync(process.argv[4],js);console.log("ok");
