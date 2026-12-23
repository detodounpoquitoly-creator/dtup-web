const fs=require("fs");const js=fs.readFileSync(process.argv[2],"utf8");const i=js.indexOf("async function pvqCargar"),j=js.indexOf("async function pvcCargar");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),pesos=v=>"$ "+Number(v).toLocaleString("es-AR",{minimumFractionDigits:2});
const q=JSON.parse(fs.readFileSync("/tmp/comp9.json","utf8"));for(const x of q.filas){x.cb=x.sis?x.sis.c01:null}
let PVK=q,PVKTODOS=true,PVKVER={},PVKCONF=null,PVKBUSY=false,PVKMSG="",YO={perfil:"absoluta"};eval(js.slice(i,j));q.filas.forEach(x=>PVKVER[x.id]=true);const h=pvqHtml();
const blk=n=>{const k=h.indexOf(">"+n+"<");return h.slice(k,h.indexOf("</tbody></table></div></td></tr>",k))};
const b=blk("BISCROK"),nf=q.filas.find(x=>x.web&&x.web.p==null),bn=blk(esc(nf.n));
// prov_pct con confirmación
const p=js.indexOf("async function pvpPct"),pe=js.indexOf("async function pvpQuitarSi");let llamado=[],resp=false;
const PVP={items:[{id:5,n:"X",d1:null}]},PVP_C=[["d1","descuento_pct","Desc01"]],PVID=8,adm=async(r,bb)=>{llamado.push(r);return{ok:true}},ccConfirma=async()=>resp,pvCalc=()=>null,pvpRe=()=>{},pvM=v=>v,pvUlt=()=>"",document={getElementById:()=>null};let PVPMSG="";
eval(js.slice(p,pe));
(async()=>{const el={value:"5"};await pvpPct(5,"d1",el);const no=llamado.length===0&&el.value==="";resp=true;el.value="5";await pvpPct(5,"d1",el);
console.log({neto_c01:b.includes('<td><b>Neto final</b></td><td class="n">21.080,99</td>'),web_c01:b.includes('<td><b>Web</b></td><td class="n">21.080,99</td>')&&b.includes("<b>25.508,00</b>"),no_encontrado:bn.includes('<td><b>Web</b></td><td class="n"><span class="sub">No encontrado</span></td>'),texto:b.includes("Su Costo-01 es ese precio sin impuestos, seg\u00FAn el Tipo de costo de la ficha."),pct_cancelar_no_guarda:no,pct_si_guarda:llamado.length===1&&llamado[0]==="prov_pct"})})();
