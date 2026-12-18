// Secret Sticker: everyone gets a secret word, number or famous person on their phone.
// Words and people are written "English|Chinese", one per line, grouped by category.|
// The build adds pinyin. Pinyin corrections for these lists live in pinyin-fixes.mjs.
const b = (en, zh) => ({ en, zh });

export const wordCats = {
  animal: { e: '🐾', name: b('Animal', '动物'), list: `
dog|狗|gǒu
cat|猫|māo
fish|鱼|yú
rabbit|兔子|tù zi
hamster|仓鼠|cāng shǔ
horse|马|mǎ
cow|奶牛|nǎi niú
pig|猪|zhū
sheep|绵羊|mián yáng
goat|山羊|shān yáng
chicken|鸡|jī
duck|鸭子|yā zi
goose|鹅|é
turkey|火鸡|huǒ jī
rooster|公鸡|gōng jī
donkey|驴|lǘ
lion|狮子|shī zi
tiger|老虎|lǎo hǔ
elephant|大象|dà xiàng
giraffe|长颈鹿|cháng jǐng lù
zebra|斑马|bān mǎ
monkey|猴子|hóu zi
gorilla|大猩猩|dà xīng xing
panda|熊猫|xióng māo
red panda|小熊猫|xiǎo xióng māo
koala|考拉|kǎo lā
kangaroo|袋鼠|dài shǔ
bear|熊|xióng
polar bear|北极熊|běi jí xióng
wolf|狼|láng
fox|狐狸|hú li
deer|鹿|lù
squirrel|松鼠|sōng shǔ
hedgehog|刺猬|cì wei
mouse|老鼠|lǎo shǔ
bat|蝙蝠|biān fú
camel|骆驼|luò tuo
hippo|河马|hé mǎ
rhino|犀牛|xī niú
crocodile|鳄鱼|è yú
snake|蛇|shé
turtle|乌龟|wū guī
frog|青蛙|qīng wā
lizard|蜥蜴|xī yì
dinosaur|恐龙|kǒng lóng
whale|鲸鱼|jīng yú
dolphin|海豚|hǎi tún
shark|鲨鱼|shā yú
octopus|章鱼|zhāng yú
squid|鱿鱼|yóu yú
jellyfish|水母|shuǐ mǔ
crab|螃蟹|páng xiè
lobster|龙虾|lóng xiā
starfish|海星|hǎi xīng
seahorse|海马|hǎi mǎ
seal|海豹|hǎi bào
penguin|企鹅|qǐ é
goldfish|金鱼|jīn yú
eagle|老鹰|lǎo yīng
owl|猫头鹰|māo tóu yīng
parrot|鹦鹉|yīng wǔ
peacock|孔雀|kǒng què
swan|天鹅|tiān é
flamingo|火烈鸟|huǒ liè niǎo
pigeon|鸽子|gē zi
crow|乌鸦|wū yā
sparrow|麻雀|má què
woodpecker|啄木鸟|zhuó mù niǎo
hummingbird|蜂鸟|fēng niǎo
ostrich|鸵鸟|tuó niǎo
butterfly|蝴蝶|hú dié
bee|蜜蜂|mì fēng
ant|蚂蚁|mǎ yǐ
spider|蜘蛛|zhī zhū
mosquito|蚊子|wén zi
fly|苍蝇|cāng ying
ladybird|瓢虫|piáo chóng
snail|蜗牛|wō niú
earthworm|蚯蚓|qiū yǐn
caterpillar|毛毛虫|máo mao chóng
grasshopper|蚱蜢|zhà měng
dragonfly|蜻蜓|qīng tíng
cockroach|蟑螂|zhāng láng
skunk|臭鼬|chòu yòu
raccoon|浣熊|huàn xióng
sloth|树懒|shù lǎn
cheetah|猎豹|liè bào
leopard|豹子|bào zi
chameleon|变色龙|biàn sè lóng
beaver|河狸|hé lí
otter|水獭|shuǐ tǎ
yak|牦牛|máo niú
alpaca|羊驼|yáng tuó
moose|驼鹿|tuó lù
buffalo|水牛|shuǐ niú
mole|鼹鼠|yǎn shǔ
puppy|小狗|xiǎo gǒu
kitten|小猫|xiǎo māo
hyena|鬣狗|liè gǒu
` },
  food: { e: '🍔', name: b('Food & drink', '食物和饮料'), list: `
pizza|披萨|pī sà
hamburger|汉堡包|hàn bǎo bāo
hot dog|热狗|rè gǒu
sandwich|三明治|sān míng zhì
French fries|薯条|shǔ tiáo
noodles|面条|miàn tiáo
rice|米饭|mǐ fàn
dumpling|饺子|jiǎo zi
steamed bun|包子|bāo zi
spring roll|春卷|chūn juǎn
fried rice|炒饭|chǎo fàn
hot pot|火锅|huǒ guō
sushi|寿司|shòu sī
soup|汤|tāng
salad|沙拉|shā lā
bread|面包|miàn bāo
toast|吐司|tǔ sī
cake|蛋糕|dàn gāo
birthday cake|生日蛋糕|shēng rì dàn gāo
cupcake|纸杯蛋糕|zhǐ bēi dàn gāo
biscuit|饼干|bǐng gān
chocolate|巧克力|qiǎo kè lì
ice cream|冰淇淋|bīng qí lín
sweets|糖果|táng guǒ
lollipop|棒棒糖|bàng bàng táng
popcorn|爆米花|bào mǐ huā
crisps|薯片|shǔ piàn
doughnut|甜甜圈|tián tián quān
pancake|煎饼|jiān bǐng
waffle|华夫饼|huá fū bǐng
croissant|牛角面包|niú jiǎo miàn bāo
pie|馅饼|xiàn bǐng
pudding|布丁|bù dīng
jelly|果冻|guǒ dòng
honey|蜂蜜|fēng mì
jam|果酱|guǒ jiàng
butter|黄油|huáng yóu
cheese|奶酪|nǎi lào
egg|鸡蛋|jī dàn
fried egg|煎蛋|jiān dàn
omelette|煎蛋卷|jiān dàn juǎn
bacon|培根|péi gēn
sausage|香肠|xiāng cháng
ham|火腿|huǒ tuǐ
steak|牛排|niú pái
chicken wings|鸡翅|jī chì
roast duck|烤鸭|kǎo yā
roast chicken|烤鸡|kǎo jī
kebab|烤串|kǎo chuàn
meatball|肉丸|ròu wán
shrimp|虾|xiā
tofu|豆腐|dòu fu
mooncake|月饼|yuè bǐng
zongzi (sticky rice parcel)|粽子|zòng zi
sweet rice balls|汤圆|tāng yuán
rice porridge|粥|zhōu
fried dough stick|油条|yóu tiáo
soy milk|豆浆|dòu jiāng
bubble tea|珍珠奶茶|zhēn zhū nǎi chá
tea|茶|chá
coffee|咖啡|kā fēi
milk|牛奶|niú nǎi
juice|果汁|guǒ zhī
cola|可乐|kě lè
lemonade|柠檬水|níng méng shuǐ
hot chocolate|热巧克力|rè qiǎo kè lì
milkshake|奶昔|nǎi xī
yogurt|酸奶|suān nǎi
water|水|shuǐ
smoothie|冰沙|bīng shā
salt|盐|yán
sugar|糖|táng
pepper|胡椒|hú jiāo
ketchup|番茄酱|fān qié jiàng
chilli sauce|辣椒酱|là jiāo jiàng
soy sauce|酱油|jiàng yóu
vinegar|醋|cù
spaghetti|意大利面|yì dà lì miàn
taco|墨西哥卷饼|mò xī gē juǎn bǐng
curry|咖喱|gā lí
cereal|麦片|mài piàn
ice lolly|冰棍|bīng gùn
cotton candy|棉花糖|mián huā táng
nuts|坚果|jiān guǒ
peanut|花生|huā shēng
sunflower seeds|瓜子|guā zǐ
egg tart|蛋挞|dàn tà
instant noodles|方便面|fāng biàn miàn
` },
  fruitveg: { e: '🍎', name: b('Fruit & vegetables', '水果和蔬菜'), list: `
apple|苹果|píng guǒ
banana|香蕉|xiāng jiāo
orange|橙子|chéng zi
lemon|柠檬|níng méng
grape|葡萄|pú tao
strawberry|草莓|cǎo méi
watermelon|西瓜|xī guā
pineapple|菠萝|bō luó
mango|芒果|máng guǒ
peach|桃子|táo zi
pear|梨|lí
cherry|樱桃|yīng táo
blueberry|蓝莓|lán méi
raspberry|树莓|shù méi
kiwi fruit|猕猴桃|mí hóu táo
coconut|椰子|yē zi
durian|榴莲|liú lián
lychee|荔枝|lì zhī
papaya|木瓜|mù guā
pomegranate|石榴|shí liu
plum|李子|lǐ zi
apricot|杏子|xìng zi
avocado|牛油果|niú yóu guǒ
dragon fruit|火龙果|huǒ lóng guǒ
persimmon|柿子|shì zi
melon|甜瓜|tián guā
grapefruit|西柚|xī yòu
tangerine|橘子|jú zi
red date|红枣|hóng zǎo
olive|橄榄|gǎn lǎn
chestnut|栗子|lì zi
walnut|核桃|hé tao
tomato|西红柿|xī hóng shì
potato|土豆|tǔ dòu
sweet potato|红薯|hóng shǔ
carrot|胡萝卜|hú luó bo
radish|萝卜|luó bo
onion|洋葱|yáng cōng
garlic|大蒜|dà suàn
ginger|姜|jiāng
cucumber|黄瓜|huáng guā
cabbage|卷心菜|juǎn xīn cài
lettuce|生菜|shēng cài
broccoli|西兰花|xī lán huā
corn|玉米|yù mǐ
pumpkin|南瓜|nán guā
eggplant|茄子|qié zi
chilli|辣椒|là jiāo
green pepper|青椒|qīng jiāo
mushroom|蘑菇|mó gu
pea|豌豆|wān dòu
bean sprouts|豆芽|dòu yá
spinach|菠菜|bō cài
celery|芹菜|qín cài
lotus root|莲藕|lián ǒu
bamboo shoot|竹笋|zhú sǔn
` },
  home: { e: '🏠', name: b('Around the house', '家里的东西'), list: `
house|房子|fáng zi
door|门|mén
window|窗户|chuāng hu
roof|屋顶|wū dǐng
stairs|楼梯|lóu tī
lift|电梯|diàn tī
bed|床|chuáng
bunk bed|双层床|shuāng céng chuáng
pillow|枕头|zhěn tou
blanket|毯子|tǎn zi
sofa|沙发|shā fā
chair|椅子|yǐ zi
table|桌子|zhuō zi
desk|书桌|shū zhuō
lamp|台灯|tái dēng
light bulb|灯泡|dēng pào
mirror|镜子|jìng zi
clock|时钟|shí zhōng
alarm clock|闹钟|nào zhōng
curtain|窗帘|chuāng lián
carpet|地毯|dì tǎn
wardrobe|衣柜|yī guì
drawer|抽屉|chōu ti
shelf|架子|jià zi
bookshelf|书架|shū jià
bathtub|浴缸|yù gāng
shower|淋浴|lín yù
toilet|马桶|mǎ tǒng
toothbrush|牙刷|yá shuā
toothpaste|牙膏|yá gāo
towel|毛巾|máo jīn
soap|肥皂|féi zào
shampoo|洗发水|xǐ fà shuǐ
comb|梳子|shū zi
hairdryer|吹风机|chuī fēng jī
tissue|纸巾|zhǐ jīn
toilet paper|卫生纸|wèi shēng zhǐ
rubbish bin|垃圾桶|lā jī tǒng
broom|扫帚|sào zhou
mop|拖把|tuō bǎ
vacuum cleaner|吸尘器|xī chén qì
washing machine|洗衣机|xǐ yī jī
iron|熨斗|yùn dǒu
fridge|冰箱|bīng xiāng
air conditioner|空调|kōng tiáo
electric fan|电风扇|diàn fēng shàn
heater|取暖器|qǔ nuǎn qì
television|电视|diàn shì
remote control|遥控器|yáo kòng qì
key|钥匙|yào shi
lock|锁|suǒ
doorbell|门铃|mén líng
candle|蜡烛|là zhú
vase|花瓶|huā píng
photo frame|相框|xiàng kuàng
painting|画|huà
flowerpot|花盆|huā pén
cushion|靠垫|kào diàn
clothes hanger|衣架|yī jià
umbrella|雨伞|yǔ sǎn
basket|篮子|lán zi
box|盒子|hé zi
bucket|水桶|shuǐ tǒng
ladder|梯子|tī zi
fireplace|壁炉|bì lú
balcony|阳台|yáng tái
garden|花园|huā yuán
fence|篱笆|lí ba
mailbox|信箱|xìn xiāng
garage|车库|chē kù
chimney|烟囱|yān cōng
cradle|摇篮|yáo lán
fish tank|鱼缸|yú gāng
sponge|海绵|hǎi mián
plug|插头|chā tóu
socket|插座|chā zuò
battery|电池|diàn chí
torch|手电筒|shǒu diàn tǒng
` },
  kitchen: { e: '🍳', name: b('Kitchen', '厨房用品'), list: `
plate|盘子|pán zi
bowl|碗|wǎn
cup|杯子|bēi zi
mug|马克杯|mǎ kè bēi
chopsticks|筷子|kuài zi
spoon|勺子|sháo zi
fork|叉子|chā zi
knife|刀|dāo
pot|锅|guō
frying pan|平底锅|píng dǐ guō
wok|炒锅|chǎo guō
kettle|水壶|shuǐ hú
teapot|茶壶|chá hú
oven|烤箱|kǎo xiāng
microwave|微波炉|wēi bō lú
toaster|烤面包机|kǎo miàn bāo jī
rice cooker|电饭锅|diàn fàn guō
blender|搅拌机|jiǎo bàn jī
chopping board|砧板|zhēn bǎn
bottle|瓶子|píng zi
straw|吸管|xī guǎn
lunch box|饭盒|fàn hé
thermos flask|保温杯|bǎo wēn bēi
apron|围裙|wéi qún
tray|托盘|tuō pán
napkin|餐巾|cān jīn
tablecloth|桌布|zhuō bù
fridge magnet|冰箱贴|bīng xiāng tiē
dishwasher|洗碗机|xǐ wǎn jī
sink|水槽|shuǐ cáo
tap|水龙头|shuǐ lóng tóu
bottle opener|开瓶器|kāi píng qì
rolling pin|擀面杖|gǎn miàn zhàng
whisk|打蛋器|dǎ dàn qì
ladle|汤勺|tāng sháo
bamboo steamer|蒸笼|zhēng lóng
peeler|削皮器|xiāo pí qì
oven glove|隔热手套|gé rè shǒu tào
jar|罐子|guàn zi
drink can|易拉罐|yì lā guàn
` },
  clothes: { e: '👕', name: b('Clothes & accessories', '衣服和配饰'), list: `
T-shirt|T恤|xù
shirt|衬衫|chèn shān
jeans|牛仔裤|niú zǎi kù
trousers|裤子|kù zi
shorts|短裤|duǎn kù
skirt|裙子|qún zi
dress|连衣裙|lián yī qún
coat|外套|wài tào
jacket|夹克|jiá kè
jumper|毛衣|máo yī
hoodie|卫衣|wèi yī
pyjamas|睡衣|shuì yī
raincoat|雨衣|yǔ yī
suit|西装|xī zhuāng
tie|领带|lǐng dài
bow tie|领结|lǐng jié
scarf|围巾|wéi jīn
gloves|手套|shǒu tào
hat|帽子|mào zi
baseball cap|棒球帽|bàng qiú mào
helmet|头盔|tóu kuī
socks|袜子|wà zi
shoes|鞋子|xié zi
trainers|运动鞋|yùn dòng xié
boots|靴子|xuē zi
slippers|拖鞋|tuō xié
sandals|凉鞋|liáng xié
high heels|高跟鞋|gāo gēn xié
belt|腰带|yāo dài
sunglasses|太阳镜|tài yáng jìng
glasses|眼镜|yǎn jìng
watch|手表|shǒu biǎo
ring|戒指|jiè zhi
necklace|项链|xiàng liàn
earrings|耳环|ěr huán
bracelet|手镯|shǒu zhuó
crown|皇冠|huáng guān
backpack|背包|bēi bāo
handbag|手提包|shǒu tí bāo
wallet|钱包|qián bāo
swimsuit|泳衣|yǒng yī
school uniform|校服|xiào fú
wedding dress|婚纱|hūn shā
qipao|旗袍|qí páo
face mask|口罩|kǒu zhào
button|纽扣|niǔ kòu
zip|拉链|lā liàn
pocket|口袋|kǒu dài
hair clip|发夹|fà jiā
vest|背心|bèi xīn
cape|斗篷|dǒu peng
wig|假发|jiǎ fà
` },
  body: { e: '🖐️', name: b('Body', '身体'), list: `
eye|眼睛|yǎn jing
ear|耳朵|ěr duo
nose|鼻子|bí zi
mouth|嘴巴|zuǐ ba
tooth|牙齿|yá chǐ
tongue|舌头|shé tou
hair|头发|tóu fa
face|脸|liǎn
head|头|tóu
neck|脖子|bó zi
shoulder|肩膀|jiān bǎng
arm|手臂|shǒu bì
hand|手|shǒu
finger|手指|shǒu zhǐ
thumb|大拇指|dà mǔ zhǐ
fingernail|指甲|zhǐ jia
leg|腿|tuǐ
knee|膝盖|xī gài
foot|脚|jiǎo
toe|脚趾|jiǎo zhǐ
heart|心脏|xīn zàng
brain|大脑|dà nǎo
tummy|肚子|dù zi
back|后背|hòu bèi
elbow|手肘|shǒu zhǒu
eyebrow|眉毛|méi mao
beard|胡子|hú zi
lips|嘴唇|zuǐ chún
bone|骨头|gǔ tou
muscle|肌肉|jī ròu
belly button|肚脐|dù qí
` },
  job: { e: '👷', name: b('Job', '职业'), list: `
teacher|老师|lǎo shī
doctor|医生|yī shēng
nurse|护士|hù shi
dentist|牙医|yá yī
police officer|警察|jǐng chá
firefighter|消防员|xiāo fáng yuán
chef|厨师|chú shī
waiter|服务员|fú wù yuán
farmer|农民|nóng mín
pilot|飞行员|fēi xíng yuán
flight attendant|空乘|kōng chéng
driver|司机|sī jī
bus driver|公交司机|gōng jiāo sī jī
taxi driver|出租车司机|chū zū chē sī jī
astronaut|宇航员|yǔ háng yuán
scientist|科学家|kē xué jiā
engineer|工程师|gōng chéng shī
programmer|程序员|chéng xù yuán
painter|画家|huà jiā
singer|歌手|gē shǒu
dancer|舞者|wǔ zhě
actor|演员|yǎn yuán
musician|音乐家|yīn yuè jiā
photographer|摄影师|shè yǐng shī
writer|作家|zuò jiā
journalist|记者|jì zhě
lawyer|律师|lǜ shī
judge|法官|fǎ guān
soldier|士兵|shì bīng
sailor|水手|shuǐ shǒu
fisherman|渔夫|yú fū
builder|建筑工人|jiàn zhù gōng rén
plumber|水管工|shuǐ guǎn gōng
electrician|电工|diàn gōng
mechanic|修车工|xiū chē gōng
hairdresser|理发师|lǐ fà shī
baker|面包师|miàn bāo shī
butcher|屠夫|tú fū
cashier|收银员|shōu yín yuán
shopkeeper|店主|diàn zhǔ
postman|邮递员|yóu dì yuán
delivery rider|外卖员|wài mài yuán
security guard|保安|bǎo ān
cleaner|清洁工|qīng jié gōng
gardener|园丁|yuán dīng
vet|兽医|shòu yī
zookeeper|动物园饲养员|dòng wù yuán sì yǎng yuán
librarian|图书管理员|tú shū guǎn lǐ yuán
magician|魔术师|mó shù shī
clown|小丑|xiǎo chǒu
detective|侦探|zhēn tàn
spy|间谍|jiàn dié
king|国王|guó wáng
queen|女王|nǚ wáng
president|总统|zǒng tǒng
head teacher|校长|xiào zhǎng
student|学生|xué sheng
coach|教练|jiào liàn
referee|裁判|cái pàn
tour guide|导游|dǎo yóu
model|模特|mó tè
influencer|网红|wǎng hóng
barista|咖啡师|kā fēi shī
surgeon|外科医生|wài kē yī shēng
pharmacist|药剂师|yào jì shī
lifeguard|救生员|jiù shēng yuán
cowboy|牛仔|niú zǎi
monk|和尚|hé shang
` },
  place: { e: '📍', name: b('Place', '地方'), list: `
school|学校|xué xiào
hospital|医院|yī yuàn
bank|银行|yín háng
supermarket|超市|chāo shì
restaurant|餐厅|cān tīng
café|咖啡馆|kā fēi guǎn
hotel|酒店|jiǔ diàn
airport|机场|jī chǎng
train station|火车站|huǒ chē zhàn
bus stop|公交车站|gōng jiāo chē zhàn
library|图书馆|tú shū guǎn
museum|博物馆|bó wù guǎn
zoo|动物园|dòng wù yuán
park|公园|gōng yuán
beach|海滩|hǎi tān
cinema|电影院|diàn yǐng yuàn
theatre|剧院|jù yuàn
stadium|体育场|tǐ yù chǎng
gym|健身房|jiàn shēn fáng
swimming pool|游泳池|yóu yǒng chí
post office|邮局|yóu jú
police station|警察局|jǐng chá jú
fire station|消防站|xiāo fáng zhàn
church|教堂|jiào táng
temple|寺庙|sì miào
castle|城堡|chéng bǎo
palace|宫殿|gōng diàn
pyramid|金字塔|jīn zì tǎ
farm|农场|nóng chǎng
factory|工厂|gōng chǎng
office|办公室|bàn gōng shì
kitchen|厨房|chú fáng
bathroom|浴室|yù shì
bedroom|卧室|wò shì
living room|客厅|kè tīng
classroom|教室|jiào shì
playground|操场|cāo chǎng
amusement park|游乐园|yóu lè yuán
aquarium|水族馆|shuǐ zú guǎn
bakery|面包店|miàn bāo diàn
pharmacy|药店|yào diàn
bookshop|书店|shū diàn
market|市场|shì chǎng
shopping mall|商场|shāng chǎng
hair salon|理发店|lǐ fà diàn
prison|监狱|jiān yù
island|岛|dǎo
desert|沙漠|shā mò
jungle|丛林|cóng lín
forest|森林|sēn lín
mountain|山|shān
volcano|火山|huǒ shān
cave|山洞|shān dòng
waterfall|瀑布|pù bù
river|河|hé
lake|湖|hú
ocean|海洋|hǎi yáng
bridge|桥|qiáo
tunnel|隧道|suì dào
lighthouse|灯塔|dēng tǎ
skyscraper|摩天大楼|mó tiān dà lóu
tower|塔|tǎ
city|城市|chéng shì
village|村庄|cūn zhuāng
street|街道|jiē dào
petrol station|加油站|jiā yóu zhàn
car park|停车场|tíng chē chǎng
campsite|露营地|lù yíng dì
space station|空间站|kōng jiān zhàn
North Pole|北极|běi jí
Great Wall|长城|cháng chéng
kindergarten|幼儿园|yòu ér yuán
university|大学|dà xué
night market|夜市|yè shì
teahouse|茶馆|chá guǎn
concert hall|音乐厅|yīn yuè tīng
ski resort|滑雪场|huá xuě chǎng
circus|马戏团|mǎ xì tuán
haunted house|鬼屋|guǐ wū
` },
  transport: { e: '🚗', name: b('Transport', '交通工具'), list: `
car|汽车|qì chē
bus|公交车|gōng jiāo chē
train|火车|huǒ chē
underground train|地铁|dì tiě
taxi|出租车|chū zū chē
bicycle|自行车|zì xíng chē
motorbike|摩托车|mó tuō chē
scooter|滑板车|huá bǎn chē
lorry|卡车|kǎ chē
ambulance|救护车|jiù hù chē
fire engine|消防车|xiāo fáng chē
police car|警车|jǐng chē
tractor|拖拉机|tuō lā jī
aeroplane|飞机|fēi jī
helicopter|直升机|zhí shēng jī
hot-air balloon|热气球|rè qì qiú
rocket|火箭|huǒ jiàn
spaceship|宇宙飞船|yǔ zhòu fēi chuán
rowing boat|小船|xiǎo chuán
ship|轮船|lún chuán
sailing boat|帆船|fān chuán
submarine|潜水艇|qián shuǐ tǐng
canoe|独木舟|dú mù zhōu
cruise ship|游轮|yóu lún
yacht|游艇|yóu tǐng
bullet train|高铁|gāo tiě
tram|有轨电车|yǒu guǐ diàn chē
cable car|缆车|lǎn chē
skateboard|滑板|huá bǎn
roller skates|旱冰鞋|hàn bīng xié
wheelchair|轮椅|lún yǐ
pram|婴儿车|yīng ér chē
parachute|降落伞|jiàng luò sǎn
racing car|赛车|sài chē
bulldozer|推土机|tuī tǔ jī
crane (machine)|吊车|diào chē
tank|坦克|tǎn kè
sledge|雪橇|xuě qiāo
rickshaw|人力车|rén lì chē
ferry|渡轮|dù lún
traffic light|红绿灯|hóng lǜ dēng
steering wheel|方向盘|fāng xiàng pán
tyre|轮胎|lún tāi
` },
  nature: { e: '🌳', name: b('Nature & weather', '大自然和天气'), list: `
sun|太阳|tài yáng
moon|月亮|yuè liang
star|星星|xīng xing
cloud|云|yún
rain|雨|yǔ
snow|雪|xuě
wind|风|fēng
rainbow|彩虹|cǎi hóng
thunder|雷|léi
lightning|闪电|shǎn diàn
tornado|龙卷风|lóng juǎn fēng
typhoon|台风|tái fēng
fog|雾|wù
ice|冰|bīng
snowman|雪人|xuě rén
snowflake|雪花|xuě huā
tree|树|shù
flower|花|huā
rose|玫瑰|méi gui
sunflower|向日葵|xiàng rì kuí
tulip|郁金香|yù jīn xiāng
lotus flower|荷花|hé huā
cactus|仙人掌|xiān rén zhǎng
bamboo|竹子|zhú zi
grass|草|cǎo
leaf|树叶|shù yè
seed|种子|zhǒng zi
rock|石头|shí tou
sand|沙子|shā zi
mud|泥巴|ní ba
fire|火|huǒ
smoke|烟|yān
earthquake|地震|dì zhèn
wave|海浪|hǎi làng
seashell|贝壳|bèi ké
iceberg|冰山|bīng shān
sunset|日落|rì luò
sunrise|日出|rì chū
puddle|水坑|shuǐ kēng
maple leaf|枫叶|fēng yè
pine tree|松树|sōng shù
cherry blossom|樱花|yīng huā
palm tree|棕榈树|zōng lǘ shù
four-leaf clover|四叶草|sì yè cǎo
dandelion|蒲公英|pú gōng yīng
coral|珊瑚|shān hú
crystal|水晶|shuǐ jīng
gold|黄金|huáng jīn
diamond|钻石|zuàn shí
pearl|珍珠|zhēn zhū
feather|羽毛|yǔ máo
bird's nest|鸟巢|niǎo cháo
spider web|蜘蛛网|zhī zhū wǎng
branch|树枝|shù zhī
` },
  space: { e: '🚀', name: b('Space', '太空'), list: `
planet|行星|xíng xīng
Earth|地球|dì qiú
Mars|火星|huǒ xīng
Saturn|土星|tǔ xīng
Jupiter|木星|mù xīng
comet|彗星|huì xīng
shooting star|流星|liú xīng
black hole|黑洞|hēi dòng
galaxy|星系|xīng xì
Milky Way|银河|yín hé
alien|外星人|wài xīng rén
UFO|飞碟|fēi dié
telescope|望远镜|wàng yuǎn jìng
satellite|卫星|wèi xīng
solar eclipse|日食|rì shí
constellation|星座|xīng zuò
spacesuit|宇航服|yǔ háng fú
asteroid|小行星|xiǎo xíng xīng
` },
  sport: { e: '⚽', name: b('Sports & games', '运动和游戏'), list: `
football|足球|zú qiú
basketball|篮球|lán qiú
volleyball|排球|pái qiú
tennis|网球|wǎng qiú
table tennis|乒乓球|pīng pāng qiú
badminton|羽毛球|yǔ máo qiú
baseball|棒球|bàng qiú
golf|高尔夫球|gāo ěr fū qiú
swimming|游泳|yóu yǒng
running|跑步|pǎo bù
marathon|马拉松|mǎ lā sōng
cycling|骑自行车|qí zì xíng chē
skiing|滑雪|huá xuě
ice skating|滑冰|huá bīng
surfing|冲浪|chōng làng
boxing|拳击|quán jī
kung fu|功夫|gōng fu
tai chi|太极拳|tài jí quán
yoga|瑜伽|yú jiā
gymnastics|体操|tǐ cāo
diving|跳水|tiào shuǐ
fishing|钓鱼|diào yú
rock climbing|攀岩|pān yán
bowling|保龄球|bǎo líng qiú
snooker|台球|tái qiú
darts|飞镖|fēi biāo
chess|国际象棋|guó jì xiàng qí
Chinese chess|象棋|xiàng qí
Go (board game)|围棋|wéi qí
mahjong|麻将|má jiàng
playing cards|扑克牌|pū kè pái
dice|骰子|tóu zi
skipping rope|跳绳|tiào shéng
hula hoop|呼啦圈|hū la quān
kite|风筝|fēng zheng
frisbee|飞盘|fēi pán
trophy|奖杯|jiǎng bēi
medal|奖牌|jiǎng pái
whistle|哨子|shào zi
goal (football)|球门|qiú mén
racket|球拍|qiú pāi
Olympics|奥运会|ào yùn huì
tug of war|拔河|bá hé
hide and seek|捉迷藏|zhuō mí cáng
rock paper scissors|石头剪刀布|shí tou jiǎn dāo bù
sumo wrestling|相扑|xiāng pū
fencing|击剑|jī jiàn
archery|射箭|shè jiàn
horse riding|骑马|qí mǎ
ice hockey|冰球|bīng qiú
rugby|橄榄球|gǎn lǎn qiú
weightlifting|举重|jǔ zhòng
dragon boat race|赛龙舟|sài lóng zhōu
shuttlecock kicking|踢毽子|tī jiàn zi
` },
  music: { e: '🎸', name: b('Music', '音乐'), list: `
guitar|吉他|jí tā
piano|钢琴|gāng qín
violin|小提琴|xiǎo tí qín
drum|鼓|gǔ
trumpet|小号|xiǎo hào
flute|长笛|cháng dí
saxophone|萨克斯|sà kè sī
harmonica|口琴|kǒu qín
microphone|麦克风|mài kè fēng
guzheng (Chinese zither)|古筝|gǔ zhēng
erhu (Chinese fiddle)|二胡|èr hú
harp|竖琴|shù qín
cello|大提琴|dà tí qín
accordion|手风琴|shǒu fēng qín
ukulele|尤克里里|yóu kè lǐ lǐ
xylophone|木琴|mù qín
bell|铃铛|líng dang
band|乐队|yuè duì
concert|演唱会|yǎn chàng huì
orchestra|交响乐团|jiāo xiǎng yuè tuán
karaoke|卡拉OK|kǎ lā
song|歌曲|gē qǔ
music box|音乐盒|yīn yuè hé
` },
  tech: { e: '💻', name: b('Tech & gadgets', '科技产品'), list: `
mobile phone|手机|shǒu jī
computer|电脑|diàn nǎo
laptop|笔记本电脑|bǐ jì běn diàn nǎo
tablet|平板电脑|píng bǎn diàn nǎo
keyboard|键盘|jiàn pán
computer mouse|鼠标|shǔ biāo
printer|打印机|dǎ yìn jī
camera|相机|xiàng jī
robot|机器人|jī qì rén
drone|无人机|wú rén jī
headphones|耳机|ěr jī
loudspeaker|音箱|yīn xiāng
charger|充电器|chōng diàn qì
power bank|充电宝|chōng diàn bǎo
USB stick|U盘|pán
internet|互联网|hù lián wǎng
Wi-Fi|无线网络|wú xiàn wǎng luò
email|电子邮件|diàn zǐ yóu jiàn
selfie|自拍|zì pāi
video game|电子游戏|diàn zǐ yóu xì
game controller|游戏手柄|yóu xì shǒu bǐng
smartwatch|智能手表|zhì néng shǒu biǎo
radio|收音机|shōu yīn jī
QR code|二维码|èr wéi mǎ
password|密码|mì mǎ
emoji|表情符号|biǎo qíng fú hào
app|应用程序|yìng yòng chéng xù
website|网站|wǎng zhàn
calculator|计算器|jì suàn qì
microchip|芯片|xīn piàn
3D printer|3D打印机|dǎ yìn jī
VR headset|VR眼镜|yǎn jìng
projector|投影仪|tóu yǐng yí
electric car|电动汽车|diàn dòng qì chē
vending machine|自动售货机|zì dòng shòu huò jī
cash machine|取款机|qǔ kuǎn jī
escalator|自动扶梯|zì dòng fú tī
walkie-talkie|对讲机|duì jiǎng jī
telephone|电话|diàn huà
video call|视频通话|shì pín tōng huà
screen|屏幕|píng mù
charging cable|数据线|shù jù xiàn
` },
  school: { e: '✏️', name: b('School & office', '学习和办公'), list: `
pencil|铅笔|qiān bǐ
pen|钢笔|gāng bǐ
eraser|橡皮|xiàng pí
ruler|尺子|chǐ zi
scissors|剪刀|jiǎn dāo
glue|胶水|jiāo shuǐ
sticky tape|胶带|jiāo dài
stapler|订书机|dìng shū jī
paper clip|回形针|huí xíng zhēn
notebook|笔记本|bǐ jì běn
book|书|shū
dictionary|字典|zì diǎn
map|地图|dì tú
globe|地球仪|dì qiú yí
blackboard|黑板|hēi bǎn
chalk|粉笔|fěn bǐ
whiteboard|白板|bái bǎn
crayon|蜡笔|là bǐ
paintbrush|画笔|huà bǐ
pencil case|笔袋|bǐ dài
school bag|书包|shū bāo
homework|作业|zuò yè
exam|考试|kǎo shì
calendar|日历|rì lì
envelope|信封|xìn fēng
stamp|邮票|yóu piào
postcard|明信片|míng xìn piàn
letter|信|xìn
newspaper|报纸|bào zhǐ
magazine|杂志|zá zhì
sticky note|便利贴|biàn lì tiē
highlighter|荧光笔|yíng guāng bǐ
folder|文件夹|wén jiàn jiā
compasses (for circles)|圆规|yuán guī
compass|指南针|zhǐ nán zhēn
microscope|显微镜|xiǎn wēi jìng
magnifying glass|放大镜|fàng dà jìng
certificate|证书|zhèng shū
textbook|课本|kè běn
bookmark|书签|shū qiān
diary|日记|rì jì
passport|护照|hù zhào
ticket|票|piào
business card|名片|míng piàn
money|钱|qián
coin|硬币|yìng bì
credit card|信用卡|xìn yòng kǎ
red envelope|红包|hóng bāo
` },
  toy: { e: '🧸', name: b('Toys & fun', '玩具和娱乐'), list: `
teddy bear|泰迪熊|tài dí xióng
doll|洋娃娃|yáng wá wa
ball|球|qiú
balloon|气球|qì qiú
yo-yo|悠悠球|yōu yōu qiú
jigsaw puzzle|拼图|pīn tú
building blocks|积木|jī mù
toy car|玩具车|wán jù chē
spinning top|陀螺|tuó luó
water pistol|水枪|shuǐ qiāng
slide|滑梯|huá tī
swing|秋千|qiū qiān
seesaw|跷跷板|qiāo qiāo bǎn
Rubik's cube|魔方|mó fāng
marbles|弹珠|dàn zhū
bubbles|泡泡|pào pao
sandcastle|沙堡|shā bǎo
rubber duck|橡皮鸭|xiàng pí yā
kaleidoscope|万花筒|wàn huā tǒng
board game|桌游|zhuō yóu
trampoline|蹦床|bèng chuáng
roller coaster|过山车|guò shān chē
Ferris wheel|摩天轮|mó tiān lún
merry-go-round|旋转木马|xuán zhuǎn mù mǎ
bumper cars|碰碰车|pèng pèng chē
puppet|木偶|mù ǒu
slingshot|弹弓|dàn gōng
paper plane|纸飞机|zhǐ fēi jī
origami|折纸|zhé zhǐ
magic trick|魔术|mó shù
snow globe|雪花球|xuě huā qiú
sticker|贴纸|tiē zhǐ
` },
  tool: { e: '🔧', name: b('Tools', '工具'), list: `
hammer|锤子|chuí zi
screwdriver|螺丝刀|luó sī dāo
nail|钉子|dīng zi
screw|螺丝|luó sī
saw|锯子|jù zi
electric drill|电钻|diàn zuàn
spanner|扳手|bān shou
pliers|钳子|qián zi
axe|斧头|fǔ tou
shovel|铁锹|tiě qiāo
rake|耙子|pá zi
tape measure|卷尺|juǎn chǐ
toolbox|工具箱|gōng jù xiāng
paint|油漆|yóu qī
brush|刷子|shuā zi
rope|绳子|shéng zi
chain|链子|liàn zi
magnet|磁铁|cí tiě
needle|针|zhēn
thread|线|xiàn
sewing machine|缝纫机|féng rèn jī
watering can|洒水壶|sǎ shuǐ hú
hosepipe|水管|shuǐ guǎn
wheelbarrow|手推车|shǒu tuī chē
lawn mower|割草机|gē cǎo jī
safety pin|别针|bié zhēn
fishing rod|钓鱼竿|diào yú gān
net|网|wǎng
anchor|锚|máo
hourglass|沙漏|shā lòu
binoculars|双筒望远镜|shuāng tǒng wàng yuǎn jìng
` },
  fantasy: { e: '🐉', name: b('Fantasy & stories', '奇幻和故事'), list: `
dragon|龙|lóng
unicorn|独角兽|dú jiǎo shòu
mermaid|美人鱼|měi rén yú
fairy|仙女|xiān nǚ
wizard|巫师|wū shī
witch|女巫|nǚ wū
ghost|鬼|guǐ
vampire|吸血鬼|xī xuè guǐ
zombie|僵尸|jiāng shī
monster|怪物|guài wù
giant|巨人|jù rén
elf|精灵|jīng líng
genie|灯神|dēng shén
phoenix|凤凰|fèng huáng
superhero|超级英雄|chāo jí yīng xióng
princess|公主|gōng zhǔ
prince|王子|wáng zǐ
knight|骑士|qí shì
pirate|海盗|hǎi dào
ninja|忍者|rěn zhě
samurai|武士|wǔ shì
treasure|宝藏|bǎo zàng
treasure map|藏宝图|cáng bǎo tú
magic wand|魔杖|mó zhàng
crystal ball|水晶球|shuǐ jīng qiú
flying carpet|飞毯|fēi tǎn
magic lamp|神灯|shén dēng
flying broomstick|飞天扫帚|fēi tiān sào zhou
magic potion|魔法药水|mó fǎ yào shuǐ
sword|剑|jiàn
shield|盾牌|dùn pái
bow and arrow|弓箭|gōng jiàn
armour|盔甲|kuī jiǎ
mummy|木乃伊|mù nǎi yī
werewolf|狼人|láng rén
Santa Claus|圣诞老人|shèng dàn lǎo rén
time machine|时光机|shí guāng jī
invisibility cloak|隐身衣|yǐn shēn yī
Nian monster|年兽|nián shòu
Jade Rabbit|玉兔|yù tù
flying horse|飞马|fēi mǎ
skeleton|骷髅|kū lóu
jack-o'-lantern|南瓜灯|nán guā dēng
` },
  party: { e: '🎉', name: b('Parties & holidays', '派对和节日'), list: `
birthday|生日|shēng rì
party|派对|pài duì
wedding|婚礼|hūn lǐ
present|礼物|lǐ wù
Christmas tree|圣诞树|shèng dàn shù
Christmas|圣诞节|shèng dàn jié
Halloween|万圣节|wàn shèng jié
Spring Festival|春节|chūn jié
Mid-Autumn Festival|中秋节|zhōng qiū jié
Dragon Boat Festival|端午节|duān wǔ jié
Valentine's Day|情人节|qíng rén jié
New Year|新年|xīn nián
lantern|灯笼|dēng long
firecracker|鞭炮|biān pào
fireworks|烟花|yān huā
dragon dance|舞龙|wǔ lóng
lion dance|舞狮|wǔ shī
party hat|派对帽|pài duì mào
greeting card|贺卡|hè kǎ
picnic|野餐|yě cān
barbecue|烧烤|shāo kǎo
camping|露营|lù yíng
holiday|假期|jià qī
honeymoon|蜜月|mì yuè
graduation|毕业典礼|bì yè diǎn lǐ
parade|游行|yóu xíng
Easter egg|彩蛋|cǎi dàn
mask|面具|miàn jù
disco|迪斯科|dí sī kē
love letter|情书|qíng shū
selfie stick|自拍杆|zì pāi gān
souvenir|纪念品|jì niàn pǐn
road trip|自驾游|zì jià yóu
suitcase|行李箱|xíng li xiāng
sun cream|防晒霜|fáng shài shuāng
beach umbrella|遮阳伞|zhē yáng sǎn
tent|帐篷|zhàng peng
` },
  health: { e: '🩹', name: b('Health', '健康'), list: `
medicine|药|yào
plaster|创可贴|chuàng kě tiē
bandage|绷带|bēng dài
thermometer|体温计|tǐ wēn jì
injection|打针|dǎ zhēn
crutches|拐杖|guǎi zhàng
toothache|牙疼|yá téng
sneeze|喷嚏|pēn tì
hiccups|打嗝|dǎ gé
vitamin|维生素|wéi shēng sù
stethoscope|听诊器|tīng zhěn qì
x-ray|X光|guāng
glasses case|眼镜盒|yǎn jìng hé
massage|按摩|àn mó
sleep|睡觉|shuì jiào
dream|梦|mèng
` },
};

