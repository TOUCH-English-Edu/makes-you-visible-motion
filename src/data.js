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
export const LEVELS = [
  { id: 'P1', lv: 'Level P1', name: 'Pre-Beginner', nz: '零基础', cefr: 'Pre-A1', online: true,
    a: 'The fear of speaking', az: '开口恐惧', b: 'Dare to speak and copy with confidence', bz: '敢模仿、敢开口' },
  { id: 'L1', lv: 'Level 1', name: 'Beginner', nz: '初级', cefr: 'A1–A2',
    a: 'Broken, word-by-word English', az: '只会蹦单词', b: 'Build clear basic sentences', bz: '会构句、能讲完整句子' },
  { id: 'L2', lv: 'Level 2', name: 'Elementary', nz: '中级', cefr: 'A2–B1',
    a: 'Disorganised, unclear expression', az: '讲不清楚', b: 'Convey thoughts clearly and logically', bz: '能清楚表达想法' },
  { id: 'L3', lv: 'Level 3', name: 'Intermediate', nz: '中高级', cefr: 'B1–B2',
    a: 'Sounding unsure or unconvincing', az: '讲了没人信', b: 'Convince with clear reasons and logic', bz: '会说服、有理有据' },
  { id: 'L4', lv: 'Level 4', name: 'Upper-Intermediate', nz: '高级', cefr: 'B2–C1', online: true,
    a: 'Flat, forgettable delivery', az: '讲了没人记得', b: 'Captivate and influence the room', bz: '有吸引力、有影响力' },
];
