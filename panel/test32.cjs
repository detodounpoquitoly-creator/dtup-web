const fs=require("fs");
const els={};const mk=id=>els[id]||(els[id]={id,innerHTML:"",textContent:"",value:"",disabled:false,classList:{toggle(){}},focus(){},setSelectionRange(){},remove(){delete els[id]},setAttribute(k,v){this[k]=v},click(){},insertAdjacentHTML(p,h){this.innerHTML+=h},set outerHTML(v){this._o=v}});
global.document={getElementById:mk,visibilityState:"visible",addEventListener(){},body:{classList:{toggle(){}},appendChild(){}},createElement:()=>({click(){},remove(){}})};
global.window={scrollTo(){},print(){},open(){},addEventListener(){}};global.location={pathname:"/",search:""};global.history={replaceState(){}};global.IntersectionObserver=class{observe(){}disconnect(){}};
global.localStorage={getItem(){return null},setItem(){},removeItem(){}};global.sessionStorage=global.localStorage;global.navigator={};global.setInterval=()=>0;
global.window.addEventListener=()=>{};
const sent=[],RES=[];global.EST={pedido:null,ultima:{at:"2026-12-02T15:00:00Z",leidos:70,iguales:65,dif:2},vence:"2026-12-23",toca:true,difs:[{id:11,prod:1210,n:"Pedigree Cachorro",nuestro:55616.53,web:58000,tipo:"AUMENTO"},{id:12,prod:2053,n:"Dentastix",nuestro:1000,web:900,tipo:"BAJA",fte:"La Red"},{id:13,prod:9,n:"Raro",nuestro:500,web:null,tipo:"NO_ENCONTRADO"}]};
const ficha={web_on:true,lista_on:true,web_link:"https://balros.com.ar/",web_usuario:"pinoleeann@gmail.com",web_iva_con:true,web_piva_con:true,web_piibb_con:true,lista_iva_con:false,lista_iva_pct:21,lista_fuente:"link",actualizar:true,recordatorio_dias:21,costo_fuente:"web",ingreso_iva_con:false,modificado_at:"2026-12-21T21:45:08Z",modificado_por:"Ly"};
global.fetch=async(u,o)=>{const q=o&&o.body&&typeof o.body==="string"?JSON.parse(o.body):{};sent.push([u,q]);let b,st=200;
 if(u==="/api/yo")b={perfil:"absoluta",nombre:"Ly",secciones:["proveedores"],pedidos:0};
 else if(u==="/api/vender")b={productos:[],medios:[],categorias:[],proveedores:[]};
 else if(u==="/api/adm"&&q.fn==="prov_lista")b=[{id:8,n:"Balros",rs:"Balros",cuit:"30711963320",nc:32,pa:"2026-06-18",ct:true,cd:2,saldo:2169354.92,sf:"2026-12-18T14:08:07",f:ficha},{id:14,n:"Mascotas",rs:"M",nc:0,f:{web_on:true,lista_on:true,costo_fuente:null}}];
 else if(u==="/api/adm"&&q.fn==="prov_productos")b={lista:null,items:[{id:1210,n:"Pedigree Cachorro",e:"ACTIVO",pr:true,c:55616.53,d1:15,d2:null,pp:null,iva:21,piibb:null,piva:null,ui:47274.05,uiva:21,uf:"2026-11-26",un:"0002-00131668"},{id:2053,n:"Dentastix",e:"ACTIVO",pr:true,c:null}]};
 else if(u==="/api/adm"&&q.fn==="prov_ficha")b=Object.assign({},q.f,{modificado_at:"2026-12-22T23:10:00Z",modificado_por:"Ly"});
 else if(u==="/api/adm"&&q.fn==="prov_datos")b={ok:true};
 else if(u==="/api/carga/proveedor/8/completar"){CALLS.push(u);b={ok:true,comprobante:"0002-00131972",puestos:{telefono:"341 555-1234",email:"ventas@balros.com.ar"},alta:"2026-06-18"}}
 else if(u==="/api/adm"&&q.fn==="prov_costo_estado")b=JSON.parse(JSON.stringify(EST));
 else if(u==="/api/adm"&&q.fn==="prov_costo_pedir"){EST.pedido={id:1,por:"Ly",at:"2026-12-23T06:30:00Z"};b=JSON.parse(JSON.stringify(EST))}
 else if(u==="/api/adm"&&q.fn==="prov_costo_resolver"){RES.push(q);EST.difs=EST.difs.filter(d=>q.dif!=null&&d.id!==q.dif);b=JSON.parse(JSON.stringify(EST))}
 else b=[];
 return {status:st,ok:st<300,json:async()=>b}};