export const peopleCats = {
  history: { e: '🏛️', name: b('History', '历史人物'), list: `
Confucius|孔子|kǒng zǐ
Laozi|老子|lǎo zǐ
Sun Tzu|孙子|sūn zǐ
Qin Shi Huang (first emperor)|秦始皇|qín shǐ huáng
Wu Zetian (empress)|武则天|wǔ zé tiān
Genghis Khan|成吉思汗|chéng jí sī hán
Napoleon|拿破仑|ná pò lún
Cleopatra|埃及艳后|āi jí yàn hòu
Julius Caesar|凯撒|kǎi sā
Christopher Columbus|哥伦布|gē lún bù
Marco Polo|马可·波罗|mǎ kě bō luó
Zheng He (explorer)|郑和|zhèng hé
Abraham Lincoln|林肯|lín kěn
George Washington|华盛顿|huá shèng dùn
Queen Victoria|维多利亚女王|wéi duō lì yà nǚ wáng
Mahatma Gandhi|甘地|gān dì
Martin Luther King|马丁·路德·金|mǎ dīng lù dé jīn
Nelson Mandela|曼德拉|màn dé lā
Joan of Arc|圣女贞德|shèng nǚ zhēn dé
Alexander the Great|亚历山大大帝|yà lì shān dà dà dì
Zhuge Liang|诸葛亮|zhū gě liàng
Guan Yu|关羽|guān yǔ
Cao Cao|曹操|cáo cāo
Hua Mulan|花木兰|huā mù lán
Yang Guifei|杨贵妃|yáng guì fēi
Neil Armstrong|阿姆斯特朗|ā mǔ sī tè lǎng
Yang Liwei (astronaut)|杨利伟|yáng lì wěi
Tutankhamun|图坦卡蒙|tú tǎn kǎ méng
Mother Teresa|特蕾莎修女|tè lěi shā xiū nǚ
Queen Elizabeth II|伊丽莎白二世|yī lì shā bái èr shì
Judge Bao|包青天|bāo qīng tiān
` },
  science: { e: '🔬', name: b('Science & inventions', '科学和发明'), list: `
Albert Einstein|爱因斯坦|ài yīn sī tǎn
Isaac Newton|牛顿|niú dùn
Marie Curie|居里夫人|jū lǐ fū rén
Charles Darwin|达尔文|dá ěr wén
Thomas Edison|爱迪生|ài dí shēng
Nikola Tesla|特斯拉|tè sī lā
Galileo|伽利略|jiā lì lüè
Stephen Hawking|霍金|huò jīn
Alexander Graham Bell|贝尔|bèi ěr
the Wright brothers|莱特兄弟|lái tè xiōng dì
Steve Jobs|乔布斯|qiáo bù sī
Bill Gates|比尔·盖茨|bǐ ěr gài cí
Elon Musk|马斯克|mǎ sī kè
Tu Youyou|屠呦呦|tú yōu yōu
Yuan Longping|袁隆平|yuán lóng píng
Zhang Heng|张衡|zhāng héng
Archimedes|阿基米德|ā jī mǐ dé
Alan Turing|图灵|tú líng
Florence Nightingale|南丁格尔|nán dīng gé ěr
Hua Tuo (ancient doctor)|华佗|huà tuó
Cai Lun (inventor of paper)|蔡伦|cài lún
Lu Ban (master builder)|鲁班|lǔ bān
` },
  art: { e: '🎨', name: b('Art & books', '艺术和文学'), list: `
Leonardo da Vinci|达·芬奇|dá fēn qí
Vincent van Gogh|梵高|fàn gāo
Pablo Picasso|毕加索|bì jiā suǒ
Michelangelo|米开朗基罗|mǐ kāi lǎng jī luó
Claude Monet|莫奈|mò nài
William Shakespeare|莎士比亚|shā shì bǐ yà
Li Bai (poet)|李白|lǐ bái
Du Fu (poet)|杜甫|dù fǔ
Su Shi (poet)|苏轼|sū shì
Lu Xun|鲁迅|lǔ xùn
J.K. Rowling|罗琳|luó lín
Hans Christian Andersen|安徒生|ān tú shēng
the Brothers Grimm|格林兄弟|gé lín xiōng dì
Mark Twain|马克·吐温|mǎ kè tǔ wēn
Agatha Christie|阿加莎·克里斯蒂|ā jiā shā kè lǐ sī dì
Qi Baishi (painter)|齐白石|qí bái shí
Cao Xueqin|曹雪芹|cáo xuě qín
Wang Xizhi (calligrapher)|王羲之|wáng xī zhī
Jin Yong|金庸|jīn yōng
Walt Disney|华特·迪士尼|huá tè dí shì ní
Hayao Miyazaki|宫崎骏|gōng qí jùn
Mona Lisa|蒙娜丽莎|méng nà lì shā
` },
  music: { e: '🎵', name: b('Music', '音乐人'), list: `
Mozart|莫扎特|mò zhā tè
Beethoven|贝多芬|bèi duō fēn
Bach|巴赫|bā hè
Chopin|肖邦|xiāo bāng
Michael Jackson|迈克尔·杰克逊|mài kè ěr jié kè xùn
Elvis Presley|猫王|māo wáng
the Beatles|披头士|pī tóu shì
Taylor Swift|泰勒·斯威夫特|tài lè sī wēi fū tè
Jay Chou|周杰伦|zhōu jié lún
Teresa Teng|邓丽君|dèng lì jūn
Lang Lang|郎朗|láng lǎng
Faye Wong|王菲|wáng fēi
Jacky Cheung|张学友|zhāng xué yǒu
Adele|阿黛尔|ā dài ěr
Justin Bieber|贾斯汀·比伯|jiǎ sī tīng bǐ bó
BTS|防弹少年团|fáng dàn shào nián tuán
Ed Sheeran|艾德·希兰|ài dé xī lán
Beyoncé|碧昂丝|bì áng sī
G.E.M.|邓紫棋|dèng zǐ qí
Bruno Mars|火星哥|huǒ xīng gē
` },
  film: { e: '🎬', name: b('Film & TV', '影视明星'), list: `
Jackie Chan|成龙|chéng lóng
Bruce Lee|李小龙|lǐ xiǎo lóng
Charlie Chaplin|卓别林|zhuó bié lín
Marilyn Monroe|玛丽莲·梦露|mǎ lì lián mèng lù
Leonardo DiCaprio|莱昂纳多·迪卡普里奥|lái áng nà duō dí kǎ pǔ lǐ ào
Tom Cruise|汤姆·克鲁斯|tāng mǔ kè lǔ sī
Jet Li|李连杰|lǐ lián jié
Stephen Chow|周星驰|zhōu xīng chí
Audrey Hepburn|奥黛丽·赫本|ào dài lì hè běn
Steven Spielberg|斯皮尔伯格|sī pí ěr bó gé
Zhang Ziyi|章子怡|zhāng zǐ yí
Gong Li|巩俐|gǒng lì
Keanu Reeves|基努·里维斯|jī nǔ lǐ wéi sī
Dwayne "The Rock" Johnson|巨石强森|jù shí qiáng sēn
Arnold Schwarzenegger|施瓦辛格|shī wǎ xīn gé
Angelina Jolie|安吉丽娜·朱莉|ān jí lì nà zhū lì
Tom Hanks|汤姆·汉克斯|tāng mǔ hàn kè sī
Will Smith|威尔·史密斯|wēi ěr shǐ mì sī
Johnny Depp|约翰尼·德普|yuē hàn ní dé pǔ
Andy Lau|刘德华|liú dé huá
Tony Leung|梁朝伟|liáng cháo wěi
Mr. Bean|憨豆先生|hān dòu xiān shēng
` },
  sport: { e: '⚽', name: b('Sport', '体育明星'), list: `
Lionel Messi|梅西|méi xī
Cristiano Ronaldo|C罗|luó
Pelé|贝利|bèi lì
Michael Jordan|迈克尔·乔丹|mài kè ěr qiáo dān
LeBron James|勒布朗·詹姆斯|lè bù lǎng zhān mǔ sī
Kobe Bryant|科比|kē bǐ
Yao Ming|姚明|yáo míng
Usain Bolt|博尔特|bó ěr tè
Liu Xiang (hurdler)|刘翔|liú xiáng
Li Na (tennis)|李娜|lǐ nà
Roger Federer|费德勒|fèi dé lè
Serena Williams|小威廉姆斯|xiǎo wēi lián mǔ sī
Muhammad Ali|拳王阿里|quán wáng ā lǐ
Michael Phelps|菲尔普斯|fēi ěr pǔ sī
Tiger Woods|老虎伍兹|lǎo hǔ wǔ zī
Eileen Gu|谷爱凌|gǔ ài líng
Ma Long (table tennis)|马龙|mǎ lóng
Lang Ping (volleyball)|郎平|láng píng
Simone Biles|拜尔斯|bài ěr sī
David Beckham|贝克汉姆|bèi kè hàn mǔ
Neymar|内马尔|nèi mǎ ěr
Stephen Curry|库里|kù lǐ
Novak Djokovic|德约科维奇|dé yuē kē wéi qí
Quan Hongchan (diver)|全红婵|quán hóng chán
` },
  character: { e: '🧸', name: b('Cartoon & story character', '卡通和故事角色'), list: `
Mickey Mouse|米老鼠|mǐ lǎo shǔ
Donald Duck|唐老鸭|táng lǎo yā
Snoopy|史努比|shǐ nǔ bǐ
Hello Kitty|凯蒂猫|kǎi dì māo
Pikachu|皮卡丘|pí kǎ qiū
Doraemon|哆啦A梦|duō lā mèng
SpongeBob|海绵宝宝|hǎi mián bǎo bao
Winnie the Pooh|小熊维尼|xiǎo xióng wéi ní
Peppa Pig|小猪佩奇|xiǎo zhū pèi qí
Harry Potter|哈利·波特|hā lì bō tè
Sherlock Holmes|福尔摩斯|fú ěr mó sī
Sun Wukong (Monkey King)|孙悟空|sūn wù kōng
Zhu Bajie (Pigsy)|猪八戒|zhū bā jiè
Nezha|哪吒|né zhā
Superman|超人|chāo rén
Batman|蝙蝠侠|biān fú xiá
Spider-Man|蜘蛛侠|zhī zhū xiá
Iron Man|钢铁侠|gāng tiě xiá
Wonder Woman|神奇女侠|shén qí nǚ xiá
the Hulk|绿巨人|lǜ jù rén
Captain America|美国队长|měi guó duì zhǎng
Elsa (Frozen)|艾莎|ài shā
Cinderella|灰姑娘|huī gū niang
Snow White|白雪公主|bái xuě gōng zhǔ
Little Red Riding Hood|小红帽|xiǎo hóng mào
Pinocchio|匹诺曹|pǐ nuò cáo
Peter Pan|彼得·潘|bǐ dé pān
Alice in Wonderland|爱丽丝|ài lì sī
Shrek|史莱克|shǐ lái kè
Mario|马里奥|mǎ lǐ ào
Sonic the Hedgehog|索尼克|suǒ ní kè
Tom and Jerry|猫和老鼠|māo hé lǎo shǔ
Garfield|加菲猫|jiā fēi māo
Kung Fu Panda|功夫熊猫|gōng fu xióng māo
Barbie|芭比|bā bǐ
Buzz Lightyear|巴斯光年|bā sī guāng nián
the Minions|小黄人|xiǎo huáng rén
Darth Vader|达斯·维达|dá sī wéi dá
Yoda|尤达大师|yóu dá dà shī
Godzilla|哥斯拉|gē sī lā
King Kong|金刚|jīn gāng
Dracula|德古拉|dé gǔ lā
Robin Hood|罗宾汉|luó bīn hàn
Tintin|丁丁|dīng dīng
Pleasant Goat|喜羊羊|xǐ yáng yáng
Big Big Wolf|灰太狼|huī tài láng
Crayon Shin-chan|蜡笔小新|là bǐ xiǎo xīn
Detective Conan|柯南|kē nán
Ultraman|奥特曼|ào tè màn
Totoro|龙猫|lóng māo
Stitch|史迪奇|shǐ dí qí
Bugs Bunny|兔八哥|tù bā gē
Popeye|大力水手|dà lì shuǐ shǒu
Tarzan|泰山|tài shān
James Bond|詹姆斯·邦德|zhān mǔ sī bāng dé
Lin Daiyu|林黛玉|lín dài yù
Wu Song (tiger fighter)|武松|wǔ sōng
Chang'e (moon goddess)|嫦娥|cháng é
Pangu|盘古|pán gǔ
Hou Yi (archer)|后羿|hòu yì
` },
};

