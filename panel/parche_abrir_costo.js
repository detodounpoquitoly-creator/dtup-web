const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// Ly 24/12 03:03 y 03:09 (dibujo de la ficha): botón Abrir en Costo despliega el bloque Web/Lista con el Tipo de costo; Tipo de costo en tres columnas con ✓ / ■
R(`function pvCosto(b){const f=PVE.f;let h='<p class="pvsub">Tipo de costo</p>';return PV_IMP.forEach(x=>{const k=b+"_"+x[0],con=!!f[k+"_con"];h+='<div class="pvimp"><span><b>'+x[1]+'</b></span><span class="opc">'+pvBtn(con,"Con "+x[1],"pvSet(&quot;"+k+"_con&quot;,true)")+pvBtn(!con,"Sin "+x[1],"pvSet(&quot;"+k+"_con&quot;,false)")+"</span>"+(con?"<span></span>":`,
  `let PVABR=!1;function pvCosto(b){const f=PVE.f,L={iva:"Iva",piibb:"PIIBB",piva:"PIVA"};let h='<p class="pvsub">Tipo de costo</p><div class="pvimp3">';return PV_IMP.forEach(x=>{const k=b+"_"+x[0],con=!!f[k+"_con"],t=L[x[0]]||x[1];h+='<div class="pvimpc">'+pvBtn(con,(con?"✓":"■")+" Con "+t,"pvSet(&quot;"+k+"_con&quot;,true)")+pvBtn(!con,(con?"■":"✓")+" Sin "+t,"pvSet(&quot;"+k+"_con&quot;,false)")+(con?"":`);
R(`oninput="pvPct(&quot;'+k+'_pct&quot;,this.value)"> %</label>')+"</div>"}),h}`,`oninput="pvPct(&quot;'+k+'_pct&quot;,this.value)"> %</label>')+"</div>"}),h+"</div>"}`);
R(`": sus datos y su tipo de costo est\\xE1n en el bloque "+N[fu]+", ac\\xE1 abajo.</p>";return h+"</div>"}`,
  `": sus datos y su tipo de costo est\\xE1n en el bloque "+N[fu]+", ac\\xE1 abajo.</p>"+'<div class="pvabr"><button type="button" onclick="PVABR=!PVABR;pvRe()">'+(PVABR?"Cerrar":"Abrir")+"</button></div>";return h+"</div>"}`);
R(`function pvBloque(b){const f=PVE.f,on=!!f[b+"_on"],tit=b==="lista"?"Lista":"Web";if(f.costo_fuente!==b)return"";`,`function pvBloque(b){const f=PVE.f,on=!!f[b+"_on"],tit=b==="lista"?"Lista":"Web";if(f.costo_fuente!==b||!PVABR)return"";`);
R(`PVK=null,PVKTODOS=!1,PVKVER={},PVKCONF=null,PVKMSG="",pvqCargar()}`,`PVABR=!1,PVK=null,PVKTODOS=!1,PVKVER={},PVKCONF=null,PVKMSG="",pvqCargar()}`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
const css=".pvfte{margin-top:6px}";if(out.split(css).length!==2)throw new Error("css");
out=out.replace(css,()=>css+".pvabr{display:flex;justify-content:flex-end;margin-top:8px}.pvimp3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:6px 0}.pvimpc{display:flex;flex-direction:column;gap:6px;align-items:flex-start}.pvimpc>button{min-width:150px;text-align:left}@media(max-width:640px){.pvimp3{grid-template-columns:1fr}}");
fs.writeFileSync(process.argv[3],out);fs.writeFileSync(process.argv[4],js);console.log("ok");
