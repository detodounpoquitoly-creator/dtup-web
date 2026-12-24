const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const q=JSON.parse(fs.readFileSync("/tmp/fx/aym6.json","utf8"));
let PVK=q,PVKTODOS=true,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"};eval(js.slice(i,j));q.filas.forEach(x=>PVKVER[x.id]=true);const h=pvqHtml();
const blk=n=>{const k=h.indexOf(">"+n+"<");return h.slice(k-200,h.indexOf("</tbody></table>",h.indexOf('class="pvqcalc"',k)))};
const t=blk("TIRADOR SOGA CORTO"),cor=blk("Correa Adiestramiento 3,0 X 2 Mts"),car=blk("Cardinas Plastica Chica"),ban=blk("Bandeja Con Aro Y Palita"),mat=blk("MATATABI PARA GATOS");
const btn=(b,k)=>{const m=b.match(new RegExp('<button type="button" class="pvqbt[^"]*"[^>]*&quot;'+k+'&quot;\\)">[^<]*</button>'));return m?m[0]:""};
const r={
 tirador_alerta:t.includes('<div class="pvqnom">TIRADOR SOGA CORTO</div><div class="pvqres"><b>ACTUALIZAR LISTA ..!</b><br>Costo por ingreso por fecha más actualizada en ingresos.'),
 tirador_ya:t.includes("El Neto final ya tiene este costo."),
 tirador_ing_sel_disabled:/class="pvqbt sel" disabled/.test(btn(t,"ingreso")),
 tirador_lista_boton:btn(t,"web").includes(">Lista</button>")&&!btn(t,"web").includes(" sel"),
 tirador_ocultar:t.includes('onclick="pvqVer(2107)">Ocultar cálculo</button></div><table>'),
 tirador_fila_alerta:h.includes('TIRADOR SOGA CORTO<div class="pvqalerta"><b>ACTUALIZAR LISTA ..!</b>'),
 correa_mfi_subir:cor.includes("Subir")&&cor.includes("es más nuevo que la lista y con su Costo-01 el Neto final da $ 6.013,70"),
 correa_ing_sel_habilitado:/class="pvqbt sel" onclick/.test(btn(cor,"ingreso")),
 correa_est:cor.includes("El Neto final ($ 4.970,00) no es el del ingreso ($ 6.013,70). Tocá Ingreso para cargarlo."),
 cardinas_lista_manda:car.includes("Costo por lista por fecha más actualizada en la lista.")&&/class="pvqbt sel"/.test(btn(car,"web"))&&!car.includes("ACTUALIZAR"),
 bandeja_solo_lista:ban.includes("Costo por lista: no hay ingreso.")&&btn(ban,"ingreso").includes("disabled"),
 matatabi_no_esta:mat.includes("Costo por ingreso: no está en la lista."),
 resumen:h.includes("<b>Por fecha:</b> 3 con ACTUALIZAR LISTA (el ingreso es más nuevo que la lista) · 1 con la lista más nueva · 0 con la misma fecha · 1 solo con ingreso · 1 solo con lista · 0 sin ingreso ni lista"),
 resumen_mfi:h.includes("7 con el ingreso más nuevo que la lista y el Neto final distinto (para revisar)"),
};
// no-Ly: botones deshabilitados
YO={perfil:"administrador"};const h2=pvqHtml();r.no_ly_sin_boton_activo=!/class="pvqbt[^"]*" onclick/.test(h2);
console.log(r,Object.values(r).every(Boolean)?"TODO OK":"FALLA");
