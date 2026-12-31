import type { Lesson } from '../shared/types.ts'

const report = {
  skill: 'writing',
  section: 'Task 1',
  track: 'A',
  minutes: 20,
  minWords: 150,
  prompts: ['Summarise the information by selecting the main features.', 'Make comparisons where relevant.'],
} satisfies Partial<Lesson>
const letter = {
  skill: 'writing',
  section: 'Task 1',
  track: 'G',
  minutes: 20,
  minWords: 150,
} as const
const essay = {
  skill: 'writing',
  section: 'Task 2',
  minutes: 40,
  minWords: 250,
  prompts: [
    'Give reasons for your answer.',
    'Include relevant examples from your own knowledge or experience.',
  ],
} satisfies Partial<Lesson>

export const writing: Lesson[] = [
  {
    ...report,
    id: 'w-library',
    title: '图书馆借阅趋势',
    en: 'Library loans over time',
    level: 1,
    body: 'The table shows the number of loans of four types of material at a public library in three different years. Figures are in thousands.',
    table: [
      ['Material', '2014', '2019', '2024'],
      ['Printed fiction', '48', '42', '36'],
      ['Printed non-fiction', '24', '21', '18'],
      ['E-books', '4', '17', '41'],
      ['Audiobooks', '6', '9', '15'],
    ],
    tip: '先看哪些类别升降方向一致，再比较首尾排名。',
    strategy:
      '引言改写单位，概述写纸质与数字的相反走势。两个细节段分别比较纸质、数字借阅量。表里是借阅次数，不能据此推断读者人数。最后核对 41 代表 41,000 次。',
    sample:
      '【完整范文】\nThe table compares the numbers of items borrowed from a public library in four categories in 2014, 2019 and 2024. The figures are given in thousands of loans.\n\nOverall, borrowing of both types of printed book declined, whereas loans of e-books and audiobooks rose. Printed fiction was the most popular category in the first two years, but e-books had taken the lead by 2024.\n\nIn 2014, the library recorded 48,000 loans of printed fiction, exactly twice the figure for printed non-fiction. This ratio remained the same in the other two years. By 2024 the two figures had fallen to 36,000 and 18,000 respectively, a decrease of a quarter in each case.\n\nE-books started at just 4,000 loans, the lowest figure in the table. The number climbed to 17,000 in 2019 and then to 41,000 in 2024, putting e-books 5,000 loans ahead of printed fiction. Audiobook borrowing also increased, although more gradually, from 6,000 to 15,000 over the period.',
  },
  {
    ...report,
    id: 'w-commute',
    title: '三座城市的通勤方式',
    en: 'Travel to work in three cities',
    level: 1,
    body: 'The table shows the percentage of commuters in three cities who used each mode of transport as their main way of travelling to work in 2025.',
    table: [
      ['City', 'Car', 'Public transport', 'Cycling', 'Walking'],
      ['Alton', '56%', '28%', '6%', '10%'],
      ['Brentley', '32%', '45%', '15%', '8%'],
      ['Cranford', '25%', '30%', '31%', '14%'],
    ],
    tip: '静态比较看各行最高值，避免用 rise 表示城市间的差别。',
    strategy:
      '概述说明各市的主要方式有何不同。细节先比较汽车和公共交通，再归纳步行与骑行。写 56% 与 25% 的差值时用 31 percentage points。',
    sample:
      '【概述与细节段示范】\nOverall, the leading form of transport varied from city to city. Cars were dominant in Alton, while public transport was the most common choice in Brentley. In Cranford, cycling narrowly outranked public transport.\n\nThe proportion travelling by car in Alton was 56%, more than double the figure for Cranford (25%). Public transport accounted for 45% of journeys in Brentley, compared with roughly three in ten in each of the other cities.',
  },
  {
    ...report,
    id: 'w-study',
    title: '不同年龄段的学习时间',
    en: 'Time spent on independent study',
    level: 2,
    body: 'The table gives the average number of hours per week that adult learners in three age groups spent on four types of independent study in 2023.',
    table: [
      ['Activity', '18–29', '30–49', '50 and over'],
      ['Reading', '3.2', '3.8', '5.0'],
      ['Video lessons', '4.6', '3.5', '2.1'],
      ['Practice exercises', '2.4', '2.2', '2.3'],
      ['Group discussions', '1.8', '1.0', '0.6'],
    ],
    tip: '对比最大差异，也找一项各组都接近的数据。',
    strategy:
      '把阅读与视频课放在同一段，展示年龄组之间的反向差异。用另一个段落对比小组讨论与练习。题目只比较三个群体，不能推断某个人老去后学习习惯如何变化。',
    sample:
      '【细节段示范】\nLearners aged 18 to 29 spent an average of 4.6 hours a week watching video lessons, over twice as long as those aged 50 or over. The pattern for reading was reversed, with averages of 3.2 and 5 hours respectively. By contrast, the figures for practice exercises fell within a narrow range of 2.2 to 2.4 hours across all three groups.',
  },
  {
    ...report,
    id: 'w-forecast',
    title: '家庭用电量与预测',
    en: 'Household electricity use',
    level: 3,
    body: 'The table compares average annual electricity use per household in four districts in 2010 and 2020, and provides projections for 2030. All figures are in kilowatt-hours (kWh).',
    table: [
      ['District', '2010', '2020', '2030 (projected)'],
      ['North', '4,200', '3,900', '3,100'],
      ['South', '2,700', '3,200', '3,700'],
      ['East', '3,500', '3,500', '3,400'],
      ['West', '3,000', '3,600', '3,300'],
    ],
    tip: '把已发生的变化和预测分开写，检查动词时态。',
    strategy:
      '先写 2010 至 2020 的变化，再比较 2030 预测排名与起点。不要把每户均值写成地区总量。用 is expected to 或 is projected to 表明不确定性。',
    sample:
      '【概述段示范】\nOverall, the North had the highest electricity consumption per household in both recorded years, but it is projected to have the lowest figure by 2030. The South is expected to move in the opposite direction, while consumption in the East is forecast to remain close to its 2010 level.',
  },
  {
    ...letter,
    id: 'w-neighbour',
    title: '请邻居代收包裹',
    en: 'A parcel arriving while you are away',
    level: 1,
    body: 'You are going away for a few days and a parcel is due to arrive while you are away. Write a letter to your neighbour, whom you know well. Begin your letter with “Dear Sam,”.',
    prompts: [
      'Explain why the parcel matters to you.',
      'Describe what you would like Sam to do.',
      'Suggest how you could return the favour.',
    ],
    tip: '写给熟悉的人，交代具体时间，给对方留出拒绝的空间。',
    strategy:
      '开头点明求助目的，用一段交代包裹的重要性。把代收和存放写成能执行的动作，结尾提出一件具体的回报。',
    sample:
      '【完整范文】\nDear Sam,\n\nI hope your first week at the new job went well. Could I ask you a small favour? I have to go to York for work from Tuesday to Friday, and a parcel I ordered weeks ago is finally due to arrive on Wednesday.\n\nIt contains a set of old family photographs that I sent away to be restored. I want to give them to my dad on his birthday this weekend, so I would hate to miss the delivery and have to wait until Monday.\n\nWould you mind taking the parcel in for me if you are working from home that day? I can give the courier your flat number and send you the tracking link. If Wednesday is inconvenient, please just say so and I will make other arrangements.\n\nI remember you mentioned needing a lift to the garden centre. I have the car all day on Saturday and would be happy to take you there in the morning.\n\nThanks so much,\nAlex',
  },
  {
    ...letter,
    id: 'w-return',
    title: '网购台灯损坏',
    en: 'A damaged desk lamp',
    level: 1,
    body: 'A lamp you ordered online was damaged on arrival. Write a letter to the customer service manager. Begin your letter with “Dear Sir or Madam,”.',
    prompts: [
      'Give details of your order.',
      'Describe the damage and its effect.',
      'Explain what you would like the company to do.',
    ],
    tip: '用订单信息定位问题，明确希望对方采取的行动。',
    strategy:
      '按订单、问题、诉求分段。把损坏部位与使用影响连起来，用礼貌但明确的句式要求换货、取件或退款，并补充可接受的处理时间。',
    sample:
      '【问题与诉求段示范】\nWhen I opened the parcel, I found that the hinge connecting the shade to the arm had snapped. As a result, the shade hangs directly over the switch and I cannot adjust the angle of the light. I have enclosed two photographs showing the fault.\n\nI would appreciate it if you could arrange a collection at your expense and send a replacement to the address on my order. If the model is no longer available, I would prefer a full refund.',
  },
  {
    ...letter,
    id: 'w-course',
    title: '申请调整课程时间',
    en: 'Changing to an evening class',
    level: 2,
    body: 'You are taking a course at a local college. Your working hours have changed, making it difficult to attend. Write a letter to your tutor. Begin your letter with “Dear Ms Patel,”.',
    prompts: [
      'Explain the change in your circumstances.',
      'Ask about another class you could join.',
      'Describe how you plan to catch up on missed work.',
    ],
    tip: '说明冲突的日期和频率，并给出可操作的补课方案。',
    strategy:
      '采用礼貌、自然的语气。先解释为什么现在无法到课，再询问具体班次及名额，最后明确由自己负责补齐哪些内容。',
    sample:
      '【请求与补课段示范】\nI noticed that you also teach an evening group on Thursdays. Would it be possible for me to transfer to that class from next week? My new shift ends at four, so I would have enough time to get to college.\n\nI understand that the evening group has already completed the budgeting unit. I can work through the online exercises this weekend and send you my spreadsheet on Monday for feedback.',
  },
  {
    ...letter,
    id: 'w-venue',
    title: '建议开放社区礼堂',
    en: 'A proposal for a community hall',
    level: 3,
    body: 'A local council has invited residents to suggest uses for an empty hall. Write a letter to the council. Begin your letter with “Dear Sir or Madam,”.',
    prompts: [
      'Suggest a use for the hall.',
      'Explain who would benefit and how.',
      'Describe one practical difficulty and propose a way to address it.',
    ],
    tip: '围绕一个用途写透受益对象和实施条件。',
    strategy:
      '首段表明来意与用途。用一个居民的具体情境体现价值。选择场地、经费或人手中的一项困难，说明谁来解决、怎样解决。',
    sample:
      '【可行性段示范】\nThe main obstacle would be finding someone to supervise the workshop every Saturday. Our local repair club has six experienced members who are willing to take turns, provided the council can offer a short induction on the use of the hall. I would be happy to draw up a rota for a three-month trial and report back on attendance.',
  },
  {
    ...essay,
    id: 'w-skills',
    title: '学校应否教授生活技能',
    en: 'Practical skills at school',
    level: 1,
    body: 'Some people believe that secondary schools should provide compulsory lessons in practical skills such as cooking and managing money. To what extent do you agree or disagree?',
    tip: '明确对“必修”的态度，并让每个主体段支持这个立场。',
    strategy:
      '开头说明同意程度。主体段一用家庭资源差异解释为什么人人都要学，段二回应课时有限的反方观点。结尾说明支持的具体范围。检查删掉 compulsory 后论证是否仍完全一样，若一样，可能没有回应题眼。',
    sample:
      '【完整范文】\nMany teenagers leave school knowing how to solve equations but feeling unsure about the cost of a weekly food shop. I believe all secondary pupils should receive some practical training in cooking and budgeting, although schools should have considerable freedom over how to fit it into the timetable.\n\nThe strongest case for making these lessons compulsory is that opportunities to acquire such skills at home vary widely. A teenager whose parents work evenings may rarely see someone prepare a meal from scratch. Another may have no idea how the family manages its money because the adults consider the subject private. If schools offer practical classes only as an option, pupils who have little experience of these activities may be the least likely to choose them. A short course for everyone would give each child a chance to practise in a setting where mistakes cost very little.\n\nOne reasonable objection is that the school day is already full. Schools could address this concern by using practical projects to teach material already on the curriculum. In a mathematics lesson, for instance, groups could compare unit prices and plan five dinners within a fixed budget. They could then prepare one of those meals in a shared kitchen and check whether their estimates were realistic. Such a project would give pupils a reason to use percentages and measurement accurately while building confidence in everyday decisions.\n\nI would therefore require schools to ensure that every pupil can plan a simple budget and prepare a basic meal by the time they leave. Whether this takes a separate course or a series of projects should depend on the facilities and teaching staff available locally.',
  },
  {
    ...essay,
    id: 'w-remote',
    title: '远程办公与团队协作',
    en: 'Where teams work best',
    level: 2,
    body: 'Some people think employees work most effectively from home. Others believe that people achieve more when they work together in an office. Discuss both views and give your own opinion.',
    tip: '双方都要解释为何有效，再给出自己的判断标准。',
    strategy:
      '分别考虑独立任务和高协作任务。每段用一种工作情境检验观点，避免只比较通勤体验。结尾明确你认为哪种安排更合适及适用条件。',
    sample:
      '【主体段示范】\nFor a team dealing with an unfamiliar problem, sharing a room can make a substantial difference. A junior designer who spots an inconsistency in a plan can point it out to an engineer immediately. The engineer can sketch a correction and check that the designer has understood it before either returns to work. At home, the same exchange may involve several messages and a wait for a colleague to become available, during which the error could spread to other drawings.',
  },
  {
    ...essay,
    id: 'w-traffic',
    title: '城市短途出行',
    en: 'Car use for short journeys',
    level: 2,
    body: 'In many cities, people use private cars even for very short journeys. Why do they do this? What measures could encourage them to walk or cycle instead?',
    tip: '每条措施都应解决前面提出的一项具体障碍。',
    strategy:
      '可按原因与对策分两段，保持对应顺序。用一条短途路线说明时间、便利性或安全感如何影响选择。回答对象是步行和骑行，避免全文只写地铁建设。',
    sample:
      '【原因与对策对应示范】\nA trip may be short on a map yet difficult on foot. For example, residents who live across a busy road from a supermarket may have to walk half a kilometre to the nearest crossing and then double back. A crossing close to the shop entrance would remove that detour. If the council also provided a continuous cycle lane and secure parking at the store, shoppers carrying heavier bags would have a practical alternative to driving.',
  },
  {
    ...essay,
    id: 'w-digital',
    title: '电子教材的利弊',
    en: 'Replacing printed textbooks',
    level: 2,
    body: 'Some schools are replacing printed textbooks with digital versions. Do the advantages of this development outweigh the disadvantages?',
    tip: '比较影响的大小、持续时间或覆盖范围，给出取舍理由。',
    strategy:
      '先找对同一群体产生的收益和成本，再选择一个权衡标准，例如学生在家能否稳定使用教材。表明你的条件和最终判断，避免把结尾写成简单罗列。',
    sample:
      '【权衡段示范】\nThe ability to update a textbook overnight is valuable in subjects such as geography, where a new census can quickly make a chart obsolete. Yet a pupil who shares a single device with two siblings may be unable to open that chart at all. In schools that cannot lend devices to every child, I would give reliable access to daily homework greater weight than occasional improvements in the accuracy of individual pages.',
  },
  {
    ...essay,
    id: 'w-tourism',
    title: '旅游与传统手艺',
    en: 'Local crafts and tourism',
    level: 3,
    body: 'In some regions, traditional crafts are increasingly produced for tourists. Is this a positive or a negative development?',
    tip: '把评价落到手艺人的收入、传承或创作选择上。',
    strategy:
      '开头说明总体判断，主体用因果链解释市场需求如何改变制作方式。回应一种相反结果，例如批量纪念品挤压传统工序，并说明它是否改变你的结论。',
    sample:
      '【主体段示范】\nA steady flow of visitors can make it financially possible to train an apprentice. A weaver who sells only a few ceremonial rugs each year may struggle to cover the cost of materials while teaching a beginner. Smaller items sold throughout the tourist season can provide a more predictable income. If these pieces use the same weaving techniques, the apprentice can practise on affordable materials and gradually progress to more demanding work.',
  },
  {
    ...essay,
    id: 'w-museum',
    title: '博物馆是否应免费',
    en: 'Admission fees at museums',
    level: 2,
    body: 'Some people argue that all museums should offer free admission. Others say that museums need to charge visitors in order to provide a good service. Discuss both views and give your own opinion.',
    tip: '区分一般参观和额外服务，再讨论资金来源。',
    strategy:
      '一段写门票对不同家庭的影响，另一段解释稳定收入怎样转化成展览质量。如果主张免费，需要说明如何补足收入。如果主张收费，考虑如何保留低收入群体的参观机会。',
    sample:
      '【引言示范】\nA museum needs money to care for its collection, yet even a modest ticket price can put a family visit out of reach. I favour free entry to permanent collections at publicly funded museums, with charges for special exhibitions where the cost of borrowing and transporting objects is unusually high.',
  },
  {
    ...essay,
    id: 'w-food',
    title: '家庭食物浪费',
    en: 'Food waste in households',
    level: 1,
    body: 'Many households throw away food that could have been eaten. What causes this problem? What can individuals do to reduce the amount of food they waste?',
    tip: '注意第二问限定了行动主体，写个人可以执行的办法。',
    strategy:
      '选择购买过量与储存不当两个不同成因。用家庭规模、保质期或下班时间等细节说明原因，再提出可验证的行动。不必虚构统计数字。',
    sample:
      '【主体段示范】\nDiscounts on large packs can encourage shoppers to buy more fresh produce than they can use. Someone living alone may pay less per tomato by buying a bag of ten, only to throw half of them away. One useful habit is to plan meals around the ingredients already in the fridge before making a shopping list. This gives the shopper a realistic quantity to compare with the offer in the store.',
  },
  {
    ...essay,
    id: 'w-research',
    title: '科研资金与长远收益',
    en: 'Choosing research priorities',
    level: 3,
    body: 'Governments should fund only scientific research that is likely to have practical benefits within a few years. To what extent do you agree or disagree?',
    tip: '分别回应 only 和 within a few years 这两个限定。',
    strategy:
      '先承认短期结果便于监督，再解释长周期研究在哪些情况下不可替代。用同一标准比较两个项目。结尾可提出经费分配原则，避免停留在“科学很重要”。',
    sample:
      '【让步与反驳段示范】\nIt is reasonable for taxpayers to ask how a project is progressing. A requirement to demonstrate practical benefits within three years, however, would rule out many studies whose value depends on observation over a much longer period. A survey of forest recovery after a fire, for instance, might need decades to show which species survive successive dry seasons. The research team could still be held accountable through regular publication of its data and independent reviews of its methods.',
  },
]
