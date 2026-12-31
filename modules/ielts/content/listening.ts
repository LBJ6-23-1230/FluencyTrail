import type { Lesson } from '../shared/types.ts'
import { q, choice } from './questions.ts'

export const listening: Lesson[] = [
  {
    id: 'l-workshop',
    skill: 'listening',
    section: 'Part 1',
    title: '陶艺课预约',
    en: 'Booking a pottery class',
    level: 1,
    minutes: 8,
    tip: '听清时间、地点的更正，留意转折后的答案。',
    body: `A: Hello, I'd like to book a place on the evening pottery course. Is the Tuesday class still available?
B: I'm afraid Tuesday is full. We've opened an extra group on Thursday. Would that work?
A: Yes, that's fine. I work until six, though.
B: We used to start at six thirty. We've moved it back to seven fifteen, so you'll have plenty of time.
A: Great. And how much is it? I saw a price of ninety pounds online.
B: That's for six sessions. The short course is just four sessions and costs sixty pounds. The clay is included.
A: Do I need to bring any tools?
B: No, we have everything here. Just pack an apron. Oh, and the main entrance is being painted, so please use the side door opposite the bakery.
A: Perfect, I'll see you there.`,
    questions: [
      q(
        'Day of class (ONE WORD)',
        'Thursday',
        '信息更正',
        'extra group on Thursday',
        'Tuesday 是顾客最初的选择，但已经满员。',
      ),
      q(
        'Start time in the evening (write the time)',
        '7:15|7.15|19:15|7:15 pm|7.15 pm|7:15pm|seven fifteen',
        '时间数字',
        'moved it back to seven fifteen',
        'used to 提示旧时间，moved it back to 引出新时间。',
      ),
      q(
        'Fee for the short course (number in pounds)',
        '60|£60|sixty',
        '时间数字',
        'costs sixty pounds',
        '90 英镑对应六节课。题目限定短期班。',
      ),
      q(
        'Bring an ___ (ONE WORD)',
        'apron',
        '拼写与词形',
        'Just pack an apron',
        'pack 与 bring 同义，an 后接单数名词。',
      ),
      q(
        'The side door is opposite the ___ (ONE WORD)',
        'bakery',
        '方位定位',
        'opposite the bakery',
        '先锁定 side door，再听 opposite 后面的地标。',
      ),
    ],
  },
  {
    id: 'l-flat',
    skill: 'listening',
    section: 'Part 1',
    title: '学生公寓报修',
    en: 'A maintenance request',
    level: 1,
    minutes: 8,
    tip: '区分房间号、报修对象和维修时间。',
    body: `A: Hi, I'm calling from Green Court. The heating in my room is working again, but the kitchen window won't close.
B: Is that flat fourteen, next to the stairs?
A: No, I moved last month. I'm in forty now, on the third floor.
B: Right. I'll send someone on Wednesday morning.
A: Could we make it Friday instead? I have a lab class all day on Wednesday.
B: Certainly. The engineer will arrive between eight and ten. Can we use the spare key?
A: Yes, I'll leave it at reception. Please ask him to call me when he's finished.
B: We can send you a text, but the engineer won't have your phone number.
A: A text will be fine. Thanks.`,
    questions: [
      q(
        'Item needing repair in the kitchen (ONE WORD)',
        'window',
        '信息更正',
        "the kitchen window won't close",
        '暖气已经恢复，but 后才是本次故障。',
      ),
      q(
        'Current flat number',
        '40|forty',
        '时间数字',
        "I'm in forty now",
        '辨别 fourteen 和 forty，now 标记现住房号。',
      ),
      q(
        'Day of the appointment (ONE WORD)',
        'Friday',
        '信息更正',
        'Could we make it Friday instead',
        'instead 提出改约，之后的 Certainly 表示同意。',
      ),
      q(
        'Collect the spare key from ___ (ONE WORD)',
        'reception',
        '拼写与词形',
        'leave it at reception',
        '钥匙留在前台，it 指代 spare key。',
      ),
      choice(
        'How will the student be notified?',
        ['By email', 'By text message', 'By phone call'],
        1,
        'A text will be fine',
        '电话是原本的请求，最后确认的是短信。',
        '信息更正',
      ),
    ],
  },
  {
    id: 'l-market',
    skill: 'listening',
    section: 'Part 2',
    title: '周末市集导览',
    en: 'Riverside market tour',
    level: 1,
    minutes: 9,
    tip: '先在纸上画出入口和直行方向，再听相对位置。',
    body: `Welcome to the Riverside Market. As you enter through the north gate, the first stalls on your left sell fresh bread. Across the path, on the right, you'll see local artists at work.
Walk straight ahead to the fountain. The information tent used to be beside it, but you'll now find the tent behind the stage. The stage is at the far end of the path.
If you're with children, turn left at the fountain. The garden at the bottom of the slope is where we run our free workshops. Places are limited, so do register when you arrive.
Finally, our musicians start at noon. The cooking demonstration has been delayed until two because the chef is arriving by train. The market itself closes at five.`,
    questions: [
      choice(
        'Which stalls are on the left just inside the entrance?',
        ['Art', 'Bakery', 'Fruit'],
        1,
        'first stalls on your left sell fresh bread',
        '入口左手卖面包，右手才是艺术家。',
        '方位定位',
      ),
      q(
        'The information tent is behind the ___ (ONE WORD)',
        'stage',
        '方位定位',
        'behind the stage',
        '喷泉旁是旧位置，now 后是现位置。',
      ),
      q(
        'Children attend workshops in the ___ (ONE WORD)',
        'garden',
        '方位定位',
        'The garden at the bottom of the slope',
        '在喷泉处左转只是路线，花园是终点。',
      ),
      choice(
        'Why should parents register early?',
        ['There is a fee', 'Space is restricted', 'The garden closes early'],
        1,
        'Places are limited',
        'Places 表示名额，与 space 对应。',
      ),
      q(
        'Start of the cooking demonstration in the afternoon (number)',
        '2|2:00|14:00|two|2 pm|2pm',
        '时间数字',
        'delayed until two',
        '听清活动名，noon 对应音乐表演。',
      ),
    ],
  },
  {
    id: 'l-rail',
    skill: 'listening',
    section: 'Part 2',
    title: '旧车站志愿者培训',
    en: 'Joining a heritage railway',
    level: 2,
    minutes: 10,
    tip: '按岗位记录职责，特别注意否定和例外。',
    body: `Thanks for coming to our volunteer induction. Most people expect to start by checking tickets. In fact, new volunteers spend their first two shifts in the shop, where they can get to know the station.
You don't need a uniform, although you'll have to wear a badge at all times. Comfortable shoes are sensible because our floors are uneven.
We used to offer a travel allowance. This year that money has gone towards training, but your lunch will still be provided at no charge.
If you'd like to give guided tours, speak to Helen after this meeting. She'll need to see you give a short talk, on any topic, before she can add you to the team. Our next safety briefing is in the old waiting room, not the ticket office.`,
    questions: [
      q(
        'Location of the first two shifts (ONE WORD)',
        'shop',
        '信息更正',
        'first two shifts in the shop',
        'expect 是预想，In fact 才是实际安排。',
      ),
      q(
        'Volunteers must always wear a ___ (ONE WORD)',
        'badge',
        '拼写与词形',
        'wear a badge at all times',
        'must 对应 have to，排除可选的鞋子和不要求的制服。',
      ),
      choice(
        'What is provided free of charge?',
        ['Travel', 'A meal', 'A uniform'],
        1,
        'your lunch will still be provided at no charge',
        'a meal 是 lunch 的上位表达。',
      ),
      choice(
        'How are potential guides assessed?',
        ['An interview about trains', 'A written safety test', 'A short presentation'],
        2,
        'give a short talk, on any topic',
        'talk 和 presentation 同义，主题不限。',
      ),
      q(
        'Room for the safety briefing (TWO WORDS, omit “old”)',
        'waiting room',
        '方位定位',
        'in the old waiting room',
        '票务室被明确排除，注意两个词。',
      ),
    ],
  },
  {
    id: 'l-project',
    skill: 'listening',
    section: 'Part 3',
    title: '校园出行调查',
    en: 'Designing a commuting survey',
    level: 2,
    minutes: 10,
    tip: '跟踪两位同学如何从建议走向共识。',
    body: `A: For our transport project I thought we'd interview cyclists by the main gate.
B: We'd only hear from people who already cycle. What about a questionnaire for everyone in the library?
A: Better, but that still misses part-time students who rarely come in. Let's email a link to every department instead.
B: Agreed. Now, last year's group asked how far students travelled. I'd rather find out what stops them from walking.
A: Exactly. We can include options like safety and bad weather. Shall we offer a prize?
B: I doubt we've got the budget. Our tutor suggested sharing the results with participants. That might encourage people to respond.
A: Good idea. I'll draft the questions if you check the university rules on privacy.
B: Fine. Let's compare notes on Monday, two days before we meet our tutor.`,
    questions: [
      choice(
        'Why do they reject the main gate?',
        ['It is noisy', 'The sample would be biased', 'It is too far away'],
        1,
        'only hear from people who already cycle',
        '只调查现有骑车者会产生样本偏差。',
        '观点识别',
      ),
      choice(
        'How do they finally decide to share the survey?',
        ['Via the library alone', 'Through the cycling club', 'By emailing all departments'],
        2,
        'email a link to every department',
        'Agreed 确认了最后一个提议。',
        '观点识别',
      ),
      choice(
        'What is their main research interest?',
        ['Distance travelled', 'Barriers to walking', 'The cost of transport'],
        1,
        'what stops them from walking',
        'barriers to 与 what stops them 对应。',
      ),
      q(
        'Participants will be offered the ___ (ONE WORD)',
        'results',
        '拼写与词形',
        'sharing the results with participants',
        '奖品因预算不足被放弃，注意复数。',
      ),
      q(
        'Day on which the students will compare notes (ONE WORD)',
        'Monday',
        '时间数字',
        'compare notes on Monday',
        '两人会面与见导师的日期不同。',
      ),
    ],
  },
  {
    id: 'l-museum',
    skill: 'listening',
    section: 'Part 3',
    title: '展览策划讨论',
    en: 'Curating an exhibition',
    level: 2,
    minutes: 10,
    tip: '把导师评价分为认可、质疑、建议三类。',
    body: `A: We've grouped our photographs by decade. Does that make sense for an exhibition about working life?
B: It would if the dates were reliable. For nearly a third of these pictures, we can only guess the year. I'd organise them by occupation.
A: That would make it easier to compare working conditions. What did you think of the interviews?
B: The voices are wonderfully clear. My only worry is the length of each extract. Visitors are unlikely to stand still for five minutes.
A: We'll edit them down to a minute. We also hoped to borrow tools from the local factory.
B: They need those for their own display. But their archive has offered us some original drawings, which could work even better.
A: Brilliant. We'll try out the layout with a class of teenagers before we open.
B: Make sure you ask them where they got confused, as well as what they liked.`,
    questions: [
      q(
        'Suggested basis for grouping the photographs (ONE WORD)',
        'occupation',
        '观点识别',
        'organise them by occupation',
        '年代不可靠，导师建议按职业分类。',
      ),
      choice(
        'What concerns the tutor about the recordings?',
        ['Their duration', 'Their clarity', 'Their accuracy'],
        0,
        'My only worry is the length of each extract',
        'length 对应 duration，clear 是优点。',
        '观点识别',
      ),
      q(
        'Proposed length of each edited clip in minutes (number)',
        '1|one',
        '时间数字',
        'edit them down to a minute',
        '五分钟是原长度。',
      ),
      q(
        'Items offered by the archive (ONE WORD)',
        'drawings',
        '拼写与词形',
        'some original drawings',
        '工具被工厂自用，档案馆提供的是图纸。',
      ),
      choice(
        'What extra feedback should the students collect?',
        ['Favourite images', 'Unclear points', 'Ticket prices'],
        1,
        'where they got confused',
        'as well as 提示还需知道哪些内容难懂。',
      ),
    ],
  },
  {
    id: 'l-roofs',
    skill: 'listening',
    section: 'Part 4',
    title: '屋顶花园与城市降温',
    en: 'Measuring the effects of green roofs',
    level: 3,
    minutes: 12,
    tip: '按研究设计、结果、局限记录关键词。',
    body: `Today we'll look at a small experiment on planted roofs. The original proposal compared buildings of different ages, but variations in insulation would have made the findings difficult to interpret. Instead, the researchers chose two identical warehouses.
On one roof they put a shallow layer of soil and a mixture of native grasses. The other was left bare. Sensors were attached to the ceiling of the top floor in each building, rather than to the roof surface itself. This allowed the team to measure conditions closer to those experienced by workers.
In dry weather the difference between the two buildings was slight. The strongest cooling effect followed periods of heavy rain, as water evaporated from the soil. Interestingly, the effect persisted overnight.
There is a limit to what we can conclude. Neither building was occupied during the trial. Machinery, particularly in a busy warehouse, could release enough heat to mask the effect. The next phase will therefore take place during normal operations.`,
    questions: [
      q(
        'The researchers controlled for construction differences by using identical ___ (ONE WORD)',
        'warehouses',
        '拼写与词形',
        'two identical warehouses',
        '数量 two 决定复数，控制建筑差异是同义改写。',
      ),
      q(
        'The plants selected were native ___ (ONE WORD)',
        'grasses',
        '拼写与词形',
        'a mixture of native grasses',
        '注意这里指多种草，原文使用复数。',
      ),
      q(
        'The sensors were fixed to the ___ (ONE WORD)',
        'ceiling',
        '方位定位',
        'attached to the ceiling',
        'rather than 排除了屋顶表面。',
      ),
      q(
        'The greatest cooling occurred after heavy ___ (ONE WORD)',
        'rain',
        '同义替换',
        'strongest cooling effect followed periods of heavy rain',
        'followed 表示在某事之后发生。',
      ),
      choice(
        'What limits the application of the results?',
        ['Lack of night readings', 'Heat from equipment was absent', 'Different types of insulation'],
        1,
        'Machinery, particularly in a busy warehouse, could release enough heat',
        '试验中仓库空置，实际生产设备会改变温度。',
        '观点识别',
      ),
    ],
  },
  {
    id: 'l-birds',
    skill: 'listening',
    section: 'Part 4',
    title: '城市鸟鸣监测',
    en: 'Listening to city birds',
    level: 3,
    minutes: 12,
    tip: '听出研究者如何排除另一种解释。',
    body: `For years, volunteers estimated urban bird populations by counting the songs they heard at dawn. But a quiet park is not necessarily an empty one. To test the reliability of this method, our team installed cameras alongside sound recorders in twelve parks.
We expected traffic to make songs harder to detect. In fact, wind was responsible for more missing recordings. Moving leaves created a continuous noise close to the microphones. We solved part of the problem by mounting the equipment on poles instead of branches.
The pictures revealed another difficulty. A single male sometimes moved rapidly between several trees, giving the impression that a number of different birds were singing. Counts based on sound alone therefore tended to be too high.
Cameras, however, are expensive to maintain. The most promising alternative is software that identifies individuals by subtle variations in rhythm. It still struggles when two birds sing at once, so trained listeners continue to check those cases.`,
    questions: [
      q(
        'Number of parks studied (number)',
        '12|twelve',
        '时间数字',
        'twelve parks',
        '听数字后检查紧跟的名词。',
      ),
      q(
        'Main cause of lost recordings (ONE WORD)',
        'wind',
        '信息更正',
        'wind was responsible for more missing recordings',
        'traffic 是预期，In fact 引出实测结果。',
      ),
      q(
        'New support for the recording equipment (ONE WORD)',
        'poles',
        '拼写与词形',
        'on poles instead of branches',
        'instead of 后是被替换掉的树枝。',
      ),
      choice(
        'Why did the old method overestimate numbers?',
        ['One bird changed position', 'The cameras were broken', 'Some birds were silent'],
        0,
        'A single male sometimes moved rapidly between several trees',
        '不同位置传来的歌声可能属于同一只鸟。',
      ),
      q(
        'The software detects small differences in ___ (ONE WORD)',
        'rhythm',
        '拼写与词形',
        'subtle variations in rhythm',
        'small differences 同义替换 subtle variations，注意 rhythm 的拼写。',
      ),
    ],
  },
]
