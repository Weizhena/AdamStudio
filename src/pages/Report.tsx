import clsx from 'clsx'
import { motion, useScroll, useSpring } from 'motion/react'
import { ArrowLeft, BookOpen, Calendar, Database, FileText, FlaskConical, Route } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BranchDiff } from '../components/report/BranchDiff'
import { EditorPipeline } from '../components/report/EditorPipeline'
import { ManifestShowcase } from '../components/report/ManifestShowcase'
import { RsiCollapseChart } from '../components/report/RsiCollapseChart'
import { TaskDumbbell } from '../components/report/TaskDumbbell'
import { TraceAttributionCard } from '../components/report/TraceAttributionCard'
import { Blobs } from '../components/ui/Blobs'
import { CopyButton, GithubIcon, Todo } from '../components/ui/Misc'
import { Reveal } from '../components/ui/Reveal'
import {
  approachComparison,
  bibtex,
  branchTypes,
  calibrationCases,
  cases,
  designSteps,
  editorPrinciples,
  envLayers,
  reportMeta,
  SAMPLE_DATA,
  setup,
  tldr,
} from '../data/report'

type TocItem = { id: string; label: string; sub?: boolean }

const toc: TocItem[] = [
  { id: 'tldr', label: '摘要' },
  { id: 'motivation', label: '1 · 动机与权衡' },
  { id: 'editor', label: '2 · 环境编辑器' },
  { id: 'editor-package', label: '2.1 任务包抽象', sub: true },
  { id: 'editor-guardrails', label: '2.2 四个工程护栏', sub: true },
  { id: 'editor-pipeline', label: '2.3 系统流水线', sub: true },
  { id: 'design', label: '3 · 分支校准方法论' },
  { id: 'setup', label: '4 · 实验协议' },
  { id: 'results', label: '5 · 实证结果' },
  { id: 'cases', label: '6 · 案例与轨迹归因' },
  { id: 'discussion', label: '7 · 讨论、局限与展望' },
  { id: 'cite', label: '引用' },
]

const tocIds = toc.map((t) => t.id)
const linkIcons = [FileText, GithubIcon, Route, Database]

const toneBadge = {
  brand: 'bg-brand/12 text-brand ring-brand/20',
  sky: 'bg-sky/15 text-[#146ea8] ring-sky/30',
  mint: 'bg-mint/15 text-[#0e7a57] ring-mint/30',
  sun: 'bg-sun/20 text-[#8a5d00] ring-sun/35',
  grape: 'bg-grape/12 text-grape ring-grape/20',
  ink: 'bg-ink/[.07] text-ink ring-ink/12',
} as const

type Tone = keyof typeof toneBadge

const toneSurface = {
  brand: 'border-brand/20 bg-brand/[.04]',
  sky: 'border-sky/25 bg-sky/[.06]',
  mint: 'border-mint/25 bg-mint/[.06]',
  grape: 'border-grape/20 bg-grape/[.05]',
} as const

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    let raf = 0
    // 取「顶部已越过视口 30% 线」的最后一个标题
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.3
      let cur = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) cur = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = ids[ids.length - 1]
      setActive(cur)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [ids])
  return active
}

function H2({ id, no, children, tone = 'brand' }: { id: string; no?: string; children: ReactNode; tone?: Tone }) {
  return (
    <Reveal>
      <h2
        id={id}
        className="mt-20 mb-5 flex scroll-mt-28 items-baseline gap-3.5 border-t border-ink/[.08] pt-10 font-display text-[clamp(26px,3vw,36px)] font-bold tracking-tight text-ink"
      >
        {no && (
          <span
            className={clsx(
              'inline-grid h-8 min-w-8 shrink-0 place-items-center rounded-xl px-2 font-mono text-sm font-semibold ring-1 ring-inset',
              toneBadge[tone],
            )}
          >
            {no}
          </span>
        )}
        <span>{children}</span>
      </h2>
    </Reveal>
  )
}

