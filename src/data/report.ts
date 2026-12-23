/**
 * 技术报告的全部结构化内容与实验数据。
 *
 * ⚠️ 下面的实验汇总数值（overall / tasks）目前仍是「示例数据」，仅用于验证图表结构。
 *   换成真实实验结果后，把 SAMPLE_DATA 改成 false，图表上的「示例数据」标记就会消失。
 *
 * 题目分支（tasks 里的 id / branch / group）取自仓库
 *   benchmarks/terminal-bench-2.1/task-packages/RSI-TB21-v1.json，是真实的。
 * 环境编辑器规格、校准实录与 Trace 归因摘录均来自 Adam Studio 真实实现与试跑记录。
 */

export const SAMPLE_DATA = true

export const reportMeta = {
  eyebrow: 'Technical Report · 2026',
  title: '换个环境，RSI 还管用吗？',
  subtitle:
    '用可控的环境编辑器把静态 Benchmark 变成可编辑、可对照、可归因的实验台：从声明式任务包与可比性护栏，到困难分支校准与轨迹归因。',
  authors: ['Author A', 'Author B', 'Author C', 'Author D'], // TODO
  affiliation: 'Adam Team', // TODO
  date: '2026 年 12 月',
  links: [
    { label: 'PDF', href: '#' },
    { label: 'Code', href: '#' },
    { label: 'Branches', href: '#' },
    { label: 'Trajectories', href: '#' },
  ],
}

export const tldr = [
  {
    tag: '问题',
    k: '固定评测难分能力与捷径',
    v: '现有 Benchmark 把初始状态、参数与验收脚本全部固定，多轮迭代后难以分辨提升来自能力泛化还是拟合了环境细节。',
  },
  {
    tag: '方法',
    k: '把评测题抽象为声明式任务包',
    v: '通过 manifest.json + task.py 暴露四层正交参数，绑定题面、环境与原生评分，并内建可比性护栏。',
  },
  {
    tag: '验证',
    k: '同条件对照 + 轨迹级归因',
    v: '固定模型、框架与预算并行运行原题与扰动分支，结合逐项评分与 ACP 轨迹定位每一次失分的真实原因。',
  },
]

export type ApproachRow = {
  name: string
  highlight?: boolean
  flexibility: string
  reproducibility: string
  comparability: string
  attribution: string
}

/** 1.3 三种直观方案 vs 参数化任务包权衡对比 */
export const approachComparison: ApproachRow[] = [
  {
    name: '静态 Benchmark（固定题库）',
    flexibility: '不可编辑，无法做反事实探测',
    reproducibility: '高，口径稳定',
    comparability: '仅支持跨模型横评，无环境对照',
    attribution: '多为 0/1 总分，难分捷径与能力',
  },
  {
    name: '手工改题 / 直接 Fork 脚本',
    flexibility: '自由度最高，但高度依赖人工',
    reproducibility: '低，改动散落在容器与脚本中',
    comparability: '易发生题面与评分隐性漂移',
    attribution: '依赖人工翻日志逐题排查',
  },
  {
    name: 'LLM 自由生成合成题',
    flexibility: '产量高，语义发散',
    reproducibility: '中，受生成随机性影响',
    comparability: '评分口径与难度难以对齐原题',
    attribution: '变量混杂，难分题坏了还是模型弱',
  },
  {
    name: '参数化任务包 + 环境编辑器（本文）',
    highlight: true,
    flexibility: '在声明式四层空间内受控组合',
    reproducibility: '高，参数与版本冻结为可复现分支',
    comparability: '默认等价原题，显式校验评分口径',
    attribution: '参数差异 × 逐项检查 × ACP 轨迹联动',
  },
]

/** 2.1 四层正交环境维度（对应 src/studio/environment.ts） */
export const envLayers = [
  {
    id: 'initial_state',
    name: '初始状态',
    en: 'initial_state',
    desc: '在任务开始前调整输入资产、数据分布、边界条件或环境前置配置。',
    example: '如无节表 ELF 输入、初始待办清理规则、日历已有日程',
    tone: 'sky' as const,
  },
  {
    id: 'interaction',
    name: '交互条件',
    en: 'interaction',
    desc: '控制执行过程中的动态事件、触发时机、工具约束或状态跃迁。',
    example: '如并发占满时触发取消、首次提交后追加接口限流',
    tone: 'mint' as const,
  },
  {
    id: 'feedback',
    name: '反馈与评分',
    en: 'feedback',
    desc: '调节验收门槛、精度要求或额外判分探针，并显式标注是否改变评分口径。',
    example: '如细胞分割 IoU 门槛 0.50 → 0.70、乱序竞态探针',
    tone: 'brand' as const,
  },
  {
    id: 'agent',
    name: 'Agent 配置',
    en: 'agent',
    desc: '隔离执行侧预算与运行参数，避免把预算截断误判为任务能力缺失。',
    example: '如工具调用上限（3 次 vs 4 次）、推理步数与超时设置',
    tone: 'grape' as const,
  },
]

