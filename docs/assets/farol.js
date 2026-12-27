// A mesma costa acompanha o primeiro exercício e o índice das aulas.
// O relógio da página mantém a posição do facho quando um exercício redesenha a aula.
const coast = () => `<svg class="coast" style="--phase:-${(Math.round(globalThis.performance?.now() ?? 0)+3000)%32000}ms" viewBox="0 0 320 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
 <path fill="var(--sky)" d="M0 0h320v140H0z"/>
 <g class="daylight">
  <circle fill="#ffc24f" cx="249" cy="54" r="27"/>
  <path fill="#fffae9" d="M10 37h20c3-7 9-8 16-7 4-13 25-13 29 1q11-3 14 6h14v3H10Zm151 17h12q4-5 12-4 7-15 21-4 10-2 15 8h46v2H161Z"/>
  <path stroke="#fffdf3" stroke-width="2" d="M202 62h48M41 46h20m-41 0h12m234 17h14"/>
  <path fill="none" stroke="#285461" stroke-width="1.6" stroke-linecap="round" d="M143 28q6-2 9 4 2-6 8-7m6 11q4-2 7 2 1-5 6-6m-45 9q3-1 6 2 0-3 4-4"/>
 </g>
 <g class="moonlight">
  <g fill="#ffe6aa"><path d="M250 17a18 18 0 1 0 15 24 19 19 0 0 1-15-24Z"/>
   <path d="m201 21 1.5 4.5L207 27l-4.5 1.5L201 33l-1.5-4.5L195 27l4.5-1.5ZM52 17l1 3 4 1-4 1-1 4-1-4-4-1 4-1ZM294 43l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
   <circle cx="148" cy="14" r="1.2"/><circle cx="229" cy="49" r="1"/><circle cx="127" cy="29" r="1.5"/><circle cx="182" cy="55" r="1.4"/><circle cx="24" cy="36" r="1.1"/><circle cx="279" cy="18" r="1.4"/><circle cx="170" cy="34" r="1.1"/><circle cx="70" cy="43" r="1.1"/><circle cx="265" cy="59" r="1.1"/>
  </g>
  <defs>
   <linearGradient id="lampRay">
    <stop stop-color="#ffe3a4"/><stop offset=".62" stop-color="#ffdb87" stop-opacity=".83"/>
    <stop offset="1" stop-color="#ffdb87" stop-opacity="0"/>
   </linearGradient>
  </defs>
  <g transform="translate(104 40)">
   <g class="beacon">
    <path fill="url(#lampRay)" opacity=".27" d="M0-2 258-42V42L0 3Z"/>
    <path fill="url(#lampRay)" opacity=".14" transform="scale(-1 1)" d="M0-2 258-42V42L0 3Z"/>
   </g>
  </g>
 </g>
 <path fill="var(--bank)" d="M0 73 25 62l17 2 8 5 32 9v22H0Zm128 19 28-11 19 2 12-4 11-1 29 8 25-7 20-3 22-12 26-5v42H128Z"/>
 <path fill="var(--sea)" d="M0 89h320v51H0z"/>
 <path fill="var(--deep)" opacity=".78" d="m0 97 54 7 40 10 68 2 34 9 124 6v9H0Zm320-25-24 6-13 8-17 3h54Z"/>
 <g stroke="var(--spume)" stroke-linecap="round" fill="none">
 <path d="M170 93h36m10 0h4m-19 6h37m38 1h35m-126 6h20m-56 5h34m86 1h34m-110 7h28m9 4h27m-41 9h30m32-6h18m-127 6h30" opacity=".68"/>
 <path d="M238 92h19m-11 4h18m-32 7h20m-11 4h16m-19 6h27m-22 5h9" stroke-width="2.2" stroke="var(--reflection)"/>
 </g>
 <g transform="translate(197 65)"><path fill="#fff3cf" d="M0 34 15 10v24Z"/><path fill="#f68856" d="M17 20v14h9Z"/><path fill="#153a41" d="M-3 36h34l-6 4H2Z"/></g>
 <path fill="var(--grass)" d="M0 74q20-9 37-2l17 7 32-4 41 5 12 6 12-2 19 13 8 12-178 1Z"/>
 <g stroke="#183d45" stroke-linejoin="round" stroke-width="1.6">
  <path fill="var(--limewash)" d="M54 66h44v24H54z"/><path fill="var(--shade)" d="m54 66-11 8v17h15V67"/>
  <path fill="#db5239" d="m39 75 14-14h39l10 13H62l-9-9-10 10Z"/>
  <path fill="#163943" d="M68 82h4v8h-4zm9-4h5v6h-5z"/>
  <path fill="var(--limewash)" d="M94 49h21l7 44H86Z"/>
  <path fill="#e15d43" stroke="none" d="m93.5 56 22.1-3 1.6 10-25.7 4Zm-3.4 22L119 73l1.4 10-32 5Z"/>
  <path fill="#153943" stroke="none" opacity=".22" d="M94 49h6l-4 44H86Z"/>
  <path fill="var(--lamp)" d="M95 34h18v13H95z"/><path fill="#ca5035" d="m91 35 13-9 13 9Z"/>
  <path fill="none" d="M104 28v-7m-4 15v10m8-10v10m-19-5v6m30-6v6m-30-4h30"/>
  <path fill="#15404a" d="M88 46h32v4H88zm15 21h3v5h-3zm-2 26v-7q3-6 7 0v7Z"/>
 </g>
 <path fill="var(--grass)" d="m0 100 38-13 20 3 24-3 32 6 16-5 27 7 18 12-70 11L0 108Z"/>
 <path fill="var(--deep)" d="m0 87 37 9 10-3 12 2 21-2 19 6 25-3 8-3 17 5 10 9 19 2 16 13-36-2-19 3-36-3 31 9 21 11H0Z"/>
 <path fill="var(--rock)" d="m2 89 30 14 19 1 19-9 26 3-26 5-11 9-29-2ZM124 97l11-2 16 6 5 8-14-3-14 4 3-7-26-1ZM5 116l19 2 20 9-21-4Zm67 0 30 4 35 16-31-5Z"/>
 <path fill="none" stroke="var(--spume)" stroke-width="2" d="M111 120h23l6 3h20l4-3h26m-19 6h17m9-6h8m-75 14h12l6 4h20"/>
 <g class="moonlight">
  <g class="beaconGlow" fill="#ffdf8b" opacity=".16">
   <circle cx="104" cy="40" r="17" opacity=".23"/>
   <circle cx="104" cy="40" r="10" opacity=".42"/>
   <circle cx="104" cy="40" r="5" fill="#fff9d8"/>
  </g>
 </g>
</svg>`

