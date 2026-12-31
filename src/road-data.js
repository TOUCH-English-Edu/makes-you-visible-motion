// The learning system: eight stops on one road. Wording comes from the original deck (SYS and its pop-ups).
// Change it there first, then here. This repository is public: no colleague names or photos, no student links.
const BLUE = ['#1F9FE6', '#1276B5'], AMBER = ['#EBB12A', '#8A6200'], GREEN = ['#2E9E50', '#1F7D3C'], NAVY = ['#15335E', '#15335E'];
export const KINDS = [['Mirror', '镜子：看见自己', BLUE[0]], ['Stage', '舞台：开口练习', AMBER[0]], ['System', '系统：课后也在学', GREEN[0]]];
const L = (t, z, rows, say) => ({ t, z, kind: 'list', rows, say });
export const STOPS = [
  { kind: 'mirror', c: BLUE, n: 'EPI Personality Test', nz: '性格学习测评', w: 'See Yourself', wz: '看见自己', ph: 'Before you start', phz: '课前',
    line: 'Know how you learn before you start.', lz: '先了解你怎么学，再开始。',
    body: 'A few easy questions about how you learn. Your teacher then teaches you the way that fits you best.', bz: '一份简短问卷。老师从第一天就按你的性格调整节奏与鼓励方式，不是一刀切。',
    tabs: [
      L('What we look at', '我们想了解的', [['How you learn', '你怎么学'], ['What stresses you', '什么让你有压力'], ['What motivates you', '什么能激励你'], ['How we can guide you better', '我们如何更好地引导你']], ['This is not a test you pass or fail.', '这不是考试，也不是给你贴标签。']),
      { t: 'Sample report', z: '报告示例', kind: 'bars', say: ['Sample: The Organizer. Structured, logical, reliable.', '示例：组织者'], rows: [['Structure', '规划', 92], ['Independence', '独立', 70], ['Communication', '表达', 66], ['Curiosity', '好奇', 60], ['Creativity', '创意', 55]] },
      { t: 'How we use it', z: '怎样帮到你', kind: 'notes', say: ['For the same sample learner', '以同一位示例学员来说'], rows: [
        ['Strength', '优势', 'Organization, logic and focus', '条理、逻辑与专注'],
        ['Challenge', '挑战', 'Over-focusing on grammar can slow speaking', '太纠结语法细节，开口会慢下来'],
        ['How we help', '我们怎么帮', 'A clear plan with small goals, then real-life use', '清晰的计划和小目标，再慢慢用到真实生活']] }] },
  { kind: 'mirror', c: BLUE, n: 'Goal Setting', nz: '目标设定', w: 'See Your Future Self', wz: '看见未来的自己', ph: 'Before you start', phz: '课前',
    line: 'Turn a vague wish into a clear target.', lz: '把模糊的愿望变成清晰的目标。',
    body: 'A one-on-one chat to set your English goal: work, travel, interviews or daily life. Every class then follows it.', bz: '一对一设定属于你的目标：会议开口、旅游、面试、日常沟通。每堂课都对着它走。',
    tabs: [
      { t: 'Today and after', z: '现在与未来', kind: 'compare', heads: [['Today', '现在的你'], ['Your future English self', '未来的你']], rows: [
        ['Want to express myself better', '想提升表达能力', 'Express ideas more naturally', '更自然地表达想法'],
        ['Want the confidence to speak up', '希望更有信心开口', 'Communicate with more confidence', '更有自信地沟通'],
        ['Want to share ideas in meetings', '想在会议中更容易表达', 'Take part in English discussions', '能参与英文讨论'],
        ['Want to be comfortable at work', '想在工作中更自在', 'Use English at work and in life', '在工作与生活中使用英语']] },
      { t: 'One year', z: '一年的路', kind: 'notes', rows: [
        ['Today', '现在', 'See clearly where you’re starting from', '先看清自己的起点'],
        ['3 months', '三个月', 'Speak in fuller sentences, with more confidence', '更有信心地用完整句子表达'],
        ['6 months', '六个月', 'Hold everyday conversations and join discussions', '能进行日常对话、参与讨论'],
        ['12 months', '一年', 'Use English comfortably at work and beyond', '在职场与生活中自在地使用英语']] },
      L('What we focus on', '学习重点', [['Building confidence', '建立信心'], ['Expanding vocabulary', '扩充词汇'], ['Improving communication', '提升沟通能力'], ['Practical workplace English', '实用职场英语']])] },
  { kind: 'stage', voice: 1, c: AMBER, n: 'IPA Tutorial', nz: '国际音标入门', w: 'Find Your Voice', wz: '找到你的声音', ph: 'Before you start', phz: '课前',
    line: 'Get pronunciation right from the foundation.', lz: '从根基把发音学对。',
    body: 'This is not just an IPA class. It is a learning recharge station: you worry less about pronunciation and speak clearer.', bz: '这不只是音标课，这是学习充电站。早早消除发音恐惧，开口更清楚、更有底气。',
    tabs: [
      { t: 'What you get', z: '你会得到', kind: 'notes', rows: [
        ['IPA system', '音标系统', 'Recorded by our Dean. Speak clearer, right from the basics', '院长亲录，从基础打稳发音'],
        ['Monthly class', '每月线上教学', 'Learn directly from our Dean every month', '每个月由院长亲自带领'],
        ['Mindset recharge', '学习思维充电', 'Improve how you sound, and how you learn', '不只改善发音，也优化学习方式']] },
      { t: '44 sounds', z: '44 个音', kind: 'ipa', rows: [
        ['Vowels', '元音', 'iː sheep,ɪ ship,ʊ good,uː shoot,e bed,ə teacher,ɜː bird,ɔː door,æ cat,ʌ up,ɑː far,ɒ on,ɪə here,eɪ wait,ʊə tourist,ɔɪ boy,əʊ show,eə hair,aɪ my,aʊ cow'],
        ['Consonants', '辅音', 'p pea,b boat,t tea,d dog,tʃ cheese,dʒ June,k car,g go,f fly,v video,θ think,ð this,s see,z zoo,ʃ shall,ʒ television,m man,n now,ŋ sing,h hat,l love,r red,w wet,j yes']] }] },
  { kind: 'stage', voice: 2, c: AMBER, n: 'First 24 Classes', nz: '前 24 节课', w: 'Step Onto The Stage', wz: '走上舞台', ph: 'During the course', phz: '课程中',
    line: 'Build the speaking habit through real practice.', lz: '用真实练习建立开口习惯。',
    body: 'Your first 24 small-group speaking classes. Speak in every class using the 5C method.', bz: '第一阶段 24 节小班口语课。每堂课用 5C 方法开口，建立习惯与肌肉记忆。',
    tabs: [
      L('Before class', '课前', [['Preview lesson materials', '预习课堂内容'], ['Prepare questions', '准备问题'], ['Review key vocabulary', '复习关键词汇'], ['Get ready to speak', '准备开口练习']], ['Prepare your mind before learning.', '上课前先进入学习状态。']),
      L('During class', '上课', [['Join speaking practice', '参与口语练习'], ['Use sentence structures', '使用句型表达'], ['Take part in role play', '进行角色扮演'], ['Communicate with classmates', '和同学互动沟通']], ['Learn by speaking and participating.', '透过开口和参与来学习。']),
      L('After class', '课后', [['Review teacher feedback', '回顾老师反馈'], ['Watch selected recording parts', '观看重点课堂片段'], ['Practise weak areas', '练习需要加强的地方'], ['Prepare for the next lesson', '准备下一堂课']], ['Review, reflect, and continue growing.', '复习、反思，并持续成长。'])] },
  { kind: 'system', c: GREEN, n: 'Learning System', nz: '学员学习系统', w: 'Keep Learning', wz: '课后也在学', ph: 'During the course', phz: '课程中',
    line: 'Keep learning between classes, never blindly.', lz: '课堂之间也持续学，不盲目。',
    body: 'An online system for before, during and after class. Check progress, review lessons and read feedback anytime.', bz: '课堂之外的线上系统，管理课前、课中与课后。随时看进度、复习教材、查看老师反馈。',
    tabs: [
      L('Inside the system', '系统里有什么', [['My Profile', '我的资料'], ['Booking System', '预约上课'], ['Teacher Feedback', '老师反馈'], ['Review Class', '复习课堂'], ['After Class', '课后练习'], ['E-Learning', '线上学习']]),
      L('How it helps', '怎样帮到你', [['Learning becomes clearer and more organized', '更清楚、更有系统'], ['You always know what to do next', '清楚知道下一步'], ['You improve consistently', '稳定进步']])] },
  { kind: 'mirror', c: BLUE, n: 'Class Review', nz: '课堂复盘', w: 'See Your Growth', wz: '看见成长中的自己', ph: 'After 24 classes', phz: '上完 24 节课',
    line: 'Consolidate, then sharpen your focus.', lz: '先巩固，再聚焦下一步。',
    body: 'Look back at how far you’ve come and find what to improve next. A growth record, not a test record.', bz: '回顾收获，找出强项与待加强处。这是成长纪录，不是考试纪录。',
    tabs: [
      { t: 'Before and now', z: '过去与现在', kind: 'compare', heads: [['Before', '过去'], ['Now', '现在']], rows: [
        ['Hesitant to speak up', '不敢主动开口', 'Starting to try expressing ideas', '开始愿意尝试表达想法'],
        ['Only short answers', '只能短句回答', 'Can give simple explanations', '能够给予简单解释'],
        ['Often can’t find the right words', '经常找不到适合的词', 'Starting to use more words', '开始运用更多词汇表达']] },
      L('Growth highlights', '成长亮点', [['More willing to speak', '更愿意开口'], ['Better sentence construction', '句子组织更完整'], ['Improved listening awareness', '听力意识提升'], ['More confidence in discussions', '讨论时更有信心']]),
      L('What’s next', '下一阶段重点', [['Build stronger speaking confidence', '建立更强的口语信心'], ['Expand practical vocabulary', '扩充实用词汇'], ['Develop clearer communication', '发展更清晰的沟通'], ['Participate more actively in discussions', '更主动参与讨论']])] },
  { kind: 'stage', voice: 4, c: AMBER, n: 'Next 24 Classes', nz: '后 24 节课', w: 'Own The Stage', wz: '站稳舞台', ph: 'During the course', phz: '课程中',
    line: 'Move from sentences to real communication.', lz: '从句子进阶到真实沟通。',
    body: 'Learning is not enough. You need to use English naturally. This stage turns knowledge into communication ability.', bz: '学过还不够，重点是能够自然地用出来。这个阶段帮助你把知识变成沟通能力。',
    tabs: [
      L('What you practise', '练什么', [['Strengthen sentence building', '加强句子表达能力'], ['Improve speaking fluency', '提升表达流畅度'], ['Respond faster in conversations', '提升沟通反应速度'], ['Apply English in real situations', '把英文用在真实场景']]),
      L('What you master', '掌握什么', [['Speak naturally in conversations', '自然地参与对话'], ['Respond without overthinking', '不假思索地回应'], ['Handle discussions confidently', '自信应对讨论'], ['Express ideas with better flow', '更流畅地表达想法']]),
      { t: 'Skills by level', z: '技能地图', kind: 'skills', rows: ['Copying, Repeating, Pronunciation, Basic describing, Basic answering', 'Sentence construction, Answering, Tense control, Expanding ideas, Basic summarising', 'Conveying, Explaining, Summarising, Paraphrasing, Presentation, Discussion', 'Convincing, Persuasion, Debate, Negotiation, Critical thinking, Question handling', 'Captivating, Storytelling, Public speaking, Audience engagement, Leadership, Inspirational speaking, Impactful presentation'] }] },
  { kind: 'final', voice: 5, c: NAVY, n: 'Final Review + Exam', nz: '期末复盘 + 考试', w: 'Measure The Growth', wz: '衡量成长', ph: 'Completion', phz: '完成',
    line: 'Measure the growth, plan the next goal.', lz: '衡量成长，规划下一目标。',
    body: 'A final review and speaking check. You see your growth and set your next goal.', bz: '期末复盘与口语测评。确认成长，并建议下一程度或下一目标。',
    tabs: [
      L('What you have achieved', '你已经达成的', [['Completed 48 lessons', '完成 48 堂课'], ['Improved speaking confidence', '口语更有信心'], ['Communicate more naturally', '表达更自然'], ['Ready for next level', '迈向下一程度']]),
      L('What you do', '你要做什么', [['Look back at your journey', '回顾整段旅程'], ['Test your speaking', '进行口语测评'], ['Set your next goal', '定下一个目标']])] },
];
