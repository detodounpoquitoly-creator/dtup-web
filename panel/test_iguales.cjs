const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");
const i=js.indexOf('async function pvqCargar'),j=js.indexOf('async function pvcCargar');
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{maximumFractionDigits:2});
let PVK=JSON.parse(fs.readFileSync("/tmp/comp8.json","utf8")),PVKTODOS=false,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"};
eval(js.slice(i,j));
PVKVER[1247]=true;PVKVER[1066]=true;let h=pvqHtml();
const row=id=>{const n=PVK.filas.find(x=>x.id===id).n;const k=h.indexOf(">"+esc(n)+"<");return h.slice(h.lastIndexOf("<tr>",k),h.indexOf("</tbody></table></div></td></tr>",k)>0&&id===1247?h.indexOf("</tbody></table></div></td></tr>",k):h.indexOf("</tr>",k)+5)};
const b=h;
const chk={
 nohay:b.includes("<b>NO HAY PARA DECIDIR</b>")&&!b.includes(">Bajar<"),
 iguales:b.includes("<b>IGUALES (23/12/2026)</b> \u2014 Diferencia: la web no cuenta con el 5 % de descuento que s\xED tiene el ingreso"),
 ingreso:b.includes('<td><b>Ingreso</b></td><td class="n">21.080,99</td><td class="n">5</td><td class="n">1.054,05</td><td class="n">20.026,94</td><td class="n"></td><td class="n"></td><td class="n"></td><td class="n">21</td><td class="n">4.205,66</td><td class="n"></td><td class="n"></td><td class="n"></td><td class="n"></td><td class="n"><b>24.232,60</b></td><td class="n">01/10/2026</td>'),
 web:b.includes('<td><b>Web</b></td><td colspan="13"></td><td class="n"><b>25.508,00</b></td><td class="n">23/12/2026</td>'),
 neto:b.includes('<td><b>Neto final</b></td><td colspan="13"></td><td class="n"><b>24.453,95</b></td><td class="n">23/11/2026</td>'),
 x1980:row(1980).includes("10 % de descuento"),
 optimum:row(1066).includes(">Subir<")&&!row(1066).includes("NO HAY"),
 resumen:h.includes("11 para revisar que son iguales con diferencia de descuento"),
 sinAumentar:!h.includes("Aumentar"),
};
PVKTODOS=true;h=pvqHtml();chk.todos=(h.match(/NO HAY PARA DECIDIR/g)||[]).length;chk.botones=(h.match(/>Bajar<|>Subir</g)||[]).length;
console.log(chk);