function parse(cats) {
  const out = [];
  for (const [cat, c] of Object.entries(cats)) {
    for (const line of c.list.trim().split('\n')) {
      const [en, zh, py] = line.split('|').map((s) => s.trim());
      out.push({ c: cat, en, zh, py });
    }
  }
  return out;
}

const strip = (cats) => Object.fromEntries(Object.entries(cats).map(([k, c]) => [k, { e: c.e, name: c.name }]));

export const words = parse(wordCats);
export const people = parse(peopleCats);
export const cats = { ...strip(wordCats), ...Object.fromEntries(Object.entries(strip(peopleCats)).map(([k, c]) => ['p_' + k, c])) };
people.forEach((p) => { p.c = 'p_' + p.c; });

export const lines = {
  yourWord: b('Your secret word', '你的秘密词'),
  yourPerson: b('Your secret person', '你的秘密人物'),
  yourNumber: b('Your secret number', '你的秘密数字'),
  hiddenHelp: b('Everyone else can see it. Ask yes or no questions to find out what it is.', '其他人都能看到。问"是不是"的问题来猜出它。'),
  keepHelp: b('Only you can see this. When it is your turn, the others ask you yes or no questions.', '只有你能看到。轮到你时，其他人会问你"是不是"的问题。'),
  hotHelp: b('Answer only yes or no. Do not say the word!', '只能回答"是"或"不是"。别说出答案！'),
  category: b('Category', '类别'),
  between: b('Between {a} and {b}', '在{a}到{b}之间'),
  theirs: b("Everyone else's secrets", '其他人的秘密'),
  wasWord: b('It was', '答案是'),
};

