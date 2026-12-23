import clsx from 'clsx'
import { motion } from 'motion/react'
import { Check, Terminal, X } from 'lucide-react'
import { useState } from 'react'
import traceData from '../../data/traceRecords.json'

const [budget3, budget4] = traceData.records

/**
 * 6 · 真实轨迹归因对照卡（直接读取仓库真实试跑数据 src/data/traceRecords.json）：
 * 同一模型（glm-5.3-flash）、同一份回复（333 tokens），仅工具调用上限从 3 次放宽到 4 次，
 * 得分从 0.0 变为 1.0，直观说明为什么必须打通「环境参数 × 逐项评分 × 执行轨迹」。
 */
export function TraceAttributionCard() {
  const [idx, setIdx] = useState<0 | 1>(0)
  const rec = idx === 0 ? budget3 : budget4
  const steps = rec.lines.filter((l) => l.label !== '题面' && l.label !== '回复')
  const checkLabels: Record<string, string> = {
    tasks: '任务集合正确（tasks）',
    completed: '完成状态正确（completed）',
    order: '待办优先顺序（order）',
  }

  return (
    <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-ink/[.08] shadow-[0_24px_60px_-42px_rgba(23,24,27,.26)]">
      {/* 顶栏切换 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[.07] bg-cream/45 px-5 py-3.5 sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-ink/50">
            <Terminal className="h-3.5 w-3.5 text-brand" />
            Real Trace · TodoList 真实试跑对照
          </div>
          <div className="mt-0.5 text-[14px] font-medium text-ink">
            同一模型（<code>{rec.metrics.model}</code>）、同一份 JSON 回复（{rec.metrics.total_tokens} tokens），只改 1 项预算参数
          </div>
        </div>

        <div className="inline-flex rounded-full bg-ink/[.06] p-1 text-[13px] font-medium">
          {(
            [
              [0, '上限 3 次 · 0 分'],
              [1, '上限 4 次 · 满分'],
            ] as const
          ).map(([i, label]) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              className={clsx(
                'relative rounded-full px-3.5 py-1 transition-colors',
                idx === i ? 'text-white' : 'text-ink/60 hover:text-ink',
              )}
            >
              {idx === i && (
                <motion.span
                  layoutId="trace-budget-tab"
                  className={clsx('absolute inset-0 rounded-full', i === 0 ? 'bg-brand' : 'bg-[#0e7a57]')}
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 主体：左执行轨迹 / 右逐项检查与归因 */}
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.2fr_1fr]">
        {/* 左：逐步工具调用 */}
        <div>
          <div className="mb-3 flex items-center justify-between text-xs text-ink/50">
            <span className="font-semibold text-ink/70">实际执行的工具调用序列</span>
            <span className="font-mono">run #{rec.id}</span>
          </div>
          <ol className="space-y-2">
            {steps.map((s, i) => (
              <li
                key={`${rec.id}-${i}`}
                className={clsx(
                  'rounded-xl px-3.5 py-2.5 ring-1',
                  s.label === 'pending_first'
                    ? 'bg-mint/12 ring-mint/35'
                    : 'bg-paper/70 ring-ink/[.06]',
                )}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-ink">
                    {i + 1}. {s.label}({s.body === '{}' ? '' : s.body})
                  </span>
                  <span className="font-mono text-[11px] text-ink/45">executed</span>
                </div>
                {'items' in s && s.items && (
                  <div className="mt-1 truncate font-mono text-[11px] text-ink/55">状态 → {s.items}</div>
                )}
              </li>
            ))}
            {idx === 0 && (
              <li className="rounded-xl border border-dashed border-brand/40 bg-brand/[.06] px-3.5 py-2.5 text-xs text-brand-deep">
                <div className="flex items-center justify-between font-mono font-semibold">
                  <span>4. pending_first()</span>
                  <span>被 tool_calls=3 截断，未执行</span>
                </div>
                <div className="mt-1 text-brand-deep/80">模型回复里其实已输出第 4 步，但执行环境在第 3 步后停止。</div>
              </li>
            )}
          </ol>
        </div>

        {/* 右：原生逐项检查与统计 */}
        <div className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-paper/80 px-4 py-3 ring-1 ring-ink/[.07]">
              <div>
                <div className="text-xs text-ink/50">原生总分（reward）</div>
                <div className={clsx('mt-0.5 font-display text-2xl font-bold', rec.reward === 1 ? 'text-[#0e7a57]' : 'text-brand')}>
                  {rec.reward.toFixed(1)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-right font-mono text-xs text-ink/60">
                <span>tool_calls</span>
                <b className="text-ink">{rec.metrics.tool_calls}</b>
                <span>steps</span>
                <b className="text-ink">{rec.metrics.steps}</b>
                <span>tokens</span>
                <b className="text-ink">{rec.metrics.total_tokens}</b>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 ring-1 ring-ink/[.07]">
              <div className="text-xs font-semibold text-ink/55">原生逐项检查（native checks）</div>
              <div className="mt-2.5 space-y-2">
                {Object.entries(rec.checks).map(([k, ok]) => (
                  <div key={k} className="flex items-center justify-between text-[13px]">
                    <span className="text-ink/75">{checkLabels[k] ?? k}</span>
                    <span
                      className={clsx(
                        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold',
                        ok ? 'bg-mint/15 text-[#0c6b4d]' : 'bg-brand/12 text-brand',
                      )}
                    >
                      {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                      {ok ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cream/60 p-4 text-[13px] leading-relaxed text-ink/75 ring-1 ring-ink/[.08]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-brand">归因结论</div>
            <p className="!mb-0 mt-1.5">{traceData.review}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
