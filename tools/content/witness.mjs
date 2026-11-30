// The Last Witness: each case has 6 clues. Every innocent witness gets one true clue (t).
// The secret Culprit gets a fake version (f) of one clue that does not fit the real story.
const b = (en, zh) => ({ en, zh });

export const cats = {
  where: { e: '📍', name: b('Where', '在哪里') },
  when: { e: '🕘', name: b('When', '什么时候') },
  how: { e: '🔧', name: b('How', '怎么做的') },
  seen: { e: '👀', name: b('Seen', '看到了什么') },
  heard: { e: '👂', name: b('Heard', '听到了什么') },
  after: { e: '🏃', name: b('Afterwards', '之后') },
};

export const cases = [
  {
    e: '🎭', title: b('Curtain Call', '谢幕之后'),
    intro: b("Opening night at the opera. Madame Lulu's golden trophy vanished from her dressing room.", '歌剧首演之夜，露露夫人化妆间里的金奖杯不见了。'),
    facts: [
      { cat: 'where', t: b('The trophy was taken from the dressing room behind the stage.', '奖杯是从舞台后面的化妆间被拿走的。'), f: b('The trophy was taken from the stage, in front of the whole audience.', '奖杯是在舞台上、当着全场观众的面被拿走的。') },
      { cat: 'when', t: b('It happened in the interval, when the back corridor was empty.', '事情发生在中场休息，那时后台走廊没有人。'), f: b('It happened during the last song, when the corridor was full of dancers.', '事情发生在最后一首歌的时候，那时走廊里全是舞者。') },
      { cat: 'how', t: b("The thief opened the door with the spare key from the stage manager's hook.", '小偷用舞台监督挂钩上的备用钥匙开了门。'), f: b('The thief climbed in through the dressing room window.', '小偷是从化妆间的窗户爬进去的。') },
      { cat: 'seen', t: b('Someone dressed all in black, like a stagehand, walked in.', '有一个穿着一身黑衣服、像后台工作人员的人走了进去。'), f: b('Someone in a bright red ball gown walked in.', '有一个穿着亮红色晚礼服的人走了进去。') },
      { cat: 'heard', t: b('A loud CLANG came from the dressing room, like metal hitting the floor.', '化妆间里传出很响的"哐当"一声，像金属掉在地上。'), f: b('Nobody heard a single sound from the dressing room all night.', '整个晚上都没人听到化妆间有任何声音。') },
      { cat: 'after', t: b('A cello case left by the stage door. It was far too heavy for a cello.', '一个大提琴箱从后台门被带走了。它重得根本不像只装了大提琴。'), f: b('The thief ran out the front door, right past the ticket desk.', '小偷从正门跑了出去，直接经过售票台。') },
    ],
  },
  {
    e: '🍮', title: b('The Poisoned Pudding', '有毒的布丁'),
    intro: b("At Grandma's 90th birthday party, someone put a whole bottle of hot sauce in her pudding.", '奶奶九十大寿的派对上，有人往她的布丁里倒了整整一瓶辣椒酱。'),
    facts: [
      { cat: 'where', t: b('The pudding was spiked in the kitchen, before it was served.', '布丁是在上桌前、在厨房里被动了手脚的。'), f: b('The pudding was spiked at the table, while everyone was singing.', '布丁是在大家唱歌的时候、在餐桌上被动了手脚的。') },
      { cat: 'when', t: b('It happened right after the speeches, while the lights were off for the cake.', '事情发生在致辞刚结束，大家关灯等蛋糕的时候。'), f: b('It happened in the morning, before any guests had arrived.', '事情发生在早上，那时还没有客人来。') },
      { cat: 'how', t: b("The hot sauce was hidden inside the custard jug, so it looked like custard.", '辣椒酱被藏在蛋奶酱的壶里，看起来就像蛋奶酱。'), f: b('The hot sauce was sprinkled on top, so everyone could see it.', '辣椒酱是直接撒在上面的，所有人都看得见。') },
      { cat: 'seen', t: b('Someone in a paper party hat was in the kitchen with the jug.', '有一个戴着纸派对帽的人拿着壶待在厨房里。'), f: b('The kitchen was locked all evening and nobody went in.', '厨房整晚都锁着，没有人进去过。') },
      { cat: 'heard', t: b('Someone in the kitchen laughed, "She will never forget this birthday!"', '厨房里有人笑着说："她一定忘不了这个生日！"'), f: b('Someone in the garden shouted, "Who wants pudding? I made it myself!"', '花园里有人大喊："谁要吃布丁？是我亲手做的！"') },
      { cat: 'after', t: b('The empty hot sauce bottle turned up in a plant pot by the back door.', '空的辣椒酱瓶子后来在后门旁边的花盆里被找到了。'), f: b('The full bottle of hot sauce was found still sealed in the fridge.', '一整瓶没开封的辣椒酱后来在冰箱里被找到了。') },
    ],
  },
  {
    e: '🚂', title: b('Night Train', '夜行列车'),
    intro: b("On the night train to the mountains, a famous diamond was stolen from carriage 7.", '在开往山区的夜行列车上，一颗有名的钻石在7号车厢被偷了。'),
    facts: [
      { cat: 'where', t: b('The diamond was taken from a sleeping cabin in carriage 7.', '钻石是从7号车厢的卧铺包厢里被拿走的。'), f: b('The diamond was taken from the dining car, from a table near the window.', '钻石是从餐车靠窗的一张桌子上被拿走的。') },
      { cat: 'when', t: b('It happened inside the long tunnel, when all the lights went out.', '事情发生在长隧道里，那时所有的灯都灭了。'), f: b('It happened at the station, in bright daylight, before the train left.', '事情发生在车站，大白天，火车还没开。') },
      { cat: 'how', t: b('The owner was put to sleep with a spray that smelled of lavender.', '主人被一种闻起来像薰衣草的喷雾弄睡着了。'), f: b('The owner was wide awake and handed the diamond over.', '主人很清醒，是自己把钻石交出去的。') },
      { cat: 'seen', t: b("A conductor nobody recognised was checking tickets that night.", '那天晚上有一个谁都不认识的列车员在查票。'), f: b('Only the usual conductor, who everyone knows, was working that night.', '那天晚上只有大家都认识的那个老列车员在上班。') },
      { cat: 'heard', t: b('Somebody whistled a happy tune in the dark tunnel.', '有人在漆黑的隧道里吹着欢快的口哨。'), f: b('A dog barked loudly in carriage 7 the whole time.', '7号车厢里一直有一只狗在大声叫。') },
      { cat: 'after', t: b('The diamond was hidden inside a bread roll on the breakfast trolley.', '钻石被藏在早餐推车上的一个面包里。'), f: b('The thief jumped off the moving train with the diamond.', '小偷带着钻石从开着的火车上跳了下去。') },
    ],
  },
  {
    e: '🏰', title: b('Haunted Castle Tour', '鬼堡之旅'),
    intro: b('On a ghost tour of an old castle, the crown from the king\'s statue went missing.', '在一座古堡的鬼屋游中，国王雕像头上的王冠不见了。'),
    facts: [
      { cat: 'where', t: b("The crown was taken in the throne room, at the top of the tower.", '王冠是在塔顶的王座厅里被拿走的。'), f: b('The crown was taken in the gift shop, at the castle entrance.', '王冠是在城堡入口的礼品店里被拿走的。') },
      { cat: 'when', t: b('It happened during the fireworks, when every guest was at the windows.', '事情发生在放烟花的时候，那时所有游客都挤在窗边。'), f: b('It happened after closing time, when the castle was empty.', '事情发生在关门以后，那时城堡里一个人都没有。') },
      { cat: 'how', t: b('The thief wore a white ghost sheet so nobody looked twice.', '小偷披着一块白色的鬼床单，所以没人多看一眼。'), f: b('The thief used a ladder to climb up the outside wall.', '小偷用梯子从外墙爬了上去。') },
      { cat: 'seen', t: b('One of the "ghosts" had muddy trainers poking out under the sheet.', '其中一个"鬼"的床单下面露出一双沾满泥的运动鞋。'), f: b('All the "ghosts" on the tour were actors in shiny black boots.', '游览中所有的"鬼"都是穿着亮黑色靴子的演员。') },
      { cat: 'heard', t: b('There was a big splash from the moat below the bridge.', '桥下的护城河里传来"扑通"一声巨响。'), f: b('The moat was frozen solid that night, silent as stone.', '那天晚上护城河结了厚厚的冰，安静得像石头。') },
      { cat: 'after', t: b('A wet ghost sheet was found by the bridge, with the crown wrapped inside.', '桥边找到一块湿漉漉的鬼床单，王冠就包在里面。'), f: b('The crown was sold online the very next morning.', '第二天一早王冠就在网上被卖掉了。') },
    ],
  },
  {
    e: '🧪', title: b('The Science Fair', '科学展'),
    intro: b("At the school science fair, someone wrecked the winning robot the night before the final.", '学校科学展上，有人在决赛前一晚把获奖的机器人弄坏了。'),
    facts: [
      { cat: 'where', t: b('The robot was wrecked in the art room, where it was kept overnight.', '机器人是在美术教室里被弄坏的，它晚上就放在那里。'), f: b("The robot was wrecked in the winner's bedroom at home.", '机器人是在获奖者家里的卧室被弄坏的。') },
      { cat: 'when', t: b('It happened during the 6 PM fire drill, when the whole school was outside.', '事情发生在晚上6点的消防演习，那时全校的人都在外面。'), f: b('It happened at lunch, when the art room was full of students.', '事情发生在午饭时间，那时美术教室里全是学生。') },
      { cat: 'how', t: b('Someone poured glitter glue into its wheels.', '有人往它的轮子里倒了亮片胶水。'), f: b('Someone smashed it with a hammer until it fell into pieces.', '有人用锤子把它砸成了碎片。') },
      { cat: 'seen', t: b("The art room door was propped open with a volcano model.", '美术教室的门被一个火山模型顶着开着。'), f: b('The art room door was locked, with the key still in the office.', '美术教室的门锁着，钥匙还在办公室里。') },
      { cat: 'heard', t: b('The robot beeped "HELP ME" twice while the alarm rang.', '警报响的时候，机器人发出了两声"救命"的嘀嘀声。'), f: b('The robot sang the school song perfectly the whole evening.', '整个晚上机器人都在完美地唱校歌。') },
      { cat: 'after', t: b('Sparkly glitter footprints led to the second-place table.', '一串亮闪闪的亮片脚印一直通到第二名的桌子。'), f: b('Muddy footprints led out to the football field.', '一串泥脚印一直通到外面的足球场。') },
    ],
  },
  {
    e: '🎪', title: b('The Circus Prank', '马戏团恶作剧'),
    intro: b("At the circus, someone let all twelve trained ducks out of their cage before the big show.", '马戏团大演出之前，有人把十二只训练有素的鸭子全放出了笼子。'),
    facts: [
      { cat: 'where', t: b('The duck cage was behind the big top, next to the clown trailer.', '鸭笼在大帐篷后面，就在小丑的拖车旁边。'), f: b('The duck cage was in the middle of the ring, under the spotlight.', '鸭笼在表演场正中间，就在聚光灯下面。') },
      { cat: 'when', t: b('It happened during the lion act, when all the staff were watching.', '事情发生在狮子表演的时候，那时所有工作人员都在看。'), f: b('It happened at dawn, before any staff had woken up.', '事情发生在天刚亮，那时工作人员都还没起床。') },
      { cat: 'how', t: b('The cage was opened with a bent hairpin, not a key.', '笼子是用一根弯了的发夹打开的，不是用钥匙。'), f: b('The cage was opened with the real key, which never left the boss\'s pocket.', '笼子是用真钥匙打开的，可是那把钥匙从没离开过老板的口袋。') },
      { cat: 'seen', t: b('Someone with a red clown nose was crouching by the cage.', '有一个戴着红色小丑鼻子的人蹲在笼子旁边。'), f: b('A tall man on stilts was standing by the cage.', '有一个踩着高跷的高个子男人站在笼子旁边。') },
      { cat: 'heard', t: b('A squeaky horn honked twice, like a signal.', '一个吱吱响的喇叭按了两下，像是在发信号。'), f: b('Total silence. The ducks never made a sound.', '一点声音都没有，鸭子一声都没叫。') },
      { cat: 'after', t: b('The ducks were found having a party in the popcorn stand.', '后来发现鸭子们在爆米花摊里开派对。'), f: b('The ducks flew away over the river and were never seen again.', '鸭子们飞过河去，再也没出现过。') },
    ],
  },
  {
    e: '🦈', title: b('The Aquarium Mystery', '水族馆疑案'),
    intro: b("At the city aquarium, someone dressed the shark tank's statue in a swimsuit and stole the keeper's lunch.", '在市立水族馆，有人给鲨鱼缸里的雕像穿上了泳衣，还偷了饲养员的午饭。'),
    facts: [
      { cat: 'where', t: b('It all happened at the big shark tank on the lower floor.', '这一切都发生在楼下的大鲨鱼缸那里。'), f: b('It all happened at the penguin pool on the roof.', '这一切都发生在楼顶的企鹅池那里。') },
      { cat: 'when', t: b('It happened at feeding time, when the lights over the tank were dimmed.', '事情发生在喂食时间，那时鱼缸上面的灯调暗了。'), f: b('It happened while the aquarium was closed for cleaning all day.', '事情发生在水族馆闭馆清洁的一整天里。') },
      { cat: 'how', t: b('The prankster used the long net from the cleaning cupboard.', '恶作剧的人用了清洁柜里的长网兜。'), f: b('The prankster dived into the tank with the sharks.', '恶作剧的人跟鲨鱼一起跳进了鱼缸。') },
      { cat: 'seen', t: b('Someone in a yellow raincoat was standing by the cleaning cupboard.', '有一个穿黄色雨衣的人站在清洁柜旁边。'), f: b('The cleaning cupboard was empty. The net was away being fixed.', '清洁柜是空的，网兜拿去修了。') },
      { cat: 'heard', t: b('A school group screamed with laughter at the shark tank.', '一群学生在鲨鱼缸前笑得尖叫起来。'), f: b('Nobody came to the shark tank all afternoon, it was silent.', '整个下午没人去鲨鱼缸，那里静悄悄的。') },
      { cat: 'after', t: b("The keeper's empty lunch box was left in the gift shop, next to the shark plushies.", '饲养员空空的饭盒被丢在礼品店里，就在鲨鱼玩偶旁边。'), f: b("The keeper's lunch was found untouched in the staff fridge.", '饲养员的午饭原封不动地在员工冰箱里被找到了。') },
    ],
  },
  {
    e: '🚀', title: b('Space Station Snack Thief', '太空站零食大盗'),
    intro: b('On a space station far from Earth, the last chocolate bar floated out of the locked snack box.', '在远离地球的太空站上，最后一块巧克力从上锁的零食箱里飘走了。'),
    facts: [
      { cat: 'where', t: b('The snack box is in the kitchen module, next to the big window.', '零食箱在厨房舱里，就在大窗户旁边。'), f: b('The snack box is in the airlock, where nobody is allowed alone.', '零食箱在气闸舱里，那里谁都不准一个人进去。') },
      { cat: 'when', t: b('It happened during the night shift, when only two crew were awake.', '事情发生在夜班，那时只有两个宇航员醒着。'), f: b('It happened at the morning meeting, with the whole crew in one room.', '事情发生在早会上，那时全体宇航员都在一个房间里。') },
      { cat: 'how', t: b("The lock code was the captain's birthday, which was on the calendar.", '密码锁的密码是船长的生日，日历上就写着。'), f: b('The lock was cut open with a laser, leaving a burn mark.', '锁是被激光切开的，还留下了烧焦的痕迹。') },
      { cat: 'seen', t: b('The camera showed a hand wearing a green glove.', '摄像头拍到一只戴着绿手套的手。'), f: b('The camera showed a bare hand with a gold ring.', '摄像头拍到一只光着的手，戴着金戒指。') },
      { cat: 'heard', t: b('The snack box beeped three times, the "correct code" sound.', '零食箱响了三下"嘀"，是"密码正确"的声音。'), f: b('The snack box alarm screamed, the "wrong code" sound.', '零食箱的警报尖叫起来，是"密码错误"的声音。') },
      { cat: 'after', t: b('Tiny chocolate crumbs were floating near the sleeping pods.', '睡眠舱附近飘着很小的巧克力碎屑。'), f: b('The chocolate was found in a rubbish bag outside the station.', '巧克力在太空站外面的一个垃圾袋里被找到了。') },
    ],
  },
  {
    e: '🍜', title: b('The Secret Noodle Recipe', '秘制面条配方'),
    intro: b("At the night market, someone stole Uncle Wang's secret noodle sauce recipe.", '夜市里，有人偷走了王叔的秘制面酱配方。'),
    facts: [
      { cat: 'where', t: b('The recipe was kept in a tin under the noodle stall counter.', '配方放在面摊柜台下面的一个铁盒里。'), f: b("The recipe was kept in Uncle Wang's bank safe, across town.", '配方放在城另一头的银行保险箱里。') },
      { cat: 'when', t: b('It happened during the dinner rush, when the queue was longest.', '事情发生在晚饭高峰期，那时排队的人最多。'), f: b('It happened at 4 AM, after the market had closed.', '事情发生在凌晨4点，那时夜市已经关门了。') },
      { cat: 'how', t: b('The thief pretended to drop a coin and reached under the counter.', '小偷假装掉了一个硬币，把手伸到柜台下面。'), f: b('The thief broke the tin open with a big rock.', '小偷用一块大石头把铁盒砸开了。') },
      { cat: 'seen', t: b("A person wearing the next stall's apron was in the queue.", '队伍里有一个人系着隔壁摊位的围裙。'), f: b('Only tourists with cameras were in the queue.', '队伍里只有拿着相机的游客。') },
      { cat: 'heard', t: b('A coin rang on the ground, and someone said "Oops, sorry!"', '一个硬币"叮"地掉在地上，有人说了声"哎呀，不好意思！"'), f: b('Uncle Wang heard nothing; his radio was too loud.', '王叔什么也没听到，因为他的收音机太吵了。') },
      { cat: 'after', t: b('The next stall suddenly had a sign: "NEW! Secret sauce noodles!"', '隔壁摊位突然挂出牌子："新品！秘制酱拌面！"'), f: b('The recipe was found torn up in the river the next day.', '第二天在河里找到了被撕碎的配方。') },
    ],
  },
  {
    e: '🎮', title: b('The Golden Controller', '黄金手柄'),
    intro: b('At the gaming final, the golden controller trophy was swapped for a cheap plastic copy.', '电竞决赛上，黄金手柄奖杯被人换成了一个便宜的塑料假货。'),
    facts: [
      { cat: 'where', t: b('The swap happened in the players\' lounge, where the trophy sat on a shelf.', '调包发生在选手休息室里，奖杯就放在架子上。'), f: b('The swap happened live on the main stage, with cameras rolling.', '调包发生在主舞台上，摄像机正在直播。') },
      { cat: 'when', t: b('It happened during the 10-minute power cut before the final match.', '事情发生在决赛前那10分钟的停电里。'), f: b('It happened during the winner\'s speech, under the bright lights.', '事情发生在冠军发表感言的时候，就在明亮的灯光下。') },
      { cat: 'how', t: b('The fake was hidden inside a big bag of energy drinks.', '假货被藏在一大袋能量饮料里面。'), f: b('The fake was printed on the spot with a 3D printer on stage.', '假货是在舞台上用3D打印机当场打印出来的。') },
      { cat: 'seen', t: b('Someone with a phone torch was moving around in the dark lounge.', '黑漆漆的休息室里，有人拿着手机电筒在走动。'), f: b('The lounge was empty; everyone was in the hall during the power cut.', '停电的时候休息室没有人，所有人都在大厅里。') },
      { cat: 'heard', t: b('A can of energy drink went "pssht!" in the dark lounge.', '黑暗的休息室里，一罐能量饮料"呲"地一声被打开了。'), f: b('Someone was playing loud guitar in the lounge the whole time.', '休息室里一直有人在大声弹吉他。') },
      { cat: 'after', t: b('The real trophy was found in a locker, under a pile of sweaty jerseys.', '真奖杯后来在一个储物柜里被找到，压在一堆汗湿的队服下面。'), f: b('The real trophy was posted to another country that night.', '真奖杯当晚就被寄到了国外。') },
    ],
  },
];

