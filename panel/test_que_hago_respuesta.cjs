const js=require("fs").readFileSync(process.argv[2],"utf8");const i=js.indexOf("function tpInstrHtml"),j=js.indexOf("async function tpCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),fechaHora=f=>"23/12/26 19:00";
let TPI={1980:{id:1980,t:"ES PADRE \nCantidad 16 \nHijos\nx1 unidad \nx8 unidades",f:"x",h:true,r:"Quedó como padre.",rf:"y"},5:{id:5,t:"hacer algo",f:"x",h:false}};
eval(js.slice(i,j));const a=tpInstrHtml(1980),b=tpInstrHtml(5),c=tpInstrHtml(9);
const m=a.match(/oninput="([^"]*)"/)[1].replace(/&quot;/g,'"');const el={value:"a\nb\nc\nd",rows:2};new Function("el",m.replace(/this/g,"el"))(el);
console.log({filas5:a.includes('rows="5"'),crece:el.rows===4,hecho:a.includes("<b>Hecho por Claude</b>")&&a.includes("Quedó como padre."),pendiente:b.includes("<b>Pendiente:</b>")&&b.includes('rows="2"'),vacio:!c.includes("Pendiente")&&!c.includes("Hecho")});
