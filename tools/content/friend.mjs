// Know Your Friend: one friend (the Star) answers a question about themselves in secret,
// everyone else guesses on their phone, then the answer is revealed.
//
// One question per line:  TYPE|category|English|Chinese|options
//   T  this or that. Options "A=甲;B=乙". "Both" and "Neither" are added automatically.
//   M  several answers. Options "A=甲;B=乙;C=丙;..." (3 to 6).
//   N  yes or no (a fact about the Star).
//   Y  a belief: Yes / Kind of / Not sure / No.
//   B  fill in the blank: the Star types the answer, friends type their guess.
// The build adds pinyin. Corrections go in pinyin-fixes.mjs.
const b = (en, zh) => ({ en, zh });

export const cats = {
  food: { e: '🍜', name: b('Food', '美食') },
  life: { e: '🏠', name: b('Daily life', '日常') },
  fun: { e: '🎉', name: b('Just for fun', '好玩') },
  travel: { e: '✈️', name: b('Places', '地方') },
  past: { e: '📼', name: b('Memories', '回忆') },
  love: { e: '💛', name: b('Friends & love', '友情和爱情') },
  dream: { e: '🌠', name: b('Dreams', '梦想') },
  mind: { e: '🌌', name: b('Big questions', '人生思考') },
};