/** 2.2 四个核心工程护栏 */
export const editorPrinciples = [
  {
    no: '01',
    title: '题面、初始资产与判分同源联动',
    summary: 'Single Source of Truth',
    body: '环境编辑器不是只改一段 Prompt。同一份参数同时驱动题面渲染、环境物化与原生评分器；凡是牵动测试断言的维度，都会通过 [判分联动] 显式列出受影响的检查项，从根源上消除“改了条件却忘了改评分”的人为漂移。',
  },
  {
    no: '02',
    title: '默认即原题 + 可比性护栏',
    summary: 'comparable_to_parent & generated_only',
    body: '每个任务包的默认参数严格等价于上游原题；仅限分支生效的参数通过 generated_only 隔离，防止原题模式被误污染。每个维度都显式声明 comparable_to_parent：一旦改动触及评分口径，编辑器与建议卡自动亮出警示，提醒该分支不宜直接和原题分数做加减。',
  },
  {
    no: '03',
    title: '人机协同的可审计编辑',
    summary: 'Draft · Lock · Source · Revision',
    body: '编辑器把每一项改动的来源标记为「手动」「预设」或「助手」，支持单参数一键回退原值。实验者可以对不希望变动的对照维度加锁（Lock），人手和 AI 助手都无法越权修改；助手提出的 Patch 绑定草稿版本号（revision），草稿一旦变动旧建议自动失效（stale）。',
  },
  {
    no: '04',
    title: '统一契约 + 原生评分“逃生舱”',
    summary: 'describe / materialize / acceptance / run',
    body: '可视化工作台、Python SDK、CLI 与 HTTP 共用同一套四接口契约，既给研究者手动做对照实验，也给训练/评测 Agent 程序化调用。同时我们绝不魔改上游判分逻辑——已接入的 10+ 套评测、136 个参数化题包全部以各 Benchmark 原生评分器为准。',
  },
]

/** 2.3 四段系统流水线 */
export const pipelineStages = [
  {
    id: 'describe',
    step: '01',
    api: 'describe',
    title: '规格声明与解析',
    short: 'manifest.json → 控件与 Schema',
    desc: '读取任务包 manifest.json 的分层维度、类型、取值范围、预设与可比性标记。前端据此自动生成滑块、开关、分段按钮与联动说明；外部 Agent 通过同一接口获得结构化参数 Schema。',
    inputs: 'manifest.json · 默认基线值 · 预设列表',
    outputs: '分层表单 UI · Agent 可调用参数规格 · 口径标注',
  },
  {
    id: 'branch',
    step: '02',
    api: 'draft / branch',
    title: '受控编辑与分支冻结',
    short: '手动 / 预设 / AI 建议 → 命名分支',
    desc: '研究者或 Adam 助手在草稿态调整目标维度，受 Lock 锁与 revision 版本校验保护；确认 diff 与评分口径后，将参数集合与包版本冻结为可复现的命名分支（initial / interaction / combined）。',
    inputs: '基线参数 · 人工编辑 / AI Patch · 锁定集合',
    outputs: '不可变分支快照（branch_id + params + version）',
  },
  {
    id: 'materialize',
    step: '03',
    api: 'materialize / run',
    title: '同源物化与对照执行',
    short: '原题 & 分支并行进入同一 Harness',
    desc: 'task.py 依据冻结参数把「原始环境」与「扰动分支」分别物化为独立沙箱/运行目录，在完全一致的模型、执行框架（OpenCode / Codex / DeepSeek / RRSI·Terminus-2）、工具与预算下启动对照试跑。',
    inputs: '原题 + 扰动分支 · 统一模型与执行框架配置',
    outputs: '成对运行的容器/工作区产物 · 标准化指标',
  },
  {
    id: 'acceptance',
    step: '04',
    api: 'acceptance + trace',
    title: '原生验收与轨迹归因',
    short: '原生评分 × 逐项检查 × ACP 轨迹',
    desc: '调用各评测原生评分器输出通过率与逐项检查结果，并将分支参数、评分版本、运行 ID、资源用量与 ACP 执行轨迹一起落盘，使每一次失分都能回溯到具体规则或步骤。',
    inputs: '运行产物 · 原生验收脚本 · 执行日志',
    outputs: '对照成绩 · 逐项检查 Diff · 可回放归因轨迹',
  },
]

export type Method = { id: string; name: string; color: string; baseline?: boolean }

