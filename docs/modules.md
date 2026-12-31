# 扩充题库和学习模块

## 补充考研英语与四六级

- shared/domestic/graduate.ts 存放英语一、英语二，college.ts 存放四级、六级。按 Unit 接口向对应数组末尾追加主题。课程 ID 由方向、数组位置和题型构成，已有主题不要重排或复用 ID。已发布的题目如需调整答案或选项顺序，先为历史作答设计版本迁移。
- 每个主题的 passage 用 ~ 分隔 A、B、C 三段。headings 按段落顺序放三个匹配项。words 用竖线分隔四个“英文:中文”词条，选用文中实际出现的单词。英语一和英语二会把它们生成完形填空，文中首次出现的位置决定空号。
- reading 中每行以竖线分隔题干、正确项、三个干扰项和解析。四六级 listening 先写听力稿，再放题目。translation 和 writing 依次放题目、参考表达和三个以竖线分隔的自查项。
- courses.ts 生成练习与词卡，study.ts 负责计划、错题、统计和本地回答。server.ts 处理状态读写与判题，model.ts 只在服务端请求用户配置的模型。App.tsx 和 style.css 是两类入口共享的界面。
- 增加主题后更新 tests/domestic.test.ts 中的数量断言，检查空号、答案唯一性、语境、解析与样例，运行 `npm run verify`。

## 新模块接入

1. 在 modules.json 增加注册项，要求 id、slug 唯一。可先参考默认关闭的 modules/reading，它演示了静态页面和独立持久化。只加载自己信任的模块，模块在服务端同进程执行。
2. 在 modules/新路径/center.ts 导出 mount(context)，参考 shared/contract.ts 的 Plugin 与 Context。使用传入的 base 路径挂载，数据写入 directory，测试时支持 :memory:。由主服务分发请求，模块无需自行监听端口。关闭服务时释放数据库。
3. 实现 snapshot(day) 返回首页摘要、目标、路由、任务、复习和学情数据。路由使用 home 或 practice/题目ID 这类相对路径，中心会拼接模块前缀和哈希。若实现 setMinutes，需要校验 revision，防止另一页覆盖新记录。
4. 需要构建的模块使用 Vite 相对资源路径。静态页面可设置 build 为 false。为 scripts/package.py 添加运行时文件白名单，同时补齐服务测试、真实浏览器用例和发布包启动检查。
5. 中心提供 GET /health、GET /api/v1/modules、GET /api/v1/center 和 POST /api/v1/minutes。应用请求使用 X-Pace 请求头，值为 1，写入使用 JSON，学习接口和附件都需要同源登录 Cookie。使用 shared/browser.ts 的 accountFetch 附带当前账号标识，浏览器偏好和草稿使用 accountStorage。服务端按账号分别挂载模块，模块状态应保存在 mount 实例内部。中心只汇总学习摘要。更大规模的跨设备服务需要独立的账户隔离和访问控制设计。

## 套卷维护

shared/domestic 下的 bank.ts 定义题块和题目。graduateMock.ts、readings.ts、collegeMock.ts 和 listening.ts 提供模拟卷。archive.ts 记录真题索引、来源版答案和导读。gloss.ts 补充对应题目的提示。papers.ts 组卷、判分并计算诊断结果。Exam.tsx 提供答题、复盘和订正界面。server.ts 按学习档案的版本校验提交与自评。旧数据的 papers 和 active 字段默认为空。

已发布的模拟卷代码与选项顺序应保持不变，改题需分配新的试卷 ID 并保留旧版本，以免重新解释历史成绩。新增真题时核对原卷题序、段落数量、答案与月份，更新 docs/papers.md 来源表。使用 tests/papers.test.ts 与 tests/domestic-browser.ts 验证。
