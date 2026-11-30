const b = (en, zh) => ({ en, zh });

export const tags = {
  antique: { e: '⏳', name: b('Antique', '古董'), color: '#c8962e' },
  royal: { e: '👑', name: b('Royal', '皇家'), color: '#7b4fc9' },
  secret: { e: '🗝️', name: b('Secret', '秘密'), color: '#26407a' },
  fragile: { e: '🥂', name: b('Fragile', '易碎'), color: '#3f8fd8' },
  cursed: { e: '💀', name: b('Cursed', '诅咒'), color: '#3c9a4e' },
};

export const relics = [
  { id: 'watch', e: '⌚', tags: ['antique', 'fragile'], name: b('The Cracked Pocket Watch', '裂开的怀表'), story: b('Stopped at 3:07. Nobody knows why.', '停在了3点07分，没人知道为什么。') },
  { id: 'letter', e: '✉️', tags: ['secret', 'royal'], name: b('A Sealed Letter', '一封密封的信'), story: b('Wax seal of a queen. Smells of lavender.', '盖着女王的火漆印，闻起来有薰衣草味。') },
  { id: 'key', e: '🗝️', tags: ['antique', 'cursed'], name: b('The Rusty Key', '生锈的钥匙'), story: b("Opens one door. You don't want to know which.", '能打开一扇门。你不会想知道是哪一扇。') },
  { id: 'crown', e: '👑', tags: ['royal', 'cursed'], name: b('Crown of the Drowned King', '溺水国王的王冠'), story: b('Still damp. Always damp.', '还是湿的。永远都是湿的。') },
  { id: 'doll', e: '🎎', tags: ['fragile', 'cursed'], name: b('Porcelain Doll That Blinks', '会眨眼的瓷娃娃'), story: b("Only when you're not looking.", '只在你不看它的时候眨。') },
  { id: 'diary', e: '📔', tags: ['royal', 'secret'], name: b("The Duchess's Diary", '公爵夫人的日记'), story: b('Page 41 has been eaten.', '第41页被吃掉了。') },
  { id: 'eye', e: '👁️', tags: ['fragile', 'secret'], name: b('Glass Eye in a Velvet Box', '天鹅绒盒子里的玻璃眼珠'), story: b('It follows the money.', '钱到哪儿，它就看到哪儿。') },
  { id: 'snuff', e: '🤧', tags: ['royal', 'antique'], name: b('Golden Snuff Box', '金鼻烟盒'), story: b('Belonged to a very sneezy prince.', '曾经属于一位很爱打喷嚏的王子。') },
  { id: 'ship', e: '⛵', tags: ['fragile', 'antique'], name: b('Ship in a Bottle', '瓶中船'), story: b('The tiny crew looks worried.', '船上的小船员看起来很担心。') },
  { id: 'will', e: '📜', tags: ['secret', 'antique'], name: b('The Unopened Will', '没拆开的遗嘱'), story: b('Leaves everything to "the cat".', '所有财产都留给了"那只猫"。') },
  { id: 'mirror', e: '🪞', tags: ['fragile', 'cursed'], name: b('Mirror That Shows Yesterday', '照出昨天的镜子'), story: b('You had spinach in your teeth.', '你昨天牙缝里有菠菜。') },
  { id: 'tiara', e: '🦷', tags: ['royal', 'cursed'], name: b('Tiara Made of Teeth', '牙齿做的皇冠'), story: b('Some of them are still wiggly.', '有几颗还在晃。') },
  { id: 'egg', e: '🥚', tags: ['royal', 'fragile'], name: b('The Jewelled Egg', '镶宝石的蛋'), story: b('Something inside is knocking.', '里面有东西在敲门。') },
  { id: 'locket', e: '📿', tags: ['secret', 'cursed'], name: b('Locket With a Stranger', '装着陌生人照片的项链盒'), story: b('The photo changes every night.', '照片每天晚上都会变。') },
  { id: 'mummycat', e: '🐈‍⬛', tags: ['antique', 'cursed'], name: b('The Mummified Cat', '猫木乃伊'), story: b('Purrs if you hold it upside down.', '倒过来抱它会打呼噜。') },
  { id: 'musicbox', e: '🎶', tags: ['fragile', 'secret'], name: b('Music Box That Plays Backwards', '倒着放歌的音乐盒'), story: b('The ballerina refuses to make eye contact.', '里面的芭蕾舞者不肯跟你对视。') },
  { id: 'slipper', e: '🥿', tags: ['royal'], name: b("The Queen's Left Slipper", '女王的左脚拖鞋'), story: b('The right one is still missing. So is the queen.', '右脚那只还没找到。女王也是。') },
  { id: 'map', e: '🗺️', tags: ['secret'], name: b('Treasure Map on a Napkin', '画在餐巾纸上的藏宝图'), story: b('X marks a café. Suspicious.', '叉号标的是一家咖啡店。很可疑。') },
  { id: 'helmet', e: '🪖', tags: ['antique'], name: b("The Knight's Rusty Helmet", '骑士的生锈头盔'), story: b('Still smells of the knight.', '还有骑士的味道。') },
  { id: 'crystal', e: '🔮', tags: ['fragile'], name: b('Cracked Crystal Ball', '裂开的水晶球'), story: b('Predicts rain. Always rain.', '它只会预测下雨。永远是下雨。') },
  { id: 'duck', e: '🦆', tags: ['cursed'], name: b('The Cursed Rubber Duck', '被诅咒的小黄鸭'), story: b('It squeaks your name at 3 AM.', '它会在凌晨3点吱吱叫你的名字。') },
  { id: 'napkin', e: '🤵', tags: ['royal', 'fragile'], name: b('Royal Wedding Napkin', '皇家婚礼餐巾'), story: b('Someone sneezed on it. Royally.', '有人在上面打了个喷嚏。很皇家的喷嚏。') },
  { id: 'umbrella', e: '☂️', tags: ['secret', 'antique'], name: b("The Spy's Umbrella", '间谍的雨伞'), story: b('Opens on its own. Takes photos.', '会自己打开，还会偷拍。') },
  { id: 'toothbrush', e: '🪥', tags: ['secret', 'cursed'], name: b("Vampire's Toothbrush", '吸血鬼的牙刷'), story: b('Barely used.', '几乎没用过。') },
  { id: 'teacup', e: '🍵', tags: ['antique', 'fragile'], name: b('The Ming Teacup', '明朝茶杯'), story: b("Probably Ming. Possibly Ming's cousin.", '大概是明朝的。也可能是明朝的表哥。') },
  { id: 'robe', e: '🥋', tags: ['royal'], name: b("The King's Bathrobe", '国王的浴袍'), story: b('Fluffy. Monogrammed. Stolen.', '毛茸茸的，绣着名字，偷来的。') },
  { id: 'teapot', e: '🫖', tags: ['fragile', 'cursed'], name: b('The Haunted Teapot', '闹鬼的茶壶'), story: b('Only pours if you say please.', '你不说"请"，它就不倒茶。') },
  { id: 'dodo', e: '🥔', tags: ['antique', 'secret'], name: b('The Last Dodo Egg', '最后一颗渡渡鸟蛋'), story: b("It's not a dodo egg. It's a potato.", '它不是渡渡鸟蛋，是个土豆。') },
  { id: 'charger', e: '🔌', tags: ['royal', 'cursed'], name: b("Pharaoh's Phone Charger", '法老的手机充电器'), story: b('Wrong cable. Still cursed.', '接口不对，诅咒照样有效。') },
  { id: 'brush', e: '🚽', tags: ['royal'], name: b('Golden Toilet Brush', '金马桶刷'), story: b('Used by a duke. Once.', '一位公爵用过。就一次。') },
];