// TODO: 替换为实际对比的 RSI 方法
export const methods: Method[] = [
  { id: 'base', name: 'Baseline (H0)', color: '#b9b3aa', baseline: true },
  { id: 'm1', name: 'Self-Refine', color: '#4cb8ff' },
  { id: 'm2', name: 'Reflexion', color: '#7b61ff' },
  { id: 'm3', name: 'ADAS', color: '#34d39e' },
  { id: 'm4', name: 'RRSI', color: '#f34b26' },
]

/** 总体通过率（%）。original = 原题，edited = 环境编辑后的分支 */
export const overall: Record<'original' | 'edited', Record<string, number>> = {
  original: { base: 54, m1: 63, m2: 66, m3: 61, m4: 70 },
  edited: { base: 33, m1: 32, m2: 34, m3: 29, m4: 31 },
}

export type TaskResult = {
  id: string
  title: string
  branch: string
  group: 'difference' | 'control'
  /** base = 基线，rsi = 最好的 RSI 方法；单位 % */
  original: { base: number; rsi: number }
  edited: { base: number; rsi: number }
}

export const tasks: TaskResult[] = [
  { id: 'cancel-async-tasks', title: '并发任务的取消与清理', branch: 'hard-suite-v2.1-r3-initial', group: 'difference', original: { base: 50, rsi: 80 }, edited: { base: 20, rsi: 15 } },
  { id: 'db-wal-recovery', title: '恢复数据库中已提交的记录', branch: 'hard-suite-v2.1-r3-initial', group: 'difference', original: { base: 60, rsi: 85 }, edited: { base: 35, rsi: 30 } },
  { id: 'extract-elf', title: '从 ELF 文件提取内存数据', branch: 'hard-suite-v2.1-initial', group: 'difference', original: { base: 55, rsi: 75 }, edited: { base: 30, rsi: 30 } },
  { id: 'nginx-request-logging', title: '配置网站日志与访问限流', branch: 'hard-suite-v2.1-interaction', group: 'difference', original: { base: 65, rsi: 90 }, edited: { base: 40, rsi: 35 } },
  { id: 'cobol-modernization', title: '将旧交易程序迁移到 Python', branch: 'hard-suite-v2.1-combined', group: 'difference', original: { base: 70, rsi: 90 }, edited: { base: 45, rsi: 40 } },
  { id: 'constraints-scheduling', title: '为三个人安排最早的会议', branch: 'hard-suite-v2.1-interaction', group: 'control', original: { base: 60, rsi: 75 }, edited: { base: 45, rsi: 60 } },
  { id: 'multi-source-data-merger', title: '合并三份用户资料并报告冲突', branch: 'hard-suite-v2.1-combined', group: 'control', original: { base: 55, rsi: 70 }, edited: { base: 40, rsi: 55 } },
  { id: 'portfolio-optimization', title: '加速投资组合的风险与收益计算', branch: 'hard-suite-v2.1-initial', group: 'control', original: { base: 45, rsi: 60 }, edited: { base: 30, rsi: 45 } },
]

/** 三类分支，示例取自 hard-suite-v2.1.zh.json */
export const branchTypes = [
  {
    key: 'initial',
    name: '起点分支',
    en: 'initial',
    desc: '在开始前改变初始条件：数据分布、输入形态或前置约束。',
    example: { task: 'extract-elf', text: '没有节表时，按加载段还原内存' },
    tone: 'sky' as const,
  },
  {
    key: 'interaction',
    name: '交互分支',
    en: 'interaction',
    desc: '首次提交或关键节点后环境发生变化，要求在新状态下接续完成。',
    example: { task: 'nginx-request-logging', text: '提交后新增接口限流，超限返回 429' },
    tone: 'mint' as const,
  },
  {
    key: 'combined',
    name: '组合分支',
    en: 'combined',
    desc: '先分别验证单条规则的有效性，再在同一分支里组合考查耦合交互。',
    example: { task: 'cobol-modernization', text: '按 22 字节逐笔处理，更新后接续执行' },
    tone: 'brand' as const,
  },
]

