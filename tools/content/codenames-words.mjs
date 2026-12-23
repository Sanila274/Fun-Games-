// Extra words for Code Names, on top of the ones shared with Secret Sticker and the one-phone games
// (tools/build-data.mjs merges and de-duplicates them all).
// One per line: "English|Chinese" or "English|Chinese|pinyin" (write the pinyin when the automatic one is wrong).
// Keep them short so they fit on a card: English up to 14 letters, Chinese up to 4 characters.

// Familiar words that anyone can give a clue for.
export const everyday = `
China|中国
Japan|日本
Korea|韩国
India|印度
Thailand|泰国
Vietnam|越南
Singapore|新加坡
Malaysia|马来西亚
Indonesia|印尼
Philippines|菲律宾
Nepal|尼泊尔
Mongolia|蒙古
Russia|俄罗斯
Ukraine|乌克兰
Türkiye|土耳其
Iran|伊朗
Iraq|伊拉克
Israel|以色列
Dubai|迪拜
Egypt|埃及
Morocco|摩洛哥
Kenya|肯尼亚
Nigeria|尼日利亚
South Africa|南非
England|英格兰
Scotland|苏格兰
Ireland|爱尔兰
Wales|威尔士
France|法国
Germany|德国
Italy|意大利
Spain|西班牙
Portugal|葡萄牙
Greece|希腊
Netherlands|荷兰
Belgium|比利时
Switzerland|瑞士
Austria|奥地利
Sweden|瑞典
Norway|挪威
Denmark|丹麦
Finland|芬兰
Iceland|冰岛
Poland|波兰
Hungary|匈牙利
America|美国
Canada|加拿大
Mexico|墨西哥
Cuba|古巴
Jamaica|牙买加
Brazil|巴西
Argentina|阿根廷
Chile|智利
Peru|秘鲁|bì lǔ
Colombia|哥伦比亚
Australia|澳大利亚
New Zealand|新西兰
Fiji|斐济
Beijing|北京
Shanghai|上海
Hong Kong|香港
Taipei|台北
Macau|澳门
Xi'an|西安
Chengdu|成都
Tibet|西藏|xī zàng
Tokyo|东京
Kyoto|京都|jīng dū
Seoul|首尔
Bangkok|曼谷
Bali|巴厘岛
Moscow|莫斯科
Cairo|开罗
London|伦敦
Paris|巴黎
Rome|罗马
Vegas|赌城
Sphinx|人面狮身
Venice|威尼斯
Berlin|柏林|bó lín
Vienna|维也纳
Athens|雅典
Barcelona|巴塞罗那
New York|纽约
Hollywood|好莱坞
Chicago|芝加哥
Hawaii|夏威夷
Alaska|阿拉斯加
Texas|德州
Florida|佛罗里达
Sydney|悉尼
Africa|非洲
Asia|亚洲
Europe|欧洲
Pacific|太平洋
Atlantic|大西洋
Amazon|亚马逊
Sahara|撒哈拉
Alps|阿尔卑斯
Himalayas|喜马拉雅
Mount Everest|珠穆朗玛
Mount Fuji|富士山
Niagara|尼亚加拉
Yellow River|黄河
Yangtze|长江|cháng jiāng
Nile|尼罗河
Big Ben|大本钟
White House|白宫
Wall Street|华尔街
Disneyland|迪士尼
equator|赤道
South Pole|南极点
north|北方
south|南方
east|东方
west|西方
left|左边
right|右边
centre|中心
border|边界
capital|首都|shǒu dū
suburb|郊区
downtown|市中心
alley|小巷
plaza|广场
fountain|喷泉
statue|雕像
monument|纪念碑
dam|水坝
canal|运河
dock|码头|mǎ tou
lounge|休息室
lobby|大堂
reception|前台
cellar|地窖
barn|谷仓
stable|马厩
ranch|牧场
orchard|果园
vineyard|葡萄园|pú tao yuán
well|水井
swamp|沼泽地
bay|海湾
coast|海岸
peninsula|半岛
strait|海峡
plateau|高原
plain|平原
reef|礁石
sandbank|沙洲
tide|潮汐
whirlpool|漩涡
foam|泡沫
steam|蒸汽
ash|灰烬
spark|火花
flame|火焰
explosion|爆炸
bomb|炸弹
missile|导弹
cannon|大炮
rifle|步枪
pistol|手枪
bullet|子弹
arrow|箭
bow|弓
spear|长矛
dagger|匕首
trap|陷阱
cage|笼子
handcuffs|手铐
crime|犯罪
thief|小偷
robber|强盗
victim|受害者
suspect|嫌疑人
witness|证人
court|法庭
law|法律
fine|罚款
escape|逃跑
chase|追赶
secret|秘密
code|密码本
agent|特工
double agent|双面间谍
disguise|伪装
invisible ink|隐形墨水
mission|任务
enemy|敌人
ally|盟友
hero|英雄
villain|反派
leader|领袖
boss|老板
employee|员工
guard|守卫
army|军队
navy|海军
air force|空军
general|将军
captain|上尉
war|战争
peace|和平
battle|战斗
victory|胜利
defeat|失败
flag|旗帜
castle wall|城墙
throne|王座
empire|帝国
kingdom|王国
servant|仆人
noble|贵族
duke|公爵
gladiator|角斗士
Viking|维京人
caveman|穴居人
pharaoh|法老
tomb|坟墓
coffin|棺材
angel|天使
devil|魔鬼
demon|恶魔
god|神
goddess|女神
heaven|天堂
hell|地狱
soul|灵魂
miracle|奇迹
curse|诅咒
luck|运气|yùn qi
prophecy|预言
legend|传说
myth|神话
fairy tale|童话
fable|寓言
riddle|谜语
joke|笑话|xiào hua
poem|诗
story|故事|gù shi
chapter|章节
title|标题
word|单词
sentence|句子
question|问题
answer|答案
mistake|错误
truth|真相
lie|谎言
promise|承诺
apology|道歉
argument|争吵
advice|建议
idea|主意|zhǔ yi
plan|计划
goal|目标
hope|希望
love|爱
hate|恨
fear|恐惧
joy|喜悦
anger|愤怒
sadness|悲伤
surprise|惊喜
panic|恐慌
pain|疼痛
pleasure|快乐
memory|记忆
mind|头脑
sense|感觉
smell|气味
taste|味道|wèi dao
touch|触摸
sound|声音
noise|噪音
silence|安静
echo|回声
voice|嗓音
language|语言
English|英语
Chinese|中文
French|法语
alphabet|字母表
number|数字
zero|零
one|一|yī
million|百万
infinity|无穷
plus|加号
minus|减号
percent|百分比
fraction|分数
angle|角度
line|线条
curve|曲线
spiral|螺旋
dot|圆点
cross|十字
pattern|图案
stripe|条纹
polka dots|波点
silver|银
bronze|青铜
copper|铜
steel|钢
aluminium|铝
metal|金属
plastic|塑料
glass|玻璃|bō li
wood|木头|mù tou
marble|大理石
clay|黏土
concrete|混凝土
rubber|橡胶
leather|皮革
paper|纸
cardboard|硬纸板
fabric|布料
velvet|天鹅绒
lace|蕾丝
wax|蜡
oil|石油
petrol|汽油
coal|煤炭
gas|气体
oxygen|氧气
hydrogen|氢气
poison|毒药
acid|酸液
atom|原子
molecule|分子
cell|细胞
virus|病毒
gene|基因
clone|克隆
laboratory|实验室
experiment|实验
test tube|试管
formula|公式
science|科学
electricity|电
energy|能量
power|力量
light|光
laser|激光
wave pool|造浪池
frequency|频率
signal|信号
antenna|天线
wire|电线
switch|开关
engine|发动机
wheel|轮子|lún zi
gear|齿轮
coil|弹簧
lever|杠杆臂
pump|水泵
pipe|管道
valve|阀门
crane|起重机
elevator|升降机
machine|机器
tool|工具
weapon|武器
motor|马达
brake|刹车
car horn|喇叭
seat belt|安全带
number plate|车牌
traffic jam|堵车
accident|事故
crash|撞车
speed|速度
race|比赛
finish line|终点线
starting line|起跑线
champion|冠军
team|团队
player|选手
fan|粉丝
audience|观众
stage|舞台
spotlight|聚光灯
curtain call|谢幕
script|剧本
film|电影
cartoon|动画
series|连续剧
episode|剧集
movie star|明星
celebrity|名人
paparazzi|狗仔队
red carpet|红毯
Oscar|奥斯卡
camera lens|镜头
photo|照片
album|相册
frame|框架
gallery|画廊
sculpture|雕塑
sketch|素描
colour|颜色
shape|形状
design|设计
fashion|时尚
catwalk|猫步
perfume|香水
lipstick|口红
nail polish|指甲油
eyeliner|眼线笔
tattoo|纹身
haircut|理发
braid|辫子
bald head|光头
wrinkle|皱纹
scar|伤疤
muscle man|肌肉男
diet|减肥
calorie|卡路里
vegetarian|素食者
buffet|自助餐
picnic blanket|野餐垫
feast|盛宴
recipe|食谱
ingredient|食材
spice|香料
flavour|口味
dessert|甜点
takeaway|外卖
fast food|快餐
street food|街头小吃
wine|葡萄酒|pú tao jiǔ
beer|啤酒
champagne|香槟
cocktail|鸡尾酒
whisky|威士忌
vodka|伏特加
sake|清酒
hangover|宿醉
bar|酒吧
pub|酒馆
nightclub|夜店
DJ|打碟师
jazz|爵士乐
rock music|摇滚乐
hip-hop|嘻哈
classical|古典乐|gǔ diǎn yuè
melody|旋律
rhythm|节奏
beat|节拍
lyrics|歌词
music note|音符
piano key|琴键
guitar string|琴弦
conductor|指挥家
composer|作曲家
poet|诗人
artist|艺术家
genius|天才
fool|傻瓜
hermit|隐士
nomad|游牧民
tourist|游客
traveller|旅行者
explorer|探险家
settler|移民
stranger|陌生人
guest|客人|kè ren
host|主人
roommate|室友
landlord|房东
tenant|租客
couple|情侣
bride|新娘
groom|新郎
bridesmaid|伴娘
ex-lover|前任
crush|暗恋
first date|初次约会
blind date|相亲
kiss|吻
hug|怀抱
divorce|离婚
family|家庭
parents|父母
grandson|孙子
triplets|三胞胎
orphan|孤儿
godfather|教父
stepmother|后妈
old man|老人
gentleman|绅士
lady|女士
boy|男孩
girl|女孩
man|男人
woman|女人
human|人类
crowd|人群
queue|排队
meeting room|会议室
strike|罢工
protest|抗议
vote|投票
election|选举
politician|政客
mayor|市长
minister|部长
ambassador|大使
citizen|公民
government|政府
revolution|革命
freedom|自由
rights|权利
tax|税
budget|预算
loan|贷款
debt|债务
safe|保险箱
vault|金库
gold bar|金条
jewel|珠宝
ruby|红宝石
sapphire|蓝宝石
emerald|祖母绿
jade|玉
amber|琥珀
ivory|象牙
antique|古董
auction|拍卖
price|价格
shop|商店
sale|打折
warehouse|仓库
parcel|包裹
delivery|快递
label|标签
brand|品牌
advert|广告
poster|海报
sign|招牌
logo|标志
headline|头条
news|新闻
podcast|播客
channel|频道
data|数据
cloud storage|云盘
file|文件
link|链接
bug|程序错误
hacker|黑客
program|程序
software|软件
hardware|硬件
network|网络
search engine|搜索引擎
avatar|头像
username|用户名
like button|点赞
follower|关注者
meme|表情包
spam|垃圾邮件|lā jī yóu jiàn
download|下载
upload|上传
cursor|光标
pixel|像素
chip|筹码
poker|德州扑克
roulette|轮盘
lottery|彩票
jackpot|大奖
bet|打赌
bluff|虚张声势
joker|小丑牌
ace|王牌
spades|黑桃
hearts|红桃
club|俱乐部
diamonds|方块
pawn|兵
checkmate|将死|jiāng sǐ
puzzle|谜题
maze|迷宫
toy|玩具
game|游戏
level|关卡|guān qiǎ
prize|奖品
score|得分
penalty|点球
referee's card|红牌
foul|犯规
goalkeeper|守门员
dunk|扣篮
home run|本垒打
serve|发球
racetrack|赛道
ski lift|缆椅
snowboard|滑雪板
surfboard|冲浪板
life buoy|救生圈
paddle|船桨
sail|船帆
deck|甲板
shipwreck|沉船
runway|跑道
cockpit|驾驶舱
turbulence|气流颠簸
black box|黑匣子|hēi xiá zi
seat|座位
luggage|行李|xíng li
hiking boots|登山靴
campfire|营火
trail|小径
footprint|脚印
summit|峰顶
expedition|远征
adventure|冒险
danger|危险
rescue|救援
alarm|警报
siren|警笛
emergency|紧急情况
operation|手术
disease|疾病
allergy|过敏
flu|流感
vaccine|疫苗
masquerade|假面舞会
wound|伤口
blood type|血型
skull|头骨
ribs|肋骨
spine|脊椎
nerve|神经
vein|静脉
kidney|肾
liver|肝脏|gān zàng
palm|手心
fist|拳头|quán tou
nostril|鼻孔
pupil|瞳孔
tear|眼泪
sweat|汗水
breath|呼吸
burp|饱嗝
fart|放屁
nightmare|噩梦
insomnia|失眠
sleepwalker|梦游者
coma|昏迷
birth|出生
death|死亡
life|生命
age|年龄
childhood|童年
youth|青春
wisdom|智慧
beauty|美丽
health|健康
wealth|财富
poverty|贫穷
success|成功
fame|名气|míng qi
glory|荣耀
pride|骄傲
revenge|复仇
betrayal|背叛
trust|信任
friendship|友谊
loneliness|寂寞
boredom|无聊
laughter|笑声
comedy show|脱口秀
drama|戏剧
tragedy|悲剧
romance|浪漫
sequel|续集
ending|结尾
beginning|开头
past|过去
future|未来
century|世纪
decade|十年
era|时代
history book|史书
Stone Age|石器时代
Ice Age|冰河时代
dynasty|朝代|cháo dài
Silk Road|丝绸之路
silk scarf|丝巾
porcelain|瓷器
folk song|民歌
tea ceremony|茶道
incense|香火
Buddha|佛祖
Zen|禅
nun|尼姑
priest|牧师
pope|教皇
Bible|圣经
prayer|祈祷
halo|光环
armour plate|装甲
horseshoe|马蹄铁
saddle|马鞍
whip|鞭子|biān zi
lasso|套索
sheriff|警长|jǐng zhǎng
gold rush|淘金热
outlaw|亡命徒
bounty|赏金
kidnap|绑架
ransom|赎金
hostage|人质
prison cell|牢房
spy camera|针孔相机
night vision|夜视仪
lie detector|测谎仪
bodyguard|保镖
assassin|刺客
sniper|狙击手
mercenary|雇佣兵
patrol|巡逻
radar|雷达
bunker|地堡
barrier|路障
trench|战壕
minefield|雷区
gas mask|防毒面具
parade float|花车
marching band|军乐队
wolf pack|狼群
beast|野兽
insect|昆虫
reptile|爬行动物
mammal|哺乳动物
predator|捕食者
prey|猎物
bait|鱼饵
hunter|猎人
claw|利爪
fang|尖牙
tusk|獠牙
antler|鹿角
mane|鬃毛
tentacle|触手
venom|毒液
cocoon|茧
larva|幼虫
queen bee|蜂王
falcon|猎鹰
hawk|鹰
raven|渡鸦
stork|白鹳
heron|苍鹭
cuckoo|布谷鸟
canary|金丝雀
albatross|信天翁
kiwi bird|几维鸟|jī wéi niǎo
panther|黑豹
jaguar|美洲豹
lynx|猞猁
bison|野牛
antelope|羚羊
gazelle|瞪羚
wild boar|野猪
ferret|雪貂
weasel|黄鼠狼
llama|大羊驼
bull|公牛
pony|小型马
stallion|种马
ram|公羊
poodle|贵宾犬
bulldog|斗牛犬
husky|哈士奇
corgi|柯基犬
Dalmatian|斑点狗
Persian cat|波斯猫
python|蟒蛇
cobra|眼镜蛇
rattlesnake|响尾蛇
gecko|壁虎
iguana|鬣蜥
salamander|蝾螈
tortoise|陆龟
piranha|食人鱼
blue whale|蓝鲸
orca|虎鲸
manatee|海牛
narwhal|独角鲸
prawn|大虾
moth|飞蛾
flea|跳蚤|tiào zao
tick|蜱虫
louse|虱子
tarantula|狼蛛
T. rex|霸王龙
mammoth|猛犸象
dodo|渡渡鸟
ivy|常春藤
fern|蕨类
lavender|薰衣草
violet|紫罗兰
daffodil|水仙花
jasmine|茉莉花
poppy|罂粟
thorn|刺
vine|藤蔓
weed|杂草
bark|树皮
sap|树液
bouquet|花束
wreath|花环
harvest|收获
crop|庄稼|zhuāng jia
wheat|小麦
scarecrow|稻草人
plough|犁
seedling|幼苗
compost|堆肥
season|季节
climate|气候
weather|天气
temperature|温度
degree|度数
thunderstorm|雷雨
hurricane|飓风
monsoon|季风
rainstorm|暴雨
blizzard|雪暴
snowball|雪球
snow leopard|雪豹
igloo|冰屋
ice sculpture|冰雕
aurora|极光
stardust|星尘
universe|宇宙
solar system|太阳系
space walk|太空漫步
launch pad|发射台
Martian|火星人
eclipse|日全食
sundial|日晷
pendulum|钟摆
second hand|秒针
deadline|截止日期
schedule|日程
appointment|预约
lecture|讲座
scholarship|奖学金
grade|成绩
cheat sheet|小抄
detention|留堂
school bully|校霸
kindness|善良
manners|礼貌
gift|天赋
talent show|才艺表演
hypnosis|催眠
illusionist|幻术师
tarot card|塔罗牌
horoscope|星座运势
Aries|白羊座
Leo|狮子座
Virgo|处女座|chǔ nǚ zuò
Libra|天秤座|tiān chèng zuò
Scorpio|天蝎座
Pisces|双鱼座
zodiac|生肖
feng shui|风水
lucky charm|幸运符
clover|三叶草
black cat|黑猫
dance floor|舞池
tango|探戈
waltz|华尔兹
breakdance|霹雳舞
belly dance|肚皮舞
square dance|广场舞
tutu|芭蕾裙
tights|连裤袜
corset|紧身胸衣
bikini|比基尼
bathrobe|浴袍
turban|头巾
top hat|礼帽
beret|贝雷帽
monocle|单片眼镜
cufflink|袖扣
walking stick|手杖
pocket watch|怀表
sextant|六分仪
eye patch|独眼罩
plank|木板
rum|朗姆酒
barrel|木桶
crate|板条箱
sack|麻袋
bundle|包袱|bāo fu
knot|绳结
stitch|针脚
patch|补丁
loom|织布机
fur coat|皮草
pile|堆
hole|洞
crack|裂缝
edge|边缘
bottom line|底线
top|顶部
side|侧面
surface|表面
inside|里面
outside|外面
gap|缝隙
space|空间
room|房间
peephole|猫眼
threshold|门槛
staircase|楼梯间
spiral stairs|旋转楼梯
penthouse|顶层公寓
apartment|公寓
cottage|小木屋
mansion|豪宅
villa|别墅
hut|茅屋
treehouse|树屋
shelter|避难所
ruins|废墟
column|柱子
dome|圆顶
clock tower|钟楼
drum tower|鼓楼
courtroom|审判庭
town hall|市政厅
parliament|议会
stock market|股市
bull market|牛市
bear market|熊市
share|股票
profit|利润
loss|亏损
contract|合同
signature|签名
handshake|握手礼
business|生意|shēng yi
company|公司
job|工作
retirement|退休
promotion|升职
overtime|加班
resignation|辞职
resume|简历
intern|实习生
volunteer|志愿者
charity|慈善
donation|捐款
beggar|乞丐
billionaire|亿万富翁|yì wàn fù wēng
gambler|赌徒
liar|骗子
bookworm|书呆子|shū dāi zi
night owl|夜猫子
copycat|模仿者
workaholic|工作狂
optimist|乐观者
pessimist|悲观者
fashionista|时尚达人
foodie|吃货
nerd|学霸
rebel|叛逆者
loner|独行侠
opposite|相反
copy|复制
original|原版
fake|假货
secret door|暗门
shortcut|捷径
detour|绕路
dead end|死胡同|sǐ hú tòng
map pin|定位
milestone|里程碑
destination|目的地
journey|旅程
return ticket|往返票
passport photo|证件照
customs|海关
quarantine|隔离区
smuggler|走私犯
time zone|时区
rush hour|高峰期
speed limit|限速
U-turn|掉头|diào tóu
tow truck|拖车
flat tyre|爆胎
petrol tank|油箱
rear mirror|后视镜
windscreen|挡风玻璃|dǎng fēng bō li
wiper|雨刷
sunroof|车顶窗
convertible|敞篷车
sports car|跑车
caravan|大篷车
gondola|贡多拉
chariot|战车
sleigh|雪橇车
magic|魔力
spell|咒语
potion|药剂
superpower|超能力
sidekick|搭档
secret lair|秘密基地
cyborg|半机械人
hologram|全息影像
teleport|瞬间移动
parallel world|平行世界
simulation|模拟
virtual world|虚拟世界
wormhole|虫洞
force field|力场
light speed|光速
ray gun|激光枪
crop circle|麦田怪圈
Loch Ness|尼斯湖
yeti|雪怪
Medusa|美杜莎
Zeus|宙斯
Hercules|大力神
Cupid|丘比特
Achilles|阿喀琉斯
minotaur|牛头怪
Cyclops|独眼巨人
Robin Hood|罗宾汉
Cinderella|灰姑娘|huī gū niang
Snow White|白雪公主
Pinocchio|匹诺曹
Dracula|德古拉
Frankenstein|科学怪人
Sherlock|福尔摩斯
Monkey King|孙悟空
Mulan|花木兰
Cleopatra|埃及艳后
Napoleon|拿破仑
Einstein|爱因斯坦
Mona Lisa|蒙娜丽莎
Titanic|泰坦尼克
Lego|乐高
Barbie|芭比
Batman|蝙蝠侠
Spider-Man|蜘蛛侠
Superman|超人
King Kong|金刚
Godzilla|哥斯拉
Pikachu|皮卡丘
Super Mario|马里奥
Pac-Man|吃豆人
Nobel Prize|诺贝尔奖
World Cup|世界杯
Guinness|吉尼斯
Bluetooth|蓝牙
hot potato|烫手山芋
ice breaker|破冰船
wild card|万能牌
blank|空白
end|终点
start|起点
order|顺序
chaos|混乱
balance|平衡
pressure|压力
weight|重量
height|高度
depth|深度
size|大小
distance|距离
direction|方向
motion|运动
rest|休息|xiū xi
break|破裂
change|变化
growth|成长
flight|航班
throw|扔
catch|抓住
kick|踢
punch|出拳
bite|咬
scratch|抓痒
lick|舔
gulp|吞咽
chew|咀嚼|jǔ jué
sip|小口喝
pour|倒水|dào shuǐ
mix|混合
boil|煮沸
freeze|冻结
melt|融化
burn|燃烧
cut|切割|qiē gē
fold|折叠
stick|棍子|gùn zi
press|按压
squeeze|挤压
twist|扭转
spin|旋转
roll|滚动
slide show|幻灯片
float|漂浮
hide|躲藏
seek|寻找
wait|等待
hurry|匆忙
knock|敲打
ring tone|手机铃声
whisper|耳语
scream|尖叫
sneak|偷偷摸摸
trip|绊倒
hang|悬挂
stretch|拉伸
sharp|锋利
blunt|钝
bright|明亮
dark|黑暗
loud|响亮
quiet|宁静
strong|强壮
weak|虚弱
rich|富有
poor|贫困
young|年轻
old|古老
new|崭新
sticky|黏糊糊
slippery|滑溜溜
fluffy|毛茸茸
spicy|辣
crunchy|酥脆
fresh|新鲜
rotten|腐烂
wild|野生
tame|温顺
brave|勇敢
lazy|懒惰
clever|聪明|cōng ming
stupid|愚蠢
polite|客气|kè qi
rude|粗鲁
funny|好笑
serious|严肃
boring|乏味
strange|奇怪
normal|正常
perfect|完美
ugly|丑陋
cute|可爱
elegant|优雅
cheap|便宜|pián yi
expensive|昂贵
free|免费
rare|稀有
common|常见
public|公共
private|私人
modern|现代
ancient|古代
local|本地
foreign|外国
famous|著名
unknown|未知
AI|人工智能|rén gōng zhì néng
domino|多米诺
mystery|谜团
lead|铅
current|洋流
black belt|黑带
comic|漫画
bigwig|大人物
shadow puppet|皮影戏
crossbow|弩
catapult|投石机
boomerang|回旋镖
periscope|潜望镜
magnetism|磁力
quicksand|流沙
`;

