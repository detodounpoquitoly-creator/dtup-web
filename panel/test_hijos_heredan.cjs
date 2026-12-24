const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const q=JSON.parse(fs.readFileSync("/tmp/comp9.json","utf8"));q.hijos_heredan=3;q.web_nf=4;
const h1=q.filas.find(x=>x.hijo);h1.padre=1152;h1.web={p:null,f:"2026-12-23",fuente:"web",res:"Hereda del padre"};
const nf=q.filas.find(x=>!x.hijo&&x.web&&x.web.p==null);
let PVK=q,PVKTODOS=true,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"};eval(js.slice(i,j));q.filas.forEach(x=>PVKVER[x.id]=true);const h=pvqHtml();
const blk=n=>{const k=h.indexOf(">"+esc(n)+"<");return h.slice(k,h.indexOf("</tbody></table><p",k))};
const a=blk(h1.n),b=blk(nf.n);
console.log({hijo:a.includes("<b>Hereda del padre (ID 1152)</b>")&&a.includes('<span class="sub">Hereda del padre</span>')&&!a.includes("No encontrado"),padre_nf:b.includes("<b>No encontrado</b>"),resumen:h.includes("4 no encontrados en la web · 3 hijos sin precio propio en la web: heredan del padre")});
