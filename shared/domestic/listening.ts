import { passage } from './bank.ts'
const sound = (name: string, body: string, rows: string, points = 1) =>
  passage(name, body, rows, true, points)
export const fourAudio = [
  sound(
    '短篇新闻 1',
    `The west entrance of City Station will stay closed until Thursday. Workers replacing a ticket machine yesterday found a crack in the ceiling. The machine is now working but engineers have asked to inspect the entire roof before passengers return. Trains are running as usual. Passengers should use the entrance opposite the post office. Volunteers in orange coats will meet travellers at the bus stop and carry heavy bags up the steps. A lift at the north entrance is also available.`,
    `
听力原因|Why will the entrance remain closed?|The roof needs inspection.|A train has broken down.|Tickets are sold out.|Staff are on strike.|换机器是发现问题的背景。but 后的 roof inspection 才是继续关闭的原因。
听力细节|What will volunteers do?|Help with luggage|Repair the lift|Sell bus tickets|Check train times|orange coats 定位志愿者，carry heavy bags 对应帮助搬行李，电梯只是另一选择。`,
  ),
  sound(
    '短篇新闻 2',
    `A local bakery is asking customers to bring back the thick paper bags used for its bread. Starting on Monday, customers returning five clean bags will receive a free roll. The bags will go to a nearby fruit farm rather than back into the shop. Workers there will use them to protect young pears from insects. The bakery had considered buying smaller bags to reduce waste, but customers said they often used the existing ones for their lunch.`,
    `
听力数字|How can a customer earn a free roll?|Return five bags|Buy three loaves|Visit a farm|Order lunch on Monday|Monday 是活动开始日，数量条件是 five clean bags，不能把时间当领取条件。
听力用途|How will the farm use the bags?|To cover fruit|To transport bread|To pack lunches|To store seeds|rather than 表明去向改变，protect young pears 是防虫保护，不是食品运输。`,
  ),
  sound(
    '短篇新闻 3',
    `A town on the coast will switch off the lights on its old bridge for two hours every night in April. Volunteers recently filmed young birds circling the lamps instead of flying out to sea. The experiment was suggested by a fishing group whose members first noticed the problem last spring. For safety, low lights along the footpath will remain on. Researchers will compare recordings from the bridge with those made at a second bridge further south, where the lighting will stay unchanged. They expect to report in June.`,
    `
听力主旨|What is the purpose of the experiment?|To help birds find their way|To save money on road repairs|To attract tourists|To test a fishing boat|幼鸟绕灯而飞偏离方向，是关灯干预的动机。节省开支未被提出。
听力细节|What will remain lit?|The footpath|The fishing boats|The whole bridge|The research office|for safety 引出保留照明的例外，范围仅限人行道。
听力推断|Why is a second bridge mentioned?|It provides a comparison.|It will be removed.|It needs new lamps.|It is closed to traffic.|第二座桥照明不变，可作为比较对象，关键词是 compare 和 unchanged。`,
  ),
  sound(
    '长对话 1',
    `W: I heard you were giving up your Saturday stall at the market. Have sales fallen?
M: Quite the opposite. I sell all my soup by noon. But getting up at four to cook after working late on Friday is wearing me out.
W: Could you prepare it on Friday afternoon?
M: I teach until five. My neighbour offered me his kitchen on Thursday, but it has almost no room for cold storage.
W: The community centre has a large fridge. Our cooking club uses it on Thursday evenings. Why not join us?
M: Would I have to teach a class?
W: No, members just help clean the kitchen once a month. You would need to label your containers.
M: That sounds possible. I will ask the manager about bringing in food for sale before I pay the membership fee.
W: Good idea. She's usually at the front desk after lunch.`,
    `
听力原因|Why is the man thinking of leaving the market?|He finds the hours exhausting.|His sales have dropped.|He dislikes soup.|The market is closing.|Quite the opposite 否定销售下降。凌晨四点起床与周五晚班冲突是根因。
听力细节|What is wrong with the neighbour's kitchen?|Too little refrigerated space|No running water|An expensive rent|An inconvenient location|听到 Thursday 后紧接 but，cold storage 是限制条件。
听力细节|What must club members do monthly?|Clean the kitchen|Teach a lesson|Buy a fridge|Cook for a market|No 否定授课要求。贴标签也需要做，但与 monthly 对应的是清洁。
听力意图|What does the man plan to check?|Whether commercial food is allowed|Whether the market sells labels|Whether Friday classes are cancelled|Whether the manager cooks soup|before I pay 限定下一步，food for sale 指商业用途。`,
  ),
  sound(
    '长对话 2',
    `M: Your first photography assignment is due on Friday. How is it going?
W: I took dozens of pictures of the new tower, but they look like postcards. I want to show how it changed the street.
M: Did you visit at the same time every day?
W: Usually at lunchtime, when the light is strong.
M: Try going before breakfast. The tower throws a long shadow across the old shops. One owner told me he has to turn on his lights now.
W: That gives me an idea. I'll photograph the shop windows from inside, looking out at the tower.
M: Ask first. Last year a student upset a shopkeeper by including a customer in a picture.
W: I'll take a copy of my assignment sheet so I can explain the project. Do I need to print the final photos?
M: No. Upload three images with a paragraph explaining your choice.`,
    `
听力意图|What does the woman want to capture?|The impact of a new building|The price of postcards|The history of cameras|A holiday abroad|but 后指出普通风景照片不满足需求，真正关注的是街道变化。
听力原因|Why does the man suggest an early visit?|The shadow will be visible.|Shops will offer discounts.|The street will be closed.|The deadline is at dawn.|清晨的长阴影影响店面照明，是拍摄变化的证据，强光是原来的中午条件。
听力推断|What concern does the man express?|Getting permission|Buying equipment|Changing the deadline|Printing costs|Ask first 后举顾客入镜引发不满的例子，说明要征得同意。
听力数字|What should the woman submit?|Three images with an explanation|A printed postcard|Two shop interviews|All her pictures|最后一句 upload 排除打印，three 限定数量，还要附一段说明。`,
  ),
  sound(
    '听力篇章 1',
    `When I began coaching a children's running club, I put a clock at the finish line. The quickest runners loved it. Several others started arriving late enough to miss the first race. I thought the early start was the problem until a parent told me her son was afraid of finishing last in front of his friends. I replaced the race with a challenge. Each child predicted how long a lap would take and tried to finish as close to that time as possible. Watches were left with me. Suddenly the slowest runner could win. Attendance improved, and by the end of term the children could describe exactly how a hill changed their pace. I still use the clock, but it faces me now.`,
    `
听力原因|Why did some children arrive late?|They feared public comparison.|They had no watches.|Their parents worked late.|They disliked the coach.|教练先猜开始过早，until 后用家长证词修正。要区分猜测与证据。
听力细节|How was the new winner chosen?|By accuracy of a prediction|By the shortest lap time|By the number of hills climbed|By a vote|as close to that time as possible 指实际与预估之差，最慢者也可能获胜。
听力结果|What did the children learn?|How terrain affects pace|How to repair a clock|How to organise a race|How to read a map|结尾 hill changed their pace 是具体学习成果，出勤改善是另一结果。`,
    2,
  ),
  sound(
    '听力篇章 2',
    `For years our museum sold postcards showing the front of objects. We recently asked visitors to choose the view they wanted. To our surprise, the back of a wooden chair received the most votes. On it a child had scratched a small sailing boat. The mark was difficult to see in the exhibition because the chair stood against a wall. A school group discovered it during a tour of the storage room and wrote about it in a class newsletter. We moved the chair to the centre of the gallery and placed a mirror beneath the seat. Visitors can now see a date written underneath as well. We have stopped short of naming the artist who drew the boat. The family that donated the chair remembers several children playing with it.`,
    `
听力细节|Which view was most popular?|The back of a chair|A complete ship|The gallery entrance|The front of a desk|船是刻在椅背上的图案，题目问视角，不能用图案代替物体。
听力细节|Who discovered the drawing?|Visiting pupils|The donor's parents|A postcard seller|A furniture maker|a school group 与 visiting pupils 同义，捐赠家庭出现在末句。
听力原因|Why is the artist unnamed?|Several children could have made the mark.|The drawing has faded entirely.|The chair is on loan.|The date cannot be read.|末句 several children 说明无法唯一归属，镜子已能看清日期。`,
    2,
  ),
  sound(
    '听力篇章 3',
    `At our college, the first attempt to collect rainwater was a disappointment. A large tank beside the sports hall filled quickly in winter but was empty by the time the gardeners needed it in July. We suspected a leak. A student covered the outlet for a week and found the water level unchanged. She then followed the pipe and discovered that the tank supplied the showers after football practice. An old drawing of the building had failed to show the connection. Instead of cutting the pipe, the college installed a second, smaller tank beside the greenhouse and connected it to the roof directly above. Students now measure both tanks every Friday and post the figures on a board in the dining hall. The project has attracted a geography teacher who plans to use the records in a class about seasonal demand.`,
    `
听力主旨|What problem started the investigation?|No water was left for summer gardening.|The roof collapsed in winter.|The dining hall closed.|The greenhouse was too cold.|冬季迅速灌满和七月缺水构成反差，后面都在追查水的去向。
听力推断|What did covering the outlet suggest?|The tank itself was unlikely to leak.|Rainfall was increasing.|Gardeners used too much water.|The drawing was accurate.|封住出口后水位不变，削弱箱体漏水解释，并不能据此推断降雨量。
听力细节|Where did the water actually go?|To sports showers|To an office|To a nearby farm|To a swimming pool|followed the pipe 后出现调查结论，足球训练后的淋浴用掉了水。
听力细节|How will a teacher use the records?|To explain changes in demand|To sell new tanks|To select football players|To repair a roof|结尾 geography teacher 与 seasonal demand 连读，课堂用途是解释需求的季节变化。`,
    2,
  ),
]
export const sixAudio = [
  sound(
    '长对话 1',
    `W: You spent a year translating a guide to local trees. Why does your name appear beside that of a carpenter?
M: I could translate the scientific descriptions. What I couldn't tell was which of three local names people actually used for the wood once it reached a workshop.
W: Couldn't a dictionary settle that?
M: The dictionary listed all three as equivalent. My collaborator took me to a timber yard. He asked for a piece suitable for a drawer, and the seller immediately ruled out two of the names. They referred to wood cut in a different way.
W: Did that change the structure of the book?
M: Quite radically. Each entry now starts with a job someone might want to do. The botanical index is still there at the back.
W: And the publisher agreed?
M: After we tested two sample entries at an evening class. The students found the right material in half the time, though they made just as many spelling mistakes.`,
    `
听力原因|Why did the translator need a collaborator?|To understand trade usage|To identify a tree disease|To negotiate royalties|To illustrate leaves|问题是木材进入作坊后的实际叫法，科学描述反而能独立处理。
听力推断|What did the timber-yard visit reveal?|Cutting methods affected terminology.|The seller rejected every name.|Local wood was unavailable.|Drawers required imported timber.|词典视为等义，卖方却按切割方式区分，说明语境改变可替换性。
听力细节|How are entries now introduced?|By a practical task|By a Latin name|By a map|By price|each entry starts with a job，植物索引仍在末尾，不是开头。
听力结果|What improved in the trial?|Speed of selection|Spelling accuracy|Workshop attendance|Printing quality|half the time 修饰找到材料所需时间。though 明示拼写错误数未变。`,
  ),
  sound(
    '长对话 2',
    `M: Your theatre has stopped selling season tickets. Did regular audiences object?
W: A few did, especially those who liked having the same seat. But the bigger issue was that half the subscribers lived outside town. When the last train was cancelled, whole rows stayed empty although we had turned people away.
M: Couldn't they resell their seats?
W: They could in principle. In practice a cancellation was often announced after our box office closed. Now members buy credits and confirm attendance by noon on the day of a performance. Unclaimed seats go on general sale immediately.
M: Doesn't that make income less predictable?
W: We still collect the money in September. What varies is which plays people choose. Our new headache is the demand for Friday comedies. We are considering an extra performance on Thursday, with an earlier finish for people travelling by rail.
M: So transport is still shaping the programme.
W: More than the reviews, some weeks.`,
    `
听力原因|Why did empty rows particularly trouble the theatre?|Other potential spectators had been refused.|Actors could see the station.|Subscribers wanted refunds in cash.|The reviews were negative.|although 把空座与拒绝其他观众并置，损失在于原本有人愿意入场。
听力细节|Why was resale often impractical?|The office closed before the announcement.|It was forbidden by contract.|Tickets carried photographs.|The train arrived early.|in principle 承认可行，in practice 后才给现实障碍，注意事件先后。
听力细节|What remains unchanged?|The month when money is collected|The seat assigned to each member|Friday's closing time|The number of subscribers|still collect in September 回答收入质疑，选择哪部戏才是变量。
听力推断|What is the proposed Thursday show intended to do?|Ease demand while accommodating rail users|Replace all Friday performances|Attract theatre critics|Reduce the membership fee|extra 对应分流，earlier finish 对应赶火车。演出仍在考虑，未宣布取消周五。`,
  ),
  sound(
    '听力篇章 1',
    `In a trial of anonymous hiring, a design firm removed names and photographs from applications. Yet the reviewers could often guess which college an applicant had attended. Each school taught a distinctive way of presenting the stages of a project. The firm then asked everyone to reorganise their work using the same sequence of headings. Agreement among reviewers increased. Curiously, the change made it harder to assess a skill the firm valued highly, the ability to explain a complicated process to a client. By imposing a clear order the company was doing part of that job for the candidate. It now uses the common format for initial screening and asks shortlisted designers to present a fresh problem in a format of their own choosing.`,
    `
听力细节|What disclosed applicants' educational backgrounds?|The arrangement of their portfolios|Their photographs|Personal signatures|References from clients|删去姓名照片后仍可通过学校特有的项目展示顺序推测背景。
听力推断|What was a drawback of standardisation?|It masked a communication skill.|It reduced reviewer agreement.|It excluded all new graduates.|It raised printing costs.|统一顺序代替应聘者完成组织材料的工作，评委意见更一致与能力更易观察不能混淆。
听力结果|What happens after initial screening?|Candidates choose how to present a new problem.|Reviewers remove another set of names.|Colleges supply marked assignments.|Applicants repeat the original format.|末句区分初筛的统一格式和入围后自主展示，听清 shortlisted。`,
  ),
  sound(
    '听力篇章 2',
    `A coastal research team set out to date a line of abandoned fishing huts. The roofs had been replaced repeatedly, so the age of the timber said little about the original settlement. A retired postal worker suggested looking at the route taken by the village mail carrier. Until a footbridge was built, letters for the huts were left at an inn. After the bridge opened, the carrier was paid for an extra mile. The payment first appeared in an account book dated nineteen thirty-two. That gave the researchers a latest possible date for the settlement, rather than a precise year of construction. Interviews with former residents then led them to a photograph taken in nineteen twenty-eight. The huts are just visible in the background of a family picnic. A new exhibition pairs the picture with a page from the accounts, inviting visitors to explain why the earlier image changes the conclusion.`,
    `
听力原因|Why was the roof timber unhelpful?|It had been replaced repeatedly.|It had been exported.|Its species was unknown.|It had never been cut.|屋顶多次更换使木材年代与最初建造时间脱钩，没有提及树种。
听力细节|What changed after the bridge opened?|The carrier was paid for a longer route.|The inn received all the letters.|The huts were demolished.|Mail delivery ceased.|桥前信件留在旅店，桥后多走一英里并获补贴，注意前后顺序。
听力数字|Which year appears in the payment record?|1932|1928|1923|1938|补贴账本对应 1932，1928 是照片年份，问题限定 payment record。
听力推断|What does the picnic photograph establish?|The huts existed by 1928.|The bridge was built in 1928.|The huts were built on the picnic day.|The account book was forged.|照片只给出存在时间上界，不能确定建造日，也没有否定账本。`,
  ),
  sound(
    '讲座 1',
    `Today I want to examine a familiar promise in public transport planning, that a new connection will save passengers time. Imagine a bus route serving two factories. A proposed direct service cuts ten minutes from the journey between them but runs only once an hour. A worker whose shift ends just after a departure may now spend longer getting home. Travel surveys often miss that loss because they start the clock when a passenger boards. We asked volunteers to record the moment they were free to leave work instead. The resulting diaries also revealed something unexpected. Workers who could choose when to leave were more likely to take the direct service and more likely to report savings. A survey confined to its passengers would therefore exaggerate the benefit to the workforce as a whole. In your assignment, include a person who considered the service and rejected it.`,
    `
听力主旨|What does the speaker question?|How time savings are measured|Whether factories need workers|The safety of direct buses|The price of fuel|开头提出节时承诺，后文检验计时边界和样本选择，焦点是测量方式。
听力细节|When did volunteers begin timing?|When free to leave work|When boarding a bus|When buying a ticket|When arriving home|instead 标记新方法，要从可以离开时开始，才能计入等车时间。
听力推断|Why include someone who rejected the service?|To reduce selection bias|To determine the driver's wages|To measure factory output|To test a new ticket machine|时间灵活者更可能乘坐且更受益，只调查乘客会高估全体收益，加入拒用者能补足样本。`,
    2,
  ),
  sound(
    '讲座 2',
    `Suppose two laboratories report identical estimates of a river's depth. Would that count as independent confirmation? Before answering, ask where the laboratories obtained their instruments. In one survey both teams hired equipment from the same supplier. A technician had entered the wrong value for the distance between a sensor and the surface of the water. As a consequence, the two estimates agreed almost perfectly and both were wrong. The mistake emerged only when a student compared the electronic readings with the mark left by the water on a bridge pillar. You might conclude that a simple method is always superior. That is not my point. The mark itself could have been left by a passing boat. What matters is that the two methods are unlikely to fail for the same reason. When planning a second measurement, spend less time matching the first team’s equipment and more time listing the assumptions you could challenge.`,
    `
听力原因|Why did the estimates agree?|Both shared a calibration error.|The river was perfectly still.|The teams exchanged results.|Both relied on a boat.|同一供应商设置了错误的传感器距离，一致性来自共同误差，非精确证据。
听力细节|What exposed the mistake?|A comparison with a water mark|A call from the supplier|A third identical instrument|A calculation of boat speed|only when 后是发现契机，学生将电子读数与桥墩水痕对照。
听力主旨|What does the lecturer recommend?|Using methods with different vulnerabilities|Rejecting electronic instruments|Ignoring simple observations|Repeating the same setup exactly|That is not my point 否定简单方法永远更好，真正要求两种方法不因同一原因失效。`,
    2,
  ),
  sound(
    '讲座 3',
    `My subject is the afterlife of temporary buildings. When an exhibition ends, organisers often announce how much material can be reused. Notice the word can. It describes a possibility at the drawing board. To find out what actually happened, my team followed the components of a temporary hall for eighteen months. The steel beams were sold within a week because their dimensions matched those in a widely used catalogue. The wooden panels, though in excellent condition, had been cut to fit a curved wall. They spent a year in storage before a local theatre took a few for scenery. Transport was the decisive issue for the rest. By the time the owner found a buyer, moving the panels would have cost more than making new ones nearby. For our next project, we intend to invite prospective users to the first design meeting. A builder who already knows where a wall is going next may draw it rather differently.`,
    `
听力主旨|What distinction is central to the lecture?|Potential reuse versus actual reuse|Wood quality versus steel strength|Public versus private exhibitions|Drawing versus photography|强调 can 后区分设计时的可能性与展后真实流向。
听力原因|Why were the beams sold quickly?|They came in standard sizes.|They had decorative curves.|A theatre needed a stage.|They were given away.|dimensions matched a catalogue 表示尺寸标准化，剧院取走的是木板。
听力细节|What prevented further sales of panels?|The cost of moving them|Damage during the exhibition|A complete lack of buyers|A shortage of storage space|最终找到了买方，但运输比就地新制更贵，不能选完全没有买家。
听力意图|Why invite future users to an early meeting?|To let later needs shape the design|To shorten the exhibition|To train them in transport law|To replace the organising team|最后一句说明预知下一个用途可能改变最初设计，邀请用户是为了提前纳入需求。`,
    2,
  ),
]
