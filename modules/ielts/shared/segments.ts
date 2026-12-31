export function sentences(input: string) {
  return input.split(/\n+/).flatMap((line) => {
    const speaker = line.match(/^([AB]):\s*/)
    return line
      .replace(/^[AB]:\s*/, '')
      .trim()
      .split(/(?<=[.?!])\s+/)
      .filter(Boolean)
      .map((words) => ({ who: speaker?.[1] ?? '', words }))
  })
}
