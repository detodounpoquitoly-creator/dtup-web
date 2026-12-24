const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// casilla que muestra todo el texto + lo que hizo Claude con esa tarea
R(`function tpInstrHtml(id){const i=TPI[id];return '<textarea rows="2" placeholder="Escribí qué hago"`,
  `function tpInstrHtml(id){const i=TPI[id],nl=i&&i.t?String(i.t).split("\\n").length:1;return '<textarea rows="'+Math.min(Math.max(nl,2),12)+'" oninput="this.rows=Math.min(Math.max(this.value.split(&quot;\\\\n&quot;).length,2),12)" placeholder="Escribí qué hago"`);
R(`id="tpis'+id+'">'+(i?esc(fechaHora(i.f)):"")+"</div>"}`,
  `id="tpis'+id+'">'+(i?esc(fechaHora(i.f)):"")+"</div>"+(i&&i.t?i.h&&i.r?'<div class="tpresp"><b>Hecho por Claude</b>'+(i.rf?" \\xB7 "+esc(fechaHora(i.rf)):"")+"<div>"+esc(i.r)+"</div></div>":'<div class="sub"><b>Pendiente:</b> lo revisa y lo hace Claude</div>':"")}`);
new Function(js);
let out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
const css=".pvfte{margin-top:6px}";
if(out.split(css).length!==2)throw new Error("css");
out=out.replace(css,()=>css+".tpresp{margin-top:6px;padding:6px 8px;border:1px solid #d4d4d8;border-radius:8px;font-size:13px;white-space:pre-line}");
fs.writeFileSync("/tmp/live_resp.js",out);fs.writeFileSync("/tmp/app_resp.js",js);console.log("ok");
