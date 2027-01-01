// story.js：故事模式。劇本、對話框、章節流程、面具取得
/* 順序是倒著走的：現在 → 十七歲 → 十六歲 → 更早。每一座鐘都停在三點五十分 */
const WHO = {
  me: ['子棋', 'me'], n: ['', 0], xie: ['謝經理', 'xie'], xuan: ['芷瑄', 'xuan'], wen: ['躲雨的人', 'wen'], x: ['？', 0], sh: ['影子', 'o'], late: ['最後下班的人', 'o'],
  biao: ['小吉', 'b'], H: ['房東 陳先生', 'H'], W: ['房東太太', 'W'], bc: ['校園廣播', 0], Z: ['冠誠', 'Z'], T: ['黃老師', 'T'], gd: ['翁瑋軍', 'd'], mom: ['媽媽', 'mom'], gran: ['阿嬤', 'gran'], uncle: ['大伯', 'v'], A: ['爸爸', 'A'],
};
const MASKTXT = [
  ['喜', '從小練到大的笑，去到哪裡都戴著。', '「攻」加上不同方向，會打出不同的連段／被攻擊時按「閃」就能躲開'],
  ['怒', '其實一直都在，只是他從來沒有拿出來過。', '按住「變」往下推，就能換成怒／按住「攻」不放可以蓄力'],
  ['哀', '那年沒有哭出來的，晚了十三年才到。', '按住「變」往左推，就能換成哀／站得遠也打得到'],
  ['樂', '小時候明明有過，後來就忘記了。', '按住「變」往上推，就能換成樂／飛起來以後還可以一直打'],
];
const byAtk = m => g => g.m === m && !g.tr && !g.tech, byDrv = m => g => g.m === m && g.tr && !g.tech; // 教學認招：戴著某張面具打一下／換成某張面具的派生
/* 連段教學：k 按鍵、need [招式名, 亮到第幾格]、m 開始時戴哪張、own 學完送的技能 */
const LESSON = {
  four: { n: '原地連段', h: '手先離開方向，只按「攻」就好', d: '先不要推方向，連按四下「攻」', m: 0, k: ['攻', '攻', '攻', '攻'], need: [['刺拳', 1], ['直拳', 2], ['鉤拳', 3], ['笑門踢', 4]] },
  cfin: { n: '用「技」收尾', fin: '笑個不停', d: '先打三下，再按「技」。打越多下才按，出來的招越強', h: '打到第三下再按「技」，太早按只會出小招', m: 0, k: ['攻', '攻', '攻', '技'], need: [['刺拳', 1], ['直拳', 2], ['鉤拳', 3], ['笑個不停', 4]] },
  lift: { n: '把人打上天', h: '先往上推住不放，再按「攻」', d: '搖桿往上推住，一直按「攻」，飛起來以後也繼續按', dk: '按住上，一直按「攻」，飛起來以後也繼續按', m: 0, k: ['↑攻', '↑攻', '↑攻', '攻'], need: [['挑肘', 1], ['頂膝', 2], ['沖天踢', 3], [/^空|落日|追打/, 4]] },
  tech: { n: '打飛再追擊', h: '往敵人那邊推住不放，再按「攻」', d: '往敵人的方向推住，按三下「攻」，把人打飛以後再按一下', m: 0, face: 1, k: ['→攻', '→攻', '→攻', '攻'], need: [['墊步肘', 1], ['三連直拳', 2], ['推心掌', 3], ['追打', 4]] },
  rise: { n: '中途換方向', d: '先往前打兩下，第三下改成往上推', m: 0, face: 1, own: ['jm0'], k: ['→攻', '→攻', '↑攻'], need: [['墊步肘', 1], ['三連直拳', 2], ['沖天踢', 3]] },
  laugh: { n: '拉過來甩出去', h: '往敵人的反方向推住不放，再按「攻」', d: '往敵人的反方向推住，一直按「攻」', m: 0, face: 1, own: ['jm1'], k: ['←攻', '←攻', '←攻'], need: [['回身肘', 1], ['勾到身邊', 2], ['甩到身後', 3]] },
  charge: { n: '蓄力', h: '戴著怒，按住「攻」不要放', d: '不推方向，按住「攻」不要放，等身上亮到第二段再放開', m: 1, k: ['按住攻', '放開'], need: [[/^怒拳・(二|滿)/, 2]] },
  ward: { n: '打破護盾', d: '他頭上浮著哪張面具，就換成那一張來打', m: 0, ward: 1, k: ['變↓', '攻', '攻'], need: [] },
  turn: { n: '換面派生', h: '先打一下，拳頭打中的時候按住「變」往下推', d: '第二拳打中的時候，按住「變」往下推', dk: '第二拳打中的時候，按住 {M} 再按下', m: 0, own: ['ax'], k: ['攻', '攻', '變↓'], need: [[byAtk(0), 1], [byAtk(0), 2], [byDrv(1), 3]] },
  turn2: { n: '方向決定派生', h: '先往上推著打一下，再按住「變」往下推', d: '最後一下改成往上打，再換成怒，接出來的招就不一樣', m: 0, own: ['ax'], k: ['↑攻', '變↓'], need: [[/挑肘|頂膝|沖天踢/, 1], ['火冒三丈', 2]] },
  relay: { n: '接力', fin: '擊落', d: '怒打不上去，所以先用喜往上打三下，人飛起來再換成怒', h: '人還在空中的時候就要換成怒', m: 0, own: ['ax'], k: ['↑攻', '↑攻', '↑攻', '變↓'], need: [[/挑肘|頂膝/, 1], [/頂膝|沖天踢/, 2], ['沖天踢', 3], ['擊落', 4]] },
  chain: { n: '複合情緒：苦笑', fin: '苦笑', neu: 1, d: '兩張面具都打過人，再按「技」，兩種情緒就會混在一起', h: '換成哀之後要先打一下，再按「技」', m: 0, own: ['jx', 'sx'], k: ['攻', '攻', '變←', '攻', '技'], need: [[byAtk(0), 1], [byAtk(0), 2], [byDrv(2), 3], [byAtk(2), 4], ['苦笑', 5]] },
  four4: { n: '五味雜陳', fin: '五味雜陳', neu: 1, d: '每換一張就打一下，四張都打過，最後按「技」', h: '每次換面之後都要打一下，情緒也要全滿', m: 0, own: ['ax', 'sx', 'lx'], k: ['攻', '變↓', '攻', '變←', '攻', '變↑', '攻', '技'], need: [[byAtk(0), 1], [byDrv(1), 2], [byAtk(1), 3], [byDrv(2), 4], [byAtk(2), 5], [byDrv(3), 6], [byAtk(3), 7], ['五味雜陳', 8]] },
  sky: { n: '換樂上天', h: '先打一下，打中的時候按住「變」往上推', d: '換成樂會跟著一起飛起來，到了空中再繼續打', m: 0, own: ['lx'], k: ['攻', '攻', '變↑', '攻', '攻'], need: [[byAtk(0), 1], [byAtk(0), 2], [byDrv(3), 3], [byAtk(3), 4], [byAtk(3), 5]] },
};
const CHAP = [
  { n: '序章', t: '沒有意見', stage: 2, x: 180, own: [], bare: 1, dry: 1, steps: [
    ['npc', 'xie', 'xie', 292, 200, { pose: 'n_arms' }], ['npc', 'xuan', 'xuan', 962, 190, { pose: 'n_cup' }],
    ['say', [['n', '會開完了，人都走光，只剩冷氣還在吹。'], ['xie', '子棋，你先留一下。'], ['xie', '剛剛那兩個案子，我問你覺得哪個好，你怎麼說的？'], ['me', '都可以。'], ['xie', '對，都可以。上禮拜是都可以，上個月也是都可以。'], ['xie', '我不是在考你，我就是想聽聽看你怎麼想。'], ['me', '……那我回去再整理一份給您。'], ['xie', '不是，你看，又來了。'], ['xie', '我現在是在唸你欸，你好歹也給我一點反應。'], ['xie', '算了，都這麼晚了，你早點回去吧。'], ['n', '子棋說了一聲「經理辛苦了」，跟平常一樣。']]],
    ['bye', 'xie'], ['go', 916, '去茶水間裝水'],
    ['say', [['xuan', '你還沒走喔。'], ['me', '快了。'], ['xuan', '我媽昨天晚上又送急診了。'], ['me', '喔……這樣啊。'], ['xuan', '我一個人在外面坐到三點多，也不知道要打給誰。後來想說，你應該還沒睡。'], ['me', '我有看到妳傳的訊息。'], ['xuan', '嗯，你回我「早點休息」。'], ['me', '……我是想說，妳隔天還要上班。'], ['xuan', '林子棋，我們認識十三年了欸。'], ['xuan', '我又沒有要你幫我想辦法。你就……陪我難過一下，這樣也好啊。'], ['n', '他知道這時候應該講點什麼。心裡想了好幾句，每一句都覺得不對。'], ['xuan', '算了，沒事啦。反正你一直都是這樣。'], ['n', '她把杯子沖乾淨，倒扣在架子上，就先走了。']]],
    ['bye', 'xuan'], ['go', 1230, '去搭電梯'], ['dark', .34], ['sfx', 'lamp'],
    ['say', [['n', '走廊的感應燈，從遠的那頭一盞一盞暗過來。'], ['me', '……還有人在嗎？'], ['sh', '你覺得呢？'], ['sh', '你覺得哪個好？你怎麼都不講話？'], ['n', '那些影子越靠越近。子棋這才發現，自己竟然在笑。']]],
    ['give', 0], ['ck'], ['learn', 'four'], ['ck'], ['wave', 'no'], ['ck'], ['learn', 'cfin'], ['ck'], ['learn', 'lift'], ['ck'], ['wave', 'non'], ['ck'], ['learn', 'tech'], ['ck'], ['wave', 'oonn'],
    ['ck'], ['elite', 'late'], ['say', [['late', '大家都走了，你怎麼還在？'], ['me', '不好意思，我就快好了。'], ['late', '又在不好意思。你到底是做錯了什麼？']]], ['until', 0],
    ['say', [['n', '影子散開來，公文掉了一地。每一張的意見欄都是空白的。'], ['n', '最底下的簽名，全部都是林子棋。']]],
    ['go', 1532, '搭電梯離開'], ['say', [['n', '電梯裡一顆按鈕都沒有。子棋還是照習慣，站到最裡面的角落。'], ['x', '沒關係，不急。'], ['x', '看你想要先去哪裡，都可以。']]], ['rain', 1], ['say', [['n', '門關上以後，外面下起了雨。']]], ['end'] ] },

  { n: '第一章', t: '押金', stage: 0, x: 90, own: [0], steps: [
    ['say', [['n', '電梯門一打開，外面竟然是騎樓，雨下得正大。'], ['me', '這條街……我以前住這裡。'], ['n', '十七歲那年的九月，他拖著行李箱搬過來。輪子壞了一顆，一路上喀啦喀啦地響。']]],
    ['ck'], ['tip', '撿到的碎片可以在「選單→技能樹」學招式。第一輪學不完，先挑喜歡的'], ['go', 330, '沿著騎樓往前走'], ['learn', 'rise'], ['ck'], ['wave', 'nn'], ['tip', '快要被打到的瞬間按「閃」，時間會慢下來，這時按「攻」可以反擊'], ['wave', 'nfn'], ['go', 560, '繼續往前走'], ['npc', 'wen', 'wen', 782, 188, { pose: 'n_std' }], ['go', 742, '鐘錶行前面有人在躲雨'],
    ['say', [['wen', '沒關係，你站進來一點，那邊會被雨潑到。'], ['me', '謝謝。您在等人喔？'], ['wen', '對啊。他有時候很早就來了，有時候人都到門口了，又自己走掉。'], ['wen', '你沒有帶傘啊？'], ['me', '沒關係，淋一下不會怎樣。'], ['wen', '這樣啊。那如果一到十分，十分是最不舒服，你覺得自己現在大概幾分？'], ['me', '……零分吧。'], ['wen', '好，零分。'], ['n', '她身後就是那間鐘錶行。鐵門沒有拉到底，看得到裡面的鐘，全部停在三點五十分。']]],
    ['ck'], ['go', 860, '往前走'], ['wave', 'usn'], ['ck'], ['learn', 'laugh'], ['ck'], ['wave', 'rmf'], ['ck'], ['go', 1000, '巷口有人在等'], ['elite', 'biao'], ['say', [['biao', '弟弟，這個月的錢咧？'], ['me', '我上次有講過，領薪水那天就會給。'], ['biao', '講話很有禮貌嘛。'], ['biao', '啊你是在笑什麼？我現在是在跟你收錢欸。']]], ['until', 0],
    ['say', [['n', '房租一個月六千五，超商一小時九十五塊，大夜班多十塊。這些數字，他到現在都還記得。']]],
    ['ck'], ['npc', 'H', 'H', 1292, 188, { pose: 'n_arms', dir: -1 }], ['npc', 'W', 'W', 1326, 200, { pose: 'n_std', dir: -1 }], ['go', 1220, '回到租屋處樓下'], ['say', [['W', '才十七歲，就自己一個人住外面喔？你爸媽咧？'], ['me', '他們……比較忙。'], ['H', '當初就講好住半年，你才住四個月，押金是不能退的。'], ['me', '可是我一個月前就有跟您說了……'], ['W', '唉唷，老公你看，他還在笑。'], ['n', '子棋並不想笑，可是臉上的笑就是放不下來。'], ['n', '房東把鐵門拉下來，兩個人有說有笑地上樓了。']]], ['bye', 'H'], ['bye', 'W'], ['wait', 40], ['say', [['n', '子棋聽到很輕的一聲「喀」。臉上那張笑著的面具，裂開了。']]],
    ['give', 1], ['ck'], ['learn', 'charge'], ['ck'], ['learn', 'turn'], ['ck'], ['learn', 'ward'], ['ck'], ['wave', 'nf!n2'], ['ck'], ['go', 1290, '去把押金要回來'], ['boss', 'HW'], ['say', [['H', '你怎麼還在啊？'], ['me', '我的押金。'], ['H', '不然你去告啊。']]],
    ['until', .55], ['say', [['W', '你叫你家大人來跟我講啦，跟小孩子講不清楚。'], ['me', '那是我上了四個月大夜班，才存下來的。'], ['me', '還我。']]], ['ck2'], ['until', 0],
    ['say', [['H', '……好啦好啦，還你就還你，兇什麼兇。'], ['n', '信封裡少了兩千塊。他當下沒有說出來，過了十二年都還記得。']]],
    ['npc', 'wen', 'wen', 1430, 180, { fade: 1 }], ['go', 1385, '她還在'], ['say', [['wen', '那現在呢，大概幾分？'], ['me', '……三分吧。手一直在抖。'], ['wen', '剛生完氣都會這樣，等一下就好了，沒事的。'], ['me', '我很久沒有生氣了。'], ['wen', '感覺怎麼樣？'], ['me', '有點累。……可是，好像也沒有我想的那麼糟。'], ['wen', '那今天要先到這裡，還是再走一下？'], ['me', '那……再走一下好了。']]], ['end'] ] },

  { n: '第二章', t: '失物招領', stage: 1, x: 80, own: [0, 1], steps: [
    ['say', [['n', '學校的圍牆好像變矮了，書包倒是一樣重。'], ['bc', '二年四班林子棋同學，二年四班林子棋同學，請到教務處領回失物。'], ['me', '這麼晚了，怎麼還有人在廣播。']]],
    ['ck'], ['go', 300, '穿過走廊'], ['learn', 'turn2'], ['ck'], ['learn', 'relay'], ['ck'], ['wave', 'c2k'], ['go', 420, '走廊上有一張桌子'], ['say', [['n', '他的桌子被搬到走廊上，桌面用立可白寫滿了字。'], ['n', '不知道是誰拿了一本課本蓋在上面，剛好把那些字全部遮住。'], ['me', '……反正也擦不掉，蓋著就好了。']]], ['wave', 'k2cd'], ['wave', 'j!c2k1'],
    ['ck'], ['go', 700, '往福利社走'], ['boss', 'Z'], ['say', [['Z', '欸，林子棋，你在笑什麼？'], ['me', '我沒有在笑。'], ['Z', '上次那桶水倒在你身上，你也是在笑。很噁心欸。'], ['Z', '你哭一下是會怎樣？我們在賭你會不會哭，都賭一個學期了。']]], ['until', .5], ['say', [['Z', '幹嘛啦，不過是開個玩笑而已。'], ['me', '哪裡好笑？你講給我聽聽看。']]], ['until', 0],
    ['say', [['Z', '……你不爽幹嘛不早講。'], ['me', '我有講啊。'], ['me', '你們說我講話的樣子很好笑，還學給全班看。']]],
    ['npc', 'wen', 'wen', 958, 184, { fade: 1 }], ['go', 912, '保健室的燈亮著'], ['say', [['me', '您怎麼也在這裡？'], ['wen', '我一直都在附近啊。你慢慢走，我在後面跟著。'], ['wen', '剛剛那張桌子，課本是誰蓋的？'], ['me', '應該是我自己吧。'], ['wen', '你記得是你自己蓋的嗎？'], ['n', '子棋想了一下。那本課本包著淡紫色的書套，裡面的筆記也不是他的字。'], ['me', '……那不是我的課本。我那時候怎麼會沒發現。'], ['wen', '沒關係，先記著，之後再想。']]],
    ['bye', 'wen'], ['ck'], ['go', 1080, '去教務處'], ['wave', '!d2k1j'], ['ck'], ['elite', 'guard', 'c'], ['say', [['gd', '走廊上不要逗留。你幾班幾號？'], ['me', '是他們先動手的。'], ['gd', '我沒看到啊。'], ['gd', '我沒有看到，就沒辦法登記。']]], ['until', 0],
    ['ck'], ['npc', 'T', 'T', 1304, 190, { pose: 'n_std', dir: -1 }], ['go', 1236, '操場有人在等你'], ['say', [['T', '林子棋，怎麼又是你。'], ['T', '冠誠說你們只是在玩。你每次也都笑笑的，老師哪裡知道你不喜歡？'], ['me', '我在聯絡簿上寫了三次。'], ['T', '老師有看到。可是事情鬧大了，對你自己也不好，對不對？'], ['T', '來，跟冠誠握個手，這件事就這樣算了，好不好？'], ['n', '黃老師沒有等他回答，就轉身走了。']]], ['bye', 'T'], ['wait', 40], ['say', [['n', '司令台旁邊有個失物招領箱，最上面放著一把紫色的傘。'], ['n', '高二有一天，放學的時候下大雨，這把傘就掛在他的桌子旁邊。吊牌上寫著「不用還」。'], ['n', '他不知道是誰給的，不敢打開，就這樣抱著傘走回家。臉上全都是水，他一直以為那都是雨。']]],
    ['give', 2], ['ck'], ['learn', 'chain'], ['ck'], ['wave', 'n3c!k3'], ['ck'], ['go', 1310, '把話跟老師講完'], ['boss', 'T'], ['say', [['T', '還有什麼事嗎？'], ['me', '我剛剛沒有說好。']]],
    ['until', .55], ['say', [['T', '你看，你現在不是好好的嗎？'], ['me', '……我沒有好好的。']]], ['ck2'], ['until', 0],
    ['say', [['T', '……老師那時候，也很怕惹上麻煩。'], ['me', '我知道。'], ['me', '可是我那時候才十六歲。']]],
    ['npc', 'wen', 'wen', 1452, 182, { fade: 1 }], ['go', 1408, '她在司令台旁邊'], ['say', [['wen', '那現在呢，大概幾分？'], ['me', '六分。怎麼會越來越高啊？'], ['wen', '因為你開始有感覺了。'], ['wen', '下一個地方會比較難。今天不想去的話，也可以不去。'], ['me', '沒關係。'], ['me', '那邊的鑰匙我還有。']]], ['end'] ] },

  { n: '第三章', t: '四樓', stage: 3, x: 60, own: [0, 1, 2], steps: [
    ['say', [['n', '家在四樓，沒有電梯。樓梯踩到哪一階會響，他到現在都還記得。'], ['me', '小時候只要聽他上樓的腳步聲，就知道那天能不能走出房間。']]],
    ['ck'], ['go', 250, '回家'], ['wave', 'vn'], ['go', 440, '小聲一點，開門進去'], ['npc', 'mom', 'mom', 1000, 176, { pose: 'n_std' }], ['say', [['l', '唉唷，子棋回來啦。怎麼瘦成這樣，臉還這麼臭？'], ['l', '你也要體諒一下你爸，他賺錢很辛苦的。']]], ['wave', 'l1vl3'], ['wave', '!v3lr2'],
    ['ck'], ['go', 950, '廚房有聲音'], ['say', [['mom', '子棋？回來怎麼也不出個聲。'], ['mom', '你爸在客廳。學校的事，今天先不要跟他講。'], ['me', '那什麼時候可以講？'], ['mom', '……等他心情好一點。'], ['n', '這句話，子棋從國小等到高中，後來他就搬出去了。'], ['n', '桌上擺著三副碗筷。其中一個碗是新的，花色跟另外兩個不一樣。']]],
    ['bye', 'mom'], ['elite', 'uncle', 'l'], ['say', [['uncle', '都是一家人，計較那麼多做什麼？你爸也是為你好。'], ['me', '大伯，那天你也在。'], ['uncle', '小孩子不懂事，不要亂講話。'], ['me', '我沒有亂講。那時候，你把電視轉大聲了。']]], ['until', 0],
    ['ck'], ['go', 1240, '往走廊走'], ['wave', 'v2!l3j'], ['go', 1440, '你的房間'], ['say', [['n', '房間比印象中小很多。天花板上，還貼著那些會發光的星星。'], ['n', '床底下有個餅乾盒，裡面收著一支用日曆紙摺的風車。']]],
    ['npc', 'gran', 'gran', 1500, 186, { fade: 1 }], ['wait', 40], ['say', [['gran', '子棋仔，你躲在這裡做什麼？'], ['gran', '走，頂樓風比較大，阿嬤帶你去玩風車。'], ['n', '那天沒有下雨。他在頂樓跑了好幾圈，笑到肚子痛。'], ['n', '沒有人叫他小聲一點。'], ['me', '……我都忘記，有過這件事了。'], ['gran', '憨孫，收得那麼好，收到連自己都找不到。']]],
    ['give', 3], ['bye', 'gran'], ['ck'], ['learn', 'sky'], ['ck'], ['learn', 'four4'], ['ck'], ['wave', 'v4l!v4o'], ['wave', '!l1j4!v3m'],
    ['ck'], ['go', 640, '客廳的電視還開著'], ['boss', 'A'], ['say', [['A', '你看看現在幾點了？'], ['n', '爸爸一站起來，整個客廳都暗了。在子棋的印象裡，他一直都是這麼高。'], ['A', '我在跟你講話，你那是什麼臉？'], ['me', '沒有啊。'], ['A', '還敢頂嘴。我數到三。']]],
    ['until', .67], ['do', () => { const e = foes.find(f => f.ty === 'A'); if (e) { e.sc = 1.38; e.ph3 = 1; } addNpc('mom', 'mom', 900, 174, { fade: 1 }); }], ['say', [['mom', '子棋，你跟爸爸說聲對不起就好了。'], ['me', '媽，我那時候才八歲。'], ['me', '我連自己做錯了什麼都不知道。'], ['mom', '忍一下就過去了。媽媽也都是這樣忍過來的。']]], ['ck2'], ['nag', 1],
    ['until', .34], ['nag', 0], ['do', () => { const e = foes.find(f => f.ty === 'A'); if (e) { e.sc = 1.04; e.ph3 = 2; } }], ['say', [['A', '我把你養到這麼大——'], ['me', '對啊。'], ['me', '我已經長大了。'], ['n', '子棋這時候才發現，爸爸的個子只到他的眉毛。']]], ['ck2'], ['until', 0],
    ['npc', 'dad', 'A', 505, 146, { fade: 1, pose: 'n_sit', dir: 1, sc: 1 }], ['go', 580, '他坐在沙發上'], ['say', [['A', '……電鍋裡有飯。'], ['n', '爸爸沒有道歉。那句話子棋等了二十年，今天也沒有等到。'], ['me', '我不餓。'], ['me', '我也沒有在等你講那句話了。']]],
    ['go', 400, '離開'], ['say', [['mom', '外面還在下雨。'], ['me', '我知道。'], ['me', '我有帶傘。']]], ['quiet'], ['black', [['n', '他打開門，外面卻不是樓梯間。'], ['n', '有人伸出手，把一台白色的小機器關掉。'], ['n', '雨聲停了。'], ['x', '時間差不多了，今天先到這裡。'], ['x', '子棋，你知道自己現在是什麼表情嗎？']]], ['end'] ] },
  { n: '終章', t: '五十分鐘', stage: 4, x: 742, own: [0, 1, 2, 3], bare: 1, quiet: 1, steps: [
    ['npc', 'dr', 'wen', 806, 188, { pose: 'n_std' }],
    ['say', [['n', '少了雨聲，房間裡突然變得好安靜。'], ['n', '兩張椅子，一盒衛生紙，一台白噪音機。牆上的鐘指著三點五十分。'], ['dr', '還好嗎？'], ['me', '……嗯。'], ['dr', '你剛剛講了很多。'], ['me', '我以為外面在下雨。'], ['dr', '是那台機器。你第一次來的時候說，有雨聲比較好講話。'], ['me', '第一次？'], ['dr', '今天是第十二次了。前面十一次，我問你最近怎麼樣，你都說「還好」。'], ['n', '子棋想起騎樓底下那個在等人的女人。她說，那個人有時候都到門口了，又自己走掉。'], ['me', '原來您在等的人，是我喔。'], ['dr', '對啊。你前三次都走到門口就回去了，第四次才進來。'], ['me', '溫醫師，已經三點五十了。'], ['dr', '後面沒有人，你可以再坐一下。']]],
    ['say', [['n', '牆上掛著四張面具。他一直以為，那是診所的裝飾品。'], ['dr', '那是你做的。那時候你說講不出來，我們就先動手做東西。'], ['dr', '四張都在這裡了。中間還空著一個位置，你記得是要放什麼的嗎？'], ['me', '……不記得。']]],
    ['go', 894, '看看中間的位置'], ['bye', 'dr'],
    ['say', [['n', '那裡掛著一面鏡子。鏡子裡的他，臉上什麼表情都沒有。'], ['n', '子棋沒有動。鏡子裡的那個人，卻先動了。']]], ['wet', 1], ['dark', .3], ['sfx', 'thunder'], ['wear'], ['ck'],
    ['boss', 'M'], ['say', [['M', '都可以。'], ['me', '你每次都這樣講。'], ['M', '這樣比較快啊，別人就不會一直問下去。'], ['n', '那是他自己的聲音，聽起來卻像在念別人的事。']]], ['rift', 0],
    ['until', .75], ['say', [['n', '他笑了，嘴角抬到剛剛好的高度。子棋以前常常對著鏡子練這個。'], ['M', '你看，很好用吧。'], ['me', '嗯，我知道。很多時候都是靠你撐過去的。'], ['M', '那你幹嘛還要換？'], ['me', '我沒有要換掉你。只是一直都靠你一個人，太累了。']]], ['rift', 1], ['ck2'],
    ['until', .5], ['say', [['n', '他握著拳頭，握到手在抖。'], ['M', '生氣沒有用啊，爸只會更大聲。'], ['me', '對，那時候是沒有用。'], ['me', '可是你又沒有做錯什麼。你只是，還太小了。']]], ['rift', 2], ['ck2'],
    ['until', .25], ['wet', 0], ['say', [['n', '他的臉濕了。'], ['n', '子棋抬頭看了一下，天花板是乾的。'], ['M', '……哭的話，他們就贏了。'], ['me', '已經沒有人在跟你比了。'], ['me', '他們早就畢業了。']]], ['rift', 3], ['ck2'],
    ['until', .08], ['say', [['n', '最後一張面具，從他臉上掉了下來。'], ['M', '沒有了。……那我現在，要用哪一張？'], ['me', '不用選。'], ['me', '全部一起來，也沒關係。']]], ['rift', 4], ['ck2'],
    ['until', .06], ['do', () => { const e = foes[0], x = e ? e.x : 800; rfEnd(x); foes = []; addNpc('him', 'M', clamp(x, 560, 1100), 196, { dir: p.x > x ? 1 : -1 }); sfx('perfect'); }], ['dark', 0],
    ['say', [['M', '阿嬤的風車，後來被丟掉了。'], ['me', '沒有，我有收起來。'], ['me', '就在床底下，我剛剛才看到。'], ['n', '他愣了一下，笑了出來。聲音很小，還有點破音。'], ['M', '你不會討厭我嗎？'], ['me', '不會啊。那幾年都是你在撐。'], ['M', '那我現在要去哪裡？'], ['me', '哪裡都不用去。你先坐下來，休息一下。']]],
    ['mus', 'after'], ['bye', 'him'], ['go', 700, '回到椅子那邊'], ['look', 2], ['npc', 'him', 'M', 662, 145, { fade: 1, pose: 'n_sit', dir: 1 }], ['npc', 'dr', 'wen', 772, 188, { fade: 1 }], ['do', () => { ST.gold = .001; sfx('learn'); }], ['wait', 70],
    ['say', [['n', '他在沙發上坐下來，整個人往後一靠。'], ['n', '子棋這才想到，自己來了十二次，每次都只坐椅子的前面一點點。'], ['n', '牆上那四張面具，裂開的地方多了一條金色的線。'], ['me', '那裡本來就裂掉了嗎？'], ['dr', '一直都有啊，你今天才看到。'], ['dr', '那現在呢，大概幾分？'], ['me', '七分。'], ['me', '滿不舒服的。可是我大概知道是哪裡不舒服。'], ['dr', '那你知道自己現在是什麼表情嗎？'], ['me', '應該……很醜吧。'], ['dr', '鼻子紅紅的。'], ['dr', '下禮拜一樣這個時間？'], ['me', '好。'], ['me', '……可以早一個小時嗎？我那天下午想請假，要去一個地方。'], ['dr', '可以啊。'], ['n', '這是他第一次，自己開口說要改時間。']]],
    ['go', 440, '離開之前，拿走你的傘'], ['say', [['n', '傘桶裡只剩下一把紫色的傘，吊牌上的字已經快看不清楚了。'], ['n', '子棋把號碼牌還給櫃台，拿了傘，推開門。']]],
    ['scene', 5, 110, '三天後', '星期一'], ['npc', 'xie', 'xie', 214, 196, { pose: 'n_arms' }], ['npc', 'xuan', 'xuan', 962, 190, { pose: 'n_cup' }], ['go', 160, '會議室'],
    ['say', [['xie', '一樣是兩個案子。先講好，不要再跟我說都可以。'], ['me', '我選 B。'], ['xie', '……為什麼？'], ['me', 'A 比較保險，可是做出來應該沒有人會用。我上個月就這樣覺得了。'], ['xie', '那你上個月怎麼不講？'], ['n', '平常這時候，他會先說不好意思。'], ['me', '您上個月問我的時候，人已經在收電腦了。'], ['xie', '……'], ['xie', '好，那 B 的時程你排，禮拜三給我。'], ['me', '禮拜四可以嗎？禮拜三排不完。'], ['n', '謝經理看了他一眼，說好，把白板上的 A 擦掉。'], ['n', '那天的會，只開了七分鐘就散了。']]],
    ['bye', 'xie'], ['go', 916, '去茶水間'],
    ['say', [['xuan', '早。'], ['me', '芷瑄，妳媽媽還好嗎？'], ['xuan', '……怎麼突然問這個？'], ['me', '那天我就想問了，結果只回妳一句早點休息。'], ['xuan', '禮拜五開刀。醫生說還好有早點發現。'], ['xuan', '他叫我不用太擔心，可是我還是很怕。'], ['me', '嗯。我那天聽到也很怕。'], ['me', '可是我不知道要講什麼，就什麼都沒講。對不起。'], ['n', '芷瑄抬起頭看他，看了好一陣子。'], ['xuan', '林子棋，你的臉……'], ['me', '很奇怪嗎？'], ['xuan', '沒有啦，就是沒看過。']]],
    ['say', [['me', '禮拜五我請假了，我去陪妳等。'], ['me', '我也幫不上什麼忙，就是坐在旁邊而已。'], ['xuan', '……好。'], ['me', '還有一件事。高二的時候，有人在我桌子旁邊掛了一把紫色的傘。'], ['xuan', '你每天都淋雨回家，我看了很煩。'], ['me', '吊牌上寫不用還。'], ['xuan', '沒寫的話，你一定整個學期都在想怎麼還。'], ['me', '那桌上那本課本咧？'], ['xuan', '那些字醜死了，我不想看。'], ['n', '十三年了。他一直以為，那時候沒有人看到。'], ['me', '謝謝妳。'], ['xuan', '也太慢了吧。'], ['n', '她在笑，眼睛紅紅的。子棋也是。']]],
    ['go', 1532, '下班'], ['black', [['n', '那天下班的時候，沒有下雨。'], ['n', '他還是把傘帶在身上。'], ['n', '電梯裡有按鈕。他按了一樓。']]],
    ['scene', 4, 742, '一樓到了', '診所'], ['npc', 'him', 'M', 662, 145, { pose: 'n_sit', dir: 1 }], ['npc', 'dr', 'wen', 806, 188, { pose: 'n_std' }],
    ['say', [['me', '……溫醫師？我今天沒有掛號耶。'], ['dr', '想不到吧，是看醫生遊戲。'], ['me', '……'], ['me', '所以我一路打過來，都是在看診？'], ['dr', '對啊，剛好五十分鐘。'], ['M', '我也是剛剛才知道。'], ['dr', '健保卡記得拿。'], ['me', '……好。'], ['n', '牆上那四張面具，看起來都在憋笑。']]], ['end'] ] },
];
WHO.l = ['親戚', 'l']; WHO.dr = ['溫醫師', 'wen']; WHO.M = ['他', 'M'];
const stDry = () => ST.on && !!(ST.mute || CHAP[ST.ch].quiet && !ST.wet || CHAP[ST.ch].dry && !ST.rn);
const ambLv = () => vol.amb * (stDry() ? 0 : INDOOR && !ST.wet ? .3 : 1);

