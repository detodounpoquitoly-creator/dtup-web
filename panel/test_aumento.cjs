const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const q=JSON.parse(fs.readFileSync("/tmp/fx/aym6.json","utf8"));
let PVK=q,PVKTODOS=true,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"};eval(js.slice(i,j));q.filas.forEach(x=>PVKVER[x.id]=true);const h=pvqHtml();
const k=h.indexOf(">TIRADOR SOGA CORTO<"),t=h.slice(k-200,h.indexOf("</tbody></table>",h.indexOf('class="pvqcalc"',k)));
const ban=h.slice(h.indexOf(">Bandeja Con Aro Y Palita<")-200);
console.log({
 aumento_cab:t.includes("<div>Aumentó: el ingreso tiene Costo-01 $ 2.200,00 y la lista $ 1.818,18.</div>"),
 aumento_fila:t.includes("ACTUALIZAR LISTA ..!</b> Costo por ingreso por fecha más actualizada en ingresos. Aumentó: el ingreso tiene Costo-01"),
 lista_vieja:t.includes("<b>Menor · lista vieja</b>")&&!t.includes("Menor · para revisar"),
 renglon_lista_completo:/>Lista<\/button><\/b><\/td><td class="n">1.818,18<\/td>(<td class="n"><\/td>){6}<td class="n">21<\/td><td class="n">381,82<\/td>(<td class="n"><\/td>){4}<td class="n"><b>2.200,00<\/b><\/td><td class="n">12\/11\/2026<\/td>/.test(t),
 renglon_ingreso_igual:/>Ingreso<\/button><\/b><\/td><td class="n">2.200,00<\/td>(<td class="n"><\/td>){6}<td class="n">21<\/td><td class="n">462,00<\/td>/.test(t),
 bandeja_sin_vieja:!ban.slice(0,3000).includes("lista vieja"),
});
