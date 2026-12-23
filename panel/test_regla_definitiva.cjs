const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const prep=()=>{const q=JSON.parse(fs.readFileSync("/tmp/comp9.json","utf8"));q.activa_web=22;q.activa_ingreso=29;q.activa_ninguna=4;q.neto_distinto=10;
 for(const x of q.filas){x.activa=x.hijo?null:"ingreso";x.activa_g=false;x.cm=false;x.rev=false;if(x.web)x.web.pd1=x.ing?x.ing.pd1:0;}
 const B=q.filas.find(f=>f.id==1247);Object.assign(B,{nuevo:"web",res_nuevo:"Igual",cm:true,rev:true,activa:"ingreso"});B.web.res="Igual";
 const W=q.filas.find(f=>f.id==1980);Object.assign(W,{nuevo:"web",res_nuevo:"Igual",cm:false,rev:false,activa:"web",activa_g:true,neto:24232.60});W.web.res="Igual";
 const G=q.filas.find(f=>f.id==395);Object.assign(G,{nuevo:"ingreso",res_nuevo:"Igual",cm:true,rev:true,activa:"ingreso"});
 return q};
const run=(perfil,conf)=>{let PVK=prep(),PVKTODOS=true,PVKVER={},PVKCONF=conf||null,PVKBUSY=false,PVKMSG="",YO={perfil};eval(js.slice(i,j));return pvqHtml()};
const row=(h,n)=>{const k=h.indexOf(">"+n+"<");return h.slice(h.lastIndexOf("<tr>",k),h.indexOf("</tr>",k))};
const a=run("absoluta"),v=run("vendedor_b"),c=run("absoluta",{id:395,item:1408,acc:"aplicar",src:"ingreso"}),cw=run("absoluta",{id:1980,item:0,acc:"aplicar",src:"web"});
const rb=row(a,"BISCROK"),rw=row(a,"Pedigree Biscrok X100Grs. X16 Unidades"),rg=row(a,"Whiskas Lata Gatito"),rv=row(v,"BISCROK");
const hijo=a.includes("Fuente: sigue al producto padre");
console.log({
 btn_activo_ing:rb.includes('<button type="button" class="sel" disabled onclick="pvqPedir(1247,44,&quot;aplicar&quot;,&quot;ingreso&quot;)">Ingreso</button>'),
 btn_web_elegible:rb.includes('<button type="button" class="" onclick="pvqPedir(1247,0,&quot;aplicar&quot;,&quot;web&quot;)">Web</button>'),
 txt_coincide:rb.includes("El Neto final coincide con: <b>Ingreso</b>"),
 biscrok_bajar:rb.includes(">Bajar</button>")&&rb.includes("IGUALES")&&rb.includes("no es el que da su Costo-01")&&rb.includes("$ 24.232,60"),
 guardada_web:rw.includes("El Neto final sale de: <b>Web</b>")&&rw.includes('class="sel" disabled')&&rw.includes("NO HAY PARA DECIDIR"),
 gatito_nota:rg.includes("<b>A revisar:</b>")&&rg.includes(">Bajar</button>"),
 hijo,
 vendedor_sin_boton:!/class="" onclick="pvqPedir/.test(rv)&&rv.includes('class="sel" disabled'),
 resumen:a.includes("Fuente del Neto final: 22 Web · 29 Ingreso · 4 sin coincidir con ninguna")&&a.includes("Mayor o Menor compara Costo-01 contra Costo-01")&&!a.includes("descuentos del comprobante"),
 neto_dist:a.includes("10 con el Costo-01 igual pero el Neto final guardado distinto"),
 conf_ing:c.includes("Los descuentos del producto quedan como están (5 %).")&&c.includes("El comprobante tuvo Desc-01 10 %: queda solo como referencia, no pasa al producto.")&&!c.includes("también pasa al producto")&&c.includes("Sí, cambiar"),
 conf_web:cw.includes("que es el precio de la web sin impuestos, y recalcular?")});
