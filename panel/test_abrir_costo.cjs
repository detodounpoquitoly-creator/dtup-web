const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const a=js.indexOf("let PVABR=!1;"),b=js.indexOf("function pintarProvFicha");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pv=js.slice(js.indexOf("function pvSet(k,v)"),js.indexOf("function pvB(F)"));
const PV_IMP=[["iva","IVA"],["piibb","Perc. IIBB"],["piva","Perc. IVA"]];let PVE={f:{costo_fuente:"web",web_on:true,web_link:"https://x.com",web_iva_con:true,web_piibb_con:false,web_piibb_pct:3,web_piva_con:true}},rep=0;const pvRe=()=>{rep++},pvpRe=()=>{};
eval(js.slice(js.indexOf("function pvSet(k,v)"),b).replace(/function pvRe\(\)\{[^}]*\}/,"")+";globalThis.setAbr=v=>{PVABR=v};");
const c1=pvFuenteHtml({nc:3}),b1=pvBloque("web");setAbr(true);const b2=pvBloque("web"),c2=pvFuenteHtml({nc:3});
const r={
 abrir_boton:c1.includes('<div class="pvabr"><button type="button" onclick="PVABR=!PVABR;pvRe()">Abrir</button></div>'),
 cerrado_oculto:b1==="",
 abierto_visible:b2.includes("Tipo de costo")&&b2.includes("Link web"),
 cerrar_texto:c2.includes(">Cerrar</button>"),
 tres_columnas:(b2.match(/class="pvimpc"/g)||[]).length===3&&b2.includes('<div class="pvimp3">'),
 marcas:b2.includes('class="sel" onclick="pvSet(&quot;web_iva_con&quot;,true)">✓ Con Iva')&&b2.includes('>■ Sin Iva<')&&b2.includes('>■ Con PIIBB<')&&b2.includes('class="sel" onclick="pvSet(&quot;web_piibb_con&quot;,false)">✓ Sin PIIBB')&&b2.includes('✓ Con PIVA'),
 pct_sin:b2.includes('value="3"'),
};
pvSet("web_iva_con",false);const b3=pvBloque("web");r.toque_cambia=b3.includes('>■ Con Iva<')&&b3.includes('✓ Sin Iva')&&rep>0;
console.log(r,Object.values(r).every(Boolean)?"TODO OK":"FALLA");
