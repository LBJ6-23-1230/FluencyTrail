import { passage, gap, match, written, type Block } from './bank.ts'
import { fourAudio, sixAudio } from './listening.ts'
const four = [
  gap(
    '选词填空',
    `An empty shop beside our campus has become a bicycle workshop. It is _ by student volunteers who teach visitors to make simple repairs. The aim is to help riders become more _ of professional help. At the entrance, a board lists the tools _ for each job. Riders can borrow them without paying a _, provided they return everything before closing time.

Demand was _ high in September, when new students arrived. To _ long waits, the volunteers began offering short group lessons. Each lesson _ on one common problem, such as a flat tyre. Participants then practise in pairs and _ their work with a partner. An online guide is updated _ so that riders can repeat the steps at home. The organisers hope the project will _ more people to cycle to class.`,
    `
run|被动结构 is run by 表示由谁运营。volunteers 是施事者，不能填主动谓语。
independent|become 后接形容词，independent of 与后面的介词搭配，表示减少对专业帮助的依赖。
required|工具与具体任务之间是被需要的关系，用过去分词作后置定语。
fee|a 后跟单数名词，pay a fee 指交费，结合归还条件可知借用免费。
particularly|修饰 high 需副词，九月新生来到造成需求尤其高，不能用描述规律频率的 regularly。
reduce|to 后用原形，开小组课为缩短等候，reduce 与 long waits 搭配。
focuses|单数主语 lesson 后接第三人称单数，focuses on 表示聚焦一个问题。
check|与 practise 并列用原形，结对后互查成果符合语义。
regularly|置于 updated 之后修饰更新动作，表示定期维护，非高低程度。
encourage|will 后接原形，encourage somebody to do 表示鼓励某人行动。`,
    'fee required regularly independent reduce particularly check narrow focuses running encourage length run careless supplies',
  ),
  match(
    '长篇阅读 · A street of open kitchens',
    `A row of shops near the river used to go quiet after six. Residents asked for more restaurants, but several cooks said they could not risk a year's rent before finding out whether anyone liked their food.
The town offered a former school kitchen to a group of cooks for three months. Each could use it on one evening a week. The participants shared a single room for storing dry ingredients and took turns cleaning the floor.
The first menus appeared only on a website. A retired teacher pointed out that some of the closest neighbours had never seen them. She now writes the week's dishes on a board beside the bus stop.
A chef who planned to sell hot soup discovered that late customers mostly wanted something to take home for breakfast. She began baking small rolls in the last hour and now sells more bread than soup.
The kitchen has no tables for customers. On fine evenings people carried their food to the river wall. The town later installed benches further from the water after several parents raised concerns about young children.
A rule requiring every cook to bring fresh ingredients each day led to a surprising amount of waste. A farmer suggested selling smaller baskets of mixed vegetables. Cooks could order these the night before.
A group of business students offered to prepare a financial report. The cooks agreed on condition that the report include the hours spent shopping and cleaning. Both were missing from the original estimate of costs.
Some neighbours worried that the project would compete unfairly with existing shops. In response, the organisers printed a map of local cafés and put a copy in every order. Two cafés later asked to buy bread from the kitchen.
On winter nights, when few people wanted to walk to the river, the cooks began collecting orders by phone. A taxi company offered a single delivery round at a fixed price, provided the bags were ready by seven.
Three months proved too short to judge the long-term demand for each menu. The school offered a further term but needed the room on Wednesdays. The cooks agreed to take turns giving up a night.
One cook has since rented a small shop across town. She still returns on Mondays, this time to show new members how to estimate the amount of food to prepare. She says she learned most from the nights when almost nothing sold.
The council now receives calls from other districts. Its first piece of advice is to look at the timetable of an existing building before drawing plans for a new one. A room can be empty for years in the evening while remaining busy every morning.`,
    `
G|Work outside cooking itself had been left out of a calculation.|G 段 original estimate 漏掉购物和清洁时间，属于隐形成本。
C|A resident found a way to reach people who missed digital notices.|C 段退休教师用车站黑板弥补网站覆盖不足。
J|An extension required a compromise over one weekday.|J 段 further term 是延期，周三交还教室需轮流让出一晚。
A|A long financial commitment discouraged potential traders.|A 段承担一年租金对应 long financial commitment，尚无顾客反馈使风险更高。
I|One firm set a deadline for collecting several orders together.|I 段出租车公司一次配送，条件是七点前备齐订单。
E|Seats were located in response to a safety concern.|E 段因家长担心孩子近水，座椅设在更远处。
K|A former participant now helps others plan quantities.|K 段已开店的厨师回来教新人估算备餐量。
F|A supplier offered to change the size of its product.|F 段农户提出 smaller baskets 来减少浪费，区别于 D 段改变菜品。
H|An effort to support competitors led to a business opportunity.|H 段附咖啡馆地图回应竞争疑虑，随后收到采购面包的询问。
D|A seller adjusted production to an unexpected morning need.|D 段夜间顾客要的是次日早餐，促使厨师改做面包。`,
  ),
  passage(
    '仔细阅读 1',
    `For the last ten years a charity has delivered books to children living far from public libraries. Each child used to receive a bag of five books chosen by a teacher. The charity measured its success by counting how many bags it sent out.

A new director asked a different question. How often did children open the same book twice? Volunteers visited homes and found that younger children often returned to a picture book, especially when an older family member could tell the story in a local language. Some longer books, though judged suitable for the children's age, were never opened.

The charity experimented with a smaller bag. Children chose two books from a list and received a third chosen by a volunteer. The cost of delivery fell. More surprisingly, the number of evenings on which families reported reading together rose. Parents said their children were eager to show them what they had chosen.

The volunteer's choice still matters. A boy who had picked two football stories discovered a collection of poems in his bag. The next month he asked for another. The director would like to preserve that element of surprise while giving children a reason to look forward to the delivery.`,
    `
细节|What was the original measure of success?|Bags distributed|Books read twice|Time spent reading|Children's test scores|第一段结尾 counting bags 是旧指标，重复阅读是新主管的问题。
细节|What helped younger readers revisit a book?|A relative telling the story in a familiar language|A higher price|A longer story|A compulsory test|especially when 引出家庭成员用当地语言讲述的促进条件。
推断|Why might shared reading have increased?|Children wanted to share their own choices.|The charity delivered more books.|Adults had to write reviews.|The list excluded picture books.|家长报告孩子想展示自己的选择。书袋反而缩小，不能归因为书量增加。
例证|What does the boy's experience illustrate?|An unexpected book can broaden interests.|Poetry is always easier than fiction.|Children prefer sport to everything.|Volunteers should decide every title.|原选足球，意外读诗又主动索求，例子说明保留意外发现的价值。
主旨|What approach does the director favor?|Combining choice with discovery|Ending home deliveries|Judging books by length|Returning to teacher-only selection|末段同时保留 surprise 与主动选择，避免选择完全由一方决定的选项。`,
  ),
  passage(
    '仔细阅读 2',
    `The first time my town painted a line down the middle of its busiest park path, cyclists cheered. They finally had a space of their own. Walkers were less pleased. The line ran straight across the place where families queued for ice cream, putting anyone waiting for a cone in the cycle lane.

The park manager moved the ice cream cart to a wider part of the path. That solved one problem but revealed another. At the main gate people entering the park tended to look at the lake ahead of them, not at the ground. They noticed the painted symbols only after a cyclist rang a bell.

An art class offered to design a sign. Instead of choosing the most attractive drawing, the manager printed three versions and put each at the gate for a weekend. Students counted how often people had to change sides suddenly. The best sign used just two large arrows and no words.

The students had hoped to repeat the experiment during a summer festival. Rain kept the crowd away, so the manager has delayed a decision on permanent signs until next year. A quiet weekend, she says, tells you little about a gate through which hundreds of people are trying to pass at once.`,
    `
细节|Why did walkers dislike the new line?|A queue extended into the cycle lane.|The lake was closed.|Bicycles were banned.|The cart was removed immediately.|第一段说明排队者落入车道，后文移车是应对措施。
因果|Why did people miss the painted symbols?|Their attention was on the lake.|They could not read English.|The paint had disappeared.|The gate was locked.|第二段 look at the lake 与 ground 对照，问题是注意位置而非语言。
细节|What did students count?|Sudden changes of side|Bells sold|Votes for drawings|Visitors buying ice cream|选标志的行为指标是突然换边频次，不是投票或审美。
细节|What characterised the most successful sign?|Two arrows without text|Several written warnings|A picture of the lake|A map of the town|第三段结尾 just 与 no 限定数量和文字两个要素。
推断|Why postpone a permanent choice?|The sign needs testing in a crowd.|Students rejected the results.|The path will be removed.|The festival damaged the signs.|降雨使节日人流不足，尚不能将普通周末效果外推到高峰。`,
  ),
]
const six = [
  gap(
    '选词填空',
    `For a long time urban planners treated shadows as an _ consequence of building upwards. The usual response was to _ the height of new buildings near important public squares. Today, as summer temperatures rise, some planners regard shade as a scarce _ that ought to be shared more fairly.

One team has developed a model that _ the path of a shadow throughout the day. By combining these calculations with pedestrian counts, researchers can _ locations where a small shelter would benefit a large number of people. The results are sometimes _. A street lined with trees may still offer little protection at noon if the trees stand on the wrong side.

The model is not intended to _ local observation. It cannot, for example, tell whether a shaded bench is _ accessible to a wheelchair user. Instead, it helps officials decide where to conduct more _ surveys. Residents are then invited to _ the proposed changes before construction begins.`,
    `
unavoidable|an 后需以元音音素开头的形容词修饰 consequence，旧观念视阴影为高楼难免的副作用。
restrict|to 后用动词原形，限制楼高才可能减少对广场的遮挡。
resource|scarce 后接可被分配的名词，that ought to be shared 提示资源属性。
predicts|先行词 model 为单数，定语从句谓语要有第三人称单数形式，模型预测轨迹。
identify|can 后接原形，结合人流数据来识别适合设置遮棚的地点。
counterintuitive|下句有树却未必遮阳，例子解释结果有悖直觉。选表语形容词。
replace|否定句与后文不能判断无障碍条件呼应，说明模型无法取代现场观察。
readily|修饰 accessible 需副词，readily accessible 表示容易接近或使用。
detailed|more 后为修饰 surveys 的形容词，前期筛选定位后再做深入调查。
evaluate|邀请居民在施工前评估拟议变更，evaluate 与 proposed changes 语义相配。`,
    'identify regularly unavoidable detailed replaces restrict readily predicts resource counterintuitive displaced evaluate replace variety estimates',
  ),
  match(
    '长篇阅读 · The hidden cost of a clean dataset',
    `The easiest way to improve the apparent quality of a dataset is to remove awkward entries. A public agency discovered this when a contractor presented a beautifully consistent list of street addresses. Several hundred families living along unnumbered lanes had vanished from it.
Consistency is attractive for good reasons. A parcel cannot easily be routed if one database treats a building name as a street and another puts it in a field reserved for the district. Common conventions make services cheaper to coordinate.
The problem begins when a convention for exchanging information becomes a test of whether a place exists. A field that refuses to accept a blank house number forces the person entering the data to invent a number or abandon the entry altogether.
Field workers developed their own solution. They entered the distance from the nearest bridge in the number field and kept a separate notebook explaining the practice. The arrangement worked until a new employee sent letters to a series of apparently enormous apartment buildings.
The incident was initially described as a training failure. Later interviews showed that staff had repeatedly asked for a space in which to describe landmarks. Each request had been closed because the software already met the formal specification.
One town experimented with a second address line that could accept ordinary sentences. Postal workers appreciated the additional detail. Emergency crews were less enthusiastic because a paragraph of directions was hard to interpret while driving.
A compromise emerged when residents were asked to mark shared meeting points on a map. The ambulance service could navigate to a recognised point, while a local volunteer would direct the crew along the final stretch of lane.
The map became obsolete surprisingly quickly. A shop closed, a footbridge moved and a painted wall was covered by an advertisement. The cost of keeping references current had been absent from the project's initial budget.
Students proposed using photographs to document each change. The plan was dropped when residents pointed out that a photograph of a doorway might also identify a person who had good reason to keep a home address private.
At the next contract review the agency introduced a new measure. Evaluators would select a random group of homes by walking through a district, then try to find each one in the database. Previously they had drawn their sample from the database itself.
Under the new test a less orderly file sometimes performed better than the old one. It contained alternative names and unresolved notes, yet it represented more of the households that a delivery team might actually be asked to reach.
Other agencies have asked for a copy of the software. The director usually sends them the evaluation procedure first. Without an independent way of finding omissions, she argues, a faster system may simply make exclusion more efficient.`,
    `
E|An apparent lack of staff competence concealed a design problem.|E 段从 training failure 转到职员曾要求增加地标栏，说明故障归因变了。
J|The source from which inspectors selected cases was changed.|J 段原来从库中抽样，后来实地抽户再反查，变化在抽样框。
H|Maintaining a solution involved expenses nobody had allowed for.|H 段地标变动使更新成为持续成本，原始预算未列入。
B|Shared rules can reduce the effort of coordinating deliveries.|B 段借字段不一致的例子肯定统一约定的好处，避免只看全文批判态度。
I|A proposed use of images raised concerns about personal safety.|I 段门口照片可能暴露住址，隐私风险使方案被放弃。
D|A locally understood code confused a newcomer.|D 段员工把距离填入门牌栏，新人误读成大楼编号。
K|Greater coverage was achieved despite visible inconsistencies.|K 段以 yet 转折，别名和未处理备注虽不整齐却覆盖更多家庭。
F|Two types of public service reacted differently to a new field.|F 段邮递员与急救人员对自然语言地址的需求相反。
A|A seemingly improved list omitted an entire group of residents.|A 段列举清理后无门牌住户消失的现象，C 段才解释机制。
G|Residents helped divide a journey into two manageable stages.|G 段先到共享集合点，再由志愿者指最后一段路。`,
  ),
  passage(
    '仔细阅读 1',
    `An increasingly popular defence of remote work is that it gives employees back the hours once spent commuting. Economists can attach a value to those hours and set it against the cost of maintaining a second workplace at home. Such calculations usually assume that a minute released from travel becomes a minute available for some other purpose. The arithmetic is impeccable. The assumption is less secure.

In interviews with accountants who had recently begun working from home, a researcher encountered a curious complaint. Several participants missed the train journey they had once described as exhausting. Asked what they had done on the train, few mentioned anything particularly enjoyable. Some stared out of the window. Others mentally rehearsed a difficult conversation or simply let the events of the day lose their urgency.

What these workers missed, the researcher suggests, was a period during which neither colleagues nor relatives could reasonably demand their full attention. At home, an accountant who closed a spreadsheet at six might be expected to start preparing dinner at six minutes past. The formally available interval could be longer than before and yet contain no comparable stretch of unclaimed time.

A few interviewees had devised substitutes. One walked around the block before entering the kitchen. Another agreed with his family that a closed study door would remain closed for twenty minutes after his last meeting. These arrangements depended on space, cooperation and a degree of authority over one's schedule that cannot be assumed for every worker.

None of this amounts to a case for compulsory travel. It does suggest that surveys of time saved should ask who acquires the right to decide how those minutes are spent. An employer who fills a former commute with an early meeting may have captured much of a benefit publicly attributed to staff.`,
    `
态度|How does the author view conventional calculations?|They rest on a questionable premise.|They contain elementary numerical mistakes.|They overstate office maintenance costs.|They ignore the duration of journeys.|首段肯定算术而质疑释放的分钟是否可自由支配，不能把前提问题误作计算错误。
推断|Why were the interviews initially surprising?|An exhausting routine was also missed.|Nobody recalled a train journey.|Workers had refused remote work.|Accountants travelled for pleasure.|原本抱怨通勤疲惫的人又怀念通勤，反差并不要求旅途本身有趣。
词义|“unclaimed time” refers to an interval|free from legitimate demands by others|omitted from a payroll by accident|spent completing overdue work|reserved for domestic responsibilities|第三段先给定义，neither colleagues nor relatives 指没有他人可理所当然占用的时段。
例证|What do the two substitute routines illustrate?|A transition can be recreated under certain conditions.|Every home contains an adequate study.|Workers should extend their meetings.|Walking is more productive than planning.|例子后列出空间、合作与自主权，条件限制排除普遍有效的解读。
主旨|Which question would best improve a survey of remote work?|Who controls the time released by working at home?|How old are the trains used by staff?|Which software produces the fastest calculations?|What meals do accountants prefer?|末段追问决定权，提前开会的例子说明名义受益人与实际支配者可能不同。`,
  ),
  passage(
    '仔细阅读 2',
    `For decades, natural history collections were judged partly by the number of specimens they contained. Digitisation has supplied a new unit of achievement, the number of records placed online. A curator can now report that a drawer previously consulted by two specialists has been opened, virtually, to thousands of people. What is less often reported is how the decision to digitise that particular drawer was made.

Photographing a tray of butterflies mounted in a standard position is comparatively straightforward. A jar of small marine animals requires special lighting, and its handwritten label may be legible only from an angle that obscures the contents. Given a target expressed in records per week, a sensible manager will put the butterflies first. As more searchable images accumulate, researchers writing grant applications naturally select questions that can be answered with those images.

This is not simply a familiar story of popular species attracting disproportionate attention. Even within the same species, specimens collected by an expedition that used printed labels are more likely to enter the electronic record than those accompanied by a field worker's elaborate notes. The latter may contain the only surviving description of the habitat in which an animal was found.

One collection has begun publishing a rough inventory of what remains offline. A single line might indicate that a cabinet contains several hundred jars from a particular coast, without attempting to identify their contents individually. The inventory attracts relatively few clicks. It has, however, led to requests from researchers willing to contribute time to the cataloguing of precisely those materials.

The merit of such an inventory is that it makes an absence negotiable. A user who knows that material awaits description can argue for its inclusion. A user presented with a seamless search result has little reason to suspect that the boundaries of a research question have already been drawn in a museum storeroom.`,
    `
主旨|What concern motivates the first paragraph?|Selection behind digital access is insufficiently examined.|Physical collections no longer have users.|Curators oppose public access.|Museums have stopped counting records.|首段末句从上网数量转向为何选这个抽屉，关注的是选择机制。
因果|Why might butterflies be processed before marine specimens?|They help staff meet numerical targets.|They are biologically more important.|They require stronger lighting.|They have fewer potential researchers.|标准姿势便于拍摄，配合每周数量指标形成选择激励。特殊光线是瓶装样本的难点。
例证|What does the comparison of labels establish?|Bias can arise among examples of one species.|Handwritten notes never contain useful details.|Printed labels describe habitats better.|Expeditions collect only popular animals.|Even within the same species 明确限定比较层级。手写资料虽难录入却可能有唯一的栖息地信息。
细节|What resulted from publishing the rough inventory?|Offers of help with neglected material|A dramatic increase in clicks|Immediate identification of every jar|Closure of the physical collection|however 后是实际收益，点击量少与有人主动帮助并存。
词义|Making an absence “negotiable” means|allowing users to influence what is documented next|letting museums charge for missing objects|replacing lost animals with photographs|guaranteeing that all searches succeed|末段第二句直接解释，知道缺口才能争取纳入。可协商不等于保证全部上线。`,
  ),
]
export function collegePaper(low: boolean): Block[] {
  return [
    low
      ? written(
          'writing',
          '短文写作',
          'Write 120–180 words suggesting how your university could make better use of empty classrooms in the evening. Explain the problem and propose practical measures.',
          `Every evening, students at our university walk from building to building looking for a quiet place to study. At the same time, many classrooms remain empty because nobody knows whether they have been reserved. I suggest making this information available to everyone.

A simple online timetable could show which rooms are free after six. Each building could also display a printed list near the entrance for students whose phones have run out of power. To prevent a few groups from occupying all the rooms, the university could release a reservation if nobody arrives within fifteen minutes.

The plan could start in one building for a month. By counting visits and collecting comments from cleaners as well as students, the university could decide whether the benefits justify opening more rooms.`,
          '先用空教室与找不到座位的矛盾定位问题。两项措施分别解决信息和占位，试点段补充成本评估。注意建议常用 could。',
          15,
        )
      : written(
          'writing',
          '短文写作',
          'Write 150–200 words beginning with this sentence. “The ability to revise a decision is as important as the courage to make one.” Support your argument with an example.',
          `The ability to revise a decision is as important as the courage to make one. A difficult choice often requires us to act before we possess all the information we would like. Once a plan is in motion, however, it starts to produce evidence that was unavailable at the beginning.

Consider a student society that decides to hold career talks on Saturday mornings. The organisers may have sound reasons for avoiding weekday lectures. Yet if the first two events attract few students and a survey reveals that many work at weekends, persistence with the original timetable would serve little purpose. Moving the next talk to a weekday evening would preserve the aim while changing the means.

Revision need not mean responding to every complaint. Before launching a project, we can specify what evidence would justify a change and when we will examine it. Doing so makes it easier to distinguish a reasonable adjustment from an attempt to escape the discomfort of a demanding task.`,
          '完整保留指定首句。例证从制定、反馈走到修正，同时区分目标与手段。末段回应“随意动摇”的反方质疑并提出判断标准。',
          15,
        ),
    ...(low ? fourAudio : sixAudio),
    ...(low ? four : six),
    low
      ? written(
          'translation',
          '段落翻译',
          '近年来，一些城市把废弃的铁路改造成步行道。人们可以沿着旧铁轨散步，了解当地工业发展的历史。在一段穿过居民区的步道旁，志愿者种下了当地常见的花草。每到周末，附近的学生就来这里观察植物的变化，并把观察结果记录在小册子里。这条步道既为居民提供了休息的场所，也成了孩子们认识自然的课堂。',
          `In recent years, some cities have turned abandoned railway lines into walking trails. People can walk along the old tracks and learn about the history of local industry. Beside a section that runs through a residential area, volunteers have planted flowers and grasses common in the region. Every weekend, students from nearby schools come here to observe changes in the plants and record their findings in a booklet. The trail provides residents with a place to relax and also serves as an outdoor classroom where children can learn about nature.`,
          '近年来可用现在完成时。穿过居民区修饰步道的一段，可用 that 从句。记录结果用 record their findings 免重复，结尾用并列谓语呈现双重作用。',
          15,
        )
      : written(
          'translation',
          '段落翻译',
          '过去，许多传统村落的建筑技艺主要依靠师徒之间的口头传授。随着年轻人外出求学和就业，熟悉这些技艺的工匠逐渐减少。为了让传统工艺在现代生活中继续发挥作用，一些高校与当地社区合作，邀请老工匠参与乡村公共建筑的修缮。学生不仅要记录每一道工序，还要解释为什么在不同的气候条件下应当选用不同的材料。这种合作使年轻人有机会在实践中理解传统知识，也为村民改善居住环境提供了新的思路。',
          `In the past, building techniques in many traditional villages were passed down mainly by word of mouth from masters to apprentices. As young people left to pursue education and employment elsewhere, the number of craftspeople familiar with these techniques gradually declined. To keep traditional skills relevant to modern life, some universities have joined forces with local communities, inviting experienced artisans to help restore public buildings in villages. Students are required not only to document each stage of the process but also to explain why different materials should be used in different climates. This collaboration enables young people to understand traditional knowledge through practice and offers villagers fresh ideas for improving their living environment.`,
          '把“工匠减少”处理为 the number ... declined，避免人本身缩小的歧义。邀请工匠可用伴随分词，not only 和 but also 后保持不定式平行，末句并列两个受益对象。',
          15,
        ),
  ]
}
