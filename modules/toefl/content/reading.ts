import { group } from './choices.ts'
import type { Lesson, Question } from '../shared/types.ts'
const cloze: Lesson[] = [
  [
    '校园菜园',
    'A shared garden',
    'Our garden is open throughout the year. In spr/ing, students pl/ant seeds in small pots. They wa/ter them every morning and mea/sure the height of each seedling once a week. When the roots are st/rong enough, the plants are moved outside.',
    '季节与播种相呼应|主语为复数，填动词原形|浇水的动词|与 height 搭配表示测量|enough 前用形容词',
  ],
  [
    '夜间迁徙',
    'Travel at night',
    'Many birds migrate after sunset. The air is co/oler at night than it is during the day. This may red/uce the amount of water birds lo/se as they fly. Some also use the st/ars to find their way across unfamiliar la/ndscapes.',
    'than 提示比较级|情态动词后接原形|water 是定语从句中丢失的对象|夜间用于导航的复数天体|跨越陌生地貌，用复数名词',
  ],
  [
    '书页保存',
    'Paper care',
    'Old books are sensitive to their surroundings. A sudden cha/nge in humidity can cause paper to exp/and or shrink. To lim/it such damage, libraries mon/itor storage rooms and keep conditions as sta/ble as possible.',
    'a 后需要单数名词|与 shrink 相对|不定式表示目的，限制损坏|与 keep 并列表示监测|as…as 中间用形容词原级',
  ],
  [
    '测量降雨',
    'Measuring rain',
    'Rain gauges collect water in open containers. The loc/ation of a gauge can aff/ect the reading. For exa/mple, a nearby tree might blo/ck some of the rain. Researchers therefore sel/ect sites away from tall objects.',
    'of 前填地点名词|can 后用影响的动词|固定举例搭配|树木会阻挡雨水|选择地点，主语是复数',
  ],
  [
    '设计实验',
    'A fair comparison',
    'A team tested two study methods. To make the comp/arison fair, the researchers ass/igned volunteers to groups at random. Both groups rec/eived identical materials and had the same amount of time. The only dif/ference was how often each group rev/iewed the material.',
    'fair 修饰比较过程|与 tested 同为过去时，随机分配|过去时，表示收到|only 后的名词与 was 一致|过去时，表示复习',
  ],
].map(([title, en, marked, notes], i) => {
  const questions: Question[] = []
  const masked = marked.replace(/([a-z]+)\/([a-z]+)/g, (_, start, end) => {
    const gap = start + '_'.repeat(end.length)
    questions.push({
      text: `${gap} · 填缺失字母或完整单词`,
      answer: [start + end, end],
      tag: '拼写与词形',
      why: notes.split('|')[questions.length],
      evidence: start + end,
    })
    return `[${questions.length}] ${gap}`
  })
  return {
    skill: 'reading',
    id: 'r-words' + i,
    section: '补全单词',
    title,
    en,
    minutes: 5,
    level: i < 2 ? 1 : i < 4 ? 2 : 3,
    body: marked.replaceAll('/', ''),
    masked,
    questions,
    tip: '每个下划线代表一个字母。从词性、上下文和时态三方面检查。',
  }
})
const daily = '日常阅读',
  academic = '学术阅读'
const d = '先找出发信人和收信人，再圈出截止时间、条件和例外。',
  a = '概括每段作用。把研究结果与作者提到的其他可能解释分开。'