export const ui = {
  k_mode: b('Guess what?', '猜什么？'),
  k_words: b('Words', '词语'),
  k_numbers: b('Numbers', '数字'),
  k_people: b('People', '人物'),
  k_see: b('Who sees your secret?', '谁能看到你的秘密？'),
  k_seeOthers: b('Everyone but you', '除了你以外的人'),
  k_seeMe: b('Only you', '只有你自己'),
  n_see: b('Everyone but you: you ask questions to guess your own secret. Only you: you answer, and the others ask questions to guess yours.', '除了你以外的人：你提问来猜自己的秘密。只有你自己：你来回答，其他人提问猜你的秘密。'),
  k_range: b('Number range', '数字范围'),
  n_range: b('Only used for Numbers.', '只在"数字"模式中使用。'),
  k_r20: b('1–20', '1–20'),
  k_r100: b('1–100', '1–100'),
  k_r1000: b('1–1000', '1–1000'),
  k_nobodyGot: b('Nobody got it', '没人猜到'),
  k_hint: b('Show the category', '显示类别'),
  n_turnTime: b('Everyone but you: time for each question. Only you: time for each hot seat.', '除了你以外的人：每个问题的时间。只有你自己：每个人被提问的时间。'),
  k_turnTime: b('Turn timer', '每轮计时'),
  k_round: b('Round {n}', '第{n}轮'),
  k_asking: b('Asking now', '正在提问'),
  k_yourTurn: b('Your turn! Ask one yes or no question.', '轮到你了！问一个"是不是"的问题。'),
  k_next: b('Next player', '下一位'),
  k_gotIt: b('I guessed it!', '我猜对了！'),
  k_sure: b('Did the others say you are right?', '其他人确认你猜对了吗？'),
  k_yesRight: b('Yes, I got it', '是的，猜对了'),
  k_cancel: b('Cancel', '取消'),
  k_giveUp: b('Give up', '放弃'),
  k_hotSeat: b('In the hot seat', '正在被提问'),
  k_askThem: b('Ask {name} yes or no questions to guess their secret.', '向{name}问"是不是"的问题，猜出他们的秘密。'),
  k_youHot: b('You are in the hot seat! Answer yes or no.', '轮到你被提问了！回答"是"或"不是"。'),
  k_whoGot: b('Someone guessed it! Who?', '有人猜对了！是谁？'),
  k_nobody: b('Nobody got it. Show it', '没人猜到，公布答案'),
  k_peek: b('Tap to peek', '点击偷看'),
  k_yourSecret: b('Your secret (for your turn)', '你的秘密（轮到你时用）'),
  k_guessedBy: b('Guessed by {name}', '{name}猜对了'),
  k_gotPlace: b('Got it! #{n}', '猜对了！第{n}名'),
  k_gaveUp: b('Gave up', '放弃了'),
  k_notYet: b('Still guessing', '还在猜'),
  k_endRound: b('End the round (host)', '结束本轮（房主）'),
  k_nextRound: b('New secrets!', '换新秘密！'),
  k_roundOver: b('Round over', '本轮结束'),
  k_allSecrets: b('All the secrets', '所有秘密'),
  k_noOneLeft: b('Everyone is done!', '大家都猜完了！'),
};