// Secret objectives. {P} is replaced with another player's name.
export const objectives = [
  { id: 'purist', easy: true, name: b('The Purist', '纯粹派'), text: b('End with 2+ Antique cards and zero Cursed.', '结束时有2张以上古董，而且没有诅咒卡。') },
  { id: 'occultist', easy: true, name: b('The Occultist', '神秘学家'), text: b("End with 2+ Cursed cards. Your Cursed cards don't cost you points.", '结束时有2张以上诅咒卡。你的诅咒卡不扣分。') },
  { id: 'hoarder', easy: true, name: b('The Royal Hoarder', '皇家囤货王'), text: b('End with 2+ Royal cards.', '结束时有2张以上皇家卡。') },
  { id: 'anarchist', easy: true, name: b('The Anarchist', '无政府主义者'), text: b('End with zero Royal cards. Burn it all down.', '结束时一张皇家卡都没有。全都烧掉！') },
  { id: 'gossip', easy: true, name: b('The Gossip', '八卦王'), text: b('End with 2+ Secret cards.', '结束时有2张以上秘密卡。') },
  { id: 'exorcist', easy: true, name: b('The Exorcist', '驱魔师'), text: b('End with zero Cursed and zero Secret cards. Squeaky clean.', '结束时没有诅咒卡，也没有秘密卡。干干净净。') },
  { id: 'glass', easy: true, name: b('The Glass Collector', '玻璃收藏家'), text: b('End with 2 Fragile cards that are not broken.', '结束时有2张没碎的易碎卡。') },
  { id: 'bull', easy: false, name: b('The Bull in the Shop', '瓷器店里的公牛'), text: b('End with zero Fragile cards after making 3+ trades.', '交换3次以上，并且结束时没有易碎卡。') },
  { id: 'dealer', easy: false, name: b('The Wheeler-Dealer', '交易狂人'), text: b('Make at least 4 trades. The app counts.', '至少交换4次。系统会帮你数。') },
  { id: 'statue', easy: false, name: b('The Statue', '雕像'), text: b('Trade once at most. Smile. Say no a lot.', '最多只交换1次。微笑，多说"不"。') },
  { id: 'curator', easy: true, name: b('The Curator', '馆长'), text: b('End with the Crown of the Drowned King.', '结束时手里有"溺水国王的王冠"。') },
  { id: 'saboteur', easy: false, name: b('The Saboteur', '破坏者'), text: b('{P} ends with 2+ Cursed cards.', '让{P}结束时有2张以上诅咒卡。') },
  { id: 'rival', easy: false, name: b('The Rival', '死对头'), text: b('End with more Royal cards than {P}.', '结束时你的皇家卡比{P}多。') },
  { id: 'thief', easy: false, name: b('The Thief', '小偷'), text: b("End with a card that started in {P}'s hand.", '结束时手里有一张原本属于{P}的卡。') },
  { id: 'rainbow', easy: true, name: b('The Rainbow', '彩虹'), text: b('Your 3 cards cover at least 4 different tags.', '你的3张卡加起来至少有4种不同标签。') },
  { id: 'twin', easy: true, name: b('The Twin', '双胞胎'), text: b('Have two cards with exactly the same two tags.', '有两张卡的两个标签完全一样。') },
  { id: 'ghost', easy: false, name: b('The Generous Ghost', '慷慨的幽灵'), text: b("At least one Cursed card you gave away ends in someone else's hand.", '你送出去的诅咒卡，至少有一张结束时还在别人手里。') },
  { id: 'snob', easy: true, name: b('The Antique Snob', '古董势利眼'), text: b('All 3 of your cards are Antique.', '你的3张卡全都是古董。') },
];

