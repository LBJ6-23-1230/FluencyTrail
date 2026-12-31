# 语径 FluencyTrail

语径支持雅思、托福、考研英语和大学英语四六级。点击首页「备考范围」设置纳入计划和报告的考试。四个考试入口始终可用。在「今日任务」中切换考试，顶部按钮会跟着切换到该考试的下一组练习。

FluencyTrail is a local English study app for IELTS, TOEFL, China's postgraduate English exams, and CET-4/6. Build a daily practice queue, revisit mistakes, and track progress by exam. For postgraduate English and CET, import your own papers, answer keys, and audio for timed practice and a seven-day review plan.

[手机布局](docs/center-mobile.png) · [考研英语](docs/postgrad.png) · [四六级](docs/cet.png) · [试卷导入](docs/import.md) · [复盘示例](docs/analysis.png)

![语径首页，展示四类考试、今日任务和复习清单](docs/home.png)

## 快速启动 / Quick start

需要 **Node.js 24+** 和 npm。在终端依次执行以下命令。

Install **Node.js 24+** with npm, then run these commands in a terminal.

```sh
git clone https://github.com/LBJ6-23-1230/FluencyTrail.git
cd FluencyTrail
npm ci
npm run build
npm start
```

打开 [FluencyTrail 本机首页](http://127.0.0.1:4375/)，输入用户名和密码，点击「注册并登录」。按 `Ctrl+C` 停止服务。Windows 也可以在项目根目录双击 `启动语径.cmd`。

Open [localhost on port 4375](http://127.0.0.1:4375/) and create a local account with a username and password. Registration signs you in immediately. The interface is in Chinese. On an existing installation, the first account inherits the original study records. Stop the app before backing up the entire `data/` directory.

The four original mock papers are ready to use. Historical exam entries include reference answers and require your own paper files. Check recognized questions and answer keys before starting. Scores are for practice only.

## 套卷练习 / Timed practice

![语径套卷作答与答题卡](docs/exam.png)

## 学习路线

| 入口 | 主要功能 |
| --- | --- |
| 雅思 | 听说读写训练、学习计划、词汇和错题复习、教练、成绩档案 |
| 托福 | 听说读写专项、练习反馈、复习、学习计划和成绩跟踪 |
| [考研英语](docs/postgrad.png) | 英语一和英语二分别提供阅读、完形、段落匹配、英译汉、写作和词汇辨析 |
| [四六级](docs/cet.png) | 四级和六级分别提供阅读、听力、信息匹配、汉译英、写作和词汇辨析 |

## 真题与模考

在考研英语或四六级中选好方向，打开「真题与模考 → 我的真题 → 导入真题」。上传试卷 PDF、答案和听力音频，在本机识别并核对后，即可在语径内看原卷、听录音、限时答题。交卷后按题复盘，按七天计划订正和训练。详见[导入教程和答案格式](docs/import.md)。

另有 **27 套历年真题参考答案**可配对自备 PDF，以及 **4 套原创模拟卷**可直接开考。套卷与专项练习都会进入学习报告。

[套卷使用指南与 27 套来源明细](docs/papers.md) · [答题页面](docs/exam.png) · [诊断示例](docs/analysis.png)

## 专项练习

考研英语和四六级共 72 组原创专项短练、48 张核心词卡。每个方向有 3 个主题、每主题 6 组练习、每主题 4 个词。这些短练独立于套卷，不用于推算官方分数。四六级听力由浏览器合成朗读，可调速、重播、展开原文。设备需要英语语音包。

- 第一次先在模块顶部选择方向，再设置每日时间、考试日期和目标分数。英语一、英语二、四级、六级独立保存。首页汇总每个入口当前选中的方向，切换回原方向可继续学习。
- 七日计划根据时间预算和此前错题生成。专项练习按提交时本次页面停留时长计时，最长三小时。长时间离开请先退出练习。作答草稿暂存在当前浏览器，提交后清除。更换浏览器、清理站点数据或更改端口会影响草稿和备考范围。
- 客观题提交后显示答案和解析。重练全部正确即可移出错题清单，历史和笔记仍在「学习报告」里。主观题提供参考表达、自查项与笔记，未自动折算考试分数。模拟成绩自行录入，同日可更新。
- 词卡可听发音、翻面和间隔复习。学习教练可查询课程词义、建议薄弱项、安排当天练习。可先语音起草，确认后再发送。

[面向开发者的扩展说明](docs/modules.md)

## 登录与个人中心

- 首次打开时注册本机账号。用户名支持 3–32 位中英文、数字、下划线、点或短横线，英文字母忽略大小写。密码为 8–128 位。研径和语径分别注册，各自登录。
- 输入用户名和密码，点击「注册并登录」即可进入首页。账号写入本机 SQLite 数据库。旧版单人档案自动归首个注册账号，其余账号从空白档案开始。已有账号直接登录即可。
- 点击首页右上角的头像打开[个人中心](docs/profile.png)。可修改昵称、头像颜色、个人学习目标和密码，查看学习天数与近七天时长。个人目标用作提醒，计时和备考计划仍按「学习设置」计算。
- 登录有效期为七天。修改密码会退出其他会话。共用电脑请点「退出登录」再交给下一位使用者。当前版本仅支持本机账号。浏览器草稿按账号保存，数据库和本地浏览器存储未加密。
- 备份时关闭程序，复制完整数据目录，包括 accounts.sqlite、首个账号使用的原模块目录，以及后续账号使用的 users 目录。账号凭据和登录会话随数据库一并备份。

## 数据与迁移

默认存储在项目的 data 目录。关闭程序后备份整个目录。升级时把备份复制到新解压的程序目录中，保留旧版直到确认数据可读。不要将 .env 或个人数据上传至代码仓库。

先关闭新旧服务，在新项目根目录运行以下命令。把路径换成旧版的实际 data 目录。

```powershell
node scripts/migrate.ts "D:\Pace-Center\data"
```

仅复制雅思和托福两个档案。考研英语、四六级会新建独立档案。脚本只读打开原库，先校验再备份，已有同名数据库将跳过。它不会合并两个档案，也不会复制旧版密钥、浏览器草稿或场景偏好。若新项目已启动又希望迁移，可在 .env 中指定全新的 YUHANG_DATA 目录并重启前执行迁移。两款软件不要共用数据目录。

## 可选配置

将 .env.example 复制为 .env，修改后重启。YUHANG_PORT 控制端口，YUHANG_DATA 控制数据目录。服务默认只监听 127.0.0.1。语音识别取决于浏览器、麦克风权限与语音服务，部分浏览器可能联网处理音频。

LLM_BASE_URL、LLM_MODEL、LLM_API_KEY 对应 Chat Completions 兼容服务的基础地址、模型标识和密钥。远程服务使用 HTTPS，本机回环地址可使用 HTTP。考研英语和四六级默认使用本地教练。主动勾选模型后，问题、目标、专项统计和最近三轮对话会提交给配置的模型。请求主观题点评时会另行确认发送题目、自查项与作答。模型回复需核实，注意课件、作答与对话隐私。

## 开发与打包 / Development

`npm test` 运行自动化测试。`npm run verify` 还会重新构建并运行浏览器测试。Windows 如需改用 Chrome，可在 PowerShell 中先执行 `$env:PACE_BROWSER='chrome'`。

Windows 默认使用 Edge 进行浏览器测试。其他平台先运行 `npx playwright install chromium`。执行 `python -X utf8 scripts/package.py` 生成源码包和运行包，打包脚本只收录指定目录并排除个人档案。

前端使用 React、TypeScript 与 Vite。Node.js 提供本地服务，SQLite 存储档案。src 是首页，server 负责路由和访问控制，modules 存放具体学习功能，shared/contract.ts 定义扩展接口。保留部分旧版内部标识和 X-Pace 请求头以兼容已有模块。

本地打包后会生成 `FluencyTrail-source.zip` 和 `FluencyTrail-local.zip`。解压运行包后，用 Node.js 24+ 执行 `node server/index.ts` 即可，无需重新安装依赖。

## 相关项目与许可 / Related project and license

[研径 GradTrail](https://github.com/LBJ6-23-1230/GradTrail) · [MIT License](LICENSE) · [第三方声明 / Third-party notices](THIRD-PARTY-NOTICES.txt)

两款应用分别安装和注册，请为它们保留独立的数据目录。The two apps use separate accounts and data directories.
