import type { Lesson } from '../shared/types.ts'
import { q, tf, choice } from './questions.ts'
export const moreReading: Lesson[] = [
  {
    id: 'r-pool',
    skill: 'reading',
    track: 'G',
    section: 'General · 生活告示',
    title: '社区泳池开放通知',
    en: 'Westgate pool notice',
    level: 1,
    minutes: 10,
    tip: '把开放时间、入场条件和退费规则分开读。',
    body: `Westgate Pool reopens on 6 March. The main pool is open daily from 7 am to 8 pm. On Fridays the last two hours are reserved for club members. The smaller teaching pool closes at 5 pm every day except Sunday, when it stays open until 7 pm.

Children under eight must be accompanied in the water by an adult. Each adult may supervise a maximum of two such children. Lockers require a one-pound coin, which is returned when the locker is opened. Towels are available for hire at reception.

For swimming lessons, book online at least a day in advance. To cancel a lesson, email us before noon on the previous day to receive a credit towards another lesson. We do not offer cash refunds. If we cancel a lesson, your booking will automatically be moved to the same time the following week.`,
    questions: [
      tf(
        'The general public may use the main pool at 7 pm on Fridays.',
        1,
        'On Fridays the last two hours are reserved for club members',
        '最后两小时是 18 至 20 时，只对会员开放。',
      ),
      q(
        'Closing time of the teaching pool on Sundays (write a time with am or pm)',
        '7 pm|7pm|7:00 pm|7:00pm',
        '细节定位',
        'when it stays open until 7 pm',
        'Sunday 是例外。',
      ),
      q(
        'Maximum number of children aged six per accompanying adult (number)',
        '2|two',
        '细节定位',
        'a maximum of two such children',
        'six 属于 under eight。',
      ),
      tf(
        'Visitors lose their coin when they use a locker.',
        1,
        'which is returned when the locker is opened',
        '硬币会退还。',
      ),
      tf(
        'Towel hire costs one pound.',
        2,
        'Towels are available for hire at reception',
        '一英镑是储物柜押金，毛巾费用未知。',
      ),
      choice(
        'What can you get for a lesson cancelled in good time by you?',
        ['Cash', 'Credit for another lesson', 'Automatic rescheduling'],
        1,
        'a credit towards another lesson',
        '注意取消的主体，泳池主动取消才会自动改期。',
      ),
    ],
  },
  {
    id: 'r-work',
    skill: 'reading',
    track: 'G',
    section: 'General · 职场说明',
    title: '员工培训申请',
    en: 'Staff development policy',
    level: 2,
    minutes: 13,
    tip: '标注申请人、审批人和报销人各自的职责。',
    body: `A. Staff who have completed their probation may request funding for external courses. Temporary employees are eligible provided their contract extends at least three months beyond the end of the course. No minimum length of service applies to compulsory safety training, which is organised directly by the company.

B. Before submitting a request, discuss the proposed course with your supervisor. Attach a timetable and a statement explaining how your team would benefit. Applications received fewer than fourteen days before a course begins will normally be declined. In exceptional circumstances a director can approve a late application.

C. Once approved, the course fee is paid directly to the provider. You must arrange your own travel and keep receipts. Submit these to the finance office within ten working days of your return. Meals are not covered unless an overnight stay is required.

D. Participants are expected to share their learning at a team meeting within a month. Instead of a presentation, employees who work remotely may circulate a written summary. A copy of any certificate should also be sent to the personnel office.`,
    questions: [
      tf(
        'Temporary staff are always excluded from funding.',
        1,
        'Temporary employees are eligible provided',
        'provided 表示满足条件即可，否定 always。',
      ),
      q(
        'Whom should an employee consult before applying? (ONE WORD)',
        'supervisor',
        '细节定位',
        'with your supervisor',
        'discuss with 对应 consult。',
      ),
      q(
        'Who may authorise a late request? (ONE WORD)',
        'director',
        '细节定位',
        'a director can approve a late application',
        '时间不够时的例外由 director 审批。',
      ),
      q(
        'What must be kept as evidence of travel costs? (ONE WORD)',
        'receipts',
        '原词填空',
        'keep receipts',
        '保留复数拼写。',
      ),
      tf(
        'Meals may be reimbursed if an overnight stay is necessary.',
        0,
        'unless an overnight stay is required',
        'unless 为例外条件，may 表示可能。',
      ),
      q(
        'Which paragraph permits a different reporting format for remote workers?',
        'D',
        '段落匹配',
        'may circulate a written summary',
        'D 段说明可交书面总结。',
        ['A', 'B', 'C', 'D'],
      ),
    ],
  },
  {
    id: 'r-clocks',
    skill: 'reading',
    section: '长文精读',
    title: '铁路如何改变时间',
    en: 'A town with two clocks',
    level: 3,
    minutes: 16,
    tip: '区分叙述、假设和作者的解释，留意转折段。',
    body: `A. Imagine a town where the clock on the station shows a different time from the clock on the market hall. To a modern visitor, one of them must be wrong. Yet in the early years of railway travel, the two clocks could be maintained with equal care and still disagree. The market clock followed the position of the sun locally, while the railway used a common reference time across its network.

B. The distinction mattered little to someone walking to a neighbouring village. The difference in local solar time over that distance was smaller than the variation in the time needed to complete the walk. A railway timetable, by contrast, had to link services arriving from opposite directions and allow passengers to change trains. Even a small misunderstanding could have costly consequences.

C. It might seem that the introduction of a common time would have settled the question at once. The difficulty was that town life followed a web of existing arrangements. Shopkeepers had agreed on opening hours, courts on the start of hearings, and schools on when children should arrive. A single institution changing its clock risked confusing everyone who dealt with it. Thus the value of changing depended in part on how many others were prepared to do the same.

D. Some public clocks displayed a second minute hand. This looked like a technical solution to a problem of measurement, but its real function was social. It enabled people who lived by different conventions to make appointments without requiring either side to abandon its familiar practices immediately. For a time, the most useful clock was the one that gave two answers.`,
    questions: [
      choice(
        'What explains the discrepancy between the clocks?',
        ['A maintenance issue', 'Different reference systems', 'A damaged dial'],
        1,
        'a common reference time across its network',
        '地方太阳时与统一铁路时间采用不同参照。',
      ),
      tf(
        'Local time differences were significant for most short journeys on foot.',
        1,
        'The distinction mattered little to someone walking to a neighbouring village',
        'mattered little 明确与 significant 矛盾。',
      ),
      tf(
        'Courts were the first institutions to change their clocks.',
        2,
        'courts on the start of hearings',
        '只例举法院的安排，没有先后顺序。',
      ),
      q(
        'Which paragraph describes the risk of acting alone?',
        'C',
        '段落匹配',
        'A single institution changing its clock risked confusing everyone',
        'single institution 对应 alone。',
        ['A', 'B', 'C', 'D'],
      ),
      q(
        'Some clocks were fitted with an extra ___ (TWO WORDS)',
        'minute hand',
        '原词填空',
        'a second minute hand',
        'second 在此指第二根，填写 minute hand。',
      ),
      choice(
        'Why does the writer call the function of the extra hand social?',
        ['It made clocks cheaper', 'It made time more precise', 'It helped different groups coordinate'],
        2,
        'make appointments without requiring either side to abandon',
        '解决共同安排时间的问题。',
        '作者意图',
      ),
    ],
  },
  {
    id: 'r-cafe',
    skill: 'reading',
    section: '短文选择',
    title: '咖啡杯回收实验',
    en: 'Returning the cup',
    level: 1,
    minutes: 10,
    tip: '分清比例和总量，注意比较的对象。',
    body: `Three cafés on a college campus began lending reusable cups in September. Customers paid a deposit of two pounds, which they could recover by returning the cup to any of the three cafés. In the first month only half the cups came back within a week. A questionnaire suggested that students often forgot to take their empty cups back to the café after class.

In October the organisers placed return boxes at the exits of the lecture halls. Students scanned a code on the box to reclaim their deposit. By the end of the month, three quarters of the cups were being returned within a week. The number of cups borrowed each day remained about the same.

A fourth café is interested in joining the scheme. Its owner is concerned about the cost of washing the cups, however, so no decision has yet been made. The organisers are now comparing the cost of using a central kitchen with that of washing cups in each café.`,
    questions: [
      q(
        'Deposit per cup in pounds (number)',
        '2|two|£2',
        '细节定位',
        'deposit of two pounds',
        '押金不是杯子售价。',
      ),
      tf(
        'Students had to return cups to the café where they borrowed them.',
        1,
        'any of the three cafés',
        'any 表示任意一家。',
      ),
      q(
        'Return boxes were installed at the ___ of lecture halls. (ONE WORD)',
        'exits',
        '原词填空',
        'at the exits of the lecture halls',
        '注意复数。',
      ),
      choice(
        'What rose in October?',
        ['The deposit', 'Daily borrowing', 'The proportion returned promptly'],
        2,
        'three quarters of the cups were being returned within a week',
        '一周归还比例由一半升至四分之三，借用量基本不变。',
      ),
      tf(
        'The fourth café has confirmed that it will participate.',
        1,
        'no decision has yet been made',
        '尚无决定，明确否定已确认。',
      ),
      tf(
        'The central kitchen uses less water than the cafés.',
        2,
        'comparing the cost of using a central kitchen',
        '只提成本比较，未提供耗水量。',
      ),
    ],
  },
]
