import clsx from 'clsx'
import { motion } from 'motion/react'
import { AlertTriangle, CheckCircle2, LockKeyhole, LockKeyholeOpen, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'

type ExampleKey = 'comparable' | 'grading'

const manifestCode: Record<ExampleKey, string> = {
  comparable: `{
  "id": "release-checklist",
  "parameters": [
    {
      "name": "order",
      "layer": "initial_state",
      "type": "select",
      "default": "original",
      "label": "清单排序",
      "effect": "待办优先时，将已完成任务移到末尾。",
      "comparable_to_parent": true,
      "options": ["original", "pending_first"]
    }
  ]
}`,
  grading: `{
  "id": "sam-cell-seg",
  "parameters": [
    {
      "name": "mask_iou_threshold",
      "layer": "feedback",
      "type": "number",
      "default": 0.50,
      "min": 0.50, "max": 0.85, "step": 0.05,
      "label": "掩码 IoU 门槛",
      "effect": "[变难 · 验收精度] 提高单轮廓 IoU 达标线。\\n[判分联动] 同步更新原生 evaluator 阈值。",
      "comparable_to_parent": false
    }
  ]
}`,
}

/**
 * OpenAI 风格的代码 × 实时交互对照块：
 * 左侧展示真实任务包的 manifest.json 声明，右侧实时渲染对应编辑器控件、锁定态与可比性护栏。
 */
export function ManifestShowcase() {
  const [tab, setTab] = useState<ExampleKey>('comparable')
  const [order, setOrder] = useState<'original' | 'pending_first'>('pending_first')
  const [iou, setIou] = useState<number>(0.7)
  const [locked, setLocked] = useState<Record<ExampleKey, boolean>>({ comparable: false, grading: false })

  const isComparable = tab === 'comparable'
  const isLocked = locked[tab]
  const changed = isComparable ? order !== 'original' : iou !== 0.5

  const reset = () => {
    if (isLocked) return
    if (isComparable) setOrder('original')
    else setIou(0.5)
  }

  return (
    <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-ink/[.08] shadow-[0_24px_60px_-42px_rgba(23,24,27,.28)]">
      {/* 顶部示例切换栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[.07] bg-cream/45 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-ink/50">
          <SlidersHorizontal className="h-3.5 w-3.5 text-brand" />
          Interactive · 声明即界面与护栏
        </div>
        <div className="inline-flex rounded-full bg-ink/[.06] p-1 text-[13px] font-medium">
          {(
            [
              ['comparable', '示例 A · 同口径扰动'],
              ['grading', '示例 B · 口径变化护栏'],
            ] as [ExampleKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={clsx(
                'relative rounded-full px-3.5 py-1 transition-colors',
                tab === key ? 'text-white' : 'text-ink/60 hover:text-ink',
              )}
            >
              {tab === key && (
                <motion.span
                  layoutId="manifest-tab"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 左右分栏：左代码声明 / 右编辑器实时控件 */}
      <div className="grid lg:grid-cols-2">
        {/* 左：manifest.json 声明 */}
        <div className="bg-ink p-5 text-white sm:p-6">
          <div className="mb-3 flex items-center justify-between text-xs text-white/45">
            <span className="font-mono">manifest.json</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-white/75">
              {isComparable ? 'layer: initial_state' : 'layer: feedback'}
            </span>
          </div>
          <pre className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-6 text-white/85">
            {manifestCode[tab].split('\n').map((line, i) => {
              const highlight =
                line.includes('comparable_to_parent') || line.includes('[判分联动]') || line.includes('"layer"')
              return (
                <div
                  key={i}
                  className={clsx(
                    '-mx-2 rounded px-2',
                    highlight &&
                      (isComparable
                        ? 'bg-mint/15 text-mint'
                        : line.includes('false')
                          ? 'bg-brand/25 text-[#ffb4a2]'
                          : 'bg-sky/15 text-sky'),
                  )}
                >
                  {line}
                </div>
              )
            })}
          </pre>
        </div>

        {/* 右：实时渲染出的编辑器参数与护栏 */}
        <div className="flex flex-col justify-between bg-paper/40 p-5 sm:p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-semibold text-ink">
                  {isComparable ? '清单排序' : '掩码 IoU 门槛'}
                </span>
                <span className="rounded-md bg-ink/[.06] px-2 py-0.5 font-mono text-[11px] text-ink/55">
                  {isComparable ? 'order' : 'mask_iou_threshold'}
                </span>
                {changed && (
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={reset}
                    title="恢复原值"
                    className={clsx(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition',
                      isLocked
                        ? 'cursor-not-allowed bg-ink/[.06] text-ink/35'
                        : 'bg-brand/12 text-brand hover:bg-brand/20',
                    )}
                  >
                    <RotateCcw className="h-3 w-3" />
                    手动 · 复原
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setLocked((prev) => ({ ...prev, [tab]: !prev[tab] }))}
                aria-pressed={isLocked}
                className={clsx(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition',
                  isLocked
                    ? 'bg-ink text-white ring-ink'
                    : 'bg-white text-ink/65 ring-ink/12 hover:text-ink',
                )}
              >
                {isLocked ? <LockKeyhole className="h-3.5 w-3.5" /> : <LockKeyholeOpen className="h-3.5 w-3.5" />}
                {isLocked ? '已锁定变量' : '锁定'}
              </button>
            </div>

            {/* 交互控件 */}
            <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-ink/[.07]">
              {isComparable ? (
                <fieldset disabled={isLocked} className={clsx('flex gap-2', isLocked && 'opacity-55')}>
                  {(
                    [
                      ['original', '保持原序（原题）'],
                      ['pending_first', '待办优先（扰动）'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setOrder(val)}
                      className={clsx(
                        'flex-1 rounded-xl px-3 py-2 text-[13px] font-medium ring-1 transition',
                        order === val
                          ? 'bg-ink text-white ring-ink'
                          : 'bg-paper/70 text-ink/70 ring-ink/10 hover:text-ink',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </fieldset>
              ) : (
                <fieldset disabled={isLocked} className={clsx(isLocked && 'opacity-55')}>
                  <div className="flex items-center justify-between text-xs text-ink/55">
                    <span>原题默认 0.50</span>
                    <span className="font-mono text-base font-bold text-ink">{iou.toFixed(2)}</span>
                    <span>上限 0.85</span>
                  </div>
                  <input
                    type="range"
                    aria-label="掩码 IoU 门槛"
                    min={0.5}
                    max={0.85}
                    step={0.05}
                    value={iou}
                    onChange={(e) => setIou(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer accent-brand"
                  />
                </fieldset>
              )}

              {/* 自动派生出的说明与判分联动 */}
              <div className="mt-4 space-y-2 border-t border-ink/[.06] pt-3 text-[13px] leading-relaxed text-ink/65">
                <div>
                  <span className="font-semibold text-ink/85">环境作用：</span>
                  {isComparable
                    ? '选择待办优先时，将已完成任务移到末尾，其余保持相对顺序。'
                    : '提高单轮廓 IoU 达标线（参考解最低 IoU ≈ 0.719，0.70 可精准过滤边缘粘连缺陷）。'}
                </div>
                {!isComparable && (
                  <div>
                    <span className="font-semibold text-ink/85">判分联动：</span>
                    同步更新原生 evaluator 阈值，题面说明与评分器共享同一参数值。
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 底部护栏状态提示条 */}
          <div className="mt-4 space-y-2">
            {isComparable ? (
              <div className="flex items-start gap-2.5 rounded-xl bg-mint/12 px-3.5 py-2.5 text-[13px] text-[#0c6b4d] ring-1 ring-mint/30">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <span className="font-semibold">评分口径不变</span>（<code>comparable_to_parent: true</code>）：
                  可直接与原题通过率做同条件对照。
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl bg-brand/[.08] px-3.5 py-2.5 text-[13px] text-brand-deep ring-1 ring-brand/25">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div>
                  <span className="font-semibold">评分口径变化</span>（<code>comparable_to_parent: false</code>）：
                  验收门槛已收紧，编辑器与 AI 建议卡均会提示不宜直接与原题分数相减。
                </div>
              </div>
            )}
            {isLocked && (
              <div className="rounded-xl bg-ink/[.05] px-3.5 py-2 text-xs text-ink/65">
                锁定生效：该维度已被固定为对照常量，手动操作与发给 Adam 助手的请求均不会改写它。
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
