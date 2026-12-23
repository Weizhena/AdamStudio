import clsx from 'clsx'
import { ArrowRight, CheckCircle2, FileCode2, GitBranch, Play, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { pipelineStages } from '../../data/report'

const icons = [FileCode2, GitBranch, Play, CheckCircle2]

/**
 * 2.3 环境编辑器端到端流水线图：
 * 上半部分展示「原始环境 vs 扰动分支」两条平行对照通路与规划中的自动反馈闭环；
 * 下半部分点击四阶段节点可查看每一段的接口契约、输入与产物。
 */
export function EditorPipeline() {
  const [active, setActive] = useState(0)
  const stage = pipelineStages[active]

  return (
    <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-ink/[.08] shadow-[0_24px_60px_-42px_rgba(23,24,27,.26)]">
      {/* 顶部双轨对照示意条 */}
      <div className="border-b border-ink/[.07] bg-cream/40 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink/55">
          <span className="font-semibold uppercase tracking-[.14em] text-ink/50">
            Architecture · 同源双轨对照流水线
          </span>
          <span className="font-mono text-[11px] text-ink/45">Python · CLI · HTTP 共享同一四接口契约</span>
        </div>

        {/* 简洁可扫描的平行对照图 */}
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_1.15fr_auto_1fr] md:items-center">
          <div className="rounded-2xl bg-white p-3.5 ring-1 ring-ink/[.08]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink/45">任务包与分支</div>
            <div className="mt-2 space-y-1.5 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-ink/[.04] px-2.5 py-1.5">
                <span className="font-medium text-ink">原始环境（Default）</span>
                <span className="font-mono text-[11px] text-ink/50">baseline</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-brand/[.08] px-2.5 py-1.5">
                <span className="font-medium text-brand-deep">扰动分支（Frozen）</span>
                <span className="font-mono text-[11px] text-brand">+1 rule</span>
              </div>
            </div>
          </div>

          <ArrowRight className="mx-auto hidden h-4 w-4 text-ink/30 md:block" />

          <div className="rounded-2xl bg-ink p-3.5 text-white">
            <div className="flex items-center justify-between text-[11px] text-white/50">
              <span className="uppercase tracking-wider">同条件对照执行</span>
              <span className="font-mono text-lime">materialize / run</span>
            </div>
            <div className="mt-2 text-sm font-semibold">同一模型 · 同一 Harness · 同一预算</div>
            <div className="mt-1 text-xs text-white/60">OpenCode · Codex · DeepSeek · RRSI (Terminus-2)</div>
          </div>

          <ArrowRight className="mx-auto hidden h-4 w-4 text-ink/30 md:block" />

          <div className="rounded-2xl bg-white p-3.5 ring-1 ring-ink/[.08]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink/45">原生验收与归因</div>
            <div className="mt-2 space-y-1.5 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-mint/12 px-2.5 py-1.5 text-[#0c6b4d]">
                <span className="font-medium">原生评分 + 逐项检查</span>
                <span className="font-mono text-[11px]">pass@1</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-grape/10 px-2.5 py-1.5 text-grape">
                <span className="font-medium">ACP 轨迹与参数 diff</span>
                <span className="font-mono text-[11px]">trace</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 四阶段可点选详情 */}
      <div className="p-5 sm:p-6">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {pipelineStages.map((s, i) => {
            const Icon = icons[i]
            const isActive = active === i
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(i)}
                className={clsx(
                  'rounded-2xl p-3.5 text-left ring-1 transition',
                  isActive
                    ? 'bg-ink text-white ring-ink shadow-sm'
                    : 'bg-paper/60 text-ink ring-ink/[.07] hover:bg-cream/60',
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={clsx(
                      'font-mono text-[11px] font-semibold',
                      isActive ? 'text-lime' : 'text-brand',
                    )}
                  >
                    {s.step} · {s.api}
                  </span>
                  <Icon className={clsx('h-4 w-4', isActive ? 'text-white/75' : 'text-ink/40')} />
                </div>
                <div className="mt-2 text-[14px] font-semibold leading-snug">{s.title}</div>
                <div className={clsx('mt-1 text-xs leading-relaxed', isActive ? 'text-white/65' : 'text-ink/55')}>
                  {s.short}
                </div>
              </button>
            )
          })}
        </div>

        {/* 当前阶段契约细节 */}
        <div className="mt-4 rounded-2xl bg-paper/75 p-4 ring-1 ring-ink/[.06] sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-brand/12 px-2 py-0.5 font-mono text-xs font-semibold text-brand">
              {stage.api}
            </span>
            <span className="text-[15px] font-semibold text-ink">{stage.title}</span>
          </div>
          <p className="!mb-0 mt-2 text-[14.5px] leading-relaxed text-ink/70">{stage.desc}</p>
          <div className="mt-3.5 grid gap-2.5 border-t border-ink/[.06] pt-3 text-xs sm:grid-cols-2">
            <div>
              <span className="font-semibold text-ink/50">输入：</span>
              <span className="text-ink/80">{stage.inputs}</span>
            </div>
            <div>
              <span className="font-semibold text-ink/50">产物：</span>
              <span className="text-ink/80">{stage.outputs}</span>
            </div>
          </div>
        </div>

        {/* 规划中的自动反馈闭环 */}
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-grape/35 bg-grape/[.05] px-3.5 py-2.5 text-xs text-ink/70">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-grape" />
          <span className="font-semibold text-grape">闭环延伸（探索中）</span>
          <span>
            Trace 归因结果回流给 EvalAgent，在 <code>comparable_to_parent</code> 护栏下自动提出下一轮环境扰动并触发复测。
          </span>
        </div>
      </div>
    </div>
  )
}