export const twists = [
  { id: 'tax', e: '💰', name: b('Tax Collector', '收税官'), text: b('Anyone holding a Royal card at the end loses 2 points, unless they also hold a Secret card.', '结束时手里有皇家卡的人扣2分，除非你同时有秘密卡。') },
  { id: 'fragile', e: '💥', name: b('Fragile Goods', '易碎品'), text: b('If you traded more than twice this round, your Fragile cards break (worth 0).', '这一轮交换超过2次的人，手里的易碎卡全部碎掉（0分）。') },
  { id: 'open', e: '🪟', name: b('Open Market', '公开市场'), text: b('Everyone tap 1 card to show face-up to everyone for the rest of the round.', '每人点一张卡，翻开给所有人看，直到这一轮结束。') },
  { id: 'black', e: '🕶️', name: b('Black Market', '黑市'), text: b("For the next 60 seconds, every trade must be blind. Don't say what you're giving.", '接下来60秒，所有交换都必须是盲换。不许说你给的是什么。') },
  { id: 'spread', e: '👻', name: b('The Curse Spreads', '诅咒蔓延'), text: b('Everyone holding a Cursed card passes one to the left. It already happened. Check your hand!', '手里有诅咒卡的人，都要往左边传一张。已经传好了，快看你的手牌！') },
  { id: 'scandal', e: '📰', name: b('Royal Scandal', '皇室丑闻'), text: b('A Royal and a Secret card in the same hand cancel out: both are worth 0.', '同一手牌里的一张皇家卡和一张秘密卡会互相抵消：两张都算0分。') },
  { id: 'embargo', e: '🚧', name: b('Embargo', '禁运'), text: b("You can't trade with the people sitting right next to you anymore.", '你不能再和坐在你旁边的人交换了。') },
  { id: 'roadshow', e: '🏺', name: b('Antiques Roadshow', '鉴宝节目'), text: b('Every Antique card is worth double.', '每张古董卡的分数翻倍。') },
];

export const lines = {
  yourHand: b('Your relics', '你的古董'),
  yourGoal: b('Your secret objective', '你的秘密目标'),
  twist: b('Market Twist', '市场突变'),
  broken: b('Broken', '碎了'),
};
