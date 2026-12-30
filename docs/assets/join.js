function drawJoin(joined,lang,t,CaseFormat){
 const out=joined?320:200, a='var(--order-a)',b='var(--order-b)',c='var(--order-c)'
 const node=(x,y,name,value,color)=>`<g transform="translate(${x} ${y})"><rect x="0" y="7" width="135" height="66" rx="8" fill="var(--chart-edge)" stroke="${color}" stroke-width="2"/><rect width="135" height="65" rx="8" stroke="var(--chart-edge)" stroke-width="1.5" fill="${color}"/><text x="14" y="23" font-size="15" font-weight="600">${name}</text><text x="13" y="50" font-size="24" font-weight="700">${CaseFormat.money(value,lang)}</text></g>`
 const flow=(d,color,time)=>`<path d="${d}" fill="none" stroke="var(--chart-line)" stroke-width="2.5"/>`+(matchMedia('(prefers-reduced-motion: reduce)').matches?'':`<circle r="4.5" fill="${color}"><animateMotion dur="${time}s" path="${d}" repeatCount="indefinite"/></circle>`)
 const rows=joined?[[40,'A',120,a],[150,'B',120,c],[260,'C',80,b]]:[[95,'1001',120,a],[206,'1002',80,b]]
 return `<svg viewBox="0 0 610 378" role="img" aria-label="${t('Dois pedidos, ','Two orders, ')+(joined?t('três linhas','three rows'):t('duas linhas','two rows'))+' · '+CaseFormat.money(out,lang)}" font-family="Space,Arial" fill="var(--chart-ink)">
 <g fill="var(--chart-copy)" font-size="17" font-weight="500" text-anchor="middle"><text x="93" y="23">${t('Pedidos','Orders')}</text><text x="316" y="23">${joined?t('Por item','By item'):t('Por pedido','By order')}</text><text x="536" y="23">${t('Soma','Total')}</text></g>
 ${rows.map(([y,n,v,col],j)=>flow('M160 '+(v===120?128:239)+' C210 '+(v===120?128:239)+' 196 '+(y+33)+' 248 '+(y+33),col,1.7+j*.25)+flow('M383 '+(y+33)+' C440 '+(y+33)+' 408 184 470 184',col,2+j*.2)).join('')}
 ${node(25,95,'#1001',120,a)+node(25,206,'#1002',80,b)}
 ${rows.map(([y,n,v,col])=>node(248,y,joined?'#'+(v===120?1001:1002)+'  /  '+n:'#'+n,v,col)).join('')}
 <g transform="translate(465 133)"><rect y="9" width="137" height="102" rx="10" fill="var(--chart-edge)" stroke="var(--chart-edge)" stroke-width="2"/><rect width="137" height="102" rx="10" stroke="var(--chart-edge)" stroke-width="1.5" fill="var(--total)"/><text x="68" y="37" fill="var(--chart-ink)" text-anchor="middle" font-size="17">SUM</text><text x="68" y="76" text-anchor="middle" font-size="32" font-weight="700">${CaseFormat.money(out,lang)}</text></g>
 <text x="308" y="363" font-size="18" fill="var(--chart-copy)" text-anchor="middle">${joined?t('3 linhas · O pedido 1001 se repete','3 rows · Order 1001 appears twice'):t('2 linhas · Uma por pedido','2 rows · One per order')}</text></svg>`
}