/* ───────── 流程 ───────── */
const ST = { on: false, ch: 0, i: 0, own: [1, 1, 1, 1], talk: null, card: null, ck: null, dark: 0, goal: null, tip: null, tipT: 0, fx: undefined, nag: 0, wait: 0, max: 0, seen: 0, sw: null };
try { ST.max = Math.min(CHAP.length - 1, +localStorage.getItem('pe-story') || 0); } catch (e) {}
const ownM = m => !ST.on || !!ST.own[m], stBusy = () => !!(ST.talk || ST.card);
function goStory(ch, ck) {
  INF = null; $('boon').hidden = true;
  audio(); lcT = 0; demo = null; onDemo(); releaseAll(); $('title').hidden = true; $('end').hidden = true; panel(false); $('chap').hidden = true; $('dlg').hidden = true; ST.mute = 0; document.body.classList.add('play'); document.body.classList.remove('train', 'talk', 'blk');
  gR = ck ? ck.gr || 0 : 0; if (!ck) gGot = 0;
  { const f = ck ? SC.fall + 1 : 0, h = SC.hurt; SC = ck && ck.sc ? cpSc(ck.sc) : newSc(); SC.fall = f; if (f) SC.hurt = Math.max(h, 4); }
  const C = CHAP[ch], k = ck || { i: 0, own: [0, 1, 2, 3].map(m => C.own.includes(m)), bare: !!C.bare, x: C.x, dark: 0, m: 0, npcs: [] };
  useStage(C.stage); scene = 'battle'; p = null; npcs = []; setup('battle'); rfSet(k.rf ?? -1); if (ch === CHAP.length - 1) rfPrep(); Object.assign(ST, { on: true, ch, i: k.i, own: k.own.slice(), talk: null, card: null, dark: k.dark, goal: null, tip: null, tipT: 0, fx: undefined, nag: k.nag || 0, wait: 0, ck: k, sw: null, until: null, gold: 0, wet: k.wet || 0, rn: 0, ls: null, mus: undefined, wb: -99 });
  p.m = k.m; p.pm = [0, 1, 2, 3].find(m => m !== p.m && ST.own[m]) ?? p.m; p.bare = k.bare; p.x = k.x; p.z = 212; p.cur = P[p.bare ? 'bare' : 'idle' + p.m].slice(); cam = clamp(p.x - W / 2, 0, WORLD - W); for (const n of k.npcs) addNpc(...n); if (k.foes) { k.foes.forEach(q => { stSpawn(q.ty, q.ek); const e = foes[foes.length - 1]; e.max = q.max; e.hp = e.lag = q.hp; e.sc = q.sc; e.ph3 = q.ph3; e.rage = q.rage; e.need = q.need; e.x = clamp(p.x + 150, 40, WORLD - 40); }); }
  own2ui(); if (ck) { ST.card = null; } else ST.card = { k: 'chap', a: C.n, b: C.t, t: 0 }; setAmb();
}
const own2ui = () => { document.body.classList.toggle('learn', !!(ST.on && ST.ls)); document.body.classList.toggle('m1', ST.on && ST.own.filter(Boolean).length < 2); document.body.classList.toggle('bare', !!(ST.on && p && p.bare)); };
function setAmb() { if (MX) { const q = MX.amb.gain, t = AC.currentTime; q.cancelScheduledValues(t); q.setTargetAtTime(ambLv(), t, ambLv() ? .6 : .02); } }
const stFace = x => { p.dir = x >= p.x ? 1 : -1; };
function stSpawn(ty, ek) { // 從畫面外進場
  const side = p.x > WORLD - 340 || (p.x > 340 && p.dir < 0) ? -1 : 1, x = clamp(side > 0 ? cam + W + 26 : cam - 26, 24, WORLD - 24); if (ek) addElite(ek, x, 214); else addFoe(x, 212, ty); const e = foes[foes.length - 1]; e.ek = ek; if (!ek) { if (ty === 'H') { e.nm = '房東 陳先生'; e.nagL = 0; } if (ty === 'W') { e.nm = '房東太太'; e.x -= 34 * side; e.z = 226; e.nagL = ['你爸媽咧', '押金不退', '規矩就是這樣', '有沒有在聽']; } if (ty === 'T') e.nm = '導師 黃錦溪'; if (ty === 'A') e.nm = '父親'; if (ty === 'M') e.need = 0; } e.cool = 100; return e; }
