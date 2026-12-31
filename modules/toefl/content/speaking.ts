import type { Lesson } from '../shared/types.ts'
const repeat: Lesson[] = [
  [
    '参观图书馆',
    'Library tour',
    'Welcome to the library.|The main desk is downstairs.|Please keep your student card handy.|You can renew your books online.|Group study rooms are on the second floor.|If you need a computer, ask at the desk.|Before leaving the building, make sure you have all your belongings.',
  ],
  [
    '迎新报到',
    'Orientation day',
    'Registration starts here.|Please sign beside your name.|Pick up a blue folder.|Your schedule is inside the front cover.|The first session begins in twenty minutes.|Students who arrive late should use the side entrance.|When the presentation is over, your guides will lead you across campus.',
  ],
  [
    '博物馆导览',
    'Museum visit',
    'Our tour begins outside.|The building was once a factory.|Notice the shape of the windows.|Workers needed plenty of natural light.|The old machines have been carefully restored.|Several of the photographs were donated by former employees.|As you walk through the gallery, listen for the sound of the engines.',
  ],
  [
    '实验室安全',
    'Lab induction',
    'Leave your bags here.|Please put on your goggles.|Every bottle needs a clear label.|The equipment must be checked before use.|Keep the area around the exit clear.|If a container breaks, tell your instructor right away.|Once you have finished the experiment, return all materials to their original locations.',
  ],
  [
    '湿地步道',
    'Wetland walk',
    'Stay on the trail.|This bridge can be slippery.|Look for birds among the reeds.|Some species only visit during winter.|The viewing platform overlooks a shallow pond.|Visitors are encouraged to record anything unusual they observe.|Although the path appears dry, the ground underneath it may still be soft.',
  ],
].map(([title, en, script], i) => ({
  skill: 'speaking',
  id: 's-repeat' + i,
  section: '听后复述',
  title,
  en,
  level: i < 2 ? 1 : i < 4 ? 2 : 3,
  body: script.replaceAll('|', '\n'),
  minutes: 4,
  sample: script.replaceAll('|', '\n'),
  tip: '戴上耳机，开始录音后逐句播放。听完立即按原顺序复述，用下一句推进。提交前按顺序写下实际说出的内容，可对照漏词。',
}))
const interviews: Lesson[] = [
  [
    '学习习惯',
    'Study habits',
    'Where do you usually study?|What makes that place suitable for you?|How have your study habits changed in recent years?|Should universities provide more quiet rooms or more social spaces?',
    'I usually study at a window desk in the local library. There is enough light to read comfortably, and leaving my phone in my bag helps me concentrate. Last week I finished a whole chapter there in one sitting.',
  ],
  [
    '日常通勤',
    'Getting around',
    'How do you travel to class or work?|What do you enjoy about that journey?|Can you describe a time when your usual route was disrupted?|How might cities encourage more people to travel without cars?',
    'I take the bus because it stops just outside my building. It takes a little longer than driving, but I can review my notes on the way. That gives me time to prepare for the first class.',
  ],
  [
    '团队合作',
    'Working together',
    'What kind of group activities do you enjoy?|What role do you usually take in a group?|How did your group handle a recent disagreement?|Should schools teach teamwork as a separate subject?',
    'I like organizing small events with classmates. When we ran a book sale, everyone contributed a different skill. One friend designed posters while I managed the schedule, and seeing the pieces come together was rewarding.',
  ],
  [
    '数字生活',
    'Digital tools',
    'Which digital tool do you use most frequently?|How does it affect your daily routine?|When has technology made something more complicated for you?|Should public institutions always offer an alternative to digital services?',
    'I rely on a shared calendar almost every day. My teammates often change meeting times, so a single calendar saves us from checking a long chain of messages. It also alerts me when two commitments overlap.',
  ],
  [
    '社区参与',
    'Community activities',
    'What events take place in your neighborhood?|Which event would you recommend to a newcomer?|What challenges do local organizers face?|Should cities involve residents in decisions about cultural funding?',
    'Our neighborhood runs a monthly repair fair. People bring broken household objects and volunteers help fix them. It is a useful service, but I especially like how it brings older residents and students together.',
  ],
].map(([title, en, script, sample], i) => {
  const [body, ...prompts] = script.split('|')
  return {
    skill: 'speaking',
    id: 's-interview' + i,
    section: '模拟访谈',
    title,
    en,
    level: i < 2 ? 1 : i < 4 ? 2 : 3,
    body,
    prompts,
    minutes: 5,
    sample,
    tip: '逐题听问并录制整轮，每题试着用 45 秒作答。先直接回答，再用理由和真实细节支撑。参考示例回答第一问。也可到教练页输入“口语陪练”分轮回答。',
  }
})
export const speaking = [...repeat, ...interviews]
