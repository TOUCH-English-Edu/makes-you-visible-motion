// Wording comes from the original deck (LEVELS and FIVEC). Change it there first, then here.
export const COLORS = ['#EBB12A', '#2E9E50', '#1F9FE6', '#E8472B', '#15335E'];
export const INK = ['#8A6200', '#1F7D3C', '#1276B5', '#C2351C', '#15335E'];
export const FIVEC = [
  { c: 'Copy', zh: '模仿', core: 'Speak by copying.', coreZh: '先模仿，再开口。', lv: 'Level P1', name: 'Pre-Beginner', formula: 'By Template',
    d: 'Listen, repeat and copy real phrases until speaking feels safe.', dz: '听、重复、模仿，让开口不再害怕。' },
  { c: 'Construct', zh: '构句', core: 'Turn words into sentences.', coreZh: '把单词变成句子。', lv: 'Level 1', name: 'Beginner', formula: 'By Template',
    d: 'Combine words into full, correct sentences and start expanding them.', dz: '把单词组成完整句子，并学会扩展。' },
  { c: 'Convey', zh: '表达', core: 'Say your idea clearly.', coreZh: '把想法讲清楚。', lv: 'Level 2', name: 'Elementary', formula: 'O.R.E.O',
    d: 'Express opinions with reasons and examples, so people understand you the first time.', dz: '用理由和例子表达想法，一次就让人听懂。' },
  { c: 'Convince', zh: '说服', core: 'Convince with reasons.', coreZh: '有理有据地说服。', lv: 'Level 3', name: 'Intermediate', formula: 'S.P.E.A.R',
    d: 'Present clearly, defend your views, and handle questions with logic and evidence.', dz: '清楚陈述、捍卫观点、用逻辑与证据应对提问。' },
  { c: 'Captivate', zh: '影响', core: 'Speak with impact.', coreZh: '有影响力地表达。', lv: 'Level 4', name: 'Upper-Intermediate', formula: 'T.A.R.G.E.T',
    d: 'Lead meetings, present persuasively and adapt your tone to any professional audience.', dz: '主导会议、有说服力地演说，并因人调整语气。' },
];
// x, y = where the level stands on the hill picture (0..1 from the top left)
export const LEVELS = [
  { id: 'P1', lv: 'Level P1', name: 'Pre-Beginner', nz: '零基础', cefr: 'Pre-A1', x: .1316, y: .849,
    a: 'The fear of speaking', az: '开口恐惧', b: 'Dare to speak and copy with confidence', bz: '敢模仿、敢开口' },
  { id: 'L1', lv: 'Level 1', name: 'Beginner', nz: '初级', cefr: 'A1–A2', x: .347, y: .664,
    a: 'Broken, word-by-word English', az: '只会蹦单词', b: 'Build clear basic sentences', bz: '会构句、能讲完整句子' },
  { id: 'L2', lv: 'Level 2', name: 'Elementary', nz: '中级', cefr: 'A2–B1', x: .568, y: .588,
    a: 'Disorganised, unclear expression', az: '讲不清楚', b: 'Convey thoughts clearly and logically', bz: '能清楚表达想法' },
  { id: 'L3', lv: 'Level 3', name: 'Intermediate', nz: '中高级', cefr: 'B1–B2', x: .697, y: .491,
    a: 'Sounding unsure or unconvincing', az: '讲了没人信', b: 'Convince with clear reasons and logic', bz: '会说服、有理有据' },
  { id: 'L4', lv: 'Level 4', name: 'Upper-Intermediate', nz: '高级', cefr: 'B2–C1', x: .852, y: .331,
    a: 'Flat, forgettable delivery', az: '讲了没人记得', b: 'Captivate and influence the room', bz: '有吸引力、有影响力' },
];
// The stone path traced on the 1672x941 picture, bottom to top: [left x, left y, right x, right y] of each cross-section
const T = [[150,775,480,745],[140,735,420,722],[112,700,365,705],[95,680,300,683],[62,650,245,655],[45,625,205,628],[48,603,190,606],[75,582,200,586],
  [120,562,222,571],[172,546,265,558],[235,531,318,541],[305,519,372,528],[365,510,440,517],[410,497,505,503],[445,484,508,490],[455,470,508,474],[575,452,592,464],
  [660,437,680,449],[735,420,762,436],[795,404,832,419],[820,390,868,401],[823,375,877,383],[810,360,866,366],[805,345,848,347],[820,330,860,334],[860,317,885,326],
  [915,308,930,317],[965,302,985,308],[1000,285,1010,300],[1075,268,1122,272],[1072,250,1115,254],[1090,235,1125,241],[1135,220,1160,230],[1200,207,1220,214],
  [1250,197,1280,202],[1275,183,1305,188],[1270,168,1307,171],[1248,155,1290,157],[1290,140,1320,145]];
export const PATH = T.map(([a, b, c, d]) => [(a + 100) / 1672, (b + 181) / 941, (c + 100) / 1672, (d + 181) / 941]);
// round terraces on the way: [index on the path, centre x, centre y, radius x, radius y]
export const DISCS = [[14.4,480,446,86,13],[15,548,470,41,9],[28,1065,283,98,13],[38,1325,131,121,25]].map(([i, x, y, a, b]) => [i, (x + 100) / 1672, (y + 181) / 941, a / 1672, b / 941]);
export const REACH = [5.6, 14.6, 21, 28.3, 38.5].map(i => i / 38);
