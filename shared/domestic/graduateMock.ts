import { gap, match, written, type Block } from './bank.ts'
import { readingsOne, readingsTwo } from './readings.ts'
const clozeOne = gap(
  '英语知识运用',
  `A map of a city generally shows what is there. A map made by a group of elderly walkers, _, began with what was _. They marked stretches of road on which there was nowhere to sit. A route that seemed short on paper could _ an exhausting journey for someone who needed regular breaks.

The team had _ intended to count benches. It soon became _ that a count alone would be misleading. A seat exposed to the midday sun was of _ use in July. Another, _ by a flight of steps, could hardly serve a person using a walking frame. The volunteers therefore agreed to _ the conditions under which each seat could be used.

The resulting map was offered to the council, which had just _ money for new street furniture. To the walkers' _, officials proposed adding seats to a square that already had several. Their choice was _ on the number of people passing through. The walkers argued that the _ of pedestrians elsewhere might itself be a consequence of poor provision.

To _ this claim, the council placed temporary chairs along a quiet route. Use rose, _ most noticeably among older residents. The chairs were then _ for a week and the increase disappeared. This modest experiment did not _ every question about where to invest. It did, _, change the way officials read the map. They began to see a gap in the data as a _ for inquiry, rather than as _ that no one wanted to go there. In the following budget a small sum was set _ for similar trials.`,
  `
however/therefore/likewise/indeed|一般地图标已有事物，步行者反从缺失入手，插入语须转折，therefore 会误作因果。
missing/available/permanent/familiar|下句 nowhere to sit 点出缺少座位，available 方向相反。
become/prevent/shorten/describe|路线本身可能变成艰难旅程，后接名词补语，prevent 则与休息需求相反。
initially/barely/never/constantly|先打算数长椅，后改变方法。had intended 与 soon 的顺序限定最初。
clear/rare/illegal/unlikely|后文给出两项证据说明单计数量有误，it became clear that 表示认识逐步形成。
little/great/equal/lasting|七月暴晒限制使用，of little use 表示几乎没有用处。
approached/removed/denied/improved|过去分词补充说明到达座椅的路径，台阶构成通行障碍。
record/conceal/predict/reverse|从数数量改成记条件，研究输出仍是地图，不是改变设施。
allocated/refunded/borrowed/wasted|为新设施安排专项资金用 allocate money for，后面仍在讨论如何花。
dismay/relief/credit/advantage|提议在已有多把座椅的广场加椅，与调查目的相悖，下一句志愿者提出异议。
based/forced/carried/insisted|be based on 表示决策依据，主语 choice 不能主动 insist。
absence/speed/identity/safety|人少也可能是设施差的结果，elsewhere 与前述高流量地点对比。
test/withdraw/ignore/repeat|临时投放并撤回是检验因果猜测的干预，非口头重复。
and/but/nor/yet|后半补充增幅最明显的群体，方向一致，无否定或转折。
removed/polished/numbered/expanded|撤除干预后增幅消失，then 与 disappeared 标出反向操作。
settle/raise/avoid/invent|小实验不能解决全部投资问题。settle a question 指解决问题。
nevertheless/otherwise/similarly/consequently|前句承认局限，后句强调仍改变理解，did 加强肯定，需让步转折。
prompt/substitute/barrier/penalty|数据空白引发追问，a prompt for inquiry 与直接断言形成对照。
proof/advice/permission/warning|rather than 后是被否定的确定性结论，proof that 可接同位语从句。
aside/against/off/down|set aside money for 意为预留资金，set off 则表示出发或触发。`,
)
const clozeTwo = gap(
  '英语知识运用',
  `When a museum asked visitors what they remembered, many mentioned an object that was never on _. It was a wooden crate that staff had left beside a glass case while _ a new exhibition. The crate bore a dozen labels from different countries, and children began to _ where it had been.

At first the curator was _ to remove it. The rough wood seemed out of _ among the polished cabinets. But the questions made her _. She invited the shipping manager to _ the route of a single painting from a studio abroad to the museum wall. His account included a missed train and an unexpected _ at a small airport.

The team decided to turn this story _ a display. Rather than supply a complete map, they gave visitors copies of the labels and asked them to put the stops in _. Some labels carried dates, _ others offered only a town name. To complete the task, families had to _ information from several sources.

The activity took longer than staff had _. A queue formed, and younger children sometimes lost _. To keep them involved, staff added a second table where they could _ a label for an imaginary journey. They could then _ it to a copy of the crate.

The museum has since received requests to _ the activity to schools. The curator is happy to do so, on one _: each class must start with an object that has actually travelled to the school. The point is to make pupils _ of the journeys behind familiar things. An ordinary box, she says, can be a better _ point than a distant masterpiece.`,
  `
display/duty/sale/time|从未正式展出却被记住，on display 与展览场景吻合，未涉及销售。
preparing/cancelling/closing/avoiding|木箱临时留在柜旁，new exhibition 表明正在筹备。
wonder/decide/forget/doubt|孩子看到各地标签产生疑问，后文 the questions 回指好奇心。
inclined/unable/afraid/forbidden|后句嫌木箱与环境不搭，起初倾向移走，but 后才改变想法。
place/reach/order/date|out of place 指格格不入，依据是粗木与抛光柜的对比。
reconsider/withdraw/approve/escape|转折后保留木箱并开发活动，说明重新考虑原决定。
trace/shorten/block/repair|从画室到展墙是追溯路线，trace the route 与叙述旅程相符。
delay/reward/profit/discount|错过火车与意外滞留并列，都属运输波折。
into/on/away/over|turn a story into a display 表示转化，turn over 是翻转。
order/danger/private/advance|整理经停地点需要排序，后面日期信息是线索。
while/because/unless/once|some 与 others 对比两类标签，while 连接并列对照。
combine/limit/reject/replace|各标签信息不全，from several sources 提示整合。
expected/permitted/requested/recorded|队伍出现说明耗时超过预期，had expected 指事先估计。
interest/balance/money/contact|下一句 keep them involved 对应失去兴趣，其他损失无法由新任务解决。
design/hide/translate/erase|虚构旅程对应自行设计一枚新标签，并非翻译已有标签。
attach/compare/return/admit|attach A to B 把新标签贴到复制箱上，A 是刚设计出来的东西。
bring/owe/confine/deny|学校希望引入项目，bring the activity to schools 表示带入新场景。
condition/occasion/side/subject|冒号后 must 给出开展活动的必要条件，on one condition 是固定搭配。
aware/certain/guilty/independent|make pupils aware of 表示使学生意识到，看见日常物品背后的旅程。
starting/turning/breaking/selling|each class must start with 回扣 starting point，意为课程起点。`,
)
const m1 = match(
  '新题型 · 小标题',
  `A field notebook needs a question small enough to answer in a single visit. “How does this market work?” is likely to produce a shopping list of impressions. “What happens to goods left at closing time?” gives the observer a reason to stay until a particular hour.
People who know a place often find its conventions too obvious to mention. Ask a newcomer to walk the same route and mark the moments at which a decision seems necessary. These pauses can expose rules that long familiarity has made invisible.
An elegant description can quietly incorporate the writer's guess about a stranger's motives. Leave one column for actions that a camera might record and another for what you think those actions mean. A week later you may want to keep the observation and abandon the inference.
A repeated visit need not be a mere check on accuracy. Try returning when the market is half empty or after the last bus has left. The arrangement that seemed permanent on Saturday may turn out to depend on a particular crowd.
Finally, offer a short account to someone who works there. A correction to a place name is welcome, but a disagreement about what counts as the end of the working day may be more instructive. Record both views rather than forcing an agreement.`,
  `
D|开篇用大问题和收市时的小问题对照，关键是缩小观察范围，市场只是示例。
F|让陌生人指出犹豫处，是用新人的不熟悉暴露潜规则，区别于末段征询当事人。
A|两栏分别承载可记录行为与动机推测，后一句说明分开的价值。
G|在客流少或末班车后重访，检验结论对情境的依赖，不是单纯复制第一次观察。
C|结尾明确保留双方看法，排除要求取得一致的干扰项。`,
  [
    'Separate description from interpretation',
    'Secure agreement before publication',
    'Preserve conflicting accounts',
    'Narrow the inquiry',
    'Choose the busiest possible site',
    'Borrow a stranger’s eyes',
    'Change the conditions of a return visit',
  ],
)
const m2 = match(
  '新题型 · 小标题',
  `Before choosing a course, collect three tasks that you expect to carry out afterwards. If you hope to create a budget for a student society, a class devoted to the history of accounting may be fascinating but will leave your immediate need unmet.
A course description may promise frequent feedback. Find out whether this means a number on a screen or a short conversation about your work. Ask for an example of the comments returned to a previous class, with personal details removed.
Many people build a schedule around the advertised hours of instruction. Add the time needed to prepare, travel and revise. Try living with the proposed timetable for a week before paying a fee that cannot be returned.
A former participant can tell you how the class changed after the first enthusiastic meeting. Seek out someone whose work and family arrangements resemble your own. A full-time student's experience may be of little help to a parent working nights.
Decide in advance what would make you change direction. If by the third meeting you have yet to perform a single task on your list, ask the instructor about alternatives while a transfer is still possible.`,
  `
C|先列课后要执行的任务，再与课程核对。会计史反例说明兴趣不能替代目标。
E|feedback 有数字和谈话两种含义，查看批注样例才能判断承诺的实质。
B|准备、通勤和复习都要计入投入，试行一周是检查总负担的办法。
G|不是任找高分学员，而是选择处境相近的过来人，夜班家长的例子说明原因。
A|事先约定第三次课的检查节点，未达要求可及时转班，并非鼓励遇难立即退出。`,
  [
    'Set a point for reconsideration',
    'Count the hidden hours',
    'Define the practical goal',
    'Compare tuition fees alone',
    'Inspect a sample of feedback',
    'Follow the top student',
    'Consult a comparable learner',
  ],
)
const translations = [
  [
    'What appears to be an efficient use of space may simply be a decision to move the cost of storage from an institution to its readers.',
    '看似高效利用空间的做法，可能只是把储存成本从机构转嫁给读者的决定。',
    'What 从句整体作主语，may 保留推测，from 和 to 的双方不能颠倒。',
  ],
  [
    'The books most likely to be sent away are precisely those whose value a reader may discover only by standing beside them.',
    '最有可能被移走的，恰恰是读者或许只有站在书架旁才会发现其价值的那些书。',
    'most likely 后置修饰 books，whose 引出价值归属，only 限定发现方式。',
  ],
  [
    'It is not until a request is made that the time saved by the library becomes a delay experienced by an individual.',
    '直到有人提出借阅申请，图书馆节省的时间才变成个人经历的等待。',
    '还原 not until 的时间关系。两个过去分词分别修饰 time 与 delay。',
  ],
  [
    'Although the delay can be measured, the inquiries abandoned in anticipation of it rarely leave a record.',
    '尽管等候的时间可以衡量，那些因预料到要等待而放弃的查询却很少留下记录。',
    '让步从句与主句分开处理，it 回指 delay，rarely 表示很少而非绝不。',
  ],
  [
    'A policy should therefore be judged as much by the opportunities it quietly removes as by the savings it publicly promises.',
    '因此，评价一项政策时，既要看它公开承诺节省多少，也要同样重视它悄然消除的机会。',
    'as much by A as by B 表示两者同等重要，两个省略关系代词的从句分别修饰前面的名词。',
  ],
]
const whole = written(
  'translation',
  '46 · 英译汉',
  `When I started keeping a garden diary, I imagined that I would use it to remember the names of plants. It turned out to be a record of my mistakes. One spring I planted beans in the warmest corner of the garden, forgetting that a young tree would soon cover the ground with shade. By July there was hardly a bean to pick.

The following year I read the entry before buying seeds. Instead of moving the tree or giving up on beans, I asked a neighbour if I could use a narrow strip beside her fence. In return I offered her some of the salad leaves that grew well in my shady corner. We have shared the two gardens ever since. Looking back, I am grateful that I wrote down what went wrong, even on days when I was tempted to leave the page blank.`,
  `刚开始记园艺日记时，我以为自己会用它来记植物的名字。结果它倒成了我的失误记录。有一年春天，我在花园最暖和的角落种下豆子，却忘了小树很快就会遮住那里的阳光。到了七月，几乎没有豆子可摘。

第二年，我买种子前读了这篇日记。我没有移树，也没有放弃种豆，而是问邻居能否借用她家篱笆旁的一小块地。作为回报，我把自己家背阴角落里长得很好的生菜分给她一些。从此我们一直共用这两个花园。回过头看，我很庆幸当时写下了出错的地方，哪怕有些日子我真想让那一页空着。`,
  '先按两个年份切分。turn out 引出预期落差，hardly 是否定。instead of 排除两个选择，in return 表交换。末句 tempted 只表达念头，不能译成实际留白。',
  15,
)
export function graduatePaper(one: boolean): Block[] {
  return [
    one ? clozeOne : clozeTwo,
    ...(one ? readingsOne : readingsTwo),
    one ? m1 : m2,
    ...(one
      ? translations.map(([body, ref, why], i) =>
          written('translation', i + 46 + ' · 英译汉', body, ref, why, 2),
        )
      : [whole]),
    one
      ? written(
          'writing',
          '51 · 应用文',
          'Write a notice in about 100 words recruiting volunteers to record oral histories in your neighbourhood. Specify the duties, preparation and application procedure. Sign it Community History Club.',
          `Notice

Our Community History Club is looking for six volunteers to record the memories of former railway workers this summer. Working in pairs, you will arrange a meeting with a resident, ask for permission to record the conversation and prepare a short written summary afterwards.

No previous experience is necessary. We will hold a practice interview in Room 204 at 3 p.m. on Friday. Please bring a phone and a pair of headphones. To apply, leave your name, contact details and two available afternoons at the club desk by Thursday noon.

Community History Club`,
          '公告先亮明招募对象。第二句并列任务动词。培训时间、携带物品、报名方式和截止日期构成可执行信息，结尾用指定组织署名。',
          10,
        )
      : written(
          'writing',
          '47 · 应用文',
          'Your classmate Alex missed a workshop on job interviews. Write an email in about 100 words summarising two useful tips and proposing a practice session. Sign as Li Ming.',
          `Dear Alex,

I took notes at the workshop yesterday and thought you might find two suggestions useful. First, prepare a short story about a problem you solved rather than simply calling yourself reliable. Second, read the job description again before the interview and prepare a question about the work that it does not answer.

Would you like to try a practice interview in the library at four on Wednesday? Bring the advertisement for the job you want. We can take turns asking questions and recording our answers, then decide which examples are most convincing.

Best wishes,
Li Ming`,
          '邮件承接缺席背景，两条建议分别处理展示能力与准备提问。练习邀请写清时间、地点与活动，语气适合同学。',
          10,
        ),
    one
      ? written(
          'writing',
          '52 · 论说文',
          'Write 160–200 words describing this scene, explaining its meaning and giving your opinion. Two students stand beside a river. One holds a phone displaying a perfect digital map. The other is testing the depth of the water with a stick before they cross.',
          `Beside a river, two students are considering how to reach the opposite bank. One has found a neat route on a digital map. The other is leaning over the water with a stick, trying to discover how deep the river actually is.

The contrast invites us to consider the distance between a representation and the conditions it claims to describe. A map may show that a crossing existed when someone surveyed the river. It cannot guarantee that a storm last night left the crossing safe. Equally, a stick can tell the students little about the road that awaits them on the other side.

I would therefore combine the two approaches. When planning a research project, for example, I read published accounts to decide where to begin. I then test my questions in a short interview before inviting a larger group to participate. The first conversation often exposes an assumption that looked perfectly reasonable on paper. The best use of a plan is to guide our attention towards the details that still need checking.`,
          '场景用文字描述。首段并置两种行为，第二段分别指出工具边界，第三段由立场过渡到研究实例。只写反对手机会丢失地图的作用。',
          20,
        )
      : written(
          'writing',
          '48 · 图表作文',
          'Write about 150 words describing the table and commenting on the changes. How students reached a fictional campus (percentage of trips)\n\nYear       Bus       Bicycle       Car\n2019       40           25             35\n2025       45           40             15',
          `The table compares three ways of travelling to a university in 2019 and 2025. The bus remained the most popular option, accounting for 45 percent of trips in the later year. Cycling experienced the largest increase, rising from a quarter of all trips to 40 percent. Meanwhile, the share of journeys made by car fell by twenty percentage points.

Several factors might help explain the shift. A continuous cycle route could make the bicycle attractive to students who once depended on a lift. More frequent buses would also give those living further away a practical alternative to driving. The table alone cannot tell us which factor mattered more.

To support the change, the university could provide covered bicycle parking near lecture halls and coordinate evening bus services with the end of classes. A short survey of commuters would help determine which investment to make first.`,
          '首段写领先项和最大变化。35% 到 15% 是下降 20 个百分点。原因使用推测语气，结尾给出对应措施，不把假设当作图表事实。',
          15,
        ),
  ]
}
