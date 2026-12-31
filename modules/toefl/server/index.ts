import { existsSync } from 'node:fs'
import { createApp } from './app.ts'
if (existsSync('.env')) process.loadEnvFile('.env')
const {
  HOST: host = '127.0.0.1',
  PORT = '4273',
  DATA_DIR: directory = './data',
  APP_PASSWORD: password,
  PUBLIC_ORIGIN: origin,
} = process.env
const {
  APP_BASE_PATH: basePath = '',
  PARENT_ORIGIN: parentOrigin,
  HUB_URL: hubUrl,
  INTEGRATION_TOKEN: integrationToken,
} = process.env
export const server = createApp({
  host,
  directory,
  password,
  origin,
  basePath,
  parentOrigin,
  hubUrl,
  integrationToken,
})
server.on('error', (e) => {
  console.error('启动失败，请检查端口与配置。', e.message)
  process.exitCode = 1
})
server.listen(Number(PORT), host, () =>
  console.log('Pace 托福  http://' + host + ':' + PORT + basePath.replace(/\/+$/, '') + '/'),
)
for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => server.close())