const light = `
T|fun|Cats or dogs?|猫还是狗？|Cats=猫;Dogs=狗
T|food|Tea or coffee?|茶还是咖啡？|Tea=茶;Coffee=咖啡
T|food|Sweet or salty snacks?|甜的零食还是咸的零食？|Sweet=甜的;Salty=咸的
T|food|Pizza or burgers?|披萨还是汉堡？|Pizza=披萨;Burgers=汉堡
T|food|Rice or noodles?|米饭还是面条？|Rice=米饭;Noodles=面条
T|food|Spicy food or mild food?|辣的还是不辣的？|Spicy=辣的;Mild=不辣的
T|food|Chocolate or fruit?|巧克力还是水果？|Chocolate=巧克力;Fruit=水果
T|food|Cook at home or eat out?|在家做饭还是出去吃？|Cook at home=在家做饭;Eat out=出去吃
T|food|Bubble tea or ice cream?|奶茶还是冰淇淋？|Bubble tea=奶茶;Ice cream=冰淇淋
T|food|Hot pot or barbecue?|火锅还是烧烤？|Hot pot=火锅;Barbecue=烧烤
T|fun|Movies or books?|电影还是书？|Movies=电影;Books=书
T|travel|Beach or mountains?|海边还是山里？|Beach=海边;Mountains=山里
T|life|Morning person or night owl?|早起的人还是夜猫子？|Morning person=早起的人;Night owl=夜猫子
T|life|Summer or winter?|夏天还是冬天？|Summer=夏天;Winter=冬天
T|life|Call or text?|打电话还是发消息？|Call=打电话;Text=发消息
T|life|Big party or small hangout?|大派对还是小聚会？|Big party=大派对;Small hangout=小聚会
T|life|Is my room messy or tidy?|我的房间是乱还是整齐？|Messy=乱;Tidy=整齐
T|life|Am I usually early or late?|我通常是早到还是迟到？|Early=早到;Late=迟到
T|life|Shower in the morning or at night?|早上洗澡还是晚上洗澡？|Morning=早上;Night=晚上
T|travel|Window seat or aisle seat?|靠窗的座位还是靠过道的座位？|Window=靠窗;Aisle=靠过道
T|travel|City trip or nature trip?|城市旅行还是大自然旅行？|City=城市;Nature=大自然
T|travel|Plan every detail or go with the flow?|把每个细节都计划好，还是随遇而安？|Plan it all=计划好;Go with the flow=随遇而安
T|travel|Hotel or camping?|住酒店还是去露营？|Hotel=酒店;Camping=露营
T|fun|Sunrise or sunset?|日出还是日落？|Sunrise=日出;Sunset=日落
T|fun|Comedy or horror movies?|喜剧片还是恐怖片？|Comedy=喜剧片;Horror=恐怖片
T|fun|Rainy days or sunny days?|下雨天还是晴天？|Rainy=下雨天;Sunny=晴天
T|fun|Sing or dance?|唱歌还是跳舞？|Sing=唱歌;Dance=跳舞
T|fun|Board games or video games?|桌游还是电子游戏？|Board games=桌游;Video games=电子游戏
T|fun|Be invisible or be able to fly?|隐身还是会飞？|Invisible=隐身;Fly=会飞
T|fun|Read minds or see the future?|读心术还是预知未来？|Read minds=读心术;See the future=预知未来
T|fun|Live without music or without movies?|没有音乐还是没有电影？|No music=没有音乐;No movies=没有电影
T|fun|Zoo or museum?|动物园还是博物馆？|Zoo=动物园;Museum=博物馆
T|fun|Lots of emojis or no emojis in my texts?|我发消息用很多表情，还是不用表情？|Lots=很多表情;None=不用表情
T|life|Save money or spend it?|存钱还是花钱？|Save=存钱;Spend=花钱
T|life|Phone on silent or ringing?|手机静音还是开铃声？|Silent=静音;Ringing=开铃声
T|life|Stairs or lift?|走楼梯还是坐电梯？|Stairs=走楼梯;Lift=坐电梯
T|life|Weekends: sleep in or get up early?|周末：睡懒觉还是早起？|Sleep in=睡懒觉;Get up early=早起
T|life|Bath or shower?|泡澡还是淋浴？|Bath=泡澡;Shower=淋浴
T|life|Pen and paper or phone notes?|纸和笔还是手机备忘录？|Pen and paper=纸和笔;Phone notes=手机备忘录
T|love|Romantic gifts or useful gifts?|浪漫的礼物还是实用的礼物？|Romantic=浪漫的;Useful=实用的
T|love|A surprise party or a quiet birthday?|惊喜派对还是安静地过生日？|Surprise party=惊喜派对;Quiet birthday=安静过生日
T|past|At school: front row or back row?|上学的时候：坐前排还是后排？|Front row=前排;Back row=后排
T|past|As a kid: shy or loud?|小时候：害羞还是吵闹？|Shy=害羞;Loud=吵闹
T|life|Introvert or extrovert?|内向还是外向？|Introvert=内向;Extrovert=外向
T|life|Shopping online or in shops?|网上购物还是去商店买？|Online=网上;In shops=去商店
M|food|My favourite meal of the day?|我最喜欢哪一顿饭？|Breakfast=早餐;Lunch=午餐;Dinner=晚餐;Late-night snack=夜宵
M|food|Which drink do I order most?|我最常点什么饮料？|Coffee=咖啡;Tea=茶;Bubble tea=奶茶;Juice=果汁;Water=水;Soda=汽水
M|food|Which ice cream flavour would I pick?|我会选哪种口味的冰淇淋？|Chocolate=巧克力;Vanilla=香草;Strawberry=草莓;Matcha=抹茶;Mango=芒果
M|food|Which food would I pick tonight?|今晚我会选哪种菜？|Chinese=中餐;Japanese=日本菜;Korean=韩国菜;Italian=意大利菜;Thai=泰国菜;Fast food=快餐
M|fun|My favourite season?|我最喜欢哪个季节？|Spring=春天;Summer=夏天;Autumn=秋天;Winter=冬天
M|fun|Which pet would I get?|我会养哪种宠物？|Dog=狗;Cat=猫;Fish=鱼;Rabbit=兔子;Bird=鸟;No pet=不养宠物
M|life|What do I do first when I wake up?|我早上醒来第一件事做什么？|Check my phone=看手机;Go to the toilet=上厕所;Drink water=喝水;Snooze the alarm=再睡一会儿
M|fun|My dream weekend?|我理想的周末是什么样？|Sleep all day=睡一整天;Party with friends=和朋友聚会;Go on a trip=去旅行;Movies at home=在家看电影;Try something new=尝试新东西
M|fun|What music do I play most?|我最常听什么音乐？|Pop=流行;Rock=摇滚;Hip-hop=嘻哈;Classical=古典;Whatever is on=随便听
M|life|How many alarms do I set?|我早上要定几个闹钟？|One=一个;Two or three=两三个;Four or more=四个以上;None=不定闹钟
M|life|How long do I take to get ready?|我出门前要准备多久？|Under 10 minutes=不到十分钟;10 to 30 minutes=十到三十分钟;Up to an hour=最多一小时;Over an hour=一小时以上
M|life|Where would you find me on a free afternoon?|空闲的下午，在哪里能找到我？|At home=家里;A café=咖啡馆;The mall=商场;Outdoors=户外;The gym=健身房
M|life|How much battery does my phone usually have?|我的手机通常还剩多少电？|Full=满格;Over half=一半以上;Under 20%=不到百分之二十;Already dead=已经没电了
M|travel|Where would I travel first?|我最想先去哪里旅行？|Japan=日本;Europe=欧洲;America=美洲;Australia=澳大利亚;Africa=非洲;Antarctica=南极洲
M|past|My favourite subject at school?|我上学时最喜欢哪门课？|Maths=数学;Languages=语言课;Science=科学;Art=美术;PE=体育;Lunch break=午休
M|fun|Which animal am I most like?|我最像哪种动物？|Cat=猫;Dog=狗;Owl=猫头鹰;Sloth=树懒;Monkey=猴子;Lion=狮子
M|fun|In a zombie apocalypse, I would be...|僵尸末日来了，我会是……|The leader=带头的人;First to go=第一个出局的;Hiding the whole time=一直躲着的;The one with snacks=带零食的人
M|love|My love language?|我表达爱的方式是？|Kind words=暖心的话;Gifts=礼物;Time together=陪伴;Helping out=帮忙;Hugs=拥抱
M|life|What do I spend the most money on?|我花钱最多的是什么？|Food=吃的;Clothes=衣服;Games=游戏;Travel=旅行;Gadgets=电子产品
M|life|When I am angry, I...|我生气的时候会……|Go quiet=不说话;Talk it out=说清楚;Need time alone=需要一个人待着;Eat=吃东西;Forget in 5 minutes=五分钟就忘了
M|fun|In a fire (people are safe), what do I grab first?|家里着火了（人都安全），我先拿什么？|Phone=手机;Wallet=钱包;Photos=照片;Pet=宠物;Laptop=电脑
M|life|How do I reply to messages?|我怎么回消息？|Right away=马上回;After a while=过一会儿;Days later=几天后;I read and forget=看了就忘
N|fun|Have I ever cried at a movie?|我看电影哭过吗？
N|life|Can I swim?|我会游泳吗？
N|past|Have I ever broken a bone?|我骨折过吗？
N|fun|Do I sing in the shower?|我洗澡的时候唱歌吗？
N|life|Do I sleep with a soft toy?|我睡觉要抱毛绒玩具吗？
N|food|Can I cook a proper meal?|我会做一顿像样的饭吗？
N|life|Have I ever lost my phone?|我丢过手机吗？
N|life|Do I talk to myself?|我会自言自语吗？
N|food|Have I eaten food that fell on the floor?|我吃过掉在地上的食物吗？
N|life|Am I scared of the dark?|我怕黑吗？
N|past|Did I ever pretend to be sick to skip school?|我装过病不去上学吗？
N|fun|Have I ever stayed up all night?|我通宵过吗？
B|food|What is my favourite food?|我最喜欢吃什么？
B|fun|What is my favourite movie?|我最喜欢的电影是什么？
B|fun|What song am I into right now?|我最近最爱听哪首歌？
B|fun|What is my favourite colour?|我最喜欢什么颜色？
B|fun|Which famous person would I love to meet?|我最想见哪个名人？
B|life|Which emoji do I use the most?|我最常用哪个表情？
B|food|What food do I hate?|我最讨厌吃什么？
B|life|Which app do I open the most?|我最常打开哪个应用？
B|life|What annoys me the most?|什么事最让我烦？
B|fun|What would my superhero name be?|我的超级英雄名字会是什么？
B|travel|Where was my best trip?|我最棒的一次旅行去了哪里？
B|past|What did I want to be when I was little?|我小时候想当什么？
B|fun|What is my hidden talent?|我有什么隐藏的才艺？
B|fun|What would I name a goldfish?|如果养金鱼，我会给它起什么名字？
B|life|What was the last thing I bought?|我最近买的东西是什么？
B|past|What was my first phone?|我的第一部手机是什么？
T|food|Dumplings or noodles?|饺子还是面条？|Dumplings=饺子;Noodles=面条
T|food|Fries or salad?|薯条还是沙拉？|Fries=薯条;Salad=沙拉
T|life|Hoodie or jacket?|卫衣还是外套？|Hoodie=卫衣;Jacket=外套
T|fun|Theme park or spa day?|游乐园还是做水疗？|Theme park=游乐园;Spa day=做水疗
T|fun|Cartoons or reality shows?|动画片还是真人秀？|Cartoons=动画片;Reality shows=真人秀
T|travel|Train or plane?|坐火车还是坐飞机？|Train=火车;Plane=飞机
T|life|Music on or quiet when I work?|我做事的时候放音乐还是要安静？|Music on=放音乐;Quiet=安静
T|love|Plan the hangout or just show up?|我是组织聚会的人还是直接来玩的人？|Plan it=组织;Just show up=直接来
M|fun|Which superpower would I pick?|我会选哪种超能力？|Fly=飞;Teleport=瞬间移动;Be invisible=隐身;Time travel=穿越时间;Talk to animals=和动物说话
M|life|What is always in my bag?|我的包里总有什么？|Snacks=零食;Charger=充电器;Lip balm=润唇膏;Headphones=耳机;Tissues=纸巾;Nothing, no bag=没有，我不背包
M|fun|What would I be famous for?|我会因为什么出名？|Singing=唱歌;Cooking=做饭;Being funny=搞笑;Sport=运动;An accident=一场意外
M|food|Which fruit am I?|我最像哪种水果？|Banana=香蕉;Strawberry=草莓;Durian=榴莲;Watermelon=西瓜;Lemon=柠檬;Mango=芒果
M|life|How do I spend a rainy day?|下雨天我会做什么？|Sleep=睡觉;Watch shows=追剧;Read=看书;Play games=玩游戏;Go out anyway=照样出门
M|past|What did I collect as a kid?|我小时候收集过什么？|Stickers=贴纸;Cards=卡片;Toys=玩具;Stones or shells=石头或贝壳;Nothing=什么都没有
N|fun|Have I ever fallen asleep in class?|我上课睡着过吗？
N|life|Do I make my bed every day?|我每天都叠被子吗？
N|fun|Can I whistle?|我会吹口哨吗？
N|food|Do I like coriander?|我喜欢吃香菜吗？
B|fun|Which cartoon character am I most like?|我最像哪个动画角色？
B|food|What would my last meal be?|如果只能再吃一顿饭，我会吃什么？
B|life|What is my phone wallpaper?|我的手机壁纸是什么？
T|food|Sushi or dim sum?|寿司还是早茶点心？|Sushi=寿司;Dim sum=早茶点心
T|food|Milk tea or fruit tea?|奶茶还是果茶？|Milk tea=奶茶;Fruit tea=果茶
T|food|Sweet tofu pudding or salty?|甜豆花还是咸豆花？|Sweet=甜的;Salty=咸的
T|food|Cake or cookies?|蛋糕还是饼干？|Cake=蛋糕;Cookies=饼干
T|food|Eat the best bite first or last?|最好吃的那口先吃还是留到最后？|First=先吃;Last=最后吃
T|life|Sneakers or sandals?|运动鞋还是凉鞋？|Sneakers=运动鞋;Sandals=凉鞋
T|life|Cosy home day or busy day out?|在家放松的一天还是在外面忙碌的一天？|Cosy home day=在家放松;Busy day out=在外面忙
T|life|Do I wake up happy or grumpy?|我早上醒来是开心还是起床气？|Happy=开心;Grumpy=起床气
T|life|Do I leave voice messages or type?|我发语音还是打字？|Voice messages=发语音;Type=打字
T|life|Do I use dark mode or light mode?|我的手机用深色模式还是浅色模式？|Dark=深色;Light=浅色
T|fun|Watch the movie or read the book first?|先看电影还是先看原著？|Movie first=先看电影;Book first=先看书
T|fun|Win the game or have the most fun?|赢比赛还是玩得最开心？|Win=赢;Most fun=最开心
T|fun|Roller coaster or Ferris wheel?|过山车还是摩天轮？|Roller coaster=过山车;Ferris wheel=摩天轮
T|fun|Dragons or unicorns?|龙还是独角兽？|Dragons=龙;Unicorns=独角兽
T|fun|Selfie or photo of the view?|自拍还是拍风景？|Selfie=自拍;The view=拍风景
T|fun|Pirate or ninja?|海盗还是忍者？|Pirate=海盗;Ninja=忍者
T|travel|Shopping mall or street food market?|逛商场还是逛小吃街？|Shopping=逛商场;Street food=逛小吃街
T|travel|Snow trip or beach trip?|去看雪还是去海边？|Snow=看雪;Beach=海边
T|love|Hug or high five?|拥抱还是击掌？|Hug=拥抱;High five=击掌
T|love|Do I say sorry first or wait?|吵架后我先道歉还是等对方？|Say sorry first=先道歉;Wait=等对方
T|past|As a kid: Lego or dolls?|小时候：乐高还是娃娃？|Lego=乐高;Dolls=娃娃
T|past|At school: teacher's pet or troublemaker?|上学时：老师的乖学生还是捣蛋鬼？|Teacher's pet=乖学生;Troublemaker=捣蛋鬼
M|food|My go-to snack?|我最常吃的零食是什么？|Chips=薯片;Chocolate=巧克力;Fruit=水果;Nuts=坚果;Candy=糖果;Spicy strips=辣条
M|food|How do I like my eggs?|我喜欢怎么吃鸡蛋？|Fried=煎蛋;Boiled=水煮蛋;Scrambled=炒蛋;Steamed=蒸蛋;No eggs=不吃鸡蛋
M|food|What do I order at a hot pot?|吃火锅我最爱点什么？|Beef=牛肉;Lamb=羊肉;Tofu=豆腐;Mushrooms=蘑菇;Shrimp balls=虾滑;Noodles=面条
M|food|How spicy can I go?|我能吃多辣？|Not at all=不能吃辣;A little=微辣;Medium=中辣;Very spicy=特辣;Bring the fire=越辣越好
M|life|What wakes me up in the morning?|早上什么能把我叫醒？|An alarm=闹钟;Sunlight=阳光;Hunger=饿醒;Someone yelling=有人喊我;Nothing=什么都叫不醒
M|life|What do I do on a long bus ride?|坐长途车的时候我会做什么？|Sleep=睡觉;Music=听音乐;Watch videos=看视频;Look outside=看窗外;Chat=聊天
M|life|How is my phone screen right now?|我的手机屏幕现在怎么样？|Perfect=完好;A small crack=有小裂缝;Very cracked=碎得很厉害;In a big case=套着厚壳
M|life|How many tabs are open on my phone?|我的手机浏览器开了几个页面？|None=没有;A few=几个;Around twenty=二十个左右;Too many to count=数不清
M|life|What kind of shopper am I?|我是哪种购物的人？|Buy fast=很快就买;Compare for days=比较好几天;Only on sale=只买打折的;Window shopper=只看不买
M|fun|Which game role am I?|玩游戏时我是哪种角色？|The leader=指挥;The joker=搞笑担当;The sore loser=输不起;The rule checker=规则警察;The quiet winner=闷声赢家
M|fun|What would my reality show be about?|如果我有真人秀，会是关于什么？|Cooking=做饭;Travel=旅行;Dating=恋爱;Survival=野外求生;My daily chaos=我混乱的日常
M|fun|What would I be in a fantasy story?|在奇幻故事里我会是什么？|A wizard=巫师;A knight=骑士;A dragon=龙;A thief=小偷;The village cook=村里的厨师
M|fun|Which weather am I?|我像哪种天气？|Sunny=晴天;Rainy=雨天;Stormy=暴风雨;Cloudy=多云;Rainbow=彩虹
M|travel|Where would I live if I could pick?|如果可以选，我想住在哪里？|A big city=大城市;By the sea=海边;In the mountains=山里;A small town=小镇;On a boat=船上
M|love|How do I act when I like someone?|我喜欢一个人时会怎样？|Tell them straight=直接说;Act cool=装作很酷;Get shy=变害羞;Tease them=逗他们;Tell all my friends=告诉所有朋友
M|past|What was I like at age 10?|我十岁的时候是什么样？|Wild=很野;Quiet=很安静;Bossy=爱管人;Funny=很搞笑;Nerdy=书呆子
N|fun|Have I ever been on stage?|我上过舞台吗？
N|life|Do I still have my first phone?|我还留着我的第一部手机吗？
N|life|Have I ever missed a flight or train?|我错过过航班或火车吗？
N|food|Have I ever eaten a whole pizza alone?|我一个人吃过一整个披萨吗？
N|fun|Can I ride a bike with no hands?|我会放手骑自行车吗？
N|past|Did I have an imaginary friend?|我小时候有过想象中的朋友吗？
N|love|Have I ever had a crush on a teacher?|我暗恋过老师吗？
N|life|Do I read the terms and conditions?|我会看用户协议吗？
B|fun|What is my karaoke song?|我去唱歌必点哪首歌？
B|food|What is my comfort food?|我心情不好时最想吃什么？
B|life|What is my most-used phrase?|我最常说的口头禅是什么？
B|fun|What is my dream car?|我的梦想汽车是什么？
B|life|What would I do with a free day tomorrow?|如果明天突然放假，我会做什么？
B|past|Who was my childhood hero?|我小时候的偶像是谁？
B|fun|Which TV show could I watch again and again?|哪部剧我可以一直重看？
B|travel|Which city do I want to visit next?|我下一个最想去哪个城市？
`;