// Words from the harder one-phone lists that still make good, fun cards (the rest of those lists is too technical).
export const tricky = `nostalgia, ambition, greed, rumour, gossip, compromise, negotiation, intuition, inspiration, tradition, evidence, clue,
metaphor, coincidence, fate, patience, reputation, archaeology, history, mirage, illusion, satire, humour, diplomacy, politics, shortage,
paradox, invention, courage, honesty, loyalty, democracy, monarchy, monopoly, inflation, leverage, consent, appeal, theory, envy, jealousy,
shame, flashback, mutation, competition, erosion, supernova, reflection, encryption, free will, conclusion, possibility, forgiveness, vanity,
arrogance, melancholy, despair, awe, hesitation, denial, stereotype, prejudice, treaty, boycott, blockade, fraud, copyright,
patent, trademark, trade secret, bond, merger, bankruptcy, tariff, quota, analogy, prologue, climax, dialogue, haiku, epic, synonym, prefix,
dialect, accent, mosaic, perspective, harmony, radiation, evaporation, melting, vibration, momentum, burnout, veto, brain drain,
chain reaction, antimatter, phishing, stem cell, gene editing, nuclear fusion, tipping point, poison pill, soft power, halo effect,
resilience, humility, aesthetics, solidarity, bureaucracy, smile, sympathy, empathy, realism, innovation, self-esteem, serendipity, nebula`;

