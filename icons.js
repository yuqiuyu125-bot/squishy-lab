const $=q=>document.querySelector(q),sv=(inside,s=24)=>'<svg viewBox="0 0 '+s+' '+s+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inside+'</svg>';
const paths={
volume:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
mute:'M3 9h4l5-4v14l-5-4H3ZM17 10l5 5m0-5-5 5',
settings:'M10 3q2-3 4 0l1 2 3-.2q3 .3 2 4l-.4 1L22 12l-2.4 2.4L20 17q0 3-4 2h-1l-1 2q-2 3-4 0l-1-2-3 .2q-3-.3-2-4l.4-1L2 12l2.4-2.4L4 7q0-3 4-2h1ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
prev:'M14.5 6 9 12l5.5 6',next:'M9.5 6 15 12l-5.5 6',close:'M6 6l12 12M6 18 18 6',
hand:'M8 13V5a2 2 0 0 1 4 0v6-2a1.7 1.7 0 0 1 3.4 0v2-1a1.6 1.6 0 0 1 3.2 0v2q3-2 3 1v2q-.5 7-7 7h-2q-4 0-6-4l-3-5q0-3 2.5-1l2 2',
reset:'M4 10a8 8 0 1 1 1 7M4 5v6h6'}
const icon=k=>sv('<path d="'+paths[k]+'"/>')
const art=[
'<path fill="#ff96a2" d="M4 30Q4 11 24 10T44 30Q44 42 24 42T4 30Z"/><path stroke="#fff3db" stroke-width="4" d="M11 23q1-4 6-6"/><path d="M16 27v2m16-2v2m-11 1q3 4 6 0"/><path stroke="#ef596b" d="M11 32h3m20 0h3"/>',
'<path fill="#f49a5d" d="M6 13 24 6l18 7v23l-18 7-18-7Z"/><path fill="#ffcf85" d="m6 13 18 7v23L6 36Z"/><path fill="#ffe6aa" d="m6 13 18-7 18 7-18 7Z"/><path fill="#ff786c" d="m13 10 18 7v8l5-2v-8L18 8Z"/><path d="M12 25q1-4 5-2t-1 6l-.3 1m0 4v.2"/>',
'<path fill="#ffda88" d="M7 33Q-2 12 20 6t24 14q0 10-11 9-6 0-4 6 3 11-12 6Z"/><g stroke="none"><circle fill="#ff7865" cx="14" cy="18" r="4"/><circle fill="#7cc7bc" cx="25" cy="13" r="4"/><circle fill="#fff" cx="35" cy="19" r="4"/></g><path fill="#fa8f85" d="M37 4q7-4 5 3L22 32l-6-5Z"/><path fill="#a3b9f9" d="M22 32Q20 42 6 40q4-2 5-9 1-5 6-5Z"/>',
'<rect x="7" y="7" width="34" height="37" rx="5" fill="#fff4d8"/><rect x="7" y="4" width="34" height="35" rx="5" fill="#9dd5be"/><path d="M14 5v33"/><path fill="#ffef9e" d="m27 12 3 6 6 1-5 5 1 6-5-3-6 3 1-6-4-5 6-1Z"/>',
'<path fill="#bdb2ec" d="M5 29q0-12 12-15l-1-5 10-2 2 6q12 3 12 16T23 44 5 29Z"/><path d="M22 8q2-8 11-2M14 24l4 2m12 0 4-2m-13 9q3-4 6 0"/><path fill="#ffd56b" d="M38 1l2 5 6 2-6 2-2 6-2-6-5-2 5-2Z"/>'
]
function ill(n){return sv('<g stroke="#663f35" stroke-width="2.7">'+art[n]+'</g>',48)}
$('#logo').innerHTML=ill(4).replace('#bdb2ec','#ff7982')
for(let i of ['prev','next','settings','close','volume'])$('#'+i).innerHTML=icon(i)
$('nav').innerHTML=['捏捏台','拆盲盒','DIY 工坊','图鉴','解压室'].map((t,i)=>'<button>'+ill(i)+'<b>'+t+'</b></button>').join('')
function rim(r){let p='';for(let i=0;i<720;i++){let a=i*Math.PI/360,b=r+3*Math.cos(22*a);p+=(i?'L':'M')+(250+Math.cos(a)*b).toFixed(2)+' '+(128+Math.sin(a)*b*.49).toFixed(2)}return p+'Z'}
$('#plate').innerHTML=`<svg viewBox="0 0 500 272"><defs><linearGradient id="lip" x2="0" y2="1"><stop stop-color="#fffdf5"/><stop offset=".6" stop-color="#fff1df"/><stop offset="1" stop-color="#fffdf7"/></linearGradient><linearGradient id="edge"><stop stop-color="#f2baa0"/><stop offset=".28" stop-color="#fff1d7"/><stop offset=".7" stop-color="#f9d4bd"/><stop offset="1" stop-color="#e9a892"/></linearGradient><radialGradient id="well"><stop stop-color="#eab495"/><stop offset=".84" stop-color="#ffead8"/><stop offset=".98" stop-color="#ffe2c9"/><stop offset="1" stop-color="#fff7e9"/></radialGradient></defs><path d="${rim(241)}" fill="url(#edge)" transform="translate(0 12)"/><path d="${rim(242)}" fill="url(#lip)" stroke="#fffbf3" stroke-width="3"/><path d="${rim(228)}" fill="none" stroke="#ffb6ad" stroke-width="3"/><ellipse cx="250" cy="128" rx="198" ry="94" fill="url(#well)"/></svg>`