export const lines = {
  culprit: b('You are the CULPRIT', '你是犯人'),
  culpritHelp: b('Your clue below is FAKE. Say it like you mean it, and make the story fit you. Do not get caught!', '你下面的线索是假的。说得像真的一样，让故事听起来对你有利。别被抓到！'),
  witness: b('You are a witness', '你是目击者'),
  witnessHelp: b('Your clue below is TRUE. One player has a fake clue. Find them!', '你下面的线索是真的。有一个人的线索是假的，把他找出来！'),
  yourClue: b('Your clue', '你的线索'),
  theCase: b('The case', '案件'),
  trueStory: b('What really happened', '真相'),
  fakeWas: b('Their fake clue', '他的假线索'),
  caught: b('Caught! The culprit got the most votes.', '抓到了！犯人得票最多。'),
  escaped: b('Escaped! The culprit got away with it.', '跑掉了！犯人逃过了一劫。'),
};

export const ui = {
  w_ready: b("Read it. I'm ready", '看完了，准备好了'),
  w_waitRead: b('Waiting for everyone to read…', '等所有人读完…'),
  w_startNow: b('Start now (host)', '现在开始（房主）'),
  w_order: b('Speaking order: say your clue out loud', '发言顺序：大声说出你的线索'),
  w_talk: b('Say your clue, then rebuild the story together. Who does not fit?', '先说出你的线索，然后大家一起拼出真相。谁的说法对不上？'),
  w_board: b('Story board', '线索板'),
  w_toVote: b('Vote now', '开始投票'),
  w_vote: b('Tap who you think is the culprit', '点你认为是犯人的人'),
  w_voted: b('Voted. Waiting for the others…', '已投票。等其他人…'),
  w_votedCount: b('{n} of {m} voted', '已投 {n}/{m}'),
  w_reveal: b('Show the truth (host)', '公布真相（房主）'),
  w_next: b('Next case', '下一个案件'),
  w_finalCase: b('See the winner', '看看谁赢了'),
  w_points: b('Points this case', '本局得分'),
  w_caseOf: b('Case {n} of {m}', '第{n}/{m}案'),
  w_culpritIs: b('The culprit was {name}', '犯人是{name}'),
  w_votesFor: b('Votes', '票数'),
  w_youCulprit: b('You are the culprit 🤫', '你是犯人🤫'),
  w_youWitness: b('You are a witness 👀', '你是目击者👀'),
  w_timeUp: b("Time's up! Vote now", '时间到！开始投票'),
  s_talkTime: b('Talk time', '讨论时间'),
  s_cases: b('Cases', '案件数'),
  n_witness: b('Easy: your fake clue always clashes with someone. Hard: it might not clash with anyone, so you have to spot what does not fit.', '简单：你的假线索总会和某个人对上冲突。困难：可能没人能直接对上，要靠推理找出不对劲的地方。'),
};

