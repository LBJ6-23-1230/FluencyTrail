import type { Lesson } from '../shared/types.ts'

const short = { skill: 'speaking', section: 'Part 1', minutes: 5 } as const
const long = { skill: 'speaking', section: 'Part 2', minutes: 8 } as const
const discuss = { skill: 'speaking', section: 'Part 3', minutes: 8 } as const

export const speaking: Lesson[] = [
  {
    ...short,
    id: 's-morning',
    title: '早晨的习惯',
    en: 'Morning routines',
    level: 1,
    body: 'What is the first thing you usually do after you wake up?',
    prompts: ['Do you enjoy getting up early?', 'How are your mornings different at weekends?'],
    tip: '从一个真实动作开始，用一句话解释原因。',
    strategy: '先录主问题，回听后去掉重复的 usually。换一个时间表达，再分别回答两个追问。',
    sample:
      'I usually put the kettle on before I even check my phone. It takes a couple of minutes to boil, which is just enough time for me to open the curtains and decide what to wear.',
  },
  {
    ...short,
    id: 's-walk',
    title: '步行与通勤',
    en: 'Getting around',
    level: 1,
    body: 'Do you walk much in your daily life?',
    prompts: ['Where do you like to go for a walk?', 'Did you walk more when you were younger?'],
    tip: '用一条熟悉的路线说明频率和距离。',
    strategy: '先用 most days 或 hardly ever 表态，再解释具体路线。回答过去与现在的区别时留意时态。',
    sample:
      'Quite a bit, actually. I get off the bus one stop early most days and walk the rest of the way to campus. There’s a little park on the route, so it’s a pleasant way to start the day.',
  },
  {
    ...short,
    id: 's-reading',
    title: '纸书与电子书',
    en: 'Reading habits',
    level: 1,
    body: 'Do you prefer reading on a screen or on paper?',
    prompts: ['What was the last thing you read for pleasure?', 'Is there a time of day when you read more?'],
    tip: '给出个人偏好，再补一个例外。',
    strategy: '选择一件真实读物，说明它在哪种设备或场景下更好读。少用 convenient 等空泛评价，补充具体动作。',
    sample:
      'For novels, I prefer paper because I can flick back a few pages if I forget who a character is. On the bus, though, I tend to read short articles on my phone.',
  },
  {
    ...short,
    id: 's-cooking',
    title: '自己做饭',
    en: 'Cooking at home',
    level: 1,
    body: 'How often do you cook for yourself?',
    prompts: ['Who taught you to cook?', 'Is there a dish you would like to learn to make?'],
    tip: '频率之后加一道菜名或一个步骤。',
    strategy: '用现在时说频率，过去时说学习经历。不会做饭也可以讲原因，并描述最近一次尝试。',
    sample:
      'Maybe twice a week, usually when I get home early. My favourite thing to make is fried rice because I can use up whatever vegetables are left in the fridge. It saves me a trip to the shops.',
  },
  {
    ...short,
    id: 's-weather',
    title: '天气与出行',
    en: 'Weather and plans',
    level: 1,
    body: 'What kind of weather do you like best?',
    prompts: ['Does the weather affect your plans?', 'Has the weather ever spoiled a day out for you?'],
    tip: '把抽象的天气偏好落到你常做的一件事上。',
    strategy: '给出温度、光线或风力中的一个细节，再说它如何改变你的活动。追问可用一次具体经历回应。',
    sample:
      'I like it when it’s cool and slightly cloudy. I play tennis outdoors, and on a really sunny day I can barely see the ball when I look up to serve.',
  },
  {
    ...short,
    id: 's-photo',
    title: '拍照与分享',
    en: 'Taking photographs',
    level: 2,
    body: 'What do you usually take photos of?',
    prompts: ['Do you often share your photos?', 'Would you like to improve your photography skills?'],
    tip: '选一种特别的拍摄对象，让回答有自己的细节。',
    strategy: '先说最常拍什么，再选最近一张照片讲用途。练习把两个短句用 so 或 whenever 自然连接。',
    sample:
      'Mostly little things I want to remember, like the name of a café or a book in a shop window. My camera roll looks a bit messy, but it works surprisingly well as a notebook.',
  },
  {
    ...short,
    id: 's-noise',
    title: '安静的地方',
    en: 'Quiet places',
    level: 2,
    body: 'Do you find it easy to concentrate in a noisy place?',
    prompts: [
      'What sounds do you hear most often at home?',
      'Where do you go when you need some quiet time?',
    ],
    tip: '用两种声音的对比解释“看情况”。',
    strategy: '如果用 It depends 开头，第二句马上给出取决于什么。对比持续背景声和偶发的打断。',
    sample:
      'It depends on the sound. I can study with the steady hum of a fan in the background, but if two people nearby are having a conversation, I end up listening to every word.',
  },
  {
    ...short,
    id: 's-planning',
    title: '计划与临时变化',
    en: 'Making plans',
    level: 2,
    body: 'Do you like to plan your day in advance?',
    prompts: [
      'How do you keep track of your plans?',
      'How do you feel when a plan changes at the last minute?',
    ],
    tip: '说出你实际采用的方法，再解释它解决了什么问题。',
    strategy: '围绕一个习惯答题。先明确计划的程度，再用最近的一天作证。回答追问时避免重复前一句。',
    sample:
      'I plan the important bits the night before. I write down the two things I absolutely have to finish and leave the rest open. That way, if a friend asks me out for lunch, I can usually say yes.',
  },
  {
    ...long,
    id: 's-skill',
    title: '学会的一项实用技能',
    en: 'A useful skill you learned',
    level: 1,
    body: 'Describe a practical skill you learned outside school.',
    prompts: [
      'What the skill was',
      'Who or what helped you learn it',
      'What you found difficult at first',
      'And explain how this skill has been useful to you.',
    ],
    tip: '用一次失败和一次成功，把学习过程讲成故事。',
    strategy:
      '准备时写四个名词提示自己，避免整句照读。开头交代技能，重点讲遇到的问题、改变做法的瞬间和现在的用途。回听时检查过去与现在的切换。',
    sample:
      'I’d like to talk about fixing a flat tyre on my bike. I learned to do it last summer, when I was cycling to a part-time job every day. One morning I came downstairs and found the back wheel completely flat. I had to take a taxi, which cost almost as much as I earned that morning.\n\nThat evening my neighbour showed me how to take the wheel off and find the tiny hole in the inner tube. The difficult part was getting the tyre back on. I kept trying to force it over the edge with a tool, and I actually made a second hole. My neighbour was very patient. He handed me another tube and let me try again.\n\nA few weeks later I got a puncture halfway home. This time I fixed it by the side of the road. It took me about twenty minutes, and I remember feeling ridiculously proud when I got back on the bike.',
  },
  {
    ...long,
    id: 's-place',
    title: '适合专注的地方',
    en: 'Somewhere you can concentrate',
    level: 1,
    body: 'Describe a place where you find it easy to study or work.',
    prompts: [
      'Where it is',
      'What it looks like',
      'What you usually do there',
      'And explain why you can concentrate there.',
    ],
    tip: '通过声音、位置或光线说明地点如何影响你。',
    strategy: '用一句话建立空间位置，选两个感官细节，再讲在那里完成的具体任务。最后把环境与注意力联系起来。',
    sample:
      'There’s a desk at the far end of our neighbourhood library that I always try to get. It’s on the second floor, just past the travel books, and it faces a row of tall trees. The building is quite old, so the desk has a few scratches and the chair makes a noise every time I move.\n\nI go there on Saturday mornings to work on assignments. Last month I had to rewrite a report that I’d been putting off for days. I sat down with a printed copy, a pencil and a bottle of water, and by lunchtime I’d finished the whole thing.\n\nI think the main reason I can focus there is that the desk faces away from the rest of the room. At home I look up every time somebody walks past. At the library, the only movement I see is the leaves outside, and after a while I hardly notice them.',
  },
  {
    ...long,
    id: 's-helper',
    title: '给过你好建议的人',
    en: 'A person who gave you advice',
    level: 1,
    body: 'Describe someone who gave you a piece of advice that you still use.',
    prompts: [
      'Who the person is',
      'When you spoke to them',
      'What advice they gave you',
      'And explain why you still follow it.',
    ],
    tip: '还原一句简短的原话，再讲你第一次照做的结果。',
    strategy:
      '人物背景一两句即可。把篇幅留给当时的困难、建议内容和后来验证它的经历。引用太长时改用自己的话。',
    sample:
      'The person who comes to mind is my cousin Nina. She’s a few years older than me and works in a small design studio. When I started university I had to give a presentation in front of about sixty people, and I was so nervous that I wrote out every word I wanted to say.\n\nNina listened to me practise and then said, “Tell me the same thing while we make tea.” I left my notes on the sofa and explained the project to her in the kitchen. To my surprise, she understood it much better the second time. She told me to imagine I was explaining each slide to one friend in the audience.\n\nI tried it the next morning and managed to look up from my notes for most of the talk. I still use that trick when I have to speak in a meeting. It gives me a real person to talk to and makes the whole experience less intimidating.',
  },
  {
    ...long,
    id: 's-delay',
    title: '一次计划外的等待',
    en: 'An unexpected delay',
    level: 2,
    body: 'Describe a time when you had to wait longer than you expected.',
    prompts: [
      'What you were waiting for',
      'Where you were',
      'What you did while waiting',
      'And explain how your feelings changed during the wait.',
    ],
    tip: '让情绪发生一次变化，并交代触发变化的事件。',
    strategy:
      '按预计时间、意外、应对和结果组织。用 at first、by the time 等表达时间关系，避免每句都从 then 开始。',
    sample:
      'Last winter I had to wait nearly three hours for a train that was supposed to leave at six in the evening. I was at a small station on my way to visit a school friend. We’d booked a table at a restaurant, so at first I kept checking the departures board and calculating how late I was going to be.\n\nAfter the third announcement, I gave up and called my friend. She laughed and said she’d order some food for us to have at her flat instead. Once I knew I wasn’t keeping her waiting in a restaurant, I felt a lot better.\n\nI found a seat in the station café and started drawing the people around me in a little notebook. I hadn’t done that for ages. By the time the train arrived, I’d filled four pages, and I was almost sorry to leave before I’d finished a sketch of the man behind the counter.',
  },
  {
    ...long,
    id: 's-object',
    title: '舍不得丢的旧物',
    en: 'An old possession',
    level: 2,
    body: 'Describe an old object that you have kept for a long time.',
    prompts: [
      'What it is',
      'How you got it',
      'How you use it now',
      'And explain why you have decided to keep it.',
    ],
    tip: '用物件上的一处痕迹引出一段回忆。',
    strategy:
      '把外观细节与故事串在一起。讲过去如何得到它、现在如何使用它，最后说明情感价值。练习现在完成时表达持有时长。',
    sample:
      'I’ve had the same blue pencil case since I was about eleven. It’s made of thick cotton, and there’s a patch in one corner where the fabric has worn through. My grandmother made it for me out of an old shirt because I’d lost two shop-bought ones in a single term.\n\nThe funny thing is that she sewed my name on the inside in bright yellow thread. A few months later I left it on a bus, and a boy from my school found it. He recognised my name and brought it back the next day. My grandmother was delighted that her little idea had worked.\n\nThese days I keep charging cables in it when I travel. I could easily buy something with more pockets, but every time I open the zip I see those uneven yellow letters. They remind me of how much trouble she went to over such a small thing.',
  },
  {
    ...long,
    id: 's-event',
    title: '和别人一起组织的活动',
    en: 'An event you helped organise',
    level: 2,
    body: 'Describe an event you helped to organise with other people.',
    prompts: [
      'What the event was',
      'Who worked with you',
      'What you were responsible for',
      'And explain what made the experience memorable.',
    ],
    tip: '分别说清团队目标和你个人负责的部分。',
    strategy:
      '准备时记下一个突发问题和你采取的两个动作。用 we 交代共同计划，用 I 讲具体贡献。结尾给一个可观察到的结果。',
    sample:
      'A few months ago our student club organised a book swap in the courtyard outside the library. There were five of us on the team. Two friends collected books from the halls of residence, and I was in charge of setting up the tables and helping people find what they wanted.\n\nOn the morning of the event it started to drizzle. We had hundreds of books in cardboard boxes and nowhere dry to put them. I ran into the library and asked whether we could use the entrance hall. The librarian agreed on condition that we kept a path clear for people coming in.\n\nWe ended up arranging the books along both walls. People who were just passing through stopped to have a look, including a lecturer who stayed for an hour recommending detective novels. That’s the part I remember most. A last-minute change of venue brought in people we’d never expected to meet.',
  },
  {
    ...long,
    id: 's-tech',
    title: '改变生活的小发明',
    en: 'A useful piece of technology',
    level: 2,
    body: 'Describe a piece of technology that has changed the way you do an everyday task.',
    prompts: [
      'What it is',
      'How you first heard about it',
      'How you used to do the task',
      'And explain what difference it has made.',
    ],
    tip: '围绕一个任务，对比使用前后的步骤。',
    strategy: '选可视化的日常过程，避免罗列功能。讲一次设备派上用场的经历，再补一句现实限制，使评价更具体。',
    sample:
      'The piece of technology I use most in the kitchen is a tiny digital scale. I first saw one in a bread-making video a friend sent me. Until then I’d always measured flour with a mug, and the results were wildly different from one weekend to the next.\n\nThe first time I used the scale, I discovered that a mug of flour could weigh quite a bit more if I pushed it down with a spoon. That explained why my bread sometimes came out like a brick. Now I put the bowl on the scale, press a button to set it to zero and weigh each ingredient as I add it.\n\nIt still takes some practice to get the dough right, especially in cold weather. But at least I can repeat a recipe that worked well, and I have far fewer cups and spoons to wash up afterwards.',
  },
  {
    ...long,
    id: 's-decision',
    title: '一次艰难的决定',
    en: 'A difficult decision',
    level: 3,
    body: 'Describe a difficult decision you made that turned out well.',
    prompts: [
      'What options you had',
      'Why it was difficult to choose',
      'How you reached a decision',
      'And explain why you are satisfied with the outcome.',
    ],
    tip: '说明两个选项各自的吸引力，让听者理解你为何犹豫。',
    strategy:
      '用对比句交代选项。讲出决定性信息，最后用实际结果回应最初顾虑。若想练习条件句，可补充另一种选择可能带来的结果。',
    sample:
      'At the end of my second year I had to choose between a paid summer job at a hotel and a short placement at a local newspaper. The hotel was offering enough money to cover my rent for several months. The newspaper could only cover travel expenses, but I’d been curious about journalism for years.\n\nI spent a week going back and forth. Eventually I called the editor and asked what I’d actually be doing. She said I could go out with a reporter and write a short piece of my own. That made the opportunity feel much more real. I worked out a budget, picked up a few weekend shifts at a café and accepted the placement.\n\nMy first article was only about a new bus route, but seeing my name in print was a wonderful feeling. More importantly, I discovered that I enjoyed interviewing people, which helped me decide what to study in my final year.',
  },
  {
    ...discuss,
    id: 's-education',
    title: '实用技能与学校教育',
    en: 'Learning everyday skills',
    level: 2,
    body: 'Should schools be responsible for teaching children everyday skills such as cooking?',
    prompts: [
      'Which skills are easier to learn at home?',
      'How could schools assess practical skills fairly?',
    ],
    tip: '先划分学校和家庭的责任，再给一个具体例子。',
    strategy:
      '先表达立场，再解释资源差异及其影响。举例后补充学校能力的边界。追问中可以从不同家庭的实际条件展开。',
    sample:
      'I think schools should make sure every child gets a chance to learn the basics. Some parents work late, and a child may have very few opportunities to cook with an adult at home. A simple lesson on preparing a cheap lunch could make a real difference. Families could then build on that by teaching children recipes that reflect their own tastes and traditions.',
  },
  {
    ...discuss,
    id: 's-public',
    title: '公共空间与城市生活',
    en: 'Public places in cities',
    level: 2,
    body: 'Why do some public spaces attract a wide range of people while others remain empty?',
    prompts: [
      'Should local residents have a say in the design of public spaces?',
      'How might the needs of older and younger residents differ?',
    ],
    tip: '从设计特点推到使用者行为，避免只列设施名。',
    strategy:
      '分析一个具体设计如何影响两类人。用同样面积但布置不同的广场做对照，最后说明还有什么条件会改变结果。',
    sample:
      'A lot depends on whether people have a reason to stay. A square with shade, seats and a small play area gives parents somewhere to rest while their children play. Older residents might use the same benches to meet friends. An open space surrounded by busy roads can look impressive in a photograph, yet people may simply hurry across it on their way to work.',
  },
  {
    ...discuss,
    id: 's-advice',
    title: '网上建议是否可靠',
    en: 'Advice on the internet',
    level: 2,
    body: 'Why do people sometimes follow advice from strangers online?',
    prompts: [
      'What makes a source of advice trustworthy?',
      'Do you think people will rely more on technology for advice in the future?',
    ],
    tip: '用生活中的小决定说明陌生经验为何有用。',
    strategy:
      '解释人们能从在线社区获得哪些身边人没有的信息。举例后讨论判断可靠性的方法，区分经验与普遍规律。',
    sample:
      'People often want to hear from someone who has faced exactly the same problem. If you’re trying to repair an old camera, your friends may know very little about that particular model. On a forum you might find ten owners who have already fixed the same fault. I’d still compare several accounts, especially if the repair involved buying an expensive part.',
  },
  {
    ...discuss,
    id: 's-time',
    title: '等待与服务效率',
    en: 'Patience and public services',
    level: 2,
    body: 'Why are people often more frustrated by some delays than others?',
    prompts: [
      'How could public services make waiting less stressful?',
      'Do faster services always improve the customer experience?',
    ],
    tip: '比较时长相同但信息量不同的两种等待。',
    strategy: '提出关键变量，例如可预期性或自主选择。用具体的对比展示机制，再把原因连接到服务改进建议。',
    sample:
      'I think uncertainty makes a big difference. If a train company tells passengers that the next service is due in forty minutes, they can go and get something to eat. If the board just says “delayed”, they may feel they have to stay on the platform in case the train suddenly turns up. The wait could be exactly the same length, but the second group has much less control over its time.',
  },
  {
    ...discuss,
    id: 's-reuse',
    title: '修理还是换新',
    en: 'Repairing household goods',
    level: 3,
    body: 'Why do many people replace household items instead of repairing them?',
    prompts: [
      'What could manufacturers do to make repairs easier?',
      'Should governments encourage the repair of old products?',
    ],
    tip: '同时考虑价格和时间成本，再提出改变选择的条件。',
    strategy:
      '选择一种家用品，描述消费者比较两种选择的过程。把追问中的生产者和政府分开讨论，给出各自能执行的办法。',
    sample:
      'In many cases, the repair itself is fairly simple, but arranging it is expensive. Imagine paying someone to inspect a kettle, ordering a replacement switch and making a second trip to collect it. A new kettle might cost less than the inspection alone. If shops stocked standard parts and offered a fixed price for common repairs, more customers would probably be willing to keep the old one.',
  },
  {
    ...discuss,
    id: 's-team',
    title: '团队决策与分工',
    en: 'Decisions in a team',
    level: 3,
    body: 'Is it better for a team leader to make decisions alone or to involve everyone?',
    prompts: [
      'What can a leader do when two people strongly disagree?',
      'Do online meetings make it easier for quieter people to contribute?',
    ],
    tip: '先给判断标准，再用条件变化说明何时例外。',
    strategy: '从时间压力、信息分布或责任归属中选一个标准，用两种情境验证。回听时检查条件句是否有明确主句。',
    sample:
      'For decisions that affect everyday work, I’d involve the people who actually do the job. Someone designing a new timetable might overlook how long it takes to clean a room between classes, whereas a caretaker would spot that immediately. If a pipe bursts during a lesson, though, the person in charge needs to act quickly. There’s little to gain from a long discussion in that situation.',
  },
  {
    ...discuss,
    id: 's-automation',
    title: '自动化与独立能力',
    en: 'Technology and independence',
    level: 3,
    body: 'Do devices that save time also make people less independent?',
    prompts: [
      'Which skills should people keep practising even when technology can help?',
      'How should schools prepare students for changes in technology?',
    ],
    tip: '解释一种能力如何退化，再说明什么用法可以保留它。',
    strategy: '围绕同一设备的两种用法展开，避免只列出科技的优缺点。结尾回到 independent 的含义。',
    sample:
      'They can, especially when people stop making decisions for themselves. A driver who follows spoken directions on every trip may never learn how the streets connect. On the other hand, a map app can help someone explore an unfamiliar area alone for the first time. I think the key is to look at the whole route occasionally and make a few choices before asking the device for help.',
  },
  {
    ...discuss,
    id: 's-career',
    title: '年轻人的职业选择',
    en: 'Choosing a career',
    level: 3,
    body: 'How much influence should parents have over a young person’s choice of career?',
    prompts: [
      'How can work experience change a student’s plans?',
      'Why might career advice become outdated quickly?',
    ],
    tip: '把提供信息和做最终决定区分开。',
    strategy:
      '说明父母经验的价值和局限，举例展示一种职业现在与过去的差别。给出可执行的建议并解释它优于直接决定的原因。',
    sample:
      'Parents can be very helpful when they ask practical questions, such as how much training a job requires or what a typical working day looks like. But their experience may be a decade or two out of date. I’d prefer them to help their child arrange a conversation with someone who has just entered the field. That gives the young person current information and leaves the final decision in their hands.',
  },
]