export const reading = [
  ...cloze,
  ...[
    [
      '图书馆取书',
      'Book pickup',
      'To: Sam\nYour requested book is now at West Library. Collect it by Thursday evening or it will pass to the next reader. If you chose a locker, use the code in your account. All other readers should bring photo identification to the front desk.',
      'What will happen after Thursday if Sam does nothing?|pass to the next reader|逾期会顺延。|Another reader will get a turn.|A fee will be charged.|The library will call.|The book will be sold.',
      'What do locker users need?|code in your account|自取柜需要账号内的代码。|An access code|A receipt|A printed letter|A staff key',
    ],
    [
      '社团换场',
      'Club message',
      'Mia: Is chess still in Room 8 tonight?\nLee: The debate team needs it. We have the café upstairs until eight. Order a drink only if you want one.\nMia: Should I bring a board?\nLee: We have plenty, but a spare clock would help.',
      'Where will they play?|café upstairs|原有房间被占用。|In the café|In Room 8|In the lobby|Outside',
      'What is in short supply?|a spare clock would help|已有足够棋盘，缺计时器。|Clocks|Boards|Drinks|Chairs',
    ],
    [
      '实习申请',
      'Internship notice',
      'Museum internship applications close on March 8. Upload a short statement and the name of a referee now. We contact referees only for finalists. Applicants may submit a portfolio, but those seeking design positions must do so. Interviews take place online.',
      'Who must provide a portfolio?|those seeking design positions|设计岗位有额外要求。|Design applicants|Referees|All finalists|All applicants',
      'When are references checked?|only for finalists|初次申请只提交推荐人姓名。|After finalists are chosen|Before applying|On March 8 for everyone|After hiring',
    ],
    [
      '工作坊退款',
      'Workshop cancellation',
      'Your ticket is transferable until the day before the workshop. Refund requests must reach us at least seven days before the event. If we cancel a session, all participants receive automatic refunds, including those who registered at a discount. Materials are included in the ticket price.',
      'What can a participant do two days before the event?|transferable until the day before|仍可转让，个人退款已过期。|Give the ticket to a friend|Request a standard refund|Get free admission next year|Change the venue',
      'What happens if the organizer cancels?|including those who registered at a discount|优惠票也自动退款。|Everyone gets money back.|Only full-price tickets qualify.|Tickets are transferred.|Materials are charged separately.',
    ],
    [
      '设备外借',
      'Equipment loans',
      'From: Media Services\nYou can extend a camera loan online unless another user has reserved the item. In that case, return it by the original deadline. Accessories are recorded as part of the kit, so returning the camera alone will not close the loan. Report missing parts in person.',
      'What blocks an extension?|another user has reserved the item|后续预约优先。|A pending reservation|A long project|An online request|A weekend deadline',
      'Why mention accessories?|returning the camera alone will not close the loan|整套器材才算归还。|To explain when a return is complete|To advertise a sale|To announce new cameras|To describe a fee',
    ],
  ].map(([title, en, body, x, y], i) =>
    group(
      daily,
      'r-life' + i,
      title,
      en,
      i < 2 ? 1 : i < 4 ? 2 : 3,
      body,
      ['细节定位|' + x, '同义替换|' + y],
      d,
    ),
  ),
  group(
    academic,
    'r-shade',
    '街道树荫',
    'Shade on city streets',
    2,
    `Two blocks can have the same number of trees and offer pedestrians very different experiences. A tall row on the wrong side of a wide street may shade a parking lot for much of the afternoon while leaving the sidewalk exposed. Tree counts alone therefore tell planners little about comfort along a walking route.

A student team mapped shadows at noon and again at four. It found that a short stretch near a bus stop received no shade at either time. Although few people walked through that stretch, many waited there for several minutes. The team proposed ranking sites by the time people spent in direct sunlight. Under this approach a small shelter at a quiet stop could take priority over planting several trees on a busy avenue.`,
    [
      '主旨概括|What does the passage recommend?|time people spent in direct sunlight|考虑人实际暴晒的时长。|Measuring exposure when planning shade|Counting every tree twice|Removing parking lots|Moving all bus stops',
      '作者意图|Why mention a parking lot?|leaving the sidewalk exposed|树的位置影响行人获得的阴凉。|To illustrate misplaced shade|To argue for more parking|To explain traffic|To identify a survey site',
      '同义替换|What does “stretch” mean here?|a short stretch near a bus stop|语境中是一段路。|A section of a street|An exercise|A delay|A shadow',
      '细节定位|Why could the bus stop rank highly?|many waited there for several minutes|人数少但停留久。|People remain there for some time.|It has many trees.|It is the busiest route.|It already has a roof.',
    ],
    a,
  ),
  group(
    academic,
    'r-pot',
    '陶器与贸易',
    'Tracing a pot',
    2,
    `Archaeologists often compare the minerals in pottery with those in local clay. An unusual mineral signature can suggest that a vessel reached a site through trade. However, a potter could also have transported raw clay and made the vessel locally.

To distinguish these possibilities, a team searched the site for discarded fragments damaged during firing. Such pieces are rarely worth carrying long distances. Several had the same unusual minerals as the finished bowls. This finding weakened the argument for trade in finished goods without eliminating the possibility that some bowls had arrived from elsewhere.`,
    [
      '主旨概括|What is the central problem?|transported raw clay|物料和制品都可能发生移动。|Determining what was transported|Dating the settlement|Repairing pottery|Identifying food',
      '作者意图|Why examine damaged fragments?|rarely worth carrying long distances|低价值废品更可能留在生产地。|They indicate where firing occurred.|They cost more.|They are easy to date.|They are always imported.',
      '观点判断|What can the team conclude?|without eliminating the possibility|局部证据无法排除全部进口。|Some local production is likely.|No bowl was imported.|All clay was local.|Trade never occurred.',
    ],
    a,
  ),
  group(
    academic,
    'r-sleep',
    '小睡与学习',
    'Practice after rest',
    2,
    `Volunteers learned a sequence of hand movements in the morning. At noon, half took a nap while the others read quietly. The first group performed the sequence faster in the afternoon, with no rise in errors. This result was initially interpreted as evidence that sleep strengthened the memory of the sequence.

Yet the two groups might simply have differed in alertness. A second experiment included a new sequence at the afternoon test. The rested group showed no advantage on this unfamiliar task. A general increase in alertness would be expected to improve performance on both sequences, so the new result favors a more specific effect.`,
    [
      '细节定位|How did the first group improve?|faster in the afternoon, with no rise in errors|速度提高，错误未增加。|Greater speed without lost accuracy|Fewer errors at lower speed|Longer practice|Better reading',
      '作者意图|Why add a new sequence?|differed in alertness|新任务用来检验普遍清醒度的解释。|To test an alternative explanation|To increase the nap length|To teach reading|To select participants',
      '观点判断|Which interpretation is favored?|no advantage on this unfamiliar task|优势仅见于已练习动作。|Rest benefited the learned sequence specifically.|Naps improve every skill.|Errors doubled after sleep.|Reading blocked all memory.',
    ],
    a,
  ),
  group(
    academic,
    'r-island',
    '岛屿上的种群',
    'Island counts',
    3,
    `Surveyors counted more species on large islands than on small ones. One explanation is that large islands contain more habitats. An alternative is purely statistical. If more ground is searched, even a uniform environment will tend to yield more species, especially rare ones.

To separate the effects, researchers selected plots of equal area on each island and spent exactly two hours searching each plot. The difference narrowed but persisted. The remaining gap is consistent with a habitat effect. However, the largest islands also lay closest to the mainland, which could have made colonization easier. The researchers therefore proposed a second comparison involving islands at similar distances from shore.`,
    [
      '同义替换|What does “yield” mean in paragraph one?|yield more species|调查中意为发现或产生结果。|Reveal|Surrender|Protect|Consume',
      '作者意图|Why use equal plots?|If more ground is searched|控制取样面积。|To control for search area|To create new habitats|To increase distance|To exclude rare species',
      '细节定位|What happened to the gap?|narrowed but persisted|缩小但仍存在。|It decreased without vanishing.|It reversed.|It widened.|It disappeared.',
      '观点判断|What remains uncertain?|closest to the mainland|离大陆的距离仍是混杂因素。|The role of access from the mainland|The number of search hours|Whether islands exist|The size of the plots',
    ],
    a,
  ),
  group(
    academic,
    'r-clock',
    '城市钟声',
    'Public clocks',
    3,
    `A town may have installed a public clock long before most residents organized their day by the hour. Municipal accounts often record a payment to a clockmaker, an event easy to date. Changes in ordinary routines are less visible. Historians have consequently turned to contracts that specify when employees must arrive.

In one collection, references to sunrise gradually gave way to fixed hours. This shift might appear to demonstrate the influence of a new clock. Yet the earliest fixed hours occurred in contracts written by a single clerk. When that clerk left, references to sunrise briefly returned. Written conventions, then, could change independently of daily practice. Diaries describing actual departures would provide a useful check.`,
    [
      '主旨概括|What does the passage caution against?|Written conventions, then, could change independently of daily practice|书面表述与行为可能分离。|Assuming that wording reflects behavior|Repairing old clocks|Using multiple sources|Studying ordinary workers',
      '同义替换|What does “gave way to” mean?|sunrise gradually gave way to fixed hours|前者被后者替代。|Were replaced by|Were identical to|Prevented|Predicted',
      '作者意图|Why mention the clerk?|written by a single clerk|同一书记员可能造成记录风格偏差。|To suggest another cause of the shift|To date the first clock|To praise punctuality|To explain wages',
      '细节定位|What evidence might confirm actual routines?|Diaries describing actual departures|日记中的真实出发时间可供交叉验证。|Personal departure records|Clock prices|Building plans|Official seals',
    ],
    a,
  ),
]