const deep = `
Y|mind|Do I believe in fate?|我相信命运吗？
Y|love|Do I believe in love at first sight?|我相信一见钟情吗？
Y|mind|Do I believe in ghosts?|我相信有鬼吗？
Y|mind|Do I think there is life on other planets?|我觉得其他星球上有生命吗？
Y|mind|Do I believe everything happens for a reason?|我相信凡事都有原因吗？
Y|mind|Do I think people can really change?|我觉得人真的能改变吗？
Y|love|Do I believe in soulmates?|我相信有灵魂伴侣吗？
Y|mind|Do I think money can buy happiness?|我觉得钱能买到幸福吗？
Y|mind|Would I want to live forever?|我想永远活着吗？
Y|mind|Do I think lying is sometimes okay?|我觉得撒谎有时候是可以的吗？
Y|mind|Do I believe in luck?|我相信运气吗？
Y|dream|Would I want to know my future?|我想知道自己的未来吗？
Y|dream|Am I happy with where my life is going?|我对自己人生的方向满意吗？
Y|love|Could I stay friends with an ex?|我能和前任做朋友吗？
Y|love|Can a boy and a girl be just friends?|我觉得男生和女生之间有纯友谊吗？
Y|mind|Could I survive alone on an island?|我能一个人在荒岛上活下来吗？
Y|mind|Would I take a pill to never feel sad again?|我会吃一颗让自己永远不再难过的药吗？
Y|mind|Will AI be smarter than people one day?|我觉得人工智能有一天会比人更聪明吗？
Y|dream|Would I move to another country for my dream job?|我会为了梦想工作搬到别的国家吗？
Y|mind|Do I think dreams mean something?|我觉得梦有含义吗？
Y|mind|Do I forgive people easily?|我容易原谅别人吗？
Y|mind|Do I care what other people think of me?|我在意别人怎么看我吗？
T|mind|Do I follow my head or my heart?|我做决定靠理智还是靠感觉？|Head=理智;Heart=感觉
T|mind|Be loved or be respected?|被爱还是被尊重？|Loved=被爱;Respected=被尊重
T|mind|A painful truth or a happy lie?|痛苦的真相还是快乐的谎言？|The truth=真相;The happy lie=快乐的谎言
T|mind|Change the past or see the future?|改变过去还是看到未来？|Change the past=改变过去;See the future=看到未来
T|mind|Be famous or be secretly rich?|出名还是偷偷有钱？|Famous=出名;Secretly rich=偷偷有钱
T|mind|Freedom or security?|自由还是安稳？|Freedom=自由;Security=安稳
T|love|A few close friends or lots of friends?|几个知心朋友还是很多朋友？|A few close ones=几个知心朋友;Lots of friends=很多朋友
T|dream|Dream job with low pay or boring job with high pay?|梦想工作但工资低，还是无聊工作但工资高？|Dream job=梦想工作;High pay=高工资
T|mind|Live 1000 years ago or 1000 years from now?|生活在一千年前还是一千年后？|1000 years ago=一千年前;1000 years from now=一千年后
T|mind|Hear what people say behind my back, or never know?|知道别人背后说我什么，还是永远不知道？|Hear it=知道;Never know=永远不知道
T|mind|Are people mostly good or mostly selfish?|我觉得人大多是善良的还是自私的？|Good=善良的;Selfish=自私的
T|mind|Live for today or plan for tomorrow?|活在当下还是为明天打算？|Live for today=活在当下;Plan for tomorrow=为明天打算
T|love|Tell a friend a hard truth, or stay quiet to protect them?|告诉朋友一个难听的真相，还是为了保护他们不说？|Tell them=告诉他们;Stay quiet=不说
T|mind|Optimist or pessimist?|乐观还是悲观？|Optimist=乐观;Pessimist=悲观
M|mind|What scares me the most?|我最怕什么？|Being alone=孤独;Failing=失败;Getting old=变老;Being forgotten=被遗忘;Heights=高处;Spiders=蜘蛛
M|mind|What matters most to me?|对我来说什么最重要？|Family=家人;Friends=朋友;Love=爱情;Success=成功;Freedom=自由;Health=健康
M|mind|When I am sad, what helps most?|我难过的时候什么最有用？|Talking to someone=找人聊天;Time alone=一个人待着;Music=音乐;Food=吃东西;Sleep=睡觉;A walk outside=出去走走
M|dream|Where do I see myself in 10 years?|十年后我觉得自己会在哪里？|Same city=同一个城市;Another country=另一个国家;Travelling everywhere=到处旅行;The countryside=乡下;No idea=完全不知道
M|mind|With one year left to live, I would...|如果只剩一年可以活，我会……|Travel the world=环游世界;Stay with family=陪家人;Do something crazy=做疯狂的事;Live as normal=照常生活;Write my story=写下我的故事
M|mind|Which could I give up forever?|我能永远放弃哪一样？|Social media=社交媒体;Sweets=甜食;Music=音乐;Coffee and tea=咖啡和茶;Travel=旅行
M|love|What do I value most in a friend?|我最看重朋友的哪一点？|Honesty=诚实;Loyalty=忠诚;Humour=幽默;Kindness=善良;Always there=随叫随到
M|mind|How do I make big decisions?|我怎么做重大决定？|Think for days=想好几天;Ask friends=问朋友;Follow my gut=跟着直觉;Make a list=列清单;Flip a coin=抛硬币
M|mind|Which age would I stay forever?|我想永远停在哪个年龄？|5=五岁;12=十二岁;18=十八岁;25=二十五岁;40=四十岁;My age now=现在的年龄
M|past|Which time would I go back to?|我最想回到哪个时候？|Early childhood=童年;Primary school=小学;High school=高中;Last year=去年;Never go back=不想回去
M|dream|If I won the lottery, I would first...|如果中了彩票，我会先……|Buy a home=买房子;Travel=去旅行;Quit my job=辞职;Help my family=帮家人;Save it all=全部存起来;Tell nobody=谁都不告诉
M|mind|What kind of person do I admire most?|我最欣赏哪种人？|Brave=勇敢的人;Kind=善良的人;Smart=聪明的人;Funny=有趣的人;Hard-working=努力的人;Honest=诚实的人
B|mind|What is one thing I am proud of?|我最骄傲的一件事是什么？
B|dream|What is my biggest dream?|我最大的梦想是什么？
B|mind|What is my biggest fear?|我最大的恐惧是什么？
B|past|What is my happiest memory?|我最快乐的回忆是什么？
B|mind|What one word describes me best?|哪一个词最能形容我？
B|love|What did I first think of this group?|我对这群朋友的第一印象是什么？
B|mind|What would I tell my younger self?|我会对小时候的自己说什么？
B|dream|What do I really want to learn?|我真正想学会什么？
B|mind|What makes me feel most alive?|什么让我觉得最有活力？
B|past|What is the hardest thing I have done?|我做过最难的事是什么？
B|love|Who here have I known the longest?|在场的人里，我认识谁最久？
B|mind|Dinner with anyone, alive or dead: who?|能和任何人（活着的或去世的）吃一顿饭，我会选谁？
B|dream|What would I do if I never needed money?|如果永远不需要钱，我会做什么？
B|mind|What small thing always makes me happy?|什么小事总能让我开心？
Y|mind|Do I think honesty is always best?|我觉得诚实永远是最好的吗？
Y|love|Would I tell my best friend a secret that could hurt me?|我会把可能伤害自己的秘密告诉最好的朋友吗？
Y|mind|Am I afraid of being forgotten?|我害怕被人遗忘吗？
Y|dream|Do I want to have kids one day?|我以后想要孩子吗？
Y|mind|Do I think we have free will?|我觉得人有自由意志吗？
Y|mind|Would I go to Mars if I could never come back?|如果永远回不来，我还会去火星吗？
Y|mind|Do I think I am a good listener?|我觉得自己善于倾听吗？
Y|love|Do I believe true friends last forever?|我相信真正的朋友会一辈子在一起吗？
T|mind|Be the smartest or the happiest person in the room?|当屋里最聪明的人，还是最快乐的人？|Smartest=最聪明;Happiest=最快乐
T|mind|Win alone or lose with friends?|一个人赢，还是和朋友一起输？|Win alone=一个人赢;Lose with friends=和朋友一起输
T|dream|Travel the world alone or stay home with people I love?|一个人环游世界，还是和爱的人待在家？|Travel alone=一个人环游世界;Stay home=待在家
T|mind|Remember everything or forget the bad things?|记住一切，还是忘掉不好的事？|Remember everything=记住一切;Forget the bad=忘掉不好的
M|mind|Which feeling do I hide the most?|我最常隐藏哪种情绪？|Sadness=难过;Anger=生气;Worry=担心;Jealousy=嫉妒;Love=喜欢
M|love|How do I show I care?|我怎么表达关心？|I listen=倾听;I buy things=买东西;I make jokes=开玩笑;I help out=帮忙;I show up=陪在身边
M|mind|What would I change about the world?|我最想改变世界的哪一点？|No more war=没有战争;No more hunger=没有饥饿;Save nature=保护自然;Fairness for all=人人平等;Free education=免费教育
M|dream|What does success mean to me?|对我来说，成功是什么？|Lots of money=很多钱;A happy family=幸福的家庭;Doing what I love=做喜欢的事;Being known=被人认识;Inner peace=内心平静
B|mind|What is a rule I live by?|我的人生信条是什么？
B|love|What is the best advice anyone gave me?|别人给过我最好的建议是什么？
B|mind|What do I worry about most these days?|我最近最担心什么？
B|dream|What would my dream house look like?|我理想中的房子是什么样？
B|past|What moment changed my life?|哪一刻改变了我的人生？
B|love|What do I love most about this group?|我最爱这群朋友的哪一点？
Y|mind|Do I think I have changed a lot in the last five years?|我觉得自己这五年变了很多吗？
Y|mind|Do I believe in karma?|我相信因果报应吗？
Y|mind|Do I think it's okay to cry in public?|我觉得在公共场合哭可以吗？
Y|mind|Am I scared of growing old?|我害怕变老吗？
Y|love|Would I give up a dream for love?|我会为了爱情放弃梦想吗？
Y|love|Do I think distance can ruin a friendship?|我觉得距离会毁掉友情吗？
Y|dream|Do I think I will be famous one day?|我觉得自己有一天会出名吗？
Y|dream|Would I start my own business?|我会自己创业吗？
Y|mind|Do I trust people easily?|我容易相信别人吗？
Y|mind|Do I think the world is getting better?|我觉得世界在变得越来越好吗？
Y|mind|Do I believe there is life after death?|我相信人死后还有另一种存在吗？
Y|mind|Would I want to be remembered after I am gone?|我希望离开以后被人记住吗？
Y|mind|Do I think I am hard on myself?|我觉得我对自己太严格了吗？
Y|love|Do I find it hard to say I love you?|我觉得说"我爱你"很难吗？
Y|mind|Would I read my partner's phone if I could?|如果可以，我会偷看另一半的手机吗？
T|mind|Be really good at one thing or okay at everything?|一件事特别厉害，还是什么都会一点？|One thing=一件事特别厉害;Everything=什么都会一点
T|mind|Big city success or simple village life?|大城市里的成功，还是小村庄里的简单生活？|Big city success=大城市的成功;Simple life=简单生活
T|mind|Always say what I think or keep the peace?|永远说出想法，还是为了和气不说？|Say it=说出来;Keep the peace=保持和气
T|mind|Be the hero or the brains behind the hero?|当英雄，还是当英雄背后的军师？|The hero=英雄;The brains=军师
T|love|One true love or many great adventures?|一份真爱，还是很多精彩的冒险？|One true love=一份真爱;Many adventures=很多冒险
T|dream|Work to live or live to work?|为了生活而工作，还是为了工作而生活？|Work to live=为了生活而工作;Live to work=为了工作而生活
T|mind|Give advice or get advice?|给别人建议，还是听别人建议？|Give=给建议;Get=听建议
T|mind|Know when I will die or how I will die?|知道自己什么时候死，还是怎么死？|When=什么时候;How=怎么死
T|mind|Talk about feelings or show them through actions?|用话语表达感情，还是用行动表达？|Words=话语;Actions=行动
T|past|Proud of my past or excited for my future?|为过去骄傲，还是对未来期待？|Proud of my past=为过去骄傲;Excited for my future=期待未来
M|mind|What do I think is the meaning of life?|我觉得人生的意义是什么？|Love=爱;Happiness=快乐;Learning=学习;Helping others=帮助别人;There is none=没有意义;Still finding out=还在寻找
M|mind|What would my younger self think of me now?|小时候的我会怎么看现在的我？|Proud=骄傲;Surprised=惊讶;Disappointed=失望;Confused=不理解;Jealous=羡慕
M|mind|Which word fits my life right now?|哪个词最符合我现在的生活？|Busy=忙碌;Calm=平静;Messy=乱糟糟;Exciting=精彩;Lost=迷茫;Growing=成长
M|love|What makes a friendship last?|我觉得什么能让友谊长久？|Honesty=诚实;Time together=常在一起;Laughing=一起笑;Forgiving=原谅;Space=给彼此空间
M|love|What do I need when I am stressed?|我压力大的时候需要什么？|A hug=一个拥抱;Advice=建议;Distraction=分散注意力;Quiet=安静;Food=好吃的
M|mind|Which would I rather lose?|我宁愿失去哪一样？|My phone=手机;My memories=记忆;My hair=头发;My sense of taste=味觉;My voice=声音
M|dream|What would I study if I could start again?|如果重新开始，我会学什么？|Medicine=医学;Art=艺术;Science=科学;Business=商业;Music=音乐;Something wild=很疯狂的专业
M|mind|What keeps me up at night?|什么会让我晚上睡不着？|Worries=担心的事;My phone=手机;Ideas=想法;Regrets=后悔的事;Nothing, I sleep well=没有，我睡得很好
M|dream|Which life would I try for one year?|我想试着过哪种生活一年？|A monk=当和尚;A rock star=摇滚明星;A farmer=农民;An astronaut=宇航员;A billionaire=亿万富翁;A street artist=街头艺术家
M|mind|How do I want to feel at 80?|八十岁的时候，我想有什么感觉？|Peaceful=平静;Proud=骄傲;Still curious=依然好奇;Surrounded by love=被爱包围;Free=自由
B|mind|What is a lesson I learned the hard way?|我吃过苦头才学会的道理是什么？
B|love|Who has influenced me the most?|谁对我影响最大？
B|dream|What do I want to do before I turn 40?|四十岁之前我想做什么？
B|mind|What is something I have never told this group?|有什么事我从来没告诉过这群朋友？
B|mind|What am I most grateful for?|我最感恩的是什么？
B|past|What is a smell that brings back memories?|什么味道会让我想起过去？
B|love|What does a perfect day with friends look like to me?|我心中和朋友度过的完美一天是什么样？
B|mind|What habit do I want to change?|我想改掉哪个习惯？
B|dream|If I wrote a book, what would it be about?|如果我写一本书，会写什么？
B|mind|What makes me feel safe?|什么让我有安全感？
B|past|What was the best year of my life so far?|到目前为止，我人生最好的一年是哪一年？
B|mind|What would I want people to say about me?|我希望别人怎么评价我？
`;

