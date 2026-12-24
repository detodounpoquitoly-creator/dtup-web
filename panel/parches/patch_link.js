const fs=require("fs");
let live=fs.readFileSync(process.argv[2],"utf8");
const i=live.indexOf("const APP_JS = "),j=live.indexOf(";\n",i);
let js=JSON.parse(live.slice(i+15,j));
const R=(a,b)=>{const n=js.split(a).length-1;if(n!==1)throw new Error("ancla "+n+": "+a.slice(0,80));js=js.replace(a,()=>b)};
// el link se guarda solo al salir del campo, con cartel (antes solo con Guardar cambios de la ficha)
R(`oninput="pvTxt(&quot;lista_link&quot;,this.value)"></label>`,`oninput="pvTxt(&quot;lista_link&quot;,this.value)" onchange="pvLinkGuardar(&quot;lista_link&quot;,this)"></label><p class="sub">Al pegar el link y salir del campo, se guarda (con cartel de confirmación).</p>`);
R(`oninput="pvTxt(&quot;web_link&quot;,this.value)"></label>`,`oninput="pvTxt(&quot;web_link&quot;,this.value)" onchange="pvLinkGuardar(&quot;web_link&quot;,this)"></label>`);
R(`function pvTxt(k,v){`,`async function pvLinkGuardar(k,el){if(!PVE||PVBUSY)return;const id=PVID,p=pvDe(id),v=String(el.value||"").trim(),nom=p?p.n:"este proveedor",q=k==="lista_link"?"el link de la lista":"el link de la web";if(v&&!/^https?:\\/\\//i.test(v)){PVMSG="El link tiene que empezar con https://";return pvRe()}if(!await ccConfirma("\\xBFGuardar "+q+" de "+nom+"?","S\\xED, guardar")){return}PVBUSY=!0;try{const b=await adm("prov_ficha",{id,f:{[k]:v||null}});if(!b.ok){PVMSG=b.j&&b.j.error||"No se pudo guardar el link.";return}if(p)p.f=Object.assign({},p.f||{},b.j);PVE.f[k]=b.j&&b.j[k]!==void 0?b.j[k]:v||null;PVMSG=(k==="lista_link"?"Link de la lista":"Link de la web")+" guardado."}finally{PVBUSY=!1,vista==="proveedor"&&pvRe()}}function pvTxt(k,v){`);
new Function(js);
const out=live.slice(0,i+15)+JSON.stringify(js)+live.slice(j);
fs.writeFileSync(process.argv[3],out);fs.writeFileSync(process.argv[4],js);console.log("ok");
