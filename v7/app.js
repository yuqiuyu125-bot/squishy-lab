let data={music:true,musicVol:28,audio:true,vol:60,jokes:true,draws:0,counts:[],pops:0,bombs:0,helps:0,diy:[],current:30},local=true,mode='',timer,msgTimer
const key='squishy-lab-v1'
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{local=false}
// Extend a v4 save without renumbering items or discarding the original full-set badge.
for(const d of data.diy)if(d.type==null)d.type=1
data.counts=items.map(({id})=>data.counts[id]||0)
const owned=id=>!!items[id]&&data.counts[id]>0
const unlocked=()=>tray.filter(o=>owned(o.id))
if(!owned(data.current))data.current=unlocked()[0]?.id??-1
const starter=()=>items[data.current]||unlocked()[0]
function arrows(){
 for(const sel of ['#prev','#next'])$(sel).style.display=unlocked().length>1&&mode!=='rush'?'':'none'
}
function home(){
 if(starter())return pick(starter())
 toy={group:0,id:-1};ready=false;arrows()
 $('h1').textContent='第一盒，拆什么？'
 $('#sub').textContent='拆到的捏捏，就能一直玩'
 $('#dots').textContent='全部款式 · 0 / '+items.length
 tip.textContent='拆第一盒'
 $('#toy').style.display='none'
 const gift=document.createElement('button')
 gift.id='firstBox';gift.innerHTML=ill(1);gift.setAttribute('aria-label','拆第一盒')
 gift.onclick=box;$('#stage').append(gift)
 buttons[0].classList.toggle('on',true)
}
function syncHome(){
 if(toy.id===-1&&starter())pick(starter())
 else arrows()
}

const totalFound=()=>data.counts.filter(Boolean).length
const progress=()=>totalFound()+' / '+items.length
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{local=false}}
const dialog=$('dialog'),section=$('section'),tip=$('#tip'),buttons=[...document.querySelectorAll('nav button')]
function show(title,html){engine.stop();$('h2').textContent=title;section.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function closePanel(){dialog.close()}
$('#close').onclick=closePanel
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}}
function say(str){let b=$('#speech');b.textContent=str;b.className='say';clearTimeout(timer);timer=setTimeout(()=>{b.className='';b.textContent='来捏呀！'},2800)}
function toast(str){let b=$('#toast');b.textContent=str;b.className='show';clearTimeout(msgTimer);msgTimer=setTimeout(()=>b.className='',1700)}
function audioIcon(){$('#volume').innerHTML=icon(data.audio?'volume':'mute');$('#volume').setAttribute('aria-label',data.audio?'静音':'开启声音')}
$('#volume').onclick=()=>{data.audio=!data.audio;audioIcon();enable();if(!data.audio)engine.mute();sound(440,720,.15,.12);save()}
$('#settings').onclick=()=>{
 show('研究所设置',`<label class="row">声音总开关 <input type="checkbox" id="audio" ${data.audio?'checked':''}></label><label class="row">捏捏和开盒音量 <input type="range" min="1" max="100" id="vol" value="${data.vol}"></label><label class="row">背景音乐 <input id="music" type="checkbox" ${data.music?'checked':''}></label><label class="row">音乐音量 <input id="musicVol" type="range" min="0" max="100" value="${data.musicVol}"></label><label class="row">小麦的吐槽 <input type="checkbox" id="jokes" ${data.jokes?'checked':''}></label><hr style="width:100%;border:1px solid #f7e6d9"><b>怎么玩</b><small>拖动揉出凹痕，点「重新捏」复原。<br>脆壳能压碎，软皮能拉长。只有流心款会挤出夹心。<br>双指往中间挤、向外扯，或者转圈揉。点小麦请它帮忙。<br>电脑上也可以按住鼠标操作。</small><small>${local?'图鉴和作品只保存在当前浏览器。清除网站数据会丢失记录。':'当前无法写入存档，记录只在本次打开时有效。'}</small>`)
 $('#audio').onchange=()=>$('#volume').click()
 $('#vol').oninput=e=>{data.vol=+e.target.value;enable();save()};$('#vol').onchange=()=>sound(540,680,.16,.15)
 $('#music').onchange=e=>{data.music=e.target.checked;enable();engine.level();save()}
 $('#musicVol').oninput=e=>{data.musicVol=+e.target.value;enable();engine.level();save()}
 $('#jokes').onchange=e=>{data.jokes=e.target.checked;save()}
}
function pick(obj,play=''){
 if(!obj||!owned(obj.id))return box()
 $('#firstBox')?.remove();$('#toy').style.display=''
 closePanel();ready=false;mode=play;arrows();toy={...items[obj.id],...obj};if(play==='rush')toy.time=.41;if(play==='slow')toy.time=2.1
 if(items.includes(obj)){data.current=obj.id;save()}
 $('h1').textContent=obj.name;$('#sub').textContent=play==='rush'?'连续爆破 · 按住不松手':play==='slow'?'慢慢捏 · 放松一下':obj.desc
 const shelf=shelves[toy.group],place=shelf.list.findIndex(o=>o.id===obj.id)+1
 $('#dots').innerHTML=sv('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>')+'全部款式 <span>'+shelf.name+' · '+place+' / '+shelf.list.length+'</span>'
 buttons.forEach((b,i)=>b.classList.toggle('on',i===(play?4:0)))
 tip.innerHTML=play?icon('reset')+'退出解压室':icon('hand')+(toy.action||'轻拉回弹，按住揉开')
 upload();$('#toy').animate([{transform:'translateY(-8px) scale(.89)',opacity:.5},{transform:'scale(1.025)'},{transform:'scale(1)',opacity:1}],{duration:310})
}
function step(n){
 const list=unlocked();if(list.length<2||mode==="rush")return
 const i=list.findIndex(o=>o.id===toy.id)
 pick(list[(i+n+list.length)%list.length],mode);sound(345,660,.14,.12)}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
