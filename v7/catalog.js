// IDs are permanent. The first three are also used by saved v4 collections and DIY recipes.
const fillings=[
 ['草莓',[.91,.075,.16]],['巧克力',[.33,.105,.044],[.92,.69,.49]],['蜂蜜',[1,.54,.045]],
 ['葡萄',[.49,.22,.79]],['薄荷',[.12,.76,.68]],['七彩',[.94,.24,.48]],
 ['奶黄',[1,.55,.11],[1,.92,.66]],['开心果',[.34,.49,.10],[.97,.99,.74]],
 ['芒果',[1,.40,.025],[1,.93,.64]],['蓝莓',[.31,.12,.48],[.95,.85,1]],
 ['蛋黄',[1,.39,.008],[1,.985,.925]],['薄荷巧克力',[.27,.10,.055],[.63,.98,.83]],
 ['白桃',[1,.49,.57],[1,.98,.94]],['焦糖',[.62,.21,.04],[1,.86,.49]],['荔枝玫瑰',[.94,.16,.33],[1,.88,.91]]
].map(([name,sauce,cream=[1,.94,.83]],id)=>({name,sauce,cream,id}))
function pastry(id,name,desc,time,fill,stretch,spring,grain,shell,profile='swirl'){
 return {id,name,desc,time,fill,hue:0,stretch,spring,grain,shell,profile}
}
const items=[
 pastry(0,'草莓爆浆大福','薄脆糖衣 · 草莓流心',.92,0,1,290,34,'#e89895'),
 pastry(1,'巧克力熔岩球','厚脆可可 · 浓巧流心',1.34,1,.86,430,40,'#451e12'),
 pastry(2,'彩虹炸弹','隐藏款 · 七彩爆浆',1.06,5,.94,345,34,'#312931'),
 pastry(3,'小麦小面包','虎斑酥皮 · 奶黄夹心',1.12,6,.91,335,39,'#ad5a28','center'),
 pastry(4,'开心果甜甜圈','白巧脆壳 · 开心果酱',1.27,7,.94,380,41,'#819336','ring'),
 pastry(5,'芒果糯米糍','软糯拉丝 · 芒果流心',.87,8,1.13,226,31,'#ffb332','center'),
 pastry(6,'蓝莓花慕斯','花瓣薄壳 · 蓝莓酸奶',.84,9,.98,300,33,'#ab88ba','petals'),
 pastry(7,'溏心荷包蛋','轻戳蛋黄 · 一抹就开',.72,10,1.04,250,34,'#ffe6af','yolk'),
 pastry(8,'薄荷脆脆球','黑巧顶壳 · 薄荷冰淇淋',1.23,11,.87,407,38,'#613526','cap'),
 pastry(9,'白桃小兔','绵软雪衣 · 白桃夹心',.98,12,1.15,207,31,'#ffe3df','center'),
 pastry(10,'焦糖布丁','弹嫩奶冻 · 焦糖糖浆',.78,13,1.08,472,36,'#b7551b','caramel'),
 pastry(11,'荔枝猫爪','软弹肉垫 · 荔枝玫瑰',.9,14,1.1,340,32,'#fa9eae','paw')
]
function fillingAt(x,y,swirl){
 const u=(x-450)/325,v=(y-450)/325,r=Math.hypot(u,v)
 switch(toy.profile){
 case 'yolk':return clamp((.56-r)*9+.04*swirl)
 case 'center':return clamp((.78-r)*3.7+.45*(swirl-.5))
 case 'ring':return clamp(.51+.44*Math.sin(r*19+2*Math.sin(Math.atan2(v,u)*4))+.19*(swirl-.5))
 case 'petals':return clamp(.46+.37*Math.cos(Math.atan2(v,u)*5+r*4)+.27*(swirl-.5))
 case 'cap':return clamp(.28-.53*v+.62*(swirl-.5))
 case 'caramel':return clamp(.43-.52*v+.22*Math.cos(14*u+v*3)+.32*(swirl-.5))
 case 'paw':return clamp(.12+.68*swirl+(region(x,y)>=0?.17:0))
 default:return swirl
 }
}
function strengthAt(x,y){
 const d=Math.hypot(x-450,y-450)
 switch(toy.profile){
 case 'yolk':return d<167?.64:1.7
 case 'cap':return y<380?1.25:.76
 case 'caramel':return y<407?1.37:.84
 case 'petals':return d<136?1.36:.82
 case 'paw':return y<380?.72:1
 default:return 1
 }
}
