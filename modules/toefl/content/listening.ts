import { group } from './choices.ts'
const talk = '学术讲座',
  notice = '校园通知',
  chat = '校园对话'
const chatTip = '听清请求、障碍和最后商定的办法。每次转折后更新笔记。'
const noticeTip = '抓住变化、适用人群和下一步行动，留意例外情况。'
const talkTip = '记下核心概念及例子的作用。区分研究观察和可能的解释。'
const responses = [
  [
    '图书馆问答',
    'Library desk',
    'Would you mind saving me a seat?|Of course, right next to mine.|I saved the file.|It costs a dollar.|My bus was early.|对方在请求占座。',
    'When is the reading room least crowded?|Try going before breakfast.|The room is upstairs.|I have read it twice.|About twenty students.|问最不拥挤的时段。',
    'Who can renew this loan for me?|The librarian at the back desk.|Only for two weeks.|It was a good book.|The bank closed early.|图书馆语境的 loan 指借阅。',
    'Is the printer out of paper again?|I just refilled the tray.|I wrote two pages.|The article was short.|The poster looks great.|补过纸就是间接否定。',
  ],
  [
    '实验室值班',
    'Lab duty',
    'How often do you calibrate the scales?|Once a month.|They weigh very little.|By the window.|Use this button.|问频率。',
    'Why was the workshop moved?|The projector broke down.|Across the hall.|At noon today.|A short walk.|问原因而非新地点。',
    'Could you show me how to label these samples?|Sure, watch what I do.|They arrived last week.|They are made of glass.|The lab opens early.|请求示范操作。',
    'Whose goggles are these?|They might belong to Jo.|Two pairs each.|Please wear them.|They look large.|询问归属。',
  ],
  [
    '选课咨询',
    'Course advice',
    'Do I have to buy the textbook?|There is a free copy online.|A writing seminar.|I sold mine last year.|The author is local.|线上免费版本暗示无需购买。',
    'Would Tuesday or Wednesday suit you better?|Either works for me.|It was last week.|I bought a jacket.|No one called.|either 接受任一天。',
    'Where can I see the waiting list?|Check your student portal.|I waited an hour.|Fifty students.|The course lasts a year.|问查看途径。',
    'Has the instructor replied yet?|I am still checking my inbox.|I sent her a photo.|She teaches chemistry.|It starts at six.|仍在查收邮件暗示尚未回复。',
  ],
  [
    '宿舍生活',
    'Residence life',
    'Could we turn the music down a little?|Sorry, I forgot you were studying.|I picked it up yesterday.|Two flights down.|It was a live concert.|道歉回应委婉请求。',
    'Which shelf is mine?|The one above the kettle.|You bought it in May.|We need another cup.|There are five.|问哪一层。',
    'How did you get the stain out?|A little soap did the trick.|My shirt is blue.|At the dining hall.|It happened at noon.|问去渍方法。',
    'Are we running low on milk?|There is half a carton left.|The race starts soon.|I prefer tea.|By the front door.|剩余数量回应库存问题。',
  ],
  [
    '小组协作',
    'On the team',
    'Would it help if I checked the figures?|That would save me an hour.|I like the drawings.|He left at noon.|There are two doors.|接受帮助并说明效果。',
    'What made you change the title?|The old one was misleading.|The cover is blue.|On Friday morning.|I read the abstract.|问改标题的动机。',
    'Is there any point in meeting today?|We still need to divide up the work.|The hall seats twenty.|The clock is slow.|Yes, a sharp point.|用待办事项说明开会意义。',
    'You have backed up the slides, have you not?|There is a copy on my drive.|The room is at the back.|We used eleven slides.|I prefer photographs.|有副本即已备份。',
  ],
].map(([title, en, ...rows], i) =>
  group(
    '听句选答',
    'l-response' + i,
    title,
    en,
    i < 2 ? 1 : i < 4 ? 2 : 3,
    rows.map((x) => x.split('|')[0]).join('\n'),
    rows.map((row, n) => {
      const [line, a, b, c, d, why] = row.split('|')
      return `语用应答|Choose the best reply to sentence ${n + 1}.|${line}|${why}|${a}|${b}|${c}|${d}`
    }),
    '逐句播放。先判断说话人是在询问、请求还是提供帮助，再选最自然的回应。',
  ),
)
export const listening = [
  group(
    chat,
    'l-studio',
    '录音室改期',
    'A studio booking',
    1,
    `A: Is the studio free on Tuesday? Our band needs to record an audition.
B: Tuesday is full, but a group canceled on Thursday morning.
A: Our drummer has a class then. Could we come after lunch?
B: The main room is busy, but the small studio is open at two. It has no microphones.
A: We can bring our own. Do we have to pay today?
B: No, just email me the names of the players before noon tomorrow and pay when you arrive.`,
    [
      '信息更正|Which day is available?|a group canceled on Thursday|周二已满，空缺来自另一组取消预约。|Thursday|Tuesday|Wednesday|Friday',
      '细节定位|Why is the morning inconvenient?|Our drummer has a class|鼓手需要上课。|One musician is in class.|A fee is due.|The studio is closed.|They have another audition.',
      '时间数字|When can the small room be used?|open at two|午饭后两点是小录音室的时间。|At two|At noon|At four|At ten',
      '同义替换|What must the band supply?|It has no microphones|own 指上文的麦克风。|Microphones|Drums for other groups|Chairs|A camera',
      '细节定位|What must be sent in advance?|email me the names|先发名单，到场付款。|A list of musicians|A deposit|A recording|A class schedule',
    ],
    chatTip,
  ),
  ...responses,
  group(
    chat,
    'l-garden',
    '花园志愿者',
    'Weekend gardeners',
    1,
    `A: I signed up for planting on Saturday but the forecast looks bad.
B: We can work in the greenhouse instead. The tomato seedlings need labels.
A: Should I bring markers?
B: We have those. Bring a sweater because the heater is being replaced.
A: Is the side gate open?
B: Only after ten. Meet me at the main entrance at nine.`,
    [
      '信息更正|What will they do instead of planting?|seedlings need labels|新任务是标记幼苗。|Label plants|Fix the heater|Build a gate|Water trees',
      '同义替换|Why bring a sweater?|heater is being replaced|换暖气时室内会冷。|The greenhouse may be cold.|It is a uniform.|They will work outside.|It is for a sale.',
      '方位定位|Where will they meet?|main entrance at nine|侧门十点后才开放。|At the main entrance|At the side gate|By the heater|At a bus stop',
    ],
    chatTip,
  ),
  group(
    chat,
    'l-map',
    '地图作业',
    'A missing map',
    2,
    `A: I have plotted all twelve bus stops, but my map still looks empty.
B: You have a scale and a legend. What about the paths people use to reach the stops?
A: The city file only shows paved roads.
B: Walk the route and mark the shortcuts. Use dotted lines so nobody mistakes them for streets.
A: Could I use satellite images instead?
B: The trees hide most of the paths this time of year.`,
    [
      '主旨概括|What does the student need help with?|my map still looks empty|讨论如何完善地图。|Improving a map|Finding a bus pass|Counting trees|Choosing a city',
      '细节定位|What should dotted lines represent?|mark the shortcuts|虚线区分小路和道路。|Informal paths|Bus stops|City limits|Paved roads',
      '同义替换|Why are aerial images unsuitable?|trees hide most of the paths|树冠遮住地面细节。|Foliage blocks the view.|They are expensive.|They lack a scale.|They are too old.',
    ],
    chatTip,
  ),
  group(
    chat,
    'l-paper',
    '初稿反馈',
    'Revising a report',
    2,
    `A: Your interviews are vivid, but readers may not know how you chose the participants.
B: I described recruitment in the appendix.
A: Move a summary into the introduction. Also, were all the shop owners downtown?
B: Yes, so I should probably narrow the title.
A: Exactly. Keep the quotations, though. They show why customers return.`,
    [
      '观点识别|What revision does the instructor suggest first?|Move a summary into the introduction|抽样过程要提前交代。|Describe recruitment earlier|Remove the appendix|Interview readers|Add a chart',
      '作者意图|Why narrow the title?|all the shop owners downtown|样本仅涵盖市中心。|The sample covers one area.|The title is too long.|The topic has changed.|No owners participated.',
      '细节定位|What should remain?|Keep the quotations|引语有解释价值。|Direct quotes|The original title|All recruitment details in the opening|A customer survey',
    ],
    chatTip,
  ),
  group(
    chat,
    'l-grant',
    '经费申请',
    'Fieldwork funding',
    3,
    `A: The grant covers transport, so I listed the van rental.
B: Only public transport qualifies unless you can demonstrate that no scheduled service exists.
A: There is a train to the village, but the marsh is another fifteen miles away.
B: Include a route map and a note about that final stretch. Do not book until the committee replies.
A: I will ask the rental company to hold the price in writing.`,
    [
      '细节定位|When is a rental eligible?|no scheduled service exists|有条件的例外取决于公共交通。|When regular transit is unavailable|Whenever it is cheaper|Only on weekends|When booked immediately',
      '作者意图|Why mention the marsh?|another fifteen miles away|火车没有覆盖最后一段。|To justify extra transport|To recommend a hike|To criticize the village|To cancel the trip',
      '观点识别|What will the applicant request next?|hold the price in writing|先保价而不预订。|A written price guarantee|A train ticket|Approval to relocate|An immediate booking',
    ],
    chatTip,
  ),
  ...[
    [
      '改道提醒',
      'A temporary detour',
      'The bridge outside the science building closes for painting tonight. Use the riverside path until Friday. Cyclists must walk their bikes through the narrow section. The campus shuttle will run as usual.',
      'Why is the bridge closing?|for painting|桥面要重新刷漆。|Maintenance|Flooding|A race|Traffic',
      'What should cyclists do?|walk their bikes|狭窄路段推车。|Dismount in one area|Take the shuttle|Stay home|Ride faster',
    ],
    [
      '展览征集',
      'Open exhibition',
      'We are accepting photographs of campus life until Sunday. Send a digital preview first. Only selected photographers need to bring prints. The gallery will provide frames but cannot cover printing costs.',
      'What should everyone submit?|digital preview first|入选后才交纸质版。|A digital image|A print|A frame|A receipt',
      'What does the gallery supply?|provide frames|免费提供画框。|Frames|Cameras|Printing|Transport',
    ],
    [
      '考察集合',
      'A field trip',
      'Tomorrow we leave from the stadium instead of the library because the street is closed. Pack lunch and a bottle of water. If you borrowed a department camera, return it to the driver before getting off on the way back.',
      'Where will the group assemble?|from the stadium|体育场取代图书馆。|The stadium|The library|The department office|A restaurant',
      'Who should receive borrowed cameras?|return it to the driver|返程下车前交给司机。|The driver|The librarian|A guide|The coach',
    ],
    [
      '档案馆开放',
      'Archive access',
      'Starting in May, evening appointments are reserved for researchers who cannot visit during working hours. To protect fragile items, we will supply digital copies by default. If the paper itself is central to your research, explain this on the request form.',
      'Who gets evening access?|cannot visit during working hours|限于白天无法来访的研究者。|Researchers unavailable by day|All students|Visiting families|Archive staff only',
      'How can someone consult an original?|explain this on the request form|需要说明研究纸质原件的理由。|Justify the need in writing|Pay a copying fee|Arrive after dark|Bring gloves',
    ],
    [
      '助教培训',
      'Tutor orientation',
      'All new tutors must observe a session before teaching alone. Returning tutors may skip observation unless they are switching subjects. Please log your hours online, even if you only watched a colleague. The paper register is for visitors.',
      'Which returning tutors must observe?|switching subjects|换学科者仍要观摩。|Those changing subjects|All returning tutors|Only visitors|Those working online',
      'What counts toward logged time?|even if you only watched|观摩也需要记录。|Observation|Commuting|Visitor registration|Lunch breaks',
    ],
  ].map(([title, en, body, a, b], i) =>
    group(
      notice,
      'l-notice' + i,
      title,
      en,
      i < 2 ? 1 : i < 4 ? 2 : 3,
      body,
      ['细节定位|' + a, '同义替换|' + b],
      noticeTip,
    ),
  ),
  ...[
    [
      '种子旅行',
      'A journey by water',
      'A seed that floats does not necessarily travel far. In our model stream, the lightest seeds became trapped in weeds along the bank. Slightly heavier ones stayed below the surface and passed beneath the leaves. When we removed the weeds, the advantage disappeared. So a trait that seems ideal in a clear channel may work quite differently in a crowded one.',
      'What surprised the researchers?|lightest seeds became trapped|最轻的反而受阻。|Light seeds got stuck.|All seeds sank.|Weeds grew faster.|The stream dried up.',
      'Why remove the weeds?|the advantage disappeared|改变一个条件检验其影响。|To isolate the effect of vegetation|To raise the water level|To clean the seeds|To change seed weight',
    ],
    [
      '城市声景',
      'Measuring noise',
      'Suppose two parks have identical average sound levels. In one, a fountain runs continuously. In the other, trains pass several times an hour. Visitors may find the second park more distracting because sudden changes capture attention. An average alone conceals those changes. That is why our survey records the timing of each peak as well as its intensity.',
      'What is the main point?|An average alone conceals those changes|均值会掩盖时间分布。|Timing matters in noise studies.|Fountains are always loud.|Trains are quieter.|Parks need more visitors.',
      'What do trains illustrate?|sudden changes capture attention|列车呈现突发变化。|Intermittent noise|Continuous background sound|Lower intensity|A faulty meter',
    ],
    [
      '修复痕迹',
      'Visible repairs',
      'A repaired bowl can tell us something an intact bowl cannot. Holes drilled on either side of a crack suggest someone once tied the pieces together. That effort implies the bowl was worth keeping. It does not, however, prove the owner was wealthy. A replacement might simply have been hard to find in that settlement.',
      'What do paired holes suggest?|tied the pieces together|成对孔洞提示修补行为。|A past repair|A decorative style|A cooking method|A date of manufacture',
      'Why mention replacement difficulties?|hard to find|提供另一种合理原因。|To challenge a claim about wealth|To identify an owner|To estimate prices|To explain how bowls broke',
    ],
    [
      '回忆与线索',
      'Memory cues',
      'In a classroom demonstration, students memorized a list of objects while looking at a photograph of a kitchen. Half saw the same picture during recall. They remembered more objects, but they also reported items such as spoons that had never been listed. The image may have helped students retrieve some words while encouraging plausible guesses about others.',
      'What differed during recall?|Half saw the same picture|回忆时是否出现图片不同。|Access to the photograph|Length of the list|Time of day|The teacher',
      'Why mention spoons?|had never been listed|勺子符合场景却未列出。|To illustrate a false memory|To name the first item|To define a category|To describe the classroom',
    ],
    [
      '野外抽样',
      'Sampling a hillside',
      'Imagine estimating plant diversity on a steep hillside. Sampling beside a trail saves time, but the trail itself changes drainage and exposes soil. Plants that tolerate disturbance may be unusually common there. Our team instead drew coordinates at random. Several sites were inaccessible, so we documented those omissions rather than quietly replacing them with convenient spots. That record helps readers judge which habitats our estimate might miss.',
      'What is the problem with trails?|trail itself changes drainage|步道改变生境造成偏差。|They modify local conditions.|They are hard to locate.|They block sunlight.|They are chosen randomly.',
      'Why document omissions?|judge which habitats our estimate might miss|公开缺失让人评价样本代表性。|To disclose possible bias|To prove complete coverage|To simplify travel|To identify new species',
    ],
  ].map(([title, en, body, a, b], i) =>
    group(talk, 'l-talk' + i, title, en, i < 3 ? 2 : 3, body, ['主旨概括|' + a, '作者意图|' + b], talkTip),
  ),
]