tip.onclick=()=>{if(toy.id===-1)return box();if(!ready){upload();return}if(mode)pick(items[toy.id]);else if(broken)pick(toy);else engine.assist()}
function onPop(){
 data.pops++;if(toy.id===2){data.bombs++;toast('彩虹炸弹爆炸了');engine.pop(true)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#toy').animate([{transform:'scale(1)'},{transform:'scale(1.055) rotate(-2deg)'},{transform:'scale(.98) rotate(1deg)'},{transform:'scale(1)'}],{duration:310})}
 else if(!mode&&data.jokes&&data.pops%6===0)say('你还真捏啊！')
 save()
}
$('#cat').onclick=()=>{
 if(toy.id===-1)return say('先拆一盒，小麦再帮你捏！')
 if(!ready)return
 $('#cat').animate([{transform:'rotate(0)'},{transform:'translateY(-20%) rotate(12deg)'},{transform:'rotate(0)'}],{duration:550})
 sound(560,1020,.17,.07);sound(960,460,.28,.06,.11)
 say(data.jokes&&!mode?(data.helps%2?'这个手法，猫看了都摇头':'小麦都比你会玩'):'小麦来帮忙！')
 data.helps++;save();engine.assist()
}
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function thumb(obj){
 const o={...items[obj.id],...obj}
 return '<img draggable="false" src="'+asset(o.art)+'" style="filter:'+hueStyle(o)+'" alt="">'
}
function tile(o,extra='',selected=false){
 return `<button class="sweet group${o.group}${selected?' chosen':''}" onclick="pick(items[${o.id}])">${thumb(o)}<span>${o.name}</span>${extra}</button>`
}
function shelfTabs(active,album){
 return '<div class="shelfTabs">'+shelves.map((s,i)=>{
  const count=s.list.filter(o=>owned(o.id)).length+'/'
  return `<button aria-pressed="${i===active}" onclick="${album?'gallery':'choose'}(${i})">${s.name}<span>${count}${s.list.length}</span></button>`
 }).join('')+'</div>'
}
function selection(active,album=false){
 const group=shelves[active]
 const grid=group.list.map(o=>{
  if(!owned(o.id))return '<button class="sweet locked" disabled aria-label="尚未抽到"><span>?</span></button>' 
  const note=album?'× '+data.counts[o.id]:active===0?'':o.tag
  return tile(o,note?'<small>'+note+'</small>':'',!album&&o.id===toy.id)
 }).join('')
 return shelfTabs(active,album)+`<div class="grid sweets shelf shelf${active}">${grid}</div>`
}
function choose(index=toy.group){
 show('全部款式',selection(index)+`<small>点已收集的款式开捏，问号款等你拆盒解锁</small><button class="primary" onclick="box()">去拆盲盒</button>`)
}
$('#dots').onclick=()=>choose()
function box(){
 show('拆盲盒',`<small>挑一盒试试手气，想拆几次都行</small><div class="grid">${Array.from({length:6},(_,i)=>'<button aria-label="第'+(i+1)+'盒" onclick="tear()">'+ill(1)+'</button>').join('')}</div><small>已拆 ${data.draws} 盒 · 本期收集 ${progress()}</small><button class="primary" onclick="draw(10)">直接拆十盒</button><small>首盒固定草莓爆浆大福，之后每盒独立抽取<br>普通款 75% · 特色款 23% · 隐藏款 2%<br>单抽和十连概率相同，可能重复</small>`)
}
function tear(){
 sound(0,0,.35,.26,0,1250)
 show('拉开封条',`<div id="pack">${ill(1)}</div><button id="rip">从左往右撕开</button><button onclick="draw(1)">快速开盒</button>`)
 $('#pack svg').style.width='100%';let b=$('#rip'),x=null
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);x=e.clientX}
 b.onpointermove=e=>{if(x===null)return;let v=clamp((e.clientX-x)/b.clientWidth*1.55);b.style.setProperty('--p',100*v+'%');$('#pack').style.setProperty('--a',15*v-5+'deg');if(v>(b.progress||0)+.24){crack(2);b.progress=v}if(v>=.97){x=null;draw(1)}}
 b.onpointerup=b.onpointercancel=()=>{x=null}
}
function roll(){
 if(data.draws===0)return 0
 const r=rand(),pool=shelves[r<.75?0:r<.98?1:2].list
 return pool[Math.floor(rand()*pool.length)].id
}
function draw(n){
 enable();const order=[],got=items.map(()=>0),newIds=new Set()
 let k
 for(let i=0;i<n;i++){
 k=roll()
 if(!data.counts[k])newIds.add(k)
 data.counts[k]++;data.draws++;got[k]++;order.push(k)
 }
 if(!owned(data.current))data.current=order[0]
 save()
 const finish=()=>{
 if(n===1)show(newIds.size?'抽到新款啦！':'又见面啦',`<div class="big">${thumb(items[k])}</div><b>${items[k].name}</b><small>${shelves[items[k].group].name} · ${items[k].tag}</small><small>已获得 ${data.counts[k]} 次</small><button class="primary" onclick="pick(items[${k}])">现在就捏</button><button onclick="box()">再拆一盒</button>`)
 else show('十连开盒',`<small>${newIds.size?'新收集 '+newIds.size+' 款 · ':''}点一款，马上开始捏</small><div class="grid sweets">${tray.filter(o=>got[o.id]).map(o=>tile(o,'<small>'+shelves[o.group].name+' × '+got[o.id]+'</small>'+(newIds.has(o.id)?'<em>新</em>':''))).join('')}</div><button class="primary" onclick="draw(10)">再拆十盒</button><button onclick="gallery()">查看图鉴</button>`)
 }
 reveal(order,finish)
}
let sequence=0
function reveal(order,finish){
 const token=++sequence,single=order.length===1,rare=order.includes(2)
 const lid=sv('<path d="M4 23 24 15 44 23 24 31Z" fill="#ffdda1"/><path d="M4 23v6l20 8 20-8v-6l-20 8Z" fill="#ff9575"/><path d="M12 20 31 28v6l6-2v-6l-20-8Z" fill="#fff4dd"/>',48)
 const base=sv('<path d="M6 25 24 18 42 25v13l-18 7-18-7Z" fill="#ee845e"/><path d="M6 25 24 32 42 25 24 18Z" fill="#ac5541"/><path d="M6 25v13l18 7V32Z" fill="#ffcc84"/><path d="M12 32q2-3 4 0t-1 3v1m0 3v.1"/>',48)
 const gift=k=>'<div class="gift'+(k===2?' rare':'')+'">'+base+thumb(items[k])+lid+'</div>'
 show(single?'正在开盒':'十连开盒','<div class="unwrap '+(single?'solo':'ten')+'">'+order.map(gift).join('')+'</div><b id="caption" aria-live="polite">拆开看看…</b><button id="skip">跳过动画</button>')
 const done=()=>{if(token!==sequence||!dialog.open)return;sequence++;finish()}
 $('#skip').onclick=done
 const cards=[...section.querySelectorAll('.gift')]
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){engine.pop(rare);done();return}
 engine.play(0,.5)
 cards.forEach((card,i)=>setTimeout(()=>{
 if(sequence!==token||!dialog.open||!card.isConnected)return
 card.classList.add('opened')
 const id=order[i]
 engine.pop(id===2,!single)
 $('#caption').textContent=(id===2?'隐藏款 · ':single?'':(i+1)+' / 10 · ')+items[id].name
 },(single?410:220)+i*143))
 setTimeout(done,single?1330:2280)
}
dialog.addEventListener('close',()=>{if(!dialog.open){sequence++;syncHome()}})
function gallery(index=toy.group){
 let achievements=[['初次作案',data.pops],['彩虹炸弹爆炸了',data.bombs],['小麦的认可',data.helps>=10],['拆迁队队长',data.pops>=100],['初代全收集',data.counts.slice(0,3).every(Boolean)],['甜品全收集',data.counts.slice(0,12).every(Boolean)],['本期全收集',data.counts.every(Boolean)]].filter(a=>a[1]).map(a=>a[0])
 show('收藏图鉴',`<small>本期盲盒 ${progress()} · 只记录拆盒获得的款式</small>${selection(index,true)}<button onclick="box()">去拆盲盒</button>
 <b>我的作品 · ${data.diy.length}</b>${data.diy.map((o,i)=>!owned(o.id)?'<button class="locked" disabled>?</button>':'<button onclick="pick(data.diy['+i+'])"><span class="tiny">'+thumb(o)+'</span>'+safe(o.name)+'</button>').join('')}<button onclick="workshop()">制作新捏捏</button>
 <b>成就 · ${achievements.length} / 7</b><small>已捏爆 ${data.pops} 次 · 小麦助攻 ${data.helps} 次</small><small>${achievements.join(' · ')||'捏爆第一个捏捏，解锁成就'}</small>`)
}
function workshop(){
 const available=unlocked().filter(o=>o.art<18)
 if(!available.length)return show('DIY 工坊','<small>先抽到一款可改色的模具，就能开始制作。</small><button onclick="box()">去拆盲盒</button>')
 const initial=available.find(o=>o.id===toy.id)||available[0]
 show('DIY 工坊',`<div class="big"><img id="mock" style="filter:${hueStyle(initial)}" src="${asset(initial.art)}" alt="预览"></div><label class="row">模具<select id="shape">${available.map(o=>'<option value="'+o.id+'" '+(initial.id===o.id?'selected':'')+'>'+o.name+'</option>').join('')}</select></label><label class="row">外壳色调<input id="hue" type="range" min="0" max="359" value="${initial.hue}"></label><label class="row">内芯<select id="fill"><option>实心</option>${fillings.map(f=>'<option '+(initial.type%2&&f.id===initial.fill?'selected':'')+'>'+f.name+'</option>').join('')}</select></label><label class="row">外皮<select id="hard"><option>一捏就碎</option><option selected>刚刚好</option><option>慢慢捏</option><option>柔软</option></select></label><input type="text" id="name" maxlength="9" placeholder="给作品起个名字" aria-label="作品名"><button class="primary" id="create">保存到图鉴并开捏</button>`)
 function preview(){
 const obj=items[+$('#shape').value]
 $('#mock').src=asset(obj.art)
 $('#mock').style.filter=hueStyle({...obj,hue:+$('#hue').value})
 }
 $('#shape').onchange=()=>{$('#hue').value=items[+$('#shape').value].hue;preview()};$('#hue').oninput=preview
 $('#create').onclick=()=>{
 let o={name:$('#name').value.trim()||'自制捏捏 '+(data.diy.length+1),id:+$('#shape').value,hue:+$('#hue').value,type:($('#hard').selectedIndex===3?2:0)+Number(!!$('#fill').selectedIndex),action:'按住拖动，双指拉伸',fill:Math.max(0,$('#fill').selectedIndex-1),time:[.45,1,1.95,1][$('#hard').selectedIndex],desc:$('#hard').value+' · '+$('#fill').value+($('#fill').selectedIndex?'流心':'')}
 data.diy.unshift(o);save();pick(o);toast(local?'已收入我的作品':'仅本次打开有效')}
}
function randomOwned(){
 const list=unlocked();pick(list[Math.floor(rand()*list.length)])
}
function relax(){
 if(!starter())return box()
 const rush=owned(2)?`<button class="col" onclick="pick(items[2],'rush')">${ill(4)}我要爆炸了<small>按住不放，连续引爆彩虹炸弹</small></button>`:'<button class="locked" disabled>?</button>'
 show('情绪解压室',`<small>今天想怎么捏？</small>${rush}<button class="col" onclick="pick(starter(),'slow')">${ill(0)}慢慢放松<small>慢慢揉，关掉吐槽</small></button><button onclick="randomOwned()">从已收集中随机选一款</button>`)
}
buttons.forEach((b,i)=>b.onclick=[()=>pick(starter()),box,workshop,()=>gallery(),relax][i])
for(const ev of ['click','pointerup','keydown'])document.addEventListener(ev,()=>{if(data.audio&&data.music)enable()},{capture:true,passive:true})
audioIcon();home();say(starter()?'来捏呀！':'拆一盒？')
