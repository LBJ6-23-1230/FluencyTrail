import type { Attempt, Lesson, Mark, Note, Submission } from '../shared/types.ts'
import { tactics } from '../shared/plan.ts'
import { tokens } from '../shared/common.ts'

// Normalise typography, not meaning. Never ignore a missing plural or accept partial matches.
function canonical(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[\s"'“「(【]+|[\s"'”」)】。.,!?、;]+$/gu, '')
    .replace(/\s*([:.])\s*(?=\d)/g, '$1')
    .replace(/(\d)\s*([ap])\.?m$/i, '$1$2m')
}

const excerpt = (s: string) => (s.length > 136 ? s.slice(0, 133).trim() + '…' : s)

function objective(lesson: Lesson, marks: Mark[]): Note[] {
  const missed = marks.filter((m) => !m.correct)
  const blank = missed.filter((m) => !m.value.trim()).length
  const focus = missed[0] && lesson.questions?.[missed[0].index]
  return [
    {
      title: focus ? '优先复习 · ' + focus.tag : '本组全对',
      text:
        '答对 ' +
        (marks.length - missed.length) +
        ' / ' +
        marks.length +
        ' 题。' +
        (blank ? '其中有 ' + blank + ' 题未作答，先补完再判断难点。' : '') +
        (focus ? '先核对第 ' + (missed[0].index + 1) + ' 题的证据。' : '换一篇同类材料检验能否迁移。'),
      quote: focus?.evidence,
      action: focus
        ? tactics[focus.tag] || focus.why
        : lesson.skill === 'writing'
          ? '遮住答案，把句子拆成主干和修饰成分，变换一个成分再造句。'
          : lesson.skill === 'reading'
            ? '遮住选项，复述每个结论对应的原文依据。'
            : '关掉原文，跟读两句有转折或数字的句子。',
    },
  ]
}

const grammarPatterns: [RegExp, string][] = [
  [
    /\b(people|they|we|students|children)\s+(?:is|has|does)\b/i,
    '核对复数主语和动词搭配。一般现在时通常用 are、have 或 do。',
  ],
  [/\b(he|she|it)\s+(?:are|have|do)\b/i, '核对第三人称单数和谓语搭配。一般现在时通常用 is、has 或 does。'],
  [
    /\b(?:informations|advices|equipments|homeworks|furnitures)\b/i,
    '核对不可数名词。通常去掉词尾 s，需计数时可用 pieces of。',
  ],
  [
    /\b(?:i|we|you|they|he|she)\s+(?:am|is|are)\s+agree\b/i,
    'agree 本身是动词，去掉前面的 be 动词，再按主语调整词形。',
  ],
  [
    /\bmore\s+(?:better|easier|worse|faster|cheaper|higher)\b/i,
    '比较级前通常不再加 more。试着只保留比较级。',
  ],
  [
    /\bdiscuss(?:es|ed|ing)?\s+about\b/i,
    'discuss 可直接接讨论对象。试着删去 about，或改用 have a discussion about。',
  ],
  [
    /\balthough\b[^.!?\n]{1,140},\s*but\b/i,
    '检查 although 和 but 是否重复表达让步，同一组分句通常保留一个就够。',
  ],
  [/\bdepend(?:s|ed|ing)?\s+of\b/i, '表达“取决于”通常用 depend on。'],
  [/\b(the|to|and|is|it|of|a|in)\s+\1\b/i, '检查相邻重复词，朗读这一小句再决定是否删去。'],
]

const stop = new Set(
  (
    'also because before after there these those their which when would could should shall ' +
    'might about while where every they this that into more have were your with from some what many very ' +
    'such often most only much them other than also been both then still just through like will make'
  ).split(' '),
)

function languageNotes(lesson: Lesson, text: string, words: string[], sentences: string[]): Note[] {
  const speaking = lesson.skill === 'speaking'
  const counts = new Map<string, number>()
  for (const raw of words) {
    const word = raw.toLowerCase()
    if (word.length > 3 && /^[a-z]/.test(word) && !stop.has(word))
      counts.set(word, (counts.get(word) || 0) + 1)
  }
  const [top, times] = [...counts].sort((a, b) => b[1] - a[1])[0] || ['', 0]
  const repeated = times >= 3
  const sample = lesson.sample?.split(/(?<=[.!?])\s+/)[0]
  const vocabulary: Note = {
    title: '词汇运用',
    text: repeated
      ? '“' + excerpt(top) + '” 出现了 ' + times + ' 次。主题词可以保留，检查是否有多余的重复。'
      : '本次识别到 ' + counts.size + ' 种较长英文词形（已排除部分常用词）。词形数量不代表用词准确度。',
    quote: repeated ? excerpt(sentences.find((s) => s.toLowerCase().includes(top)) || text) : undefined,
    action: repeated
      ? '选一处重复，用明确的代词或更具体的短语改写，再核对原意。'
      : sample
        ? '从示例中挑一个搭配，换成自己的主语再造句。示例节选 “' + excerpt(sample) + '”'
        : '挑出最笼统的一个动词，换成能表现具体动作的词，再检查搭配。',
  }
  const issue = grammarPatterns.find(([pattern]) => pattern.test(text))
  const longest = sentences.reduce((a, b) => (tokens(a).length >= tokens(b).length ? a : b), '')
  const complex = sentences.filter((s) =>
    /\b(although|because|whereas|unless|while|which|who|if|when|since|that)\b/i.test(s),
  )
  const long = tokens(longest).length >= 35
  const grammar: Note = {
    title: '语法范围与准确性',
    text: issue
      ? '匹配到一处值得复查的表达。' + (speaking ? '若来自自动转写，请先听回原句。' : '')
      : long
        ? '最长的文本片段约 ' +
          tokens(longest).length +
          ' 词。' +
          (speaking ? '转写缺少标点时，片段可能包含多句话。' : '检查是否需要句号或连接词。')
        : '按标点和换行识别出 ' +
          sentences.length +
          ' 个片段，其中 ' +
          complex.length +
          ' 个含常见从句引导词。此检查不能排除其他语法问题。',
    quote: excerpt(issue ? sentences.find((s) => issue[0].test(s)) || text : longest),
    action: issue
      ? issue[1]
      : long
        ? '找出每个主语和谓语，把含两个独立观点的长句拆开后再读一遍。'
        : complex.length
          ? '检查引导词前后的主语、时态和指代是否清楚。'
          : '挑两句表达因果或让步关系的句子，用 because 或 although 合成一句。',
  }
  return [vocabulary, grammar]
}

function fragments(text: string) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** A short chat correction uses the same checks as a submission without logging a completed exercise. */
export function checkSentence(text: string): Note {
  const issue = grammarPatterns.find(([pattern]) => pattern.test(text))
  if (issue)
    return {
      title: '建议复查',
      text: '找到了一个可能影响准确性的表达。',
      quote: excerpt(fragments(text).find((s) => issue[0].test(s)) || text),
      action: issue[1],
    }
  return {
    title: '句子自查',
    text: '常见错误检查没有命中，仍需结合语境确认用法。',
    quote: excerpt(text),
    action: /\b(because|although|unless|whereas|who|which)\b/i.test(text)
      ? '先找出主句主语和谓语，再检查从句是否清楚说明原因、条件或所指对象。'
      : '圈出主语和谓语，检查人称、时态和单复数。再补一句描述具体情况的例子。',
  }
}

function writingNotes(lesson: Lesson, text: string, words: string[], sentences: string[]): Note[] {
  const letter = lesson.section === '邮件写作'
  const paragraphs = text.split(/\n+/).filter((s) => s.trim()).length
  const greeting = /^(dear|hello|hi)\b/i.test(text)
  const ask = /\b(could|would|please|can|suggest|recommend|hope)\b/i.test(text)
  const examples = /\b(for example|for instance|such as|my|our|when|consider)\b/i.test(text)
  const observation = letter
    ? (greeting ? '检测到称呼。' : '检查是否需要添加称呼。') +
      (ask ? '有请求或提议信号，检查语气。' : '检查是否写清希望对方采取的行动。')
    : (words.length < 100
        ? '距离建议的 100 词还差约 ' + (100 - words.length) + ' 词。'
        : '已达到建议的 100 词。') +
      (examples ? '检测到可能的例子，检查它与观点的联系。' : '尝试加入一个具体情境。')
  const next = letter
    ? '对照三项要求，逐项找出对应句。'
    : '把自己的新增观点画出来，再说明它如何回应同学或老师。'
  const links =
    text.match(
      /\b(however|whereas|although|while|moreover|in contrast|consequently|therefore|because|by contrast|as a result|on the other hand|in addition|for example|compared with)\b/gi,
    ) || []
  return [
    {
      title: letter ? '邮件目的与语气' : '观点与论证',
      text: '约 ' + words.length + ' 词。' + observation,
      action: next + (lesson.prompts?.length ? '重点核对 “' + excerpt(lesson.prompts[0]) + '”' : ''),
    },
    {
      title: '连贯与衔接',
      text:
        '按换行识别到 ' +
        paragraphs +
        ' 个非空段落，找到 ' +
        links.length +
        ' 处常见逻辑连接表达。数量本身不决定连贯性。',
      action: letter
        ? '按目的、情况、期望回应安排内容，核对称呼和落款。'
        : '检查观点、理由和例子之间的逻辑，用具体名词代替含混指代。',
    },
    ...languageNotes(lesson, text, words, sentences),
  ]
}

// Align the learner transcript to the prompt without scoring pronunciation.
function repeatNotes(lesson: Lesson, input: string[], duration: string): Note[] {
  const original = tokens(lesson.body).map((x) => x.toLowerCase())
  const spoken = input.slice(0, 400).map((x) => x.toLowerCase())
  const grid = Array.from({ length: original.length + 1 }, () => new Uint16Array(spoken.length + 1))
  original.forEach((w, i) =>
    spoken.forEach((v, j) => {
      grid[i + 1][j + 1] = w === v ? grid[i][j] + 1 : Math.max(grid[i][j + 1], grid[i + 1][j])
    }),
  )
  let i = original.length,
    j = spoken.length
  const matched = grid[i][j],
    miss: string[] = [],
    extra: string[] = []
  while (i || j) {
    if (i && j && original[i - 1] === spoken[j - 1]) {
      i--
      j--
    } else if (i && (!j || grid[i - 1][j] >= grid[i][j - 1])) miss.unshift(original[--i])
    else extra.unshift(spoken[--j])
  }
  return [
    {
      title: '复述顺序',
      text:
        duration +
        (input.length
          ? '转写中按原顺序匹配 ' +
            matched +
            ' / ' +
            original.length +
            ' 个词。' +
            (input.length > 400 ? '仅比较前 400 词。' : '')
          : '缺少英文转写，暂无法核对。'),
      action: '回听后校正转写。错位的词可能同时出现在两栏。',
    },
    {
      title: '逐词核对',
      text: input.length
        ? '漏说或错位 · ' +
          (miss.join(' · ') || '未发现') +
          '。多说或错位 · ' +
          (extra.slice(0, 20).join(' · ') || '未发现')
        : '先对照原句自查。',
      action: '按意群重听，优先补回冠词、介词和词尾。',
    },
    {
      title: '发音自查',
      text: '未分析音频，匹配结果只描述文本。',
      action: '回放录音，对照原句中的重读和停顿。',
    },
  ]
}
function speakingNotes(
  lesson: Lesson,
  sub: Submission,
  text: string,
  words: string[],
  sentences: string[],
): Note[] {
  const seconds = sub.voiceSeconds
  const duration = seconds ? '录音时长 ' + Math.round(seconds) + ' 秒。' : '没有录音时长，无法估计语速。'
  const usable = !!words.length
  const fillers = text.match(/\b(um+|uh+|erm+|you know|i mean)\b/gi) || []
  const timing = '每题先直答，再补原因和一个具体细节。用 45 秒试讲一题，听回结尾是否完整。'
  if (lesson.section === '听后复述') return repeatNotes(lesson, words, duration)
  const rate =
    usable && seconds >= 15
      ? '若文本与录音完整对应，约 ' + Math.round((words.length * 60) / seconds) + ' 词/分钟。'
      : ''
  const language: Note[] = usable
    ? languageNotes(lesson, text, words, sentences)
    : [
        {
          title: '词汇运用',
          text: '缺少英文转写，暂不判断词汇。',
          action: '回听并记下卡住时使用的笼统词。补录一版，改用具体名词或动词。',
        },
        {
          title: '语法范围与准确性',
          text: '缺少英文转写，暂不判断语法。',
          action: '听写最长的一句话，标出主语和动词，再检查时态是否一致。',
        },
      ]
  return [
    {
      title: '流利度与连贯性',
      text:
        duration +
        rate +
        (usable
          ? '文本中找到 ' + fillers.length + ' 处可能的填充语，结合语境和停顿核实。'
          : '时长无法反映实际停顿。'),
      action: timing,
    },
    ...language,
    {
      title: '发音自查',
      text: '本次未分析音频，发音需结合回放判断。',
      action: seconds
        ? '选 10 秒回放，标出吞掉的词尾和听不清的重音。按意群停顿，再录一次对比。'
        : '录一遍回答，回听关键词的重音和复数、过去式词尾。',
    },
  ]
}

export function assess(lesson: Lesson, sub: Submission, day: string): Attempt {
  const text = sub.text.trim()
  const marks: Mark[] = []
  if (
    sub.lessonId !== lesson.id ||
    (sub.index !== undefined && (!Number.isSafeInteger(sub.index) || !lesson.questions?.[sub.index]))
  )
    throw new Error('题目编号无效。')
  for (const [index, q] of (lesson.questions || []).entries()) {
    if (sub.index !== undefined && index !== sub.index) continue
    const value = (sub.answers[index] || '').trim()
    const normalized = canonical(value)
    marks.push({
      index,
      value,
      correct: !!normalized && q.answer.some((answer) => canonical(answer) === normalized),
    })
  }
  const words = tokens(text)
  const sentences = fragments(text)
  const notes = lesson.questions
    ? objective(lesson, marks)
    : lesson.skill === 'writing'
      ? writingNotes(lesson, text, words, sentences)
      : lesson.skill === 'speaking'
        ? speakingNotes(lesson, sub, text, words, sentences)
        : objective(lesson, marks)
  return {
    id: sub.id,
    lessonId: lesson.id,
    day,
    created: Date.now(),
    seconds: sub.seconds,
    text,
    marks,
    notes,
    words: words.length,
    voiceSeconds: sub.voiceSeconds,
    mode: sub.mode,
  }
}
