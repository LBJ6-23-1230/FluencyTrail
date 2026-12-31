import type { Lesson } from '../shared/types.ts'
import { choice, q, tf } from './questions.ts'
export const reading: Lesson[] = [
  {
    id: 'r-library',
    skill: 'reading',
    section: '短文判断',
    title: '借工具的图书馆',
    en: 'A library of things',
    level: 1,
    minutes: 12,
    tip: '先圈出范围词，再判断原文是矛盾还是没有提到。',
    body: `A. When the council announced that a disused shop would become a library, neighbours expected shelves of books. Instead, the building opened in May with drills, sewing machines and camping equipment. Members pay a small annual fee and can borrow most items for up to seven days. The larger tents are an exception. They must be returned after three days because demand is so high.

B. At first, a volunteer showed each new member how to operate a tool. The queues were long, even on weekday mornings. The library now sends out short videos in advance. Visitors who are still unsure can request a demonstration, but most no longer need one.

C. Staff initially measured success by counting loans. In a recent survey, however, several members said the most valuable part of the scheme was meeting neighbours with similar interests. The manager has therefore begun recording attendance at the monthly repair sessions as well. She is careful to point out that the survey reached only a quarter of members.`,
    questions: [
      tf(
        'The library was built on the site of a former school.',
        1,
        'a disused shop would become a library',
        'A 段指明前身是商店，与学校矛盾。',
      ),
      tf(
        'Some equipment can be kept for less than a week.',
        0,
        'They must be returned after three days',
        'some 只需存在一个例子，大帐篷符合。',
      ),
      tf(
        'Students pay a lower membership fee.',
        2,
        'Members pay a small annual fee',
        '文章说收费，未比较不同人群。不能因为没说优惠就选 FALSE。',
      ),
      tf(
        'Members can still ask for a practical demonstration.',
        0,
        'can request a demonstration',
        'can still 与 still unsure 的后续安排一致。',
      ),
      q(
        'The manager now also measures attendance at monthly ___ sessions. (ONE WORD)',
        'repair',
        '原词填空',
        'monthly repair sessions',
        '定位 attendance 和 monthly，照抄修饰词。',
      ),
      choice(
        'Why does the manager mention the proportion surveyed?',
        ['To justify higher fees', 'To remind readers of a limitation', 'To predict future loans'],
        1,
        'the survey reached only a quarter of members',
        'only 和 careful 暗示对结果代表性的保留。',
        '作者意图',
      ),
    ],
  },
  {
    id: 'r-sleep',
    skill: 'reading',
    section: '段落匹配',
    title: '白天的小睡与记忆',
    en: 'When a break helps memory',
    level: 2,
    minutes: 14,
    tip: '用一句话概括每段的作用，区分研究发现和局限。',
    body: `A. A team at a fictional college set out to compare the effects of two different breaks on learning. Earlier work had usually compared people who chose to sleep during the day with those who did not. The problem with that approach is that the two groups may differ in other respects, such as the amount of sleep they normally get at night.

B. The team invited sixty volunteers to learn a series of unfamiliar symbols. A computer then assigned them at random to two rooms. In one, participants had an opportunity to sleep for twenty minutes. In the other, participants spent the same period listening to a recording of waves. Everyone completed the same test immediately after the break and repeated it the following morning.

C. On the first test, the scores of the two groups were almost identical. By the next day, however, the group offered a nap had retained more of the symbols. The difference was largest for symbols that volunteers had found difficult to learn in the first place.

D. The researchers did not monitor whether every person in the first room actually fell asleep. Their experiment therefore tells us about the effect of being offered a chance to sleep, but cannot isolate the effect of sleep itself. In a second study, they intend to use headbands to measure brain activity.`,
    questions: [
      q(
        'Which paragraph describes a weakness of earlier studies?',
        'A',
        '段落匹配',
        'The problem with that approach',
        'A 段评价早期的自我选择，D 段说的是本次实验。',
        ['A', 'B', 'C', 'D'],
      ),
      q(
        'Which paragraph explains how volunteers were allocated?',
        'B',
        '段落匹配',
        'assigned them at random',
        'allocated 与 assigned 对应。',
        ['A', 'B', 'C', 'D'],
      ),
      q(
        'Which paragraph mentions a plan to collect additional data?',
        'D',
        '段落匹配',
        'they intend to use headbands',
        'intend 表示未来计划。',
        ['A', 'B', 'C', 'D'],
      ),
      tf(
        'The largest advantage was seen immediately after the break.',
        1,
        'On the first test, the scores of the two groups were almost identical',
        '即时结果接近，隔天才看出差距。',
      ),
      tf('All volunteers were first-year students.', 2, 'sixty volunteers', '仅有人数信息，没有年级信息。'),
      q(
        'A future study will measure brain activity using ___ (ONE WORD)',
        'headbands',
        '原词填空',
        'use headbands to measure brain activity',
        'using 后填设备，保留复数。',
      ),
    ],
  },
  {
    id: 'r-marsh',
    skill: 'reading',
    track: 'A',
    section: 'Academic · 摘要填空',
    title: '海岸湿地的恢复',
    en: 'Making room for the tide',
    level: 2,
    minutes: 15,
    tip: '定位实验组和对照组，检查因果关系是否被颠倒。',
    body: `A. For more than a century, the farms around Eastmere Bay were protected from the sea by an earth bank. Each winter, repairing it became more expensive. In 2011 the district adopted a different approach. Engineers constructed a shorter barrier further inland and cut three narrow gaps in the old bank. At high tide, seawater could now spread across a strip of former pasture.

B. The aim was to create a salt marsh that would absorb some of the energy of incoming waves. It was not obvious how quickly plants would become established. One proposal involved bringing in mature plants from a neighbouring estuary. This was rejected because removing them could damage the donor site. The project team chose instead to let seeds arrive with the water.

C. After five years, plants had colonised most of the ground near the gaps. Further away, however, there were large bare patches. An analysis of soil samples showed that the two areas contained similar amounts of salt. The difference lay in elevation. The bare areas were slightly lower, so water remained there for longer than young plants could tolerate.

D. Creating shallow channels allowed some of this water to drain away. Within two seasons, vegetation began to appear in the lower areas. For the engineers the lesson was clear. Allowing the sea back in was only the beginning of the process.`,
    questions: [
      q(
        'Three ___ were made in the original bank. (ONE WORD)',
        'gaps',
        '原词填空',
        'cut three narrow gaps',
        '题干省略 narrow，保留复数中心词。',
      ),
      q(
        'The team expected plants to grow from ___ carried by seawater. (ONE WORD)',
        'seeds',
        '原词填空',
        'let seeds arrive with the water',
        '不是移栽 mature plants。',
      ),
      choice(
        'Why were mature plants ruled out?',
        ['They grew too slowly', 'The source habitat might suffer', 'They were too expensive'],
        1,
        'removing them could damage the donor site',
        'donor site 即提供植物的地区。',
      ),
      tf(
        'The bare patches had considerably saltier soil.',
        1,
        'similar amounts of salt',
        'similar 与 considerably saltier 矛盾。',
      ),
      q(
        'What physical feature explained the different outcomes? (ONE WORD)',
        'elevation',
        '原词填空',
        'The difference lay in elevation',
        '找出两个区域真正不同的地理特征。',
      ),
      choice(
        'What is the main point of the final paragraph?',
        [
          'Further intervention proved necessary',
          'The sea destroyed the new barrier',
          'Planting should have started earlier',
        ],
        0,
        'only the beginning of the process',
        '引入海水后还要开沟排水。',
        '主旨概括',
      ),
    ],
  },
  {
    id: 'r-estimate',
    skill: 'reading',
    track: 'A',
    section: 'Academic · 观点判断',
    title: '群体估计的边界',
    en: 'When crowds estimate',
    level: 3,
    minutes: 17,
    tip: '判断作者立场时，看限制条件和情态动词。',
    body: `A. The surprising accuracy of a crowd's average estimate is often treated as evidence that expertise is unnecessary. That is an attractive conclusion for anyone faced with the cost of recruiting specialists. It is also an unwarranted one. Averaging works particularly well when one person's errors tend to cancel out another's. Where most people err in the same direction, collecting more estimates may merely give a misleading impression of precision.

B. Consider a classroom exercise in which students estimate the length of a corridor. If they arrive separately, some will overestimate and others underestimate. Suppose instead that the first student announces a figure before the rest have had a chance to think. Later estimates are likely to cluster around that figure, even when students believe they are making independent judgements. The apparent consensus is partly a product of the procedure.

C. An obvious response is to ban discussion entirely. Yet discussion can expose a mistaken assumption that no individual has noticed. A useful compromise is to record initial estimates privately, then invite participants to explain the reasoning behind extreme values. Only after this exchange should a second set of estimates be collected. Keeping both sets enables the organiser to check whether discussion has improved accuracy or simply reduced disagreement.

D. Even this comparison depends on an eventual answer against which estimates can be checked. Forecasts concerning the distant future offer no such immediate feedback. In those cases, confidence in the group should be tempered by a willingness to revisit its assumptions.`,
    questions: [
      q(
        'The success of averaging shows that specialists are dispensable.',
        'NO',
        '观点判断',
        'It is also an unwarranted one',
        '作者明确反对首句中的推论。',
        ['YES', 'NO', 'NOT GIVEN'],
      ),
      q(
        'Initial estimates may influence people who consider themselves independent.',
        'YES',
        '观点判断',
        'even when students believe they are making independent judgements',
        'even when 对应让步条件。',
        ['YES', 'NO', 'NOT GIVEN'],
      ),
      q(
        'Older participants are less affected by other people’s estimates.',
        'NOT GIVEN',
        '观点判断',
        'Later estimates are likely to cluster around that figure',
        '作者未讨论年龄。',
        ['YES', 'NO', 'NOT GIVEN'],
      ),
      choice(
        'Why retain both sets of estimates?',
        [
          'To identify the youngest student',
          'To avoid recording extreme views',
          'To distinguish agreement from accuracy',
        ],
        2,
        'improved accuracy or simply reduced disagreement',
        '分歧减少不代表更接近事实。',
        '作者意图',
      ),
      q(
        'Which paragraph gives a specific procedure to balance two concerns?',
        'C',
        '段落匹配',
        'A useful compromise',
        'compromise 后介绍独立填写和讨论的顺序。',
        ['A', 'B', 'C', 'D'],
      ),
      choice(
        'What makes long-term forecasts difficult to evaluate?',
        ['No prompt way to check the outcome', 'Lack of participants', 'Excessive discussion'],
        0,
        'no such immediate feedback',
        'immediate 对应 prompt。',
      ),
    ],
  },
]
