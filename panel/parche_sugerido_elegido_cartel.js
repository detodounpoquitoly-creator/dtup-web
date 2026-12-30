const P = [
 [String.raw`bq=(x,M,k,t,ok)=>{const g=x.ing,on=!!M&&M.k===k;return'<button type="button" class="pvqbt'+(on?" sel":"")+'"'+(!ly||!ok||PVKBUSY||on&&M.ya&&!!M.el?" disabled":"")+' onclick="pvqPedir('+Number(x.id)+","+(k==="ingreso"&&g?Number(g.item):0)+",&quot;aplicar&quot;,&quot;"+k+'&quot;)">'+t+"</button>"}`,
  String.raw`bq=(x,M,k,t,ok)=>{const g=x.ing,on=!!M&&M.k===k,el=!!M&&M.el===k,sg=on&&!el;return'<button type="button" class="pvqbt'+(el?" sel":"")+'"'+(sg?' style="background:#e4e4e7;color:#111113;border:1px dashed #71717a"':"")+(!ly||!ok||PVKBUSY||on&&M.ya&&!!M.el?" disabled":"")+' onclick="pvqPedir('+Number(x.id)+","+(k==="ingreso"&&g?Number(g.item):0)+",&quot;aplicar&quot;,&quot;"+k+'&quot;)">'+t+(el?'<br><small>Elegido por vos'+(x.act_at?" "+pvqF(x.act_at):"")+"</small>":sg?"<br><small>Sugerido</small>":"")+"</button>"}`],
 [String.raw`+'</tbody></table><p class="sub">'`,
  String.raw`+'</tbody></table>'+(PVKCONF&&PVKCONF.id===x.id?conf(x).replace('<tr><td colspan="7">',"").replace(/<\/td><\/tr>$/,""):"")+'<p class="sub">'`],
 [String.raw`+"</div></td></tr>"+conf(x);return h}`,
  String.raw`+"</div></td></tr>"+(ab&&hay?"":conf(x));return h}`],
 [String.raw`function pvqPedir(id,item,acc,src){PVKCONF={id,item,acc,src:src||"ingreso"},PVKMSG="",pvRe()}`,
  String.raw`function pvqPedir(id,item,acc,src){if(PVKCONF&&PVKCONF.id!==id){PVKCONF.av=1,pvRe(),pvqIrConf();return}PVKCONF={id,item,acc,src:src||"ingreso"},PVKMSG="",pvRe(),pvqIrConf()}function pvqIrConf(){setTimeout(()=>{const e=document.querySelector(".pvqconf");e&&e.scrollIntoView({behavior:"smooth",block:"center"})},30)}`],
 [String.raw`'<tr><td colspan="7"><div class="pvqconf"><b>'+t+'</b> <span class="opc">`,
  String.raw`'<tr><td colspan="7"><div class="pvqconf"><b>'+t+'</b>'+(c.av?'<div class="sub"><b>Tenés este cartel abierto: confirmalo o cancelalo antes de elegir en otro producto.</b></div>':"")+' <span class="opc">`],
 [String.raw`+' para revisar)</p>`,
  String.raw`+' para revisar \xB7 elegidos por vos '+(q.filas||[]).filter(x=>!x.hijo&&x.activa_g).length+" de "+(q.filas||[]).filter(x=>!x.hijo).length+')</p>`],
 [String.raw`+(x.ndx&&g&&g.pred!=null`,
  String.raw`+(x.impi&&g&&x.fic?"<div><b>A revisar:</b> los impuestos del papel del ingreso (IVA "+pp(g.ivap)+" %, PIIBB "+pp(g.piibbp)+" %, PIVA "+pp(g.pivap)+" %) no son los de la ficha (IVA "+pp(x.fic[0])+" %, PIIBB "+pp(x.fic[1])+" %, PIVA "+pp(x.fic[2])+" %).</div>":"")+(x.ndx&&g&&g.pred!=null`],
 [String.raw`<span>Final'+(r?" \xB7 "+NM:"")`,
  String.raw`<span>Final'+(r?" \xB7 "+NM+(M&&!M.el?" (sugerido)":""):"")`]
];