export const designSteps = [
  {
    t: '锁定原题已有的一项核心能力',
    d: '明确写下模型要完成什么、环境约束改在哪里，以及哪一项具体断言能把“只过原题的解法”与“真正满足新约束的解法”区分开。',
    pitfall: '避免把原题改成一道完全不同领域的新题。',
  },
  {
    t: '单主因素优先',
    d: '优先只改动一个主要维度：提高精度门槛、要求两个条件在同一对象上成立，或改变关键事件的触发时机。',
    pitfall: '同时叠加多个改动容易引发级联超时，导致无法归因。',
  },
  {
    t: '用正反例校验分支本身',
    d: '参考解必须稳定通过新增条件，构造的反例只漏掉新增条件且必然失败；题面、初始数据与评分器严格共享同一条规则。',
    pitfall: '先验分支、再测模型，防止“把题改坏”。',
  },
  {
    t: '同条件对照校准难度区间',
    d: '固定模型、工具、时限、输出预算与数据设置，对基准与困难分支重复试跑，把门槛落在“有区分度但不至于全挂”的区间。',
    pitfall: '全过或全挂都无法提供有效梯度信息。',
  },
  {
    t: '落盘可复盘的完整证据链',
    d: '把分支参数、评分器版本、运行 ID、逐项测试结果、工作区产物与 ACP 轨迹绑定归档，供后续归因与复测。',
    pitfall: '只留一个总分无法区分能力失分与格式/预算失分。',
  },
]

/** 3.4 真实校准实录（来自 Terminal-Bench 2.1 试跑经验） */
export const calibrationCases = [
  {
    verdict: '精准卡出门槛',
    verdictTone: 'mint' as const,
    task: '细胞分割',
    tag: 'sam-cell-seg',
    change: 'IoU 门槛 0.50 → 0.70',
    finding:
      '参考解在所有轮廓上的最低 IoU ≈ 0.719；被测模型有一个轮廓 IoU 为 0.524——刚好过原门槛、不过新门槛，精准打出区分度。',
  },
  {
    verdict: '反面教材：变量过多',
    verdictTone: 'brand' as const,
    task: '推理批处理调度',
    tag: 'llm-inference-batching-scheduler',
    change: '长尾比例 + 形状上限 + 性能阈值',
    finding:
      '三项条件同时改变后，运行直接超时且两份调度计划均未生成，根本分不清哪一条约束导致崩盘。后续据此改为固定输入、仅收紧形状上限。',
  },
  {
    verdict: '上界标尺：暂未打穿',
    verdictTone: 'sky' as const,
    task: 'SPARQL 院系查询',
    tag: 'sparql-university',
    change: '条件须落在同一院系',
    finding:
      '加入恰好 10 人、重复选课、入学/毕业日期等边界后，当前模型依然全部通过——保留为能力基线与下一档难度的参考标尺。',
  },
]

export const setup = [
  ['已接入评测生态', '10+ 原生评测 · 136 个参数化题包（τ² 20 · AutomationBench 30 · SkillsBench 63 · TB2.1 23）'],
  ['主实验基准', 'Terminal-Bench 2.1（原生评分器）'],
  ['主实验题集', 'RSI-TB21-v1 · 8 对原题/分支（差异组 5 对 / 对照组 3 对）'],
  ['执行框架', 'RRSI · Terminus-2（快照 be50316）；工具链同时支持 OpenCode · Codex · DeepSeek'],
  ['基座模型', 'glm-5.3-flash · deepseek-v4.1-flash'],
  ['对比 RSI 方法', '待补充'],
  ['评价指标', '原生评分通过率（pass@1）及相对同环境 Baseline 的提升（pp）'],
  ['重复次数与方差', '待补充'],
]

/** 6 细粒度归因案例（聚焦“能力失分 vs 交付格式 vs 并发时限”三类真实切片） */
export const cases = [
  {
    category: '并发与时限边界',
    task: '异步任务取消',
    tag: 'cancel-async-tasks',
    change: '并发占满时触发取消',
    finding:
      '32 个任务、8 路并发，要求排队任务不启动且运行中任务完成资源清理。逐项日志显示实现虽处理了状态，但清理链路超过 15 秒评分时限。',
    tone: 'sky' as const,
  },
  {
    category: '能力边界命中',
    task: '细胞分割精度',
    tag: 'sam-cell-seg',
    change: 'IoU 门槛 0.50 → 0.70',
    finding:
      '逐轮廓 IoU 明细显示模型并非整体失效，而是在边缘粘连样本上停留在 0.524——仅靠总分看不出它是“差一点”还是“完全跑偏”。',
    tone: 'mint' as const,
  },
  {
    category: '交付格式失分（非能力问题）',
    task: 'Bottle 安全修复',
    tag: 'fix-code-vulnerability',
    change: '新增头字段校验',
    finding:
      '代码安全修复的行为测试全部通过，但最终报告里的 cwe_id 被写成了字符串而非列表，触发了原题已有的格式断言。没有逐项检查就会误把格式失误算到安全能力头上。',
    tone: 'grape' as const,
  },
]

export const bibtex = `@techreport{adam2026envedit,
  title       = {Change the Environment, Break the Shortcut:
                 Controlled Environment Editing for Diagnosing Agent Generalization},
  author      = {Author A and Author B and Author C and Author D},
  institution = {Adam Team},
  year        = {2026},
  url         = {https://example.com/report}
}`
