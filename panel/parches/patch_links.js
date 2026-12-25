const fs=require("fs");let live=fs.readFileSync(process.argv[2],"utf8");
const LR=(a,b)=>{const n=live.split(a).length-1;if(n!==1)throw new Error("ancla server "+n+": "+a.slice(0,60));live=live.replace(a,()=>b)};
// Ly 25/12: varios links de lista en la ficha (columna lista_links)
LR(`          && Object.entries(b.f).every(([k, v]) => /^(alta|lista_on|lista_fuente|lista_link|web_on|web_link|web_usuario|actualizar|recordatorio_dias|costo_fuente|ingreso_iva_con|lista_desc_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/.test(k)
            && (v === null || ["string", "boolean", "number"].includes(typeof v)))`,
`          && Object.entries(b.f).every(([k, v]) => (k === "lista_links" && Array.isArray(v) && v.length <= 10 && v.every(x => typeof x === "string" && x.length <= 1000))
            || (/^(alta|lista_on|lista_fuente|lista_link|web_on|web_link|web_usuario|actualizar|recordatorio_dias|costo_fuente|ingreso_iva_con|lista_desc_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/.test(k)
            && (v === null || ["string", "boolean", "number"].includes(typeof v))))`);
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,60));js=js.replace(a,()=>b)};
R(`<p class="sub">Al pegar el link y salir del campo, se guarda (con cartel de confirmación).</p>'`,
`'+pvLinksHtml(f)+'<p class="sub">Al pegar el link y salir del campo, se guarda (con cartel de confirmación). Si el proveedor tiene m\\xE1s de una lista, agreg\\xE1 otro link.</p>'`);
R(`function pvLink(u){`,`function pvLinksHtml(f){const L=Array.isArray(f.lista_links)?f.lista_links:[];let h=L.map((u,n)=>'<label class="cglab">Link de la lista '+(n+2)+pvLink(u)+'<input value="'+esc(u)+'" placeholder="https://drive.google.com/\\u2026" onchange="pvLinkExtra('+n+',this)"></label><div class="opc"><button type="button"'+(PVBUSY?" disabled":"")+' onclick="pvLinkQuitar('+n+')">Quitar link '+(n+2)+"</button></div>").join("");if(PVE&&PVE.lnuevo)h+='<label class="cglab">Link de la lista '+(L.length+2)+'<input value="" placeholder="https://drive.google.com/\\u2026" onchange="pvLinkExtra('+L.length+',this)"></label>';else if(L.length<10)h+='<div class="opc"><button type="button"'+(PVBUSY?" disabled":"")+' onclick="PVE.lnuevo=!0;pvRe()">Agregar otro link</button></div>';return h}
async function pvLinkExtra(n,el){if(!PVE||PVBUSY)return;const v=String(el.value||"").trim(),p=pvDe(PVID),nom=p?p.n:"este proveedor",L=(Array.isArray(PVE.f.lista_links)?PVE.f.lista_links:[]).slice();if(!v){PVMSG="Para sacar un link us\\xE1 el bot\\xF3n Quitar.";return pvRe()}if(!/^https?:\\/\\/\\S+$/i.test(v)){PVMSG="El link tiene que empezar con https://";return pvRe()}if(!await ccConfirma("\\xBFGuardar el link de la lista "+(n+2)+" de "+nom+"?","S\\xED, guardar"))return pvRe();L[n]=v;PVE.lnuevo=!1;await pvFichaParcial({lista_links:L},"Link de la lista "+(n+2)+" guardado.")}
async function pvLinkQuitar(n){if(!PVE||PVBUSY)return;const p=pvDe(PVID),nom=p?p.n:"este proveedor",L=(Array.isArray(PVE.f.lista_links)?PVE.f.lista_links:[]).slice();if(n<0||n>=L.length)return;if(!await ccConfirma("\\xBFQuitar el link de la lista "+(n+2)+" de "+nom+"?","S\\xED, quitar"))return;L.splice(n,1);await pvFichaParcial({lista_links:L},"Link quitado.")}
function pvLink(u){`);
R(`/^(alta|lista_on|lista_fuente|lista_link|web_on|web_link|web_usuario|actualizar|recordatorio_dias|costo_fuente|ingreso_iva_con|lista_desc_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/.test(k)&&(fi[k]=f[k])`,
`/^(alta|lista_on|lista_fuente|lista_link|lista_links|web_on|web_link|web_usuario|actualizar|recordatorio_dias|costo_fuente|ingreso_iva_con|lista_desc_con|(lista|web)_(iva|piibb|piva)_(con|pct))$/.test(k)&&(fi[k]=f[k])`);
new Function(js);live=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],live);fs.writeFileSync(process.argv[4],js);console.log("ok");
