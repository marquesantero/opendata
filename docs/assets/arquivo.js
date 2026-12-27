// O cais da Farol. Na maré calma, as caixas já esperam pelo barco.
const sqlArt=`<svg class="coast quay" viewBox="0 0 320 140" aria-hidden="true">
<path fill="var(--sky)" d="M0 0H320V140H0Z"/>
<circle class="daylight" cx="238" cy="39" r="21" fill="#ffcb60"/>
<path class="moonlight" d="M235 17a20 20 0 1 0 21 28 21 21 0 0 1-21-28M167 29l3 4 4 2-4 2-3 5-2-5-4-2 4-2zm115-8h3v3h-3zm-78 31h3v3h-3z" fill="#ffe2a0"/>
<path fill="var(--bank)" d="M0 70q79-36 168 0t152-24v51H0z"/>
<path fill="var(--sea)" d="M0 78h320v62H0z"/>
<path d="M228 82h24m-30 6h26m-15 7h12m-19 8h30m-17 6h10" stroke="var(--reflection)" stroke-width="2"/>
<g fill="none" stroke="var(--deep)" stroke-width="2.4" stroke-linecap="round"><path d="M139 29q6-2 11 4 1-8 8-8m17-7q6 0 8 4 3-6 7-6"/></g>
<g class="ferry"><path fill="var(--limewash)" d="M228 87V69h32l12 18z"/><path d="M238 69V52h4v17m-9 5h10v6h-10zm15 0h10l4 6h-14z" fill="#183852"/>
<path fill="#ec7645" d="M204 85h86l-14 13h-64Z"/><path fill="#153c48" d="M209 94h72l-7 7h-59z"/>
<path stroke="var(--spume)" stroke-linecap="round" stroke-width="2" d="M194 101h84m-94 5h48m16 1h17"/></g>
<path fill="var(--deep)" d="M0 0h22v140H0zm0 112h194v13H0Zm160 9h13v19h-13zm-83 0h13v19H77Z"/>
<path fill="#344d57" d="M0 0h125l-12 11H0zM48 8h3v39h-3z"/>
<path fill="#da6345" d="M30 48q5-17 20-17t20 17Z"/><path fill="#ffde86" d="M37 48h26a15 8 0 0 1-26 0"/>
${[[30,70,'#f4bb69'],[98,70,'#ec814c'],[80,28,'#f1a457']].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><rect width="65" height="42" rx="3" fill="${c}" stroke="#223e49" stroke-width="2"/><path fill="#fff0c6" d="M26 1h11v14l-5-3-6 3ZM8 21h28v14H8z"/><path d="M12 25h19m-19 5h12" stroke="#435361" stroke-width="2"/><path fill="#293b47" opacity=".18" d="M52 1h12v40H52z"/></g>`).join('')}
<path fill="#b98259" d="M0 112h194v6H0z"/></svg>`