export const game = {
  name: b('The Last Witness', '最后的目击者'),
  short: b('Everyone saw a piece of the crime. One of you is the culprit, with a fake clue. Rebuild the story out loud and vote out the liar.', '每个人都目击了案件的一部分。其中一人是犯人，拿着假线索。大家一起大声拼出真相，投票找出说谎的人。'),
  rules: [
    b('Everyone reads the same short case, then gets ONE secret clue about it.', '所有人读同一个小案件，然后每人拿到一条关于它的秘密线索。'),
    b('Witnesses get true clues. One secret Culprit gets a fake clue that does not fit.', '目击者拿到的是真线索。一个秘密犯人拿到的是对不上的假线索。'),
    b('In the order on screen, everyone says their clue out loud. You can say it in your own words.', '按屏幕上的顺序，每个人大声说出自己的线索，可以用自己的话说。'),
    b('Rebuild what happened together. Ask questions. Whose clue does not fit?', '大家一起还原事情经过，互相提问。谁的线索对不上？'),
    b('Vote on your phone. Then the phone shows the true story and the culprit.', '在手机上投票，然后手机会公布真相和犯人。'),
  ],
  win: b('Vote for the culprit: +2. Culprit not caught: +3. Most points after the last case wins.', '投中犯人+2分。犯人没被抓到+3分。最后一个案件结束后，得分最高的人获胜。'),
  tips: [
    b('Culprit: you can bend your clue a little, or back up someone else. Just sound sure.', '犯人：你可以把线索说得模糊一点，或者附和别人。关键是要说得很有把握。'),
    b('Two people with the same clue? That is a great sign they are both telling the truth.', '两个人线索一样？那很可能他们都说的是真话。'),
  ],
};