function parse(text, depth) {
  return text.trim().split('\n').map((line) => {
    const [t, c, en, zh, opts] = line.split('|');
    if (!cats[c]) throw new Error('unknown category: ' + line);
    const q = { t, d: depth, c, q: b(en, zh) };
    if (t === 'T' || t === 'M') {
      q.o = opts.split(';').map((s) => { const [oe, oz] = s.split('='); return b(oe, oz); });
      if (t === 'T' && q.o.length !== 2) throw new Error('T needs 2 options: ' + line);
      if (t === 'M' && (q.o.length < 3 || q.o.length > 6)) throw new Error('M needs 3 to 6 options: ' + line);
    } else if (!['N', 'Y', 'B'].includes(t)) throw new Error('unknown type: ' + line);
    return q;
  });
}

export const questions = [...parse(light, 'light'), ...parse(deep, 'deep')];

// Options added to T, N and Y questions.
export const sets = {
  T: [b('Both', '两个都要'), b('Neither', '两个都不要')],
  N: [b('Yes', '是'), b('No', '不是')],
  Y: [b('Yes', '是的'), b('Kind of', '有一点'), b('Not sure', '不好说'), b('No', '不是')],
};

export const lines = {
  guessHead: b('What would {name} answer?', '{name}会怎么回答？'),
  starHead: b('Your real answer (secret)', '你的真实答案（保密）'),
  ownQ: b('Your own question', '自己写的问题'),
  typeHere: b('Type your answer', '写下你的答案'),
  ownAnswer: b('or type your own', '或自己写'),
  notePrompt: b('Want to say more, or none of these fit? Type it here (optional)', '还想多说点，或者都不合适？在这里写（可选）'),
  tellStory: b('{name}, tell the story behind your answer!', '{name}，讲讲你这个答案背后的故事吧！'),
};