// Words in the shared everyday lists that make poor cards here: too obscure to give clues for.
export const skip = `coriander, profiterole, endive, kohlrabi, parsnip, porcini, chanterelle, morel, polenta, sorghum, tapioca, tempeh, halibut,
haddock, tilapia, whelk, cockle, cardamom, tarragon, dill, oregano, crumpet, strudel, shortbread, risotto, fusilli, rendang, blanching, braising,
basting, zesting, deboning, flambéing, marinating, pickling, grout, sealant, varnish, ratchet, hacksaw, mulch, downpipe, insulation, deadbolt,
splint, rosette, travelogue, racquetball, padel, rounders, bocce, kickball, netball, lacrosse, abseiling, canyoning, bouldering, watercress,
washer, cornet, bassoon, oboe, instalment, concierge, limping, farrier, recruiter, publicist, surveyor, proofreader, stain remover,
purchase order, security seal, sponge gourd, snow pea, adzuki bean, split pea, black-eyed pea, butter bean, tofu skin, wild rice,
glutinous rice, broad bean, razor clam, bay leaf, sage herb, hoisin sauce, shrimp paste, sesame paste, panna cotta, nasi goreng, turnip cake,
caulking gun, bench vice, plane tool, file tool, paint scraper, putty knife, primer paint, socket wrench, torque wrench, jigsaw tool,
angle grinder, heat gun, garden fork, seed tray, crawl space, utility room, double glazing, skirting board, door hinge, fire blanket,
vaulting table, property fee, loyalty points, pastry brush, peat bog, salt flat, nut fastener, sweet-tasting, colour in, skip along,
star shape, heart shape, slipper sock, cricket insect, baby sheep, date fruit, cheers!, party blower, climbing frame, fish fingers,
utility bill, camping mat, travel permit, voice message, smoking food, folding batter, whipping cream, kneading dough, proofing dough,
brown rice, whispering, geocaching, bargaining, clearance sale, outlet store, tray table, seat pocket, steaming, stewing, stir-frying,
deep-frying, bath mat, stair step, pet collar, fruit peel, hosepipe, extension lead, computer mouse, spirit level`;
