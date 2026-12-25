// Fixed IDs 0..11 also identify legacy DIY molds. Colors share a mold but have individual collection slots.
const special=[
 ['草莓籽爆珠','捏开糖衣，揉动果粒','seeds'],
 ['大块脆裂','按住掰开厚巧克力','slabs'],
 ['七彩连爆','按住引爆七彩流心','blast'],
 ['掰开夹心','从中间掰开面包','bread'],
 ['环形连裂','按住一处，沿圈脆裂','ring'],
 ['糯米拉丝','按破后往外拉丝','strings'],
 ['逐瓣剥开','点按花瓣，逐瓣捏开','petals'],
 ['蛋黄先破','轻点蛋黄，再抹开蛋白','yolk'],
 ['双层脆壳','先敲顶壳，再揉薄荷芯','cap'],
 ['拉耳回弹','拉长兔耳，松手回弹','ears'],
 ['布丁摇摆','左右轻推，松手看它晃','wobble'],
 ['肉垫泡泡','点按肉垫，逐个捏爆','paw']
]
items.forEach((o,id)=>{
 const [tag,action,kind]=special[id]
 Object.assign(o,{tag,action,kind,art:id,group:id===2?2:1})
})
Object.assign(items[1],{grain:56,stretch:.58,spring:480})
Object.assign(items[9],{spring:247,damping:11})
Object.assign(items[10],{damping:5.8,spring:226,stretch:1.08})
const basicShapes=[
 ['星星','慢回弹',1.17,110,28,1.25, ['蜜桃','柠檬','蓝莓']],
 ['爱心','水晶冻',1.05,350,38,.83, ['玫瑰','薄荷','葡萄']],
 ['小熊','软糖',1.14,188,34,1.06, ['蜜桃','香橙','青提']],
 ['方糖','脆砂糖',.71,440,44,.78, ['草莓','柠檬','海盐']],
 ['贝壳','珠光糖衣',.88,375,35,.96, ['玫瑰','薄荷','葡萄']],
 ['泡泡花','弹力果冻',1.08,398,36,.87, ['草莓','香橙','蓝莓']]
]
const colors={
 蜜桃:[0,12,'#f38eab'],草莓:[0,0,'#ea557f'],玫瑰:[0,14,'#e75288'],
 柠檬:[76,2,'#e3bc38'],香橙:[44,8,'#f68a35'],青提:[121,7,'#81bd44'],
 薄荷:[182,4,'#59baae'],蓝莓:[272,9,'#a581eb'],海盐:[221,4,'#68acde'],葡萄:[300,3,'#b66ddc']
}
basicShapes.forEach(([shape,material,stretch,spring,grain,time,names],m)=>{
 for(const name of names){
 const [hue,fill,shell]=colors[name]
 const o=pastry(items.length,name+shape,material+' · '+fillings[fill].name+'流心',time,fill,stretch,spring,grain,shell)
 items.push({...o,art:12+m,group:0,kind:'plain',tag:material,hue,damping:[25,11,17,18,16,9][m]})
 }
})
const classics=[
 ['海盐薄巧','逐格压碎，再揉进薄荷芯',11],
 ['流心咸鸭蛋','压破青壳，沿裂缝挤出蛋黄',10],
 ['牛乳棒','绕圈揉，或用双指拉开',6],
 ['爆浆荷包蛋','轻揉蛋白，按住蛋黄往外抹',10]
]
classics.forEach(([name,action,fill],i)=>items.push({...pastry(30+i,name,'',1,fill,1,250,38,'#fff'),group:1,art:18+i,action}))
const feel=[
 [1,'捏开糖衣，揉进草莓酱'],[1,'压碎厚巧，抹开巧克力酱'],[1,'按住引爆七彩流心'],
 [0,'掰开酥皮，揉成面团'],[1,'沿圈压开开心果夹心'],[3,'拉长糯米皮，挤出芒果酱'],
 [2,'按住花瓣，往中心揉'],[3,'轻揉蛋白，按住蛋黄抹开'],[0,'敲碎巧克力，揉入薄荷芯'],
 [2,'双指捏住兔耳向外拉'],[3,'按着焦糖层往下抹'],[2,'逐个压扁肉垫'],
 [2,'从星角向外慢慢拉'],[3,'按住中心，揉开果酱'],[2,'抓住小熊，左右拉伸'],
 [0,'压碎砂糖，转圈揉进糖芯'],[0,'沿纹路一点点压碎'],[2,'把花瓣向中间挤']
]
for(const o of items){
 const [type,action]=feel[o.art]||[o.art-18,o.action]
 o.type=type;o.action=action;o.tag=['脆壳实心','脆壳流心','软皮实心','软皮流心'][type]
 o.desc=o.tag+' · '+(o.id>=30?['海盐薄荷','咸蛋黄','醇香牛乳','溏心蛋黄'][o.id-30]:o.group===0?basicShapes[o.art-12][1]:o.desc.split(' · ')[0])
}
const shelves=[
 {name:'普通款',list:items.slice(12,30)},
 {name:'特色款',list:[30,31,32,33,3,11,4,7,6,5,9,10,0,8,1].map(i=>items[i])},
 {name:'隐藏款',list:[items[2]]}
]
const tray=shelves.flatMap(s=>s.list)
const drawPool=items.filter(o=>o.group!==2)
const molds=items.filter((o,i)=>i<30&&items.findIndex(p=>p.art===o.art)===i)
function hueStyle(o){
 const h=o.hue||0
 return 'hue-rotate('+h+'deg)'+(o.art>=12&&h?' brightness(1.12) saturate(1.16)':'')
}
