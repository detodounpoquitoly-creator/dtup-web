const fs=require("fs");const s=fs.readFileSync(process.argv[2],"utf8"),js=fs.readFileSync(process.argv[3],"utf8");
const a=s.indexOf("prov_ficha: () =>"),b=s.indexOf("cli_compras:",a);const src=s.slice(a+"prov_ficha: ".length,b).trim().replace(/,$/,"");
const ruta=(body)=>{const b=body;return !!eval("("+src+")")()};
// simula pvGuardar: arma fi igual que el panel con la ficha real de Alisan
const f={alta:null,web_on:false,lista_on:true,web_link:null,actualizar:true,datos_comp:1031,lista_link:"https://x",web_iva_con:false,web_iva_pct:null,web_usuario:null,costo_fuente:"lista",lista_fuente:"link",web_piva_con:false,web_piva_pct:null,lista_iva_con:false,lista_iva_pct:21,modificado_at:"x",web_piibb_con:false,web_piibb_pct:null,lista_desc_con:true,lista_piva_con:true,lista_piva_pct:null,modificado_por:"Ly",ingreso_iva_con:false,lista_piibb_con:true,lista_piibb_pct:null,recordatorio_dias:28};
const x=js.indexOf("const fi={};"),y=js.indexOf("const b=await adm(\"prov_ficha\",{id,f:fi})",x);const code=js.slice(x,y);
const fi=eval(code+";fi");
const r={desc_sola:ruta({id:5,f:{lista_desc_con:false}}),guardar_todo:ruta({id:5,f:fi}),sin_datos_comp:!("datos_comp" in fi)&&!("modificado_at" in fi),con_desc:fi.lista_desc_con===true,claves:Object.keys(fi).length===24,rechaza:!ruta({id:5,f:{datos_comp:1}})};
console.log(r);console.log(Object.values(r).every(Boolean)?"TODO OK":"FALLA");