export const ui = {
  f_style: b('Questions', '问题类型'),
  f_light: b('Fun & easy', '轻松好玩'),
  f_mix: b('Mix', '混合'),
  f_deep: b('Deep talk', '深度话题'),
  n_style: b('Deep talk has beliefs, dreams and big life questions.', '深度话题包括信念、梦想和人生大问题。'),
  f_turns: b('Questions each', '每人几个问题'),
  f_timer: b('Answer timer', '答题计时'),
  n_timer: b('Time for friends to lock in a guess.', '朋友们锁定答案的时间。'),
  f_q: b('Question {n} of {total}', '第{n}题，共{total}题'),
  f_star: b('In the spotlight', '主角'),
  f_youStar: b('You are in the spotlight!', '轮到你当主角了！'),
  f_pickQ: b('Ask your friends a question about you', '问朋友们一个关于你的问题'),
  f_picking: b('{name} is picking a question…', '{name}正在选问题……'),
  f_moreQ: b('Other questions', '换一批问题'),
  f_writeQ: b('Write my own question', '自己写问题'),
  f_askThis: b('Ask this question? Nobody sees it until you confirm.', '要问这个问题吗？确认之前别人看不到。'),
  f_confirmQ: b('Yes, ask this one', '确认，就问这个'),
  f_backList: b('Back to the questions', '返回问题列表'),
  f_notes: b('What people typed', '大家写的话'),
  f_notePh: b('e.g. Both, but only on weekends', '例如：都喜欢，但只在周末'),
  f_orPick: b('or pick one of these', '或者从下面选一个'),
  f_writeQPh: b('e.g. What was my first job?', '例如：我的第一份工作是什么？'),
  f_ask: b('Ask it', '就问这个'),
  f_cancel: b('Cancel', '取消'),
  f_readOut: b('Read the question out loud, then pick your real answer in secret.', '大声读出问题，然后偷偷选出你的真实答案。'),
  f_guessNow: b('Pick what you think {name} will say, then lock it in.', '选出你觉得{name}会说的答案，然后锁定。'),
  f_lock: b('Lock in', '锁定'),
  f_locked: b('Locked in', '已锁定'),
  f_change: b('Change', '修改'),
  f_yourGuess: b('Your guess', '你的猜测'),
  f_yourAnswer: b('Your answer', '你的答案'),
  f_waitingFor: b('Answers', '答题情况'),
  f_thinking: b('thinking…', '思考中……'),
  f_ready: b('ready', '好了'),
  f_revealNow: b('Reveal now', '马上揭晓'),
  f_needStar: b('Waiting for {name} to answer', '等{name}先回答'),
  f_answerWas: b('{name} said', '{name}的答案'),
  f_knew: b('{n} of {total} friends knew!', '{total}个朋友中有{n}个猜对了！'),
  f_nobodyKnew: b('Nobody knew that one!', '这题没人猜对！'),
  f_allKnew: b('Everyone knew! 💯', '全都猜对了！💯'),
  f_noGuess: b('no guess', '没回答'),
  f_guesses: b('Guesses', '大家的猜测'),
  f_markRight: b('Tap the guesses that are right (close counts!)', '点出猜对的答案（差不多也算！）'),
  f_next: b('Next question', '下一题'),
  f_finish: b('See the results', '看结果'),
  f_starNext: b('{name} taps Next when the story is told.', '讲完故事后由{name}点"下一题"。'),
  f_over: b('Who knows who best?', '谁最懂谁？'),
  f_bestFriend: b('Best friend award', '最佳朋友奖'),
  f_bestFriendTxt: b('Guessed the most answers right', '猜对最多'),
  f_openBook: b('Open book', '透明人'),
  f_openBookTxt: b('Friends guessed them the most', '最容易被猜中'),
  f_mystery: b('Mystery', '神秘人'),
  f_mysteryTxt: b('The hardest to guess', '最难被猜中'),
  f_pairs: b('Best matches', '最懂彼此'),
  f_knowsYou: b('knew {name}', '懂{name}'),
  f_again: b('Play again', '再玩一次'),
  f_revealed: b('Reveal!', '揭晓！'),
};