globalThis.CALLS=[];const src=fs.readFileSync("/home/user/carga/calc.bundle.js","utf8")+"\n"+fs.readFileSync("client.js","utf8").replace(/\niniciar\(\);/,"\n")+"\n"+["carga_client.js","prov_client.js","todos_client.js","privadas_client.js"].map(f=>fs.existsSync(f)?fs.readFileSync(f,"utf8"):"").join("\n")+";module.exports={pvcPedir,pvcResolver,pvLista,pintarProv,iniciar,ir,pvCargar,pvAbrir,pvFuente,pvGuardar,pvSet,st:()=>({PVE,vista})};";
const w=n=>new Promise(r=>setTimeout(r,n||30));
(async()=>{let M={exports:{}};new Function("module","require",src)(M,require);const A=M.exports;await A.iniciar();await A.pvCargar();els.pvl=mk("pvl");A.pvLista();{const L=els.pvl.innerHTML;console.log("lista avisos:",L.includes("Toca comparar costos con la web:</b> Balros"),L.includes("Balros (2)"),L.includes("toca comparar</span>"),L.includes("2 para decidir"))}A.pvAbrir(8);await w(80);let h=els.main.innerHTML+(els.pvprods||{}).innerHTML;
 console.log("v2 alta precargada:",A.st().PVE.f.alta==="2026-06-18",h.includes("primer comprobante aprobado"),"lista oculta:",!/cgpaso">Lista(<| <span)/.test(h),"placeholder incl:",(h.match(/placeholder="incl\."/g)||[]).length>=4,"sin boton completar:",!h.includes("Completar desde el último comprobante"),"sin Cargar productos:",!h.includes("Cargar productos"),"sin Agregar producto:",!h.includes("Agregar producto"),"sin Archivo:",!h.includes(">Archivo<"));
 await w(60);const h2=els.main.innerHTML;console.log("completar solo:",CALLS.length===1,A.st().PVE.tel==="341 555-1234",A.st().PVE.mail==="ventas@balros.com.ar",h2.includes("Datos completados del comprobante 0002-00131972"));
 {const h3=els.main.innerHTML;console.log("costo web:",h3.includes("Toca comparar."),h3.includes("Comparar costos con la web"),h3.includes("Costos distintos en la web (2) · No encontrados (1)")&&h3.includes("Encontrado en La Red")&&h3.includes("<b>No encontrado</b>")&&h3.includes("Usar los 2 de la web"),h3.includes(">Aumentar<"),h3.includes(">Bajar<"),(h3.match(/No hacer nada/g)||[]).length===3,h3.includes("+4,3%"));
 await A.pvcPedir();await w(20);const h4=els.main.innerHTML;console.log("pedido:",h4.includes("<b>Pedido</b>"),!h4.includes(">Comparar costos con la web<"),h4.includes("comparar Balros"));
 await A.pvcResolver(11,"confirmar");await w(20);const h5=els.main.innerHTML;console.log("aumentar:",RES.length===1&&RES[0].dif===11&&RES[0].accion==="confirmar",h5.includes("Costos distintos en la web (1) · No encontrados (1)"),h5.includes("Costo actualizado"));
 await A.pvcResolver(12,"dejar");await w(20);const h6=els.main.innerHTML;console.log("nada:",RES[1].accion==="dejar",h6.includes("Costos distintos en la web (0) · No encontrados (1)")&&!h6.includes("Usar los"),h6.includes("Se dejó el costo"));}
 console.log("tarjeta costo:",h.includes(">Costo<"),/class="sel" onclick="pvFuente\(&quot;web&quot;\)">Web/.test(h),!h.includes("de acá sale el costo"),!/>Sí<\/button>/.test(h),h.includes("cgpaso\">Web<"));
 console.log("ult ingreso:",h.includes("Último ingreso"),h.includes("57.201,60"),h.includes("26/11/2026"),h.includes("Sin ingreso"));
 const fin=55616.53*0.85,t=47274.05*1.21;console.log("dif esperada",((fin-t)/t*100).toFixed(1),h.match(/pvdif[^>]*>([^<]*)/)&&h.match(/pvdif[^>]*>([^<]*)/)[1]);
 A.pvFuente("ingreso");h=els.main.innerHTML;console.log("ingreso:",h.includes("comprobantes cargados (32)"),h.includes("Con IVA"),!h.includes("de acá sale el costo"),h.includes("Costo de Ingreso"));
 A.pvSet("ingreso_iva_con",true);h=els.main.innerHTML;console.log("iva incluido:",h.includes("IVA incluido"));
 await A.pvGuardar();await w(40);const s=sent.filter(x=>x[1].fn==="prov_ficha").pop();console.log("guarda:",s&&s[1].f.costo_fuente==="ingreso"&&s[1].f.ingreso_iva_con===true,els.main.innerHTML.includes("Ficha guardada."));
 A.pvAbrir(14);await w(60);h=els.main.innerHTML;console.log("sin elegir:",h.includes("Elegí de dónde sale el costo"));
 A.pvFuente("lista");console.log("lista on:",A.st().PVE.f.lista_on===true,els.main.innerHTML.includes("cgpaso\">Lista</p>"),!els.main.innerHTML.includes("cgpaso\">Web<"));
})();