function calm() { // 打到一半要講話：兩邊都收手
  RF.cl = [];
  p.mv = null; p.chg = false; if (p.st !== 'free') p.st = 'free'; p.vx = 0; p.run = 0; p.y = Math.min(p.y, 40); shots = shots.filter(s => 0); bots = []; marks = []; queue = []; slowT = 0; p.inv = Math.max(p.inv, 40); for (const e of foes) { if (e.st === 'dead') continue; e.st = 'idle'; e.t = 0; e.y = 0; e.vx = e.vy = 0; e.cool = 80; e.stop = 0; e.mis = null; e.pull = null; e.at = ''; e.cur[12] = 0; }
}
function stTick() {
  rfTick(); updNpcs(); foes.forEach(eliteFx); if (ST.talk) { p.z += (Math.min(p.z, 198) - p.z) * .14; for (const e of foes) e.z += (Math.min(e.z, e.ty === 'W' ? 200 : 194) - e.z) * .14; } if (ST.tipT > 0) ST.tipT--; if (ST.talk || ST.card || scene !== 'battle') return; const C = CHAP[ST.ch], s = C.steps[ST.i]; if (!s) return; const next = () => { ST.i++; ST.sw = null; }, init = ST.sw !== ST.i; ST.sw = ST.i;
  if (ST.nag && T % 210 === 0) { const n = npcs.find(q => q.ty === 'mom'), L = ['忍一下', '不要回嘴', '他今天比較累']; if (n) { bots.push({ k: 'nag', s: L[T / 210 % 3], x: n.x, y: 40, z: n.z, vx: Math.sign(p.x - n.x) * 2.1, vy: 0, vz: clamp((p.z - n.z) / 90, -.5, .5), t: -60, dir: 1 }); } }
  switch (s[0]) {
    case 'npc': npcs = npcs.filter(n => n.id !== s[1]); addNpc(...s.slice(1)); return next();
    case 'bye': npcs.forEach(n => { if (n.id === s[1]) n.bye = 1; }); return next();
    case 'dark': ST.dark = s[1]; return next();
    case 'sfx': sfx(s[1]); return next();
    case 'do': s[1](); return next();
    case 'wet': ST.wet = s[1]; setAmb(); return next();
    case 'need': if (s[1]) p.hp = Math.min(100, p.hp + 30); foes.forEach(e => { if (e.ty === 'M') { e.need = s[1]; e.cool = 50; } }); return next();
    case 'rift': { const e = foes.find(q => q.ty === 'M'); if (init) { ST.wait = 0; calm(); rfGo(s[1], e ? e.x : p.x); if (e) { e.need = s[1] > 3 ? -1 : s[1]; if (s[1] > 3) { e.max = HP2; e.ph3 = 0; } } if (s[1]) p.hp = Math.min(100, p.hp + (s[1] > 3 ? 50 : 30)); } // 場地碎掉，換一種情緒
      ST.wait++; p.inv = Math.max(p.inv, 20); if (e) { e.cool = 60; e.inv = 6; e.big = s[1] ? 70 : 240; e.rise = 1; e.y = Math.sin(Math.min(1, ST.wait / RT.end) * Math.PI) * 30; e.vy = 0; if (s[1] > 3) e.hp = e.lag = Math.max(1, HP2 * clamp((ST.wait - RT.crack) / 70, 0, 1)); } if (ST.wait >= RT.end) { if (e) { e.y = 0; e.rise = 0; } next(); } return; }
    case 'look': p.bare = s[1]; own2ui(); return next();
    case 'wear': p.bare = false; own2ui(); changeMask(0, false); p.pm = 1; return next();
    case 'scene': useStage(s[1]); foes = []; npcs = []; fx = []; setupProps(); p.x = s[2]; p.dir = 1; p.run = 0; cam = 0; ST.card = { k: 'chap', a: s[3], b: s[4], t: 0 }; return next();
    case 'nag': ST.nag = s[1]; return next();
    case 'tip': if (SC.fall < (s[2] || 0)) return next(); ST.tip = s[1]; ST.tipT = 620; return next(); // s[2]：倒下這麼多次以後才提示
    case 'mus': ST.mus = s[1]; return next();
    case 'rain': ST.rn = s[1]; setAmb(); return next();
    case 'learn': return lesson(s[1], init, next);
    case 'quiet': ST.mute = 1; setAmb(); return next();
    case 'wait': if (init) ST.wait = s[1]; if (--ST.wait <= 0) next(); return;
    case 'ck': case 'ck2': ST.dl = 0; ST.ck = { sc: cpSc(SC), gr: gR, i: ST.i + 1, own: ST.own.slice(), bare: p.bare, x: p.x, dark: ST.dark, m: p.m, nag: ST.nag, npcs: npcs.filter(n => !n.bye).map(n => [n.id, n.ty, n.x, n.z, { dir: n.dir, pose: n.pose, sc: n.sc }]), rf: RF.m, foes: s[0] === 'ck2' ? foes.filter(e => e.boss && e.hp > 0).map(e => ({ ty: e.ty, ek: e.ek, hp: e.hp, max: e.max, sc: e.sc, ph3: e.ph3, rage: e.rage, need: e.need })) : null, wet: ST.wet }; return next();
    case 'go': if (init) { ST.goal = [s[1], s[2]]; ST.gd = Math.sign(s[1] - p.x) || 1; } if (p.y <= 0 && !p.mv && ((p.x - s[1]) * ST.gd >= 0 || Math.abs(p.x - s[1]) < 12)) { ST.goal = null; next(); } return;
    case 'wave': if (init) { sfx('wave'); p.hp = Math.min(100, p.hp + (opt.easy ? 25 : 12)); parseWave(s[1]).forEach((w, i) => { addFoe(clamp(i % 2 && cam > 60 || cam > WORLD - W - 60 ? cam - 28 - i * 14 : cam + W + 28 + i * 14, 20, WORLD - 20), rnd(184, 246), w.ty); setEm(foes[foes.length - 1], w); }); foes.forEach(e => { if (e.ty === 'l') e.nagL = ['都是一家人', '他也是為你好', '不要想太多', '你要懂事']; }); return; } if (!foes.length && ++ST.wait > 34) { ST.wait = 0; gain(1); next(); } return;
    case 'elite': ST.tipT = 0; p.hp = Math.min(100, p.hp + 28); { const e = stSpawn('', s[1]); if (e.ty === 'v') e.nagL = ['都是一家人', '他也是為你好', '小孩子不懂', '不要亂講']; if (s[2]) [...s[2]].forEach(ty => stSpawn(ty)); } sfx('wave'); ST.wait = 0; ST.hold = 46; return next();
    case 'boss': p.hp = Math.min(100, p.hp + 45); ST.tipT = 0; [...s[1]].forEach(ty => stSpawn(ty)); sfx('wave'); ST.hold = 46; return next();
    case 'until': { const B = foes.filter(e => e.boss || e.elite); if (s[1]) { if (init) B.forEach(e => e.floor = Math.round(e.max * Math.max(.02, s[1] - .08))); const h = B.reduce((a, e) => a + Math.max(0, e.hp), 0), m = B.reduce((a, e) => a + e.max, 0); if (h <= m * s[1] && !p.held && p.stop <= 0) { B.forEach(e => e.floor = 0); calm(); next(); } } else if (!foes.length) { if (++ST.wait > 40) { ST.wait = 0; ST.nag = 0; next(); } } return; }
    case 'say': if (ST.hold > 0) { ST.hold--; for (const e of foes) { e.cool = 60; e.x += (clamp(p.x + (e.x > p.x ? 1 : -1) * (e.ty === 'W' ? 122 : 88), 30, WORLD - 30) - e.x) * .08; } return; } calm(); ST.talk = { L: s[1], i: 0, n: 0 }; openTalk(); return;
    case 'black': ST.talk = { L: s[1], i: 0, n: 0, black: 1 }; openTalk(); return;
    case 'give': calm(); ST.own[s[1]] = true; if (s[1]) giftSk(XN[s[1]]); gainSh(4); p.bare = false; ST.card = { k: 'mask', m: s[1], t: 0 }; own2ui(); sfx('charge', 3); return;
    case 'end': stEnd(true); return next();
  }
}
/* ───────── 連段教學 ───────── */
function lesson(id, init, next) {
  const L = LESSON[id]; if (init) { ST.ls = { L, on: 0, ok: 0, log: [], q: !/按住/.test(L.k.join('')), fifo: [], idle: 0, bad: 0, n: 0 }; ST.tipT = 0; sfx('ui'); p.hp = Math.min(100, p.hp + 20); addFoe(clamp(p.x + (p.x > WORLD - 340 ? -96 : 96), 30, WORLD - 30), p.z, 'n'); const e = foes[foes.length - 1]; e.tame = 1; e.floor = 30; if (L.ward !== undefined) { putWard(e, L.ward, 6, 1); ST.wb = -99; } if (ST.own[L.m] && p.m !== L.m) { changeMask(L.m, false); if (L.m === 0) p.pm = [1, 2, 3].find(m => ST.own[m]) ?? 0; } (L.own || []).forEach(k => { if (own.has(k)) return; giftSk(k); }); own2ui(); }
  const S = ST.ls; for (const e of foes) if (e.tame) { e.cool = 99; if (e.hp < e.max * .5 && !S.ok) e.hp = e.lag = e.max; } p.mp = 100;
  if (!S.ok && !foes.some(e => e.tame && e.hp > 0 && e.st !== 'dead')) { addFoe(clamp(p.x + (p.x > WORLD - 340 ? -96 : 96), 30, WORLD - 30), p.z, 'n'); const e = foes[foes.length - 1]; e.tame = 1; e.floor = 30; if (L.ward !== undefined) putWard(e, L.ward, 6, 1); }
  if (S.q && !S.ok) { if (buf.J) buf.J.t = T; if (buf.M) buf.M.t = T; if (!buf.J && !buf.M && S.fifo.length) { const [k, q] = S.fifo.shift(); q.t = T; buf[k] = q; } }
  if (held.J || held.X || held.M) S.in = T;
  { const g = S.log[S.log.length - 1]; if (g && g !== S.lg && !S.ok) { S.lg = g; const w = L.need[0], a = w && (typeof w[0] === 'function' ? w[0](g) : w[0].test ? w[0].test(g.n) : w[0] === g.n);
    if (L.fin && g.tech && g.n !== L.fin) { S.log = []; S.fifo = []; buf.J = buf.M = null; S.bd = 0; S.on = 0; S.rv = 1; S.bad = T; } // 收尾出錯招：這一輪結束，剩下排隊的按鍵不要了
    else if (a && S.bd >= 1 && S.li > 20 && p.m === L.m) { S.log = [g]; S.bd = 0; } S.li = 0; } } // 停一下再從第一招打起：算新的一輪
  if (p.m === L.m) S.rv = 0; if (S.bd >= 2 && T - (S.in || 0) > 30 && S.fifo.length) { S.fifo = []; buf.J = buf.M = null; }
  if (p.mv && S.idle) S.li = S.idle; if (p.mv) S.idle = 0; else if (++S.idle < 100 && p.link > 0) p.link = Math.max(p.link, 3); // 按慢一點也接得上
  if (!S.ok && (S.idle > 130 || S.bd >= 2 && S.idle > 24 || S.rv && S.idle > 0) && p.m !== L.m && L.ward === undefined && ST.own[L.m]) { changeMask(L.m, false); S.log = []; S.n = 0; S.bd = 0; S.fifo = []; S.idle = 0; S.rv = 0; S.bad = T; } // 沒接成就換回原本的面具，重來一次
  { const e = foes.find(q => q.tame && q.hp > 0), dx = e ? e.x - p.x : 0, far = Math.abs(dx) - 30; if (e && p.mv && !p.mv.tr && p.y <= 0 && !p.hit && p.t < 9 && far > 0 && far < 130) { p.x += Math.sign(dx) * Math.min(far / 2.5, 9); p.z += clamp(e.z - p.z, -4, 4); } } // 站太遠會自己往前踏一步
  { const e = foes.find(q => q.tame && q.hp > 0); p.run = 0; if (e && !p.mv && p.y <= 0 && e.y <= 4 && Math.abs(e.z - p.z) < 24) { const d = p.x - e.x, s = d < 0 ? -1 : d > 0 ? 1 : -p.dir; if (Math.abs(d) < 26) p.x = clamp(p.x + s * Math.min(3, 26 - Math.abs(d)), 20, WORLD - 20); } // 一直推著方向也不會走過頭
    if (e && L.fin === '擊落' && !S.ok) { if (e.y > 10 && e.vy < -.35) e.vy = -.35; if (e.st === 'down' && e.t > 6) { e.st = 'idle'; e.t = 0; e.y = 0; } } } // 教接力時讓他慢慢掉，來得及換面
  if (!S.ok && L.ward !== undefined) { const e = foes.find(q => q.tame); S.on = p.m === L.ward ? e && e.wh < 4 ? 2 : 1 : 0; if (ST.wb > 0) { S.ok = 1; sfx('learn'); } }
  else if (!S.ok) { let c = 0, i = 0, bad = 0; for (const g of S.log) { const w = L.need[i]; if (w && (typeof w[0] === 'function' ? w[0](g) : w[0].test ? w[0].test(g.n) : w[0] === g.n)) { c = L.need[i++][1]; bad = 0; } else { bad++; if (L.need[0][0] === g.n) { i = 1; c = L.need[0][1]; } } } S.bd = bad; if (S.lb !== S.lg) { S.lb = S.lg; S.bad = bad >= 2 && L.h ? T : S.bad; } S.on = c; if (i >= L.need.length || L.fin && S.log.some(g => g.n === L.fin)) { S.ok = 1; sfx('learn'); } }
  else if (S.ok === 1 || ++S.ok > 70) { if (S.ok === 1) { S.ok = 2; return; } endLesson(next); }
}
function endLesson(next) { for (const e of foes) if (e.tame) { e.tame = 0; e.floor = 0; e.wh = 0; e.hp = Math.min(e.hp, 40); e.cool = 70; } ST.ls = null; own2ui(); next(); } // 練完那個影子才開始還手，直接接下一波
$('lskip').onclick = () => { if (ST.ls && !stBusy()) { sfx('ui'); endLesson(() => { ST.i++; ST.sw = null; }); } };
function lessonHud(por) {
  const S = ST.ls, L = S.L, touch = document.body.classList.contains('touch'), KN = { 攻: keyN('J'), 技: keyN('X'), 按住攻: '按住 ' + keyN('J') }, y = por ? 44 : 40; hText(S.ok ? '學會了：' + L.n : L.n, W / 2, y, S.ok ? '#ffd76a' : '#e9dfc4', .5);
  const ks = L.k.map(k => { if (L.face && p.dir < 0) k = k.replace(/[→←]/, c => c === '→' ? '←' : '→'); return touch ? k : KN[k] || k.replace('變', '按住 ' + keyN('M') + ' ').replace('攻', ' ' + keyN('J')).replace('技', ' ' + keyN('X')); }), wd = ks.map(k => pixText(k, 12, '#ffffff', '#0a0e12', false, CUBIC, 400).width + 6), gap = 4, tot = wd.reduce((a, b) => a + b + gap, -gap); const cut = tot > W - 8 ? Math.ceil(ks.length / 2) : ks.length, rowX = (a, b) => Math.round(W / 2 - wd.slice(a, b).reduce((s, w) => s + w + gap, -gap) / 2), dy = cut < ks.length ? 21 : 0; let x = rowX(0, cut);
  ks.forEach((k, i) => { if (i === cut) x = rowX(cut, ks.length); const Y = y + (i >= cut ? 21 : 0); const lit = S.ok || i < S.on, now = !lit && i === S.on, w = wd[i], c = lit ? EMO[p.m].c : now && T % 40 < 24 ? '#f2f5f2' : '#6b7a82'; hr(x - 1, Y + 17, w + 2, 19, '#0a0e12'); hr(x, Y + 18, w, 17, c); hr(x + 1, Y + 19, w - 2, 15, lit ? EMO[p.m].d : '#141b1f'); hText(k, x + w / 2, Y + 19, lit || now ? '#ffffff' : '#a9b2b3', .5); x += w + gap; });
  if (!S.ok) { const hint = L.h && S.bad && T - S.bad < 200; wrapT(hint ? L.h : !touch && L.dk ? keyT(tr(L.dk)) : L.d, W - 20).forEach((q, i) => hText(q, W / 2, y + 40 + dy + i * 15, hint ? '#ffd76a' : '#ffffff', .5)); }
}
/* ───────── 對話 ───────── */
const portC = {};
function portrait(w) {
  const ty = WHO[w][1]; if (!ty) return null; const k = ty === 'me' ? 'me' + (p.bare ? 'b' + +p.bare : p.m) : ty; if (portC[k]) return portC[k]; const J = ty === 'me' ? drawRig(P.bare.slice(), { m: p.m, bare: p.bare, sash: ['#1b212b', '#1b212b', '#2d3542'], ground: true }) : ty === 'M' ? drawRig(P.bare.slice(), { ...bareO(), ground: true }) : drawRig(P.n_std.slice(), { shadow: 1, npc: !!HANDC[ty], ty, sc: 1, ground: true, ec: TYPES[ty] ? TYPES[ty].ec : 0xffe8f0f4 });
  const c = mkC(44, 40), g = c.getContext('2d'); g.drawImage(rigC, Math.round(OX + J.head[0]) - 21, Math.round(OY - J.head[1]) - 22, 44, 40, 0, 0, 44, 40); return portC[k] = c;
}
function openTalk() { releaseAll(); document.body.classList.add('talk'); document.body.classList.toggle('blk', !!ST.talk.black); $('dlg').hidden = false; $('dg').innerHTML = ''; lineTalk(); }
function lineTalk() {
  const K = ST.talk, [w, s_] = K.L[K.i], s = tr(s_), q = portrait(w), d = $('dlg'); K.n = 0; K.s = [...s]; d.className = q ? (w === 'me' ? 'me' : 'ot') : w === 'n' ? 'na' : 'np'; $('dp').hidden = !q; if (q) { const g = $('dp').getContext('2d'); g.clearRect(0, 0, 44, 40); g.drawImage(q, 0, 0); }
  $('dn').textContent = WHO[w][0]; $('dn').hidden = !WHO[w][0]; $('dt').textContent = ''; $('dg').textContent = s; const n = npcs.find(q => q.ty === WHO[w][1] && !q.bye) || foes.find(q => q.ty === WHO[w][1]); if (n) { ST.fx = (p.x + n.x) / 2; stFace(n.x); if (n.id && npcs.includes(n) && n.pose !== 'n_sit') n.dir = p.x >= n.x ? 1 : -1; }
}
function stAdvance() {
  if (ST.card) { if (ST.card.t > (ST.card.k === 'mask' ? 50 : 24)) ST.card.out = 1; return; } const K = ST.talk; if (!K) return; if (K.n < K.s.length) { K.n = K.s.length; return; } sfx('step'); if (++K.i >= K.L.length) closeTalk(); else lineTalk();
}
function closeTalk() { ST.talk = null; ST.fx = undefined; $('dlg').hidden = true; document.body.classList.remove('talk', 'blk'); ST.i++; ST.sw = null; releaseAll(); for (const k in buf) buf[k] = null; }
function stUI() { // 每個畫面更新一次：逐字顯示
  const K = ST.talk; if (K && !paused) { if (K.n < K.s.length) K.n = Math.min(K.s.length, K.n + (isEN ? 1.9 : 1) * (/[，。？！…—,.?!]/.test(K.s[Math.floor(K.n)] || '') ? .16 : .55)); const v = K.s.slice(0, Math.floor(K.n)).join(''); if ($('dt')._v !== v) { $('dt')._v = v; $('dt').textContent = v; } tog($('dlg'), 'rdy', K.n >= K.s.length); }
  const c = ST.card; if (c && !paused) { c.t++; if (c.k === 'chap' && c.t > 170) c.out = 1; if (c.out) { c.o = (c.o || 0) + 1; if (c.o > 20) { const m = c.k === 'mask' ? c.m : -1; ST.card = null; if (m >= 0) { ST.i++; ST.sw = null; if (p.m !== m || !ST.gaveOne) changeMask(m, false); p.pm = [0, 1, 2, 3].filter(q => q !== m && ST.own[q]).pop() ?? m; p.mp = 100; ST.gaveOne = 1; } releaseAll(); } } }
}
/* 畫在 HUD 畫布上：目標、提示、章名、取得面具 */
function stHud() {
  if (!ST.on) return; const por = W < 340;
  if (!ST.card && !ST.talk) {
    if (ST.goal) { const X = ST.goal[0] - cam, d = X > p.x - cam ? 1 : -1; hText(ST.goal[1], W / 2, por ? 44 : 40, '#e9dfc4', .5); if (X < 20 || X > W - 20) { const a = d > 0 ? W - 16 : 15, o = Math.abs(Math.sin(T * .08)) * 4 * d; for (let i = 0; i < 8; i++) { hr(a + o - i * d - 1, 206 - i - 1, 3, i * 2 + 3, '#0a0e12'); } for (let i = 0; i < 7; i++) hr(a + o - i * d - d, 206 - i, 1, i * 2 + 1, '#e9dfc4'); } else { const y = 142 + Math.sin(T * .1) * 2; for (let i = 0; i < 5; i++) { hr(X - 5 + i, y + i - 1, 11 - i * 2, 3, '#0a0e12'); } for (let i = 0; i < 4; i++) hr(X - 3 + i, y + i, 7 - i * 2, 1, '#e9dfc4'); } }
    if (ST.ls) lessonHud(por); else if (ST.tipT > 0 && ST.tip) { hx.globalAlpha = Math.min(1, ST.tipT / 30, (620 - ST.tipT) / 20 + .05); const L = wrapT(ST.tip, por ? W - 20 : W * .44); L.forEach((q, i) => hText(q, !por && document.body.classList.contains('touch') ? W * .4 : W / 2, (por ? 64 : 58) + i * 15, '#ffffff', .5)); hx.globalAlpha = 1; }
  }
  const c = ST.card; if (!c) return; const a = Math.min(1, c.k === 'mask' ? c.t / 16 : 1) * (c.out ? 1 - (c.o || 0) / 20 : 1); hx.globalAlpha = a * (c.k === 'mask' ? .9 : 1); hr(0, 0, W, VH, '#0b0f12'); hx.globalAlpha = a;
  if (c.k === 'chap') { const k = Math.min(1, c.t / 40); hx.globalAlpha = a * k; hText(c.a, W / 2, 96, '#a9b2b3', .5); const t = pixText(c.b, isEN ? 28 : 40, '#e9dfc4', ''); hx.drawImage(t, Math.round(W / 2 - t.width / 2), 114); hr(W / 2 - 14 * k, 172, 28 * k, 1, '#b5402d'); }
  else { const E = EMO[c.m], M = MASKTXT[c.m], k = Math.min(1, c.t / 26), s = 2 + (1 - k) ** 2 * 3, w = 32 * s, h = 36 * s, x0 = W / 2, y0 = 82; for (let i = 0; i < 26; i++) { const g = i * 2.4 + c.t * .008, r0 = 44 + (i % 5) * 7 + Math.sin(c.t * .05 + i) * 5, l = 6 + (i * 7) % 14; for (let q = 0; q < l; q += 2) hr(x0 + Math.cos(g) * (r0 + q) * k, y0 + Math.sin(g) * (r0 + q) * k, 2, 2, q < l / 3 ? E.l : q < l * .7 ? E.c : E.d); } hx.imageSmoothingEnabled = false; hx.drawImage(NOH[c.m], Math.round(x0 - w / 2), Math.round(y0 - h / 2), Math.round(w), Math.round(h)); if (c.t > 26) { const t = pixText(M[0], 40, E.c, ''); hx.drawImage(t, Math.round(x0 - t.width / 2), 134); wrapT(M[1], W - 20).forEach((q, i) => hText(q, x0, (isEN ? 183 : 188) + i * 13, '#e9dfc4', .5)); } if (c.t > 46) { const L = tr(M[2]).split('／').flatMap(q => wrapT(q, W - 20)); L.forEach((q, i) => hText(q, x0, 212 + i * 14, '#a9b2b3', .5)); } }
  hx.globalAlpha = 1;
}
/* 章節結束／倒下 */
function stEnd(win) {
  sfx(win ? 'win' : 'lose'); const C = CHAP[ST.ch], last = ST.ch >= CHAP.length - 1; if (win) { scene = 'win'; gainSh(8); if (last) { GOLD = 1; try { localStorage.setItem('pe-gold', 1); } catch (e) {} useMasks(mset); } if (!last) ST.max = Math.max(ST.max, ST.ch + 1); try { localStorage.setItem('pe-story', ST.max); } catch (e) {} }
  setTimeout(() => { if (!ST.on) return; ST.mute = 0; setAmb(); brush($('endT'), win ? (last ? '謝謝你陪他走到這裡' : C.n + '　' + C.t) : '面具碎了', 26, innerWidth < 480 || innerHeight < 480 ? 1.34 : 2); $('endD').textContent = win ? (last ? '故事到這裡結束。四張面具都還在，首頁多了一個無限模式，想他的時候可以回來。' : '你陪他走過去了') : '沒關係，從剛剛那裡再走一次就好'; $('again').textContent = win ? (last ? '回到標題' : '下一章') : '再走一次'; $('endS').innerHTML = win ? [['最高連擊', stat.best], ['碎片', '+' + gGot]].map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join('') : ''; $('endM').innerHTML = ''; scEnd(win); treeTxt(); $('end').hidden = false; }, win ? 700 : 1300);
}
function stAgain() { if (scene === 'over') return goStory(ST.ch, ST.ck); if (ST.ch >= CHAP.length - 1) return toTitle(); goStory(ST.ch + 1); }
function toTitle() { INF = null; $('boon').hidden = true; infBtn(); ST.on = false; ST.talk = ST.card = ST.ls = null; npcs = []; own2ui(); document.body.classList.remove('play', 'train', 'talk', 'blk'); $('dlg').hidden = true; $('end').hidden = true; panel(false); useStage(0); scene = 'title'; p = null; setup('title'); p.x = 560; p.z = 188; cam = p.x - W / 2; $('title').hidden = false; titleTxt(); setAmb(); }
function stLeave() { ST.on = false; ST.talk = ST.card = null; ST.dark = 0; ST.mute = 0; ST.fx = undefined; npcs = []; ST.ls = null; $('dlg').hidden = true; document.body.classList.remove('talk', 'blk', 'm1', 'bare', 'learn'); }
function titleTxt() { $('bStory').textContent = ST.max ? `繼續故事：${CHAP[ST.max].n} ${CHAP[ST.max].t}` : '開始故事'; }
function openChap() { $('cList').innerHTML = CHAP.map((c, i) => { const ok = i <= ST.max || ST.all; return `<button data-ch="${i}" ${ok ? '' : 'disabled'}><small>${c.n}</small><strong>${ok ? c.t : '？？？'}</strong>${ok && SCB['c' + i] ? `<em>${SCB['c' + i].g}　${fmt(SCB['c' + i].s)}</em>` : ''}</button>`; }).join(''); $('cEx').hidden = scene !== 'title'; $('chap').hidden = false; }