export const game = {
  name: b('Know Your Friend', '你懂我吗'),
  short: b('One friend answers a question about themselves in secret. Everyone else guesses on their phone. How well do you really know each other?', '一个朋友偷偷回答关于自己的问题，其他人用手机猜。你们到底有多了解彼此？'),
  rules: [
    b('Take turns being in the spotlight. Your phone shows a few questions with their answers: tap one, check it, then confirm and read it out loud. You can go back and pick another before you confirm.', '轮流当主角。你的手机会显示几个问题和它们的选项：点一个看看，确认后大声读出来。确认之前可以返回换一个。'),
    b('Pick your real answer in secret. Some questions are this-or-that (with Both and Neither), some have more choices, and some you type yourself. On every question you can also type your own answer or add a note.', '偷偷选出你的真实答案。有的问题二选一（也可以选"都要"或"都不要"），有的有更多选项，有的要自己写。每个问题都可以自己写答案或加一句话。'),
    b('Everyone else picks what they think you will say and taps Lock in. You can see who is ready.', '其他人选出他们觉得你会说的答案，然后点"锁定"。大家都能看到谁已经好了。'),
    b('When everyone is ready, the answer is revealed on all phones. Then tell the story behind your answer!', '所有人都好了以后，答案会在每部手机上揭晓。然后讲讲你答案背后的故事！'),
    b('Typed answers: the person in the spotlight taps which guesses count as right.', '自己写的答案，由主角来点哪些猜测算对。'),
  ],
  win: b('+1 point for each right guess. At the end you see who knows the group best, who is an open book, and who is a mystery.', '每猜对一次+1分。最后会显示谁最懂大家、谁是透明人、谁是神秘人。'),
  tips: [
    b('Pick Deep talk for beliefs, dreams and big life questions.', '想聊信念、梦想和人生大问题，就选"深度话题"。'),
    b('Write your own question when you think of a good one.', '想到好问题时，可以自己写。'),
    b('The best part is the story after the reveal. Take your time!', '揭晓后的故事才是最精彩的部分。慢慢聊！'),
  ],
};
