import type { Unit } from './courses.ts'
export const graduate: Record<'one' | 'two', Unit[]> = {
  one: [
    {
      name: '被忽略的证据',
      passage:
        'A published study is often treated as an isolated unit of evidence. Yet the decision to publish is rarely independent of what a researcher has found. A striking result is more likely to travel beyond the laboratory than an inconclusive one.~To estimate the size of this gap, a small journal asked teams to submit their methods before collecting data. Its editors agreed to evaluate the question and the design alone. Once accepted, the work would appear regardless of the outcome.~The change did not guarantee reliable conclusions. What it did was make an absence of effects visible, allowing later readers to distinguish a question that had never been asked from one that had yielded no clear answer.',
      words: 'isolated:孤立的|estimate:估计|evaluate:评估|distinguish:区分',
      reading: [
        'What was the journal trying to reduce?|The influence of results on publication|The cost of collecting data|The number of questions asked|The influence of readers on methods|首段提出显著结果更容易发表，第二段通过提前评审消除结果的干扰。',
        'Why does the author qualify the change in the last paragraph?|Visibility and reliability are different matters.|Only positive results need checking.|No experiment should be repeated.|Readers usually reject evidence.|注意 did not guarantee 与 What it did 的转折。',
      ],
      headings: [
        'An uneven path to publication',
        'Reviewing work before results exist',
        'What the policy can and cannot achieve',
      ],
      translation: [
        'What it did was make an absence of effects visible, allowing later readers to distinguish a question that had never been asked from one that had yielded no clear answer.',
        '它真正做到的是让“未观察到效果”这一事实也能为人所知，使后来的读者得以区分从未有人提出的问题和虽经研究却没有明确答案的问题。',
        '找出 What 引导的主语从句|说明 allowing 表示的结果|译出两个定语从句的对照',
      ],
      writing: [
        '写一封约 100 词的英文邮件，邀请一位研究者参加学院的研究方法工作坊。说明主题、时间及希望对方分享的内容。',
        'Dear Professor Lee,\nOur department is holding a workshop on research methods on May 16. We would be delighted if you could lead a short discussion on how to report inconclusive findings. Many first-year students find it difficult to interpret a result that differs from their predictions. A brief example from your experience would be especially useful. The session starts at 2 p.m. in the main library, and we can also arrange an online connection. Please let me know if the date is convenient.\nYours sincerely,\nLi Ming',
        '邀请目的明确|给出时间和分享内容|措辞礼貌并请求回复',
      ],
    },
    {
      name: '修理的价值',
      passage:
        'When a device breaks, choosing a replacement is often described as an expression of consumer preference. This account overlooks the conditions under which the choice is made. A battery may be cheap, while the tools needed to reach it are not.~A neighborhood workshop began to lend those tools and offer short demonstrations. Participants who had expected to save money reported another benefit: they could now judge whether a repair was worth attempting before they paid for it.~A repair policy should therefore extend beyond the supply of spare parts. Unless people can diagnose a fault and gain access to the component, a nominal right to repair may leave their actual options unchanged.',
      words: 'preference:偏好|lend:借出|diagnose:诊断|nominal:名义上的',
      reading: [
        'What does the battery example illustrate?|Access costs may constrain a choice.|Batteries are the main cost of new devices.|Tools are generally inexpensive.|Most users prefer new devices.|材料价格与接触零件的成本可能不同。',
        'What additional benefit did participants report?|They could assess a repair in advance.|They could manufacture batteries.|They could sell more tools.|They received a legal guarantee.|第二段 judge whether 对应 assess。',
      ],
      headings: [
        'A constraint hidden behind a decision',
        'Learning to judge feasibility',
        'Making a formal right effective',
      ],
      translation: [
        'Unless people can diagnose a fault and gain access to the component, a nominal right to repair may leave their actual options unchanged.',
        '如果人们无法判断故障所在并接触到相关部件，那么名义上的维修权可能并不会改变他们实际拥有的选择。',
        '译出 unless 条件|辨析 nominal 和 actual|保留 may 的不确定性',
      ],
      writing: [
        '图画作文。画面中一位同学拿着坏台灯走向垃圾桶，另一位同学指向校园维修角。用约 160 词描述图画、解释寓意并提出建议。',
        'A student is about to throw away a broken lamp. Beside the bin, a friend points to a repair desk. The two gestures suggest how easily a useful object can become waste when a better choice is out of sight.\nRepair requires more than goodwill. A student who lacks tools or basic guidance may have little reason to attempt it. A shared workbench changes the calculation by making advice and equipment available together.\nUniversities could start with supervised workshops for simple repairs and publish a list of local services. Students would learn to judge which jobs require professional help. The aim is to make a thoughtful choice possible before replacement becomes automatic.',
        '准确描述人物动作|解释选择背后的条件|用具体建议回应寓意',
      ],
    },
    {
      name: '城市树荫',
      passage:
        'A city may boast an impressive average level of tree cover while offering little shade to those who walk the most. The trouble lies partly in the scale of measurement: a park at the edge of town can raise the average without changing a single journey to school.~Planners in one district decided to trace actual walking routes. They recorded where people waited, when the sun was strongest and which pavements became uncomfortable. Several short stretches near bus stops emerged as priorities.~Such an approach does not imply that large parks are unnecessary. It suggests that a measure of total provision should be paired with an account of how the benefit is distributed.',
      words: 'shade:阴凉处|scale:尺度|trace:追踪|provision:供给',
      reading: [
        'Why is a park at the edge mentioned?|It can improve a statistic without improving a route.|It attracts most commuters.|It lowers the average tree cover.|It is the only place suitable for trees.|首段 without 引出平均值与实际路线的偏差。',
        'Which policy would the author favor?|Combining total coverage with route-level data|Replacing parks with bus stops|Measuring only park size|Ignoring waiting times|最后一段 paired with 表示并重。',
      ],
      headings: [
        'Where the average conceals a gap',
        'Mapping exposure on foot',
        'Two complementary measures',
      ],
      translation: [
        'It suggests that a measure of total provision should be paired with an account of how the benefit is distributed.',
        '这表明，衡量供给总量时也应当考察这些好处是如何分配的。',
        '找出宾语从句|译出 paired with|说明分配对象是 benefit',
      ],
      writing: [
        '写一则约 100 词的英文通知，招募志愿者开展校园步行环境调查，说明任务、集合地点和报名方式。',
        'Notice\nThe Student Union is looking for volunteers to survey walking conditions on campus. We will meet outside the east gate of the library at 9 a.m. on Saturday. Working in pairs, volunteers will map common routes and record places where pedestrians have to wait without shade. A short training session and printed maps will be provided. No previous experience is required. To take part, please send your name and available hours to the Student Union by Thursday evening. The results will inform our proposals for next term.\nStudent Union',
        '通知格式|任务和集合地点完整|报名有明确时限',
      ],
    },
  ],
  two: [
    {
      name: '共享工具',
      passage:
        'The library in a small town had a shelf of tools that residents could borrow. Its first survey showed strong interest, but the monthly figures showed that few people actually used the service.~Staff interviewed residents and discovered that the collection desk closed before most workers got home. They added a secure locker near the entrance so that tools could be picked up in the evening.~Loans rose even though the library did not buy more tools. The experience helped staff recognize that a convenient schedule mattered as much as the range of items available.',
      words: 'borrow:借入|survey:调查|secure:安全的|schedule:时间安排',
      reading: [
        'Why were loans initially low?|Collection hours conflicted with work.|The tools were expensive.|Residents lacked interest.|The entrance was closed permanently.|第二段指出居民下班前借取处就已关门。',
        'What changed after the locker was installed?|More residents borrowed tools.|The library bought more items.|Staff stopped collecting data.|The library began selling tools.|末段 Loans rose 是直接结果。',
      ],
      headings: [
        'Interest without actual use',
        'A solution outside office hours',
        'Convenience makes a difference',
      ],
      translation: [
        'Staff interviewed residents and discovered that the collection desk closed before most workers got home. They added a secure locker near the entrance so that tools could be picked up in the evening.',
        '工作人员走访居民后发现，大多数上班族到家前，领取工具的柜台就已经关闭了。于是他们在入口附近增设了安全储物柜，方便居民晚上取用工具。',
        '交代时间冲突|so that 表示目的|被动语态可转为主动',
      ],
      writing: [
        '图表作文。某图书馆月借用量从一月的 40 次升至二月的 55 次、三月的 90 次。用约 150 词描述变化并分析可能原因。',
        'The chart shows a steady rise in monthly loans at a local library. The figure increased from 40 in January to 55 in February and then reached 90 in March. The gain in the second interval was more than twice that in the first.\nSeveral factors could explain this pattern. Longer collection hours may have made the service available to workers. Publicity could also have encouraged first-time users to try it. However, the chart alone cannot identify the cause.\nA short survey of new borrowers would help the library decide which changes to retain. It could then direct its limited budget toward the features that residents value most.',
        '三个数据准确|区分趋势和推测|结尾回应图表',
      ],
    },
    {
      name: '远程协作',
      passage:
        'A design team used to hold a daily meeting to discuss every open task. When two members moved to another time zone, the team tried a written update instead.~Each person posted a brief note about progress and named one obstacle. Colleagues could respond during their own working hours. If a problem remained unclear, the people involved arranged a call.~The new routine reduced time spent in meetings, but writing took practice. Notes with a clear request received faster replies than long accounts of the previous day.',
      words: 'brief:简短的|obstacle:障碍|respond:回应|routine:惯例',
      reading: [
        'What prompted the experiment?|A difference in working hours|A shortage of designers|A client complaint|A failed product|another time zone 说明跨时区带来的协调问题。',
        'Which notes were answered sooner?|Those stating what help was needed|Those listing every task|Those sent at night|Those written by managers|末句的 clear request 是定位依据。',
      ],
      headings: [
        'Why a daily meeting became difficult',
        'A written process with calls as backup',
        'A useful feature of effective notes',
      ],
      translation: [
        'Each person posted a brief note about progress and named one obstacle. Colleagues could respond during their own working hours. If a problem remained unclear, the people involved arranged a call.',
        '每个人简要说明进展并指出一个障碍。同事可以在自己的工作时间内回复。如果问题仍不明确，相关人员便安排一次通话。',
        '保留一个障碍的数量|明确各自工作时间|译出条件关系',
      ],
      writing: [
        '给新加入的国际组员写一封约 100 词的英文邮件，介绍协作安排并邀请对方提出建议。',
        'Dear Alex,\nWelcome to our design team. To make working across time zones easier, we post a short update on the shared board every weekday. Please describe your progress and mention one issue you would like help with. You can respond to other notes during your normal working hours. When a written explanation is unclear, we arrange a short call with the people involved. Do let me know if you have suggestions for improving this routine. We are happy to adjust it as the team grows.\nBest wishes,\nLi Ming',
        '欢迎语和称呼|解释更新内容与时间|主动征求反馈',
      ],
    },
    {
      name: '包装回收',
      passage:
        'A cafe introduced reusable cups with a small deposit. Customers supported the idea, yet many cups stayed in office drawers because the only return point was inside the cafe.~The owner invited two nearby shops to accept empty cups. Each shop received a weekly collection service. The partners also agreed on a simple way to record returns.~Within a month, more cups came back and the cafe needed fewer replacements. The owner now plans to test the same arrangement with lunch boxes before expanding it across town.',
      words: 'deposit:押金|accept:接收|record:记录|replacements:替代品',
      reading: [
        'Why did customers keep cups in drawers?|Returning them was inconvenient.|They preferred disposable cups.|The cafe refused all returns.|They wanted a larger deposit.|第一段指出归还地点只有一个。',
        'What is the next step?|Testing a similar system for lunch boxes|Closing the nearby shops|Removing all deposits|Expanding nationwide immediately|末句 before 表明先测试再推广。',
      ],
      headings: ['A return problem', 'Building a local partnership', 'Results and a new trial'],
      translation: [
        'Within a month, more cups came back and the cafe needed fewer replacements. The owner now plans to test the same arrangement with lunch boxes before expanding it across town.',
        '一个月内，归还的杯子增加了，咖啡馆需要购置的替换杯也减少了。店主计划先用餐盒试行同一方案，然后再向全镇推广。',
        '译准比较级|处理 replacements 指代|明确先后顺序',
      ],
      writing: [
        '图表作文。某校三类饮品容器占比为自带杯 35%、循环杯 25%、一次性杯 40%。请用约 150 词描述并评论。',
        'The chart compares three types of cups used on campus. Disposable cups form the largest single category at 40 percent. Personal cups account for 35 percent, while cups borrowed from a reuse program make up the remaining quarter. Taken together, the two reusable options represent a clear majority.\nConvenience may help explain why disposable cups remain common. Students often buy a drink between classes and may not carry a clean cup. More return points would make borrowing a practical alternative.\nThe university could test this idea near lecture halls and compare the results with the current figures before extending the service.',
        '说清三项比例|指出合并后的比较|提出可检验的改进措施',
      ],
    },
  ],
}
