import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { sentences } from '../shared/segments.ts'
import { lessons } from '../content/index.ts'
import { InputError } from './store.ts'

// Only the server's built-in listening scripts can be requested. Text goes through stdin,
// never through command interpolation. The service keeps no audio on disk.
const windows = String.raw`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$speaker=New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $voices=@($speaker.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.TwoLetterISOLanguageName -eq 'en' })
  if (!$voices.Length) { throw 'Missing voice' }
  $sentences=ConvertFrom-Json -InputObject ([Console]::In.ReadToEnd())
  foreach ($s in $sentences) {
    $n=0
    if ($s.who -eq 'B' -and $voices.Length -gt 1) { $n=1 }
    $speaker.SelectVoice($voices[$n].VoiceInfo.Name)
    $speaker.Rate=if ($s.who -eq 'B') {0} else {-1}
    $stream=New-Object System.IO.MemoryStream
    $speaker.SetOutputToWaveStream($stream)
    $speaker.Speak($s.words)
    $speaker.SetOutputToNull()
    [Console]::Out.WriteLine([Convert]::ToBase64String($stream.ToArray()))
    $stream.Dispose()
  }
} finally { $speaker.Dispose() }
`
function execSpeech(binary: string, args: string[], input: string) {
  return new Promise<Buffer>((resolve, reject) => {
    const task = spawn(binary, args, { windowsHide: true, timeout: 25000, stdio: ['pipe', 'pipe', 'ignore'] })
    const chunks: Buffer[] = []
    let size = 0
    task.stdout.on('data', (buf: Buffer) => {
      size += buf.length
      if (size > 12 * 1024 * 1024) task.kill()
      else chunks.push(buf)
    })
    task.on('error', reject)
    task.on('close', (code) =>
      code === 0 ? resolve(Buffer.concat(chunks)) : reject(new Error('Speech unavailable')),
    )
    task.stdin.on('error', () => {})
    task.stdin.end(input)
  })
}
async function render(script: string) {
  const lines = sentences(script)
  const clips: string[] = []
  if (process.platform === 'win32') {
    const binary = join(
      process.env.SystemRoot || 'C:/Windows',
      'System32/WindowsPowerShell/v1.0/powershell.exe',
    )
    const data = await execSpeech(
      binary,
      ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', windows],
      JSON.stringify(lines),
    )
    clips.push(...data.toString('ascii').trim().split(/\r?\n/))
  } else {
    for (const s of lines) {
      const data = await execSpeech(
        'espeak-ng',
        ['--stdin', '--stdout', '-s', '145', '-v', s.who === 'B' ? 'en-us' : 'en-gb'],
        s.words,
      )
      if (data.length > 44) {
        data.writeUInt32LE(data.length - 8, 4)
        data.writeUInt32LE(data.length - 44, 40)
      }
      clips.push(data.toString('base64'))
    }
  }
  if (clips.length !== lines.length || clips.some((c) => !c.startsWith('UklGR') || c.length < 1024))
    throw new Error('Missing segment')
  return clips
}
const cache = new Map<string, Promise<string[]>>()
export async function narrate(id: string) {
  const l = lessons.find((l) => (l.skill === 'listening' || l.skill === 'speaking') && l.id === id)
  if (!l) throw new InputError('练习不存在。', 404)
  if (!cache.has(id)) cache.set(id, render([l.body, ...(l.prompts ?? [])].join('\n')))
  try {
    return await cache.get(id)!
  } catch {
    cache.delete(id)
    throw new InputError('系统英文朗读不可用，请选择英文声音或导入自己的音频。', 503)
  }
}