export const game = {
  name: b('Secret Sticker', '神秘贴纸'),
  short: b('Everyone gets a secret word, number or famous person. Ask yes or no questions to work out the secrets.', '每人拿到一个秘密词、数字或名人。问"是不是"的问题来猜出秘密。'),
  rules: [
    b('Pick Words, Numbers or People. Everyone gets their own secret on their phone.', '选择词语、数字或人物。每个人的手机上都有自己的秘密。'),
    b('Everyone but you: your phone hides your secret but shows everyone else\'s. Take turns asking ONE yes or no question about your own secret, like "Am I an animal?"', '除了你以外的人：你的手机藏起你的秘密，但能看到别人的。轮流问一个关于自己秘密的"是不是"问题，比如"我是动物吗？"'),
    b('Only you: you see your own secret. When you are in the hot seat, everyone else asks you yes or no questions until someone guesses it.', '只有你自己：你看得到自己的秘密。轮到你被提问时，其他人问你"是不是"的问题，直到有人猜中。'),
    b('Numbers: ask things like "Is it bigger than 50?" or "Is it even?"', '数字：可以问"比50大吗？"或"是双数吗？"'),
    b('Answer only yes or no, out loud. The phone keeps track of turns and points.', '只能大声回答"是"或"不是"。手机负责记录轮次和分数。'),
  ],
  win: b('Guess a secret: +1 point. In "Everyone but you", the first to guess their own secret gets +1 more. Play as many rounds as you like.', '猜中一个秘密+1分。在"除了你以外的人"模式中，第一个猜中自己秘密的人再+1分。想玩几轮就玩几轮。'),
  tips: [
    b('Start wide: "Is it alive?", "Is it bigger than a phone?", "Is it a real person?"', '先问大范围："是活的吗？""比手机大吗？""是真实的人吗？"'),
    b('Each card shows the secret in English and Chinese, so mixed groups can play together.', '每张卡片都同时显示英文和中文，中外朋友可以一起玩。'),
    b('Works for 2 people or a whole café full.', '两个人能玩，一整个咖啡馆的人也能玩。'),
  ],
};
