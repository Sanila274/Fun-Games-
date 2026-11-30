// One Word Rescue content. Every {en, zh} pair gets pinyin added by tools/build-data.mjs
const b = (en, zh) => ({ en, zh });

export const places = [
  { id: 'bakery', e: '🥐', name: b('Haunted Bakery', '闹鬼面包店'), bans: [b('ghost', '鬼'), b('bread', '面包'), b('spooky', '吓人'), b('cake', '蛋糕')] },
  { id: 'llama', e: '✈️', name: b('Llama Airport', '羊驼机场'), bans: [b('plane', '飞机'), b('fly', '飞'), b('animal', '动物'), b('travel', '旅行')] },
  { id: 'disco', e: '🪩', name: b("Grandma's Disco", '奶奶的迪斯科'), bans: [b('dance', '跳舞'), b('old', '老'), b('music', '音乐'), b('party', '派对')] },
  { id: 'socks', e: '🧦', name: b('Sock Museum', '袜子博物馆'), bans: [b('feet', '脚'), b('art', '艺术'), b('smelly', '臭'), b('shoes', '鞋子')] },
  { id: 'pickle', e: '🥒', name: b('Pickle Lighthouse', '酸黄瓜灯塔'), bans: [b('green', '绿色'), b('sea', '海'), b('light', '光'), b('sour', '酸')] },
  { id: 'zoo', e: '🦒', name: b('Upside-Down Zoo', '倒立动物园'), bans: [b('animal', '动物'), b('head', '头'), b('cage', '笼子'), b('flip', '翻')] },
  { id: 'volcano', e: '🌋', name: b('Karaoke Volcano', '卡拉OK火山'), bans: [b('sing', '唱歌'), b('hot', '热'), b('lava', '岩浆'), b('microphone', '麦克风')] },
  { id: 'library', e: '🍝', name: b('Spaghetti Library', '意面图书馆'), bans: [b('book', '书'), b('noodle', '面条'), b('quiet', '安静'), b('read', '读')] },
  { id: 'laundry', e: '🏴‍☠️', name: b('Pirate Laundromat', '海盗洗衣房'), bans: [b('wash', '洗'), b('ship', '船'), b('clothes', '衣服'), b('treasure', '宝藏')] },
  { id: 'casino', e: '🐱', name: b('Cat Café Casino', '猫咖赌场'), bans: [b('meow', '喵'), b('money', '钱'), b('coffee', '咖啡'), b('bet', '赌')] },
  { id: 'barber', e: '🤖', name: b('Robot Barber', '机器人理发店'), bans: [b('hair', '头发'), b('cut', '剪'), b('metal', '金属'), b('machine', '机器')] },
  { id: 'snail', e: '🐌', name: b('Snail Racetrack', '蜗牛赛道'), bans: [b('slow', '慢'), b('fast', '快'), b('race', '比赛'), b('shell', '壳')] },
  { id: 'bank', e: '🛁', name: b('Bubble Bath Bank', '泡泡浴银行'), bans: [b('money', '钱'), b('soap', '肥皂'), b('water', '水'), b('clean', '干净')] },
  { id: 'dentist', e: '🦖', name: b('Dinosaur Dentist', '恐龙牙医'), bans: [b('teeth', '牙齿'), b('big', '大'), b('roar', '吼'), b('doctor', '医生')] },
  { id: 'pizza', e: '🍕', name: b('Moon Pizza', '月球披萨店'), bans: [b('space', '太空'), b('cheese', '奶酪'), b('night', '夜晚'), b('round', '圆')] },
  { id: 'post', e: '🐧', name: b('Penguin Post Office', '企鹅邮局'), bans: [b('letter', '信'), b('cold', '冷'), b('bird', '鸟'), b('ice', '冰')] },
  { id: 'gym', e: '💪', name: b('Glitter Gym', '闪粉健身房'), bans: [b('sparkle', '闪亮'), b('muscle', '肌肉'), b('sweat', '汗'), b('strong', '强壮')] },
  { id: 'flowers', e: '🌸', name: b('Ninja Flower Shop', '忍者花店'), bans: [b('flower', '花'), b('hide', '躲'), b('sword', '剑'), b('pink', '粉色')] },
  { id: 'hospital', e: '🍌', name: b('Banana Hospital', '香蕉医院'), bans: [b('doctor', '医生'), b('yellow', '黄色'), b('sick', '生病'), b('fruit', '水果')] },
  { id: 'carwash', e: '🧙', name: b('Wizard Car Wash', '巫师洗车场'), bans: [b('magic', '魔法'), b('car', '汽车'), b('wand', '魔杖'), b('foam', '泡沫')] },
  { id: 'castle', e: '🍮', name: b('Jelly Castle', '果冻城堡'), bans: [b('king', '国王'), b('wobble', '晃'), b('sweet', '甜'), b('tower', '塔')] },
  { id: 'fire', e: '🚒', name: b('Sleepy Fire Station', '瞌睡消防站'), bans: [b('fire', '火'), b('sleep', '睡觉'), b('red', '红色'), b('truck', '卡车')] },
  { id: 'clown', e: '🤡', name: b('Clown School', '小丑学校'), bans: [b('funny', '搞笑'), b('teacher', '老师'), b('nose', '鼻子'), b('circus', '马戏团')] },
  { id: 'hotpot', e: '🧜', name: b('Mermaid Hot Pot', '美人鱼火锅'), bans: [b('fish', '鱼'), b('spicy', '辣'), b('soup', '汤'), b('tail', '尾巴')] },
];

export const hazards = [
  { id: 'goose', e: '🦢', name: b('Angry Goose Zone', '愤怒大鹅区') },
  { id: 'quicksand', e: '🏜️', name: b('Quicksand Car Park', '流沙停车场') },
  { id: 'bees', e: '🐝', name: b('Bee Festival', '蜜蜂节') },
  { id: 'cement', e: '🚧', name: b('Wet Cement Plaza', '未干水泥广场') },
  { id: 'mosquito', e: '🦟', name: b('Mosquito Swamp', '蚊子沼泽') },
];

export const chaos = {
  fog: { e: '🌫️', name: b('Fog', '迷雾'), text: b('Part of the map goes dark for their next guess.', '他们下一次猜的时候，地图有一半会变黑。') },
  echo: { e: '🔁', name: b('Echo', '回声'), text: b('Their next clue must rhyme with their last one.', '他们的下一个提示词必须和上一个押韵。') },
  silence: { e: '🤐', name: b('Silence', '静音'), text: b('Their next clue is gestures only. Mime away!', '他们的下一个提示只能用动作，不许出声！') },
};

export const lines = {
  rescued: b('Rescued!', '获救了！'),
  wrong: b('Wrong place!', '走错地方了！'),
  hazard: b('Hazard! Skip your next turn.', '踩到陷阱！下一回合暂停。'),
  busted: b('Busted! They said a banned word.', '抓到了！他们说了禁词。'),
  timeout: b("Time's up! Turn passes.", '时间到！换下一队。'),
  yourDest: b('Your destination', '你们的目的地'),
  banned: b('Banned words', '禁词'),
  tourist: b("You're the Lost Tourist!", '你是迷路的游客！'),
  touristHelp: b('Listen to your team. Tap the place you think they mean.', '听你队友的提示，点你觉得他们说的地方。'),
  theirBans: b('Their banned words', '对方的禁词'),
};