function H3({ id, no, children }: { id: string; no: string; children: ReactNode }) {
  return (
    <Reveal>
      <h3
        id={id}
        className="mt-12 mb-4 flex scroll-mt-28 items-baseline gap-2.5 font-display text-[clamp(20px,2.1vw,24px)] font-bold tracking-tight text-ink"
      >
        <span className="font-mono text-sm font-semibold text-brand">{no}</span>
        <span>{children}</span>
      </h3>
    </Reveal>
  )
}

function Figure({ no, caption, children, wide = false }: { no: number; caption: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <Reveal className={clsx('my-9', wide && 'lg:-mx-16')}>
      <figure>
        {children}
        <figcaption className="mt-3.5 text-[13.5px] leading-relaxed text-ink/55">
          <b className="font-semibold text-ink">Figure {no}.</b> {caption}
        </figcaption>
      </figure>
    </Reveal>
  )
}

export default function Report() {
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 24 })
  const active = useActiveSection(tocIds)

  return (
    <article>
      {/* 阅读进度条 */}
      <motion.div className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-brand via-coral to-ink" style={{ scaleX: progress }} />

      {/* ───── Header ───── */}
      <header className="relative isolate overflow-hidden pt-28 pb-14 sm:pt-36">
        <Blobs dim />
        <div className="dot-grid fade-mask absolute inset-0 -z-10" />
        <div className="wrap max-w-4xl text-center">
          <Reveal>
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-ink/55 transition-colors hover:text-ink">
              <ArrowLeft className="h-4 w-4" /> 返回首页
            </Link>
            <div className="mt-6 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1 text-xs font-semibold uppercase tracking-[.16em] text-white">
                <BookOpen className="h-3.5 w-3.5 text-lime" />
                {reportMeta.eyebrow}
              </span>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-7 font-display text-[clamp(38px,6.4vw,76px)] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink">
              换个
              <span className="mx-1 inline-block rounded-2xl bg-brand/12 px-3 py-0.5 text-brand ring-1 ring-brand/25">
                环境
              </span>
              ，RSI 还管用吗？
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-muted text-pretty sm:text-lg">
              {reportMeta.subtitle}
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-ink/70">
              {reportMeta.authors.map((a, i) => (
                <span key={a}>
                  {a}
                  <sup className="text-brand">{i < 2 ? '*' : ''}</sup>
                </span>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-center gap-3 text-sm text-ink/45">
              <span>{reportMeta.affiliation}</span>·
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {reportMeta.date}
              </span>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {reportMeta.links.map((l, i) => {
                const Icon = linkIcons[i % linkIcons.length]
                return (
                  <a
                    key={l.label}
                    href={l.href}
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-brand"
                  >
                    <Icon className="h-4 w-4" /> {l.label}
                  </a>
                )
              })}
            </div>
          </Reveal>
        </div>

        {/* 首屏真实交互引子 */}
        <Reveal delay={0.2} className="wrap mt-14 max-w-4xl">
          <div className="rounded-[28px] bg-white/85 p-3 shadow-[0_32px_90px_-48px_rgba(23,24,27,.35)] ring-1 ring-ink/[.08] backdrop-blur sm:p-4">
            <BranchDiff />
          </div>
        </Reveal>
      </header>

      {/* ───── Body ───── */}
      <div className="wrap grid gap-10 pb-24 lg:grid-cols-[208px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)_96px]">
        <aside className="hidden lg:block">
          <nav className="sticky top-28">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-ink/40">目录</div>
            <ul className="relative space-y-0.5 border-l border-ink/10">
              {toc.map((t) => (
                <li key={t.id} className="relative">
                  {active === t.id && (
                    <motion.span
                      layoutId="toc-active"
                      className="absolute -left-px top-0 bottom-0 w-0.5 rounded-full bg-brand"
                    />
                  )}
                  <a
                    href={`#${t.id}`}
                    className={clsx(
                      'block py-1.5 transition-colors',
                      t.sub ? 'pl-7 text-[13px]' : 'pl-4 text-sm',
                      active === t.id ? 'font-semibold text-ink' : 'text-ink/50 hover:text-ink',
                    )}
                  >
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="prose-report mx-auto w-full max-w-3xl">
          {/* 摘要 / TL;DR */}
          <section id="tldr" className="scroll-mt-28">
            <Reveal>
              <div className="not-prose overflow-hidden rounded-[24px] bg-white ring-1 ring-ink/[.08] shadow-[0_20px_50px_-38px_rgba(23,24,27,.22)]">
                <div className="flex items-center justify-between gap-2 border-b border-ink/[.07] bg-cream/50 px-6 py-3.5 sm:px-7">
                  <span className="text-xs font-semibold uppercase tracking-[.16em] text-brand">
                    Executive Summary · 摘要
                  </span>
                  <span className="font-mono text-[11px] text-ink/45">Adam Studio · Environment Editor</span>
                </div>
                <div className="grid divide-y divide-ink/[.07] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {tldr.map((t, i) => (
                    <div key={t.k} className="p-5 sm:p-6">
                      <span
                        className={clsx(
                          'inline-block rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-inset',
                          [toneBadge.brand, toneBadge.sky, toneBadge.mint][i],
                        )}
                      >
                        {t.tag}
                      </span>
                      <div className="mt-3 font-display text-[16px] font-bold leading-snug text-ink">{t.k}</div>
                      <p className="!mb-0 mt-1.5 text-[13.5px] leading-relaxed text-ink/65">{t.v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </section>

          {/* ───────────── 1 · 动机与权衡 ───────────── */}
          <H2 id="motivation" no="1" tone="brand">
            动机：固定评测下的提升，来自能力还是环境？
          </H2>
          <p>
            目前的 Agent 评测集大多以<strong>固定环境</strong>的形式交付：每道题的初始文件与状态、可用工具、运行参数以及最终验收脚本在发布时就全部写死，
            不同轮次、不同方法反复在同一份不变的环境里跑分。近来一批递归自我改进（RSI）与 Agent 优化方法正是在这类固定评测集上报告了稳定的分数增长。
          </p>
          <p>
            问题在于，当优化闭环在完全相同的环境里不断试错并筛选更高分的策略时，环境本身成了可被记忆的常量。
            提升究竟来自对题目核心能力的真正泛化，还是来自对这份固定环境特定细节的拟合，单靠原题通过率无从分辨。
          </p>
          <p>
            要回答这个问题，最直接的实验思路是做<strong>环境侧反事实探测</strong>：保持题目考查的核心能力不变，
            只在环境侧施加一条合理约束，在完全一致的模型、执行框架与预算下对比「原题」与「扰动分支」。
            如果方法的收益来自真实能力，它应当随环境迁移；如果收益在环境微调后迅速消退，就暴露了对环境捷径的依赖。
          </p>
          <p>
            但在真正动手做对照评测时，我们发现三种最常见的做法各自都有硬伤：
          </p>

          {/* 权衡对比表 */}
          <Reveal className="not-prose my-8 lg:-mx-8">
            <div className="overflow-hidden rounded-[22px] bg-white ring-1 ring-ink/[.08]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-ink/[.08] bg-cream/55 text-xs font-semibold text-ink/55">
                      <th className="px-4 py-3.5">方案</th>
                      <th className="px-4 py-3.5">改动自由度</th>
                      <th className="px-4 py-3.5">可复现性</th>
                      <th className="px-4 py-3.5">与原题可比性</th>
                      <th className="px-4 py-3.5">失分归因粒度</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/[.06]">
                    {approachComparison.map((row) => (
                      <tr key={row.name} className={clsx(row.highlight && 'bg-brand/[.04]')}>
                        <td className="px-4 py-3.5 font-semibold text-ink">
                          <span className="flex items-center gap-2">
                            {row.highlight && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />}
                            {row.name}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-ink/70">{row.flexibility}</td>
                        <td className="px-4 py-3.5 text-ink/70">{row.reproducibility}</td>
                        <td className="px-4 py-3.5 text-ink/70">{row.comparability}</td>
                        <td className="px-4 py-3.5 text-ink/70">{row.attribution}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

          <p>
            静态题库过于僵硬，手工改脚本不可复用且极易让题面与评分脱节，纯模型生成的合成题又难以控制变量和评分口径。
            更现实的是，在实际推进多套 Benchmark 的环境扰动与多框架对照时，我们很快发现<strong>整条评测链路的手工管理极其不便</strong>：
            不同题库各自维护目录、虚拟环境与评分脚本；改一条约束往往要同时翻题面、改数据、核对判分口径；批量跑完实验后，还要在零散日志里手工对齐分支版本、基线成绩与失败轨迹。
          </p>
          <p>
            正是为了解决这些高频、繁琐又极易出错的管理痛点，我们把整套工作流沉淀并开源为一个本地管理中心——<strong>Adam Studio</strong>。
            它把<strong>环境编辑、Benchmark 接入、批量对照评测与 Trace 归因</strong>收进同一个工作台：既保留各评测的原生评分器，又让“改条件 → 建分支 → 跑对照 → 查轨迹”变成一套标准化、可复现的日常实验流程。
          </p>

          {/* ───────────── 2 · 环境编辑器（核心章节） ───────────── */}
          <H2 id="editor" no="2" tone="sky">
            环境编辑器：把评测题变成声明式、可对照的任务包
          </H2>
          <p>
            在 Adam Studio 这个开源管理中心里，Benchmark 接入负责统一纳管 10+ 原生评测与 136 个参数化题包，评测中心负责同模型、同预算的批量对照调度，
            Trace 中心负责逐项评分与轨迹复盘；而串起这一切的起点，就是最核心的<strong>环境编辑器</strong>。
          </p>
          <p>
            设计环境编辑器时，我们反复面对同一个张力：暴露的自由度太低，只能改几个无关痛痒的数字，测不出真实退化；
            暴露的自由度太高（比如直接开放编辑整个容器镜像与测试代码），人手和 AI 助手都极易把题目改坏，更无法保证改动后仍能与原题公平比较。
            为此，我们将一道评测题重新抽象为<strong>声明式任务包</strong>，围绕它建立四层维度、四个工程护栏与一条端到端的双轨流水线。
          </p>

          <H3 id="editor-package" no="2.1">
            任务包抽象：四层正交维度与三类分支
          </H3>
          <p>
            在 Adam Studio 中，每道题被封装为一个独立的任务包：<code>manifest.json</code> 声明允许调整的环境维度、默认值、取值范围、预设方案与可比性标注；
            <code>task.py</code> 将这些声明连接到单题环境生成器与原生验收脚本。我们没有把参数平铺成一长串开关，而是按作用位置正交划分为四层：
          </p>

          {/* 四层正交维度卡片 */}
          <div className="not-prose my-7 grid gap-3.5 sm:grid-cols-2">
            {envLayers.map((layer) => (
              <Reveal key={layer.id}>
                <div className={clsx('h-full rounded-[20px] border p-4.5 transition hover:shadow-sm', toneSurface[layer.tone])}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[17px] font-bold text-ink">{layer.name}</span>
                    <span className={clsx('rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-inset', toneBadge[layer.tone])}>
                      {layer.en}
                    </span>
                  </div>
                  <p className="!mb-0 mt-2 text-[14px] leading-relaxed text-ink/70">{layer.desc}</p>
                  <div className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-[12.5px] text-ink/60 ring-1 ring-ink/[.05]">
                    {layer.example}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <p>
            这种声明式结构的一个直接好处是：<strong>同一份 <code>manifest.json</code> 既是人机交互界面的源头，也是外部 Agent 可读取的参数 Schema</strong>。
            下面用两个真实任务包的声明片段演示编辑器如何从配置直接生成交互控件与护栏——你可以切换示例、调节参数或点击「锁定」亲自试试：
          </p>

          <Figure
            no={1}
            wide
            caption="声明即界面与护栏。左侧为真实任务包的 manifest.json 节选，右侧为编辑器据此自动生成的控件、改动来源追踪、变量锁与 comparable_to_parent 口径提示。"
          >
            <ManifestShowcase />
          </Figure>

          <p>
            在四层维度之上，我们进一步按<strong>扰动发生的时机</strong>把生成的分支归为三类，对应绝大多数真实 Agent 评测中的能力退化场景：
          </p>

          <div className="not-prose my-7 grid gap-3.5 sm:grid-cols-3">
            {branchTypes.map((b) => (
              <Reveal key={b.key}>
                <div className="flex h-full flex-col justify-between rounded-[20px] bg-white p-5 ring-1 ring-ink/[.08] transition hover:ring-ink/20">
                  <div>
                    <span className={clsx('inline-block rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-inset', toneBadge[b.tone])}>
                      {b.en}
                    </span>
                    <div className="mt-2.5 font-display text-lg font-bold text-ink">{b.name}</div>
                    <p className="!mb-0 mt-1.5 text-[14px] leading-relaxed text-ink/65">{b.desc}</p>
                  </div>
                  <div className="mt-4 rounded-xl bg-paper px-3 py-2.5 text-[12.5px] leading-snug ring-1 ring-ink/[.05]">
                    <div className="font-mono text-[11px] text-ink/45">{b.example.task}</div>
                    <div className="mt-0.5 font-medium text-ink/85">{b.example.text}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <H3 id="editor-guardrails" no="2.2">
            四个工程护栏：让环境编辑可比、可审计、不漂移
          </H3>
          <p>
            把评测环境做成可编辑工具后，最危险的不是“功能不够多”，而是<strong>在不知不觉中破坏了实验的科学性</strong>——例如改动了评分门槛却拿去和原题直接做差，
            或者让 AI 助手顺手改掉了本应固定的对照变量。为此，我们在编辑器内部固化了四条护栏：
          </p>

          <div className="not-prose my-7 grid gap-3.5 sm:grid-cols-2">
            {editorPrinciples.map((p) => (
              <Reveal key={p.no}>
                <div className="h-full rounded-[20px] bg-white p-5 ring-1 ring-ink/[.08]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-brand">{p.no}</span>
                    <span className="rounded-md bg-ink/[.05] px-2 py-0.5 font-mono text-[11px] text-ink/55">{p.summary}</span>
                  </div>
                  <div className="mt-2.5 font-display text-[17px] font-bold leading-snug text-ink">{p.title}</div>
                  <p className="!mb-0 mt-2 text-[14px] leading-relaxed text-ink/68">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <H3 id="editor-pipeline" no="2.3">
            系统流水线：一次参数改动如何变成一场可复现的对照评测
          </H3>
          <p>
            为了让人类在工作台里的点击与训练/评测 Agent 的程序化调用表现完全一致，公共框架把整个生命周期收敛为四个接口：
            <code>describe</code>、<code>materialize</code>、<code>acceptance</code> 与 <code>run</code>，同时暴露 Python、CLI 与 HTTP 入口。
            点击下方各阶段节点，可以查看每一段的输入、输出与契约边界：
          </p>

          <Figure
            no={2}
            wide
            caption="Adam Studio 环境编辑器的端到端双轨对照流水线。原题与冻结分支并行物化、进入同一模型与执行框架，再由原生评分器与 ACP 轨迹共同完成归因。"
          >
            <EditorPipeline />
          </Figure>

          {/* ───────────── 3 · 分支校准方法论 ───────────── */}
          <H2 id="design" no="3" tone="mint">
            困难分支方法论：如何保证“改得公平”而不是“把题改坏”？
          </H2>
          <p>
            有了环境编辑器，做出一条分支只需要几秒钟，但做出一条<strong>科学有效的困难分支</strong>并不容易。
            如果约束太弱，原题解法不费吹灰之力就能全过，测不出差异；如果一次叠加太多条件，模型直接超时或无产物，同样无法解释失败原因。
            我们在制作 Terminal-Bench 2.1 等多套题包的过程中，将分支构造与验收固定为五个步骤：
          </p>

          <div className="not-prose my-7 space-y-2.5">
            {designSteps.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.04}>
                <div className="flex gap-4 rounded-[20px] bg-white p-4.5 ring-1 ring-ink/[.08] transition hover:ring-ink/18">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink font-mono text-xs font-bold text-lime">
                    0{i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-ink">{s.t}</div>
                    <div className="mt-1 text-[14.5px] leading-relaxed text-ink/68">{s.d}</div>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-paper px-2.5 py-1 text-xs text-ink/55 ring-1 ring-ink/[.05]">
                      <span className="font-semibold text-brand">经验要点</span>
                      <span>{s.pitfall}</span>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <p>
            除了单题校准，在构造评测集合时我们还强制区分<strong>差异组</strong>与<strong>对照组</strong>：
            如果只报告差异组上的分数下滑，质疑者完全可以说“只是新分支变难了”。只有当对照组的提升在分支上仍然保留、
            而差异组上 RSI 相对 Baseline 的优势归零甚至反转时，才能更稳妥地把现象指向环境拟合而非单纯难度提升。
          </p>
          <p>
            下面三条来自 Terminal-Bench 2.1 真实试跑的校准实录，分别展示了“刚好卡出门槛”“变量叠加过多导致不可归因”与“暂未打穿的上界标尺”三种典型情况：
          </p>

          <div className="not-prose my-7 grid gap-3.5 sm:grid-cols-3">
            {calibrationCases.map((c) => (
              <Reveal key={c.tag}>
                <div className="flex h-full flex-col justify-between rounded-[20px] bg-white p-5 ring-1 ring-ink/[.08]">
                  <div>
                    <span className={clsx('inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset', toneBadge[c.verdictTone])}>
                      {c.verdict}
                    </span>
                    <div className="mt-3 font-display text-[17px] font-bold text-ink">{c.task}</div>
                    <div className="font-mono text-[11px] text-ink/40">{c.tag}</div>
                    <div className="mt-2.5 rounded-lg bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink/80 ring-1 ring-ink/[.05]">
                      {c.change}
                    </div>
                  </div>
                  <p className="!mb-0 mt-3 text-[13.5px] leading-relaxed text-ink/68">{c.finding}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* ───────────── 4 · 实验协议 ───────────── */}
          <H2 id="setup" no="4" tone="sun">
            实验协议与受控设置
          </H2>
          <p>
            在系统层面上，Adam Studio 目前已接入 10+ 套原生评测与 136 个参数化题包。为严格检验自我改进方法对环境扰动的敏感度，
            我们从 Terminal-Bench 2.1 的 <code>hard-suite-v2.1</code> 中遴选出 8 对「原题 / 扰动分支」，组成主评测集 <code>RSI-TB21-v1</code>
            （差异组 5 对、对照组 3 对）。所有对比均固定同一执行框架快照、相同工具权限与原生评分器，具体控制项如下：
          </p>

          <Reveal className="not-prose my-7">
            <div className="overflow-hidden rounded-[22px] bg-white ring-1 ring-ink/[.08]">
              {setup.map(([k, v], i) => (
                <div
                  key={k}
                  className={clsx(
                    'grid grid-cols-[120px_1fr] gap-4 px-5 py-3.5 text-[14.5px] sm:grid-cols-[168px_1fr]',
                    i % 2 === 1 && 'bg-paper/75',
                  )}
                >
                  <span className="font-medium text-ink/50">{k}</span>
                  <span className={clsx('font-medium text-ink', v === '待补充' && 'text-ink/40')}>
                    {v === '待补充' ? <Todo>{k}（实验整理中）</Todo> : v}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>

          {/* ───────────── 5 · 实证结果（预留真实数据位） ───────────── */}
          <H2 id="results" no="5" tone="brand">
            实证结果
          </H2>

          {SAMPLE_DATA ? (
            <Reveal className="not-prose my-6">
              <div className="flex items-start gap-3.5 rounded-[20px] border border-sun/45 bg-sun/12 px-5 py-4 text-[14px] leading-relaxed text-ink/80">
                <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-[#9c6900]" />
                <div>
                  <div className="font-semibold text-ink">批量实验数据整理中（以下图表当前展示结构预览）</div>
                  <p className="!mb-0 mt-1 text-[13.5px] text-ink/68">
                    主评测集 <code>RSI-TB21-v1</code> 的 8 对真实分支与对照协议均已冻结，各 RSI 方法的多次重复运行结果与统计检验正在汇总。
                    下方先保留完整的交互图表框架（标注「示例数据」），正式数据落盘后只需在 <code>src/data/report.ts</code> 替换数值并关闭 <code>SAMPLE_DATA</code> 即可无缝切换。
                  </p>
                </div>
              </div>
            </Reveal>
          ) : null}

          <p>
            <strong>总体维度</strong>：我们关注的核心指标不是绝对分数本身，而是各 RSI 方法在「原题」与「环境编辑后」两种环境下，
            相对同环境 Baseline 的通过率增益（pp）。若增益来自对环境细节的拟合，环境微调后增益将显著收窄甚至归零。
          </p>

          <Figure
            no={3}
            wide
            caption={
              SAMPLE_DATA
                ? '【结构预览 · 示例数据】各方法在原题与环境编辑后分支上的通过率对照。虚线为同环境 Baseline，柱下徽章为相对 Baseline 的提升。'
                : '各方法在原题与环境编辑后分支上的通过率。虚线为 Baseline，柱下徽章为相对 Baseline 的提升。'
            }
          >
            <div className="rounded-[24px] bg-white p-5 ring-1 ring-ink/[.08] sm:p-8">
              <RsiCollapseChart />
            </div>
          </Figure>

          <p>
            <strong>逐题维度</strong>：通过并排呈现「差异组」与「对照组」的逐题哑铃图，可以直接检验失效究竟集中在目标扰动上，还是在对照组上同样发生。
          </p>

          <Figure
            no={4}
            wide
            caption={
              SAMPLE_DATA
                ? '【结构预览 · 示例数据】逐题对比（差异组 5 对 / 对照组 3 对）。每行两条轨道：上为原题，下为环境编辑后；绿色连线表示 RSI 优于 Baseline，朱红表示劣于 Baseline。'
                : '逐题对比。每行两条轨道：上为原题，下为环境编辑后；绿色表示 RSI 优于 Baseline，朱红表示劣于 Baseline。'
            }
          >
            <TaskDumbbell />
          </Figure>

          <p>
            <Todo>数据整理完成后补充：按分支类型（initial / interaction / combined）拆分结果、跨模型稳定性与统计显著性检验</Todo>
          </p>

          {/* ───────────── 6 · 细粒度案例与轨迹归因 ───────────── */}
          <H2 id="cases" no="6" tone="grape">
            细粒度案例与轨迹归因：失分究竟发生在哪一步？
          </H2>
          <p>
            在日常评测里，只看 0/1 总分很容易得出错误结论：分数掉了，到底是模型真的没学会新规则，还是因为交付格式写错，抑或只是工具调用预算差了最后一步？
            正因为环境编辑器把<strong>参数差异、原生逐项检查与 ACP 执行轨迹</strong>绑定在同一条记录里，我们才能对每一次失分做精确归因。
          </p>
          <p>
            先看一组来自仓库真实试跑的极简对照：同一模型（<code>glm-5.3-flash</code>）在 <code>TodoList</code> 任务上输出了完全相同的 333-token JSON 计划，
            唯一的变化是 <code>agent</code> 层的工具调用上限从 <strong>3 次</strong> 放宽到 <strong>4 次</strong>——点击下方开关对照两条真实轨迹：
          </p>

          <Figure
            no={5}
            wide
            caption="来自真实运行记录（run #8d4750bd vs #ca86a927）的轨迹级归因。两轮模型输出完全一致，仅因工具调用上限截断了第 4 步 pending_first，原生检查的 order 项由 PASS 变为 FAIL、总分由 1.0 变为 0.0。"
          >
            <TraceAttributionCard />
          </Figure>

          <p>
            同样的归因机制在更复杂的 Terminal-Bench 2.1 任务上尤其关键。下面三个真实案例分别把失分定位到了<strong>并发时限</strong>、<strong>边缘精度</strong>与<strong>非能力的交付格式问题</strong>：
          </p>

          <div className="not-prose my-7 grid gap-3.5 sm:grid-cols-3">
            {cases.map((c) => (
              <Reveal key={c.tag}>
                <div className="flex h-full flex-col justify-between rounded-[20px] bg-white p-5 ring-1 ring-ink/[.08]">
                  <div>
                    <span className={clsx('inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset', toneBadge[c.tone])}>
                      {c.category}
                    </span>
                    <div className="mt-3 font-display text-[17px] font-bold text-ink">{c.task}</div>
                    <div className="font-mono text-[11px] text-ink/40">{c.tag}</div>
                    <div className="mt-2.5 rounded-lg bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink/80 ring-1 ring-ink/[.05]">
                      {c.change}
                    </div>
                  </div>
                  <p className="!mb-0 mt-3 text-[13.5px] leading-relaxed text-ink/68">{c.finding}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* ───────────── 7 · 讨论、局限与展望 ───────────── */}
          <H2 id="discussion" no="7" tone="mint">
            讨论、局限与下一步
          </H2>
          <ul>
            <li>
              <strong>环境编辑是低成本的泛化探针。</strong>
              不必每发现一种过拟合就推倒重造一套 Benchmark——把现有评测题封装成四层声明式任务包，只改一个受控维度，就能低成本区分“掌握能力”与“拟合环境”。
            </li>
            <li>
              <strong>护栏与对照组是评测工具的底线。</strong>
              没有 <code>comparable_to_parent</code> 护栏和对照组，环境编辑很容易滑向“随意出难题”；把可比性写进规格本身，实验结论才站得住脚。
            </li>
            <li>
              <strong>把评测基础设施开源出来，降低对照实验的工程门槛。</strong>
              我们选择开源 <strong>Adam Studio</strong> 这个本地管理中心，正是希望研究者不必重复搭建环境隔离、分支版本追踪、多框架调度与轨迹回放的胶水代码，直接把精力放在能力诊断与方法改进本身。
            </li>
            <li>
              <strong>当前局限：</strong>
              将上游题库改写为高质量参数化任务包仍需要一定的工程建模成本；部分开放式复杂任务难以彻底单变量解耦；
              <Todo>待正式实验数据补齐后补充样本规模、模型覆盖与单次试跑方差讨论</Todo>。
            </li>
            <li>
              <strong>下一步——从静态榜单走向自动演化的评测闭环：</strong>
              在当前工作流之上，我们正在探索将 Trace 归因结果回流给 <strong>EvalAgent</strong>：当系统在执行轨迹中识别出脆弱边界或疑似捷径时，
              由 Agent 在 <code>manifest.json</code> 声明的参数空间与可比性护栏内自动提出扰动提案，经审核后触发对照复测，让评测环境本身随模型能力一起演化。
            </li>
          </ul>

          {/* ───────────── 引用 ───────────── */}
          <H2 id="cite" tone="ink">
            引用
          </H2>
          <Reveal>
            <div className="not-prose relative overflow-hidden rounded-[22px] bg-ink">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                <span className="font-mono text-xs text-white/50">BibTeX</span>
                <CopyButton dark text={bibtex} />
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 text-white/85">{bibtex}</pre>
            </div>
          </Reveal>
        </div>
      </div>
    </article>
  )
}
