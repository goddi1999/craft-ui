import {
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { AnimatePresence, Reorder, useReducedMotion } from 'motion/react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import './dnd-math.css'

import {
  BlockChip,
  DragGhost,
  DropZone,
  EquationChip,
  GapLine,
  HistoryButton,
  ResultChip,
  RowShell,
  ScoreLine,
  SumBody,
  themeScope,
} from './dnd-math-parts'
import {
  BLOCKS,
  DEFAULT_LOCALE,
  DEFAULT_POINTS,
  DROP_SLOP,
  PALETTE_VARS,
} from './dnd-math.constants'
import type {
  DnDMathBlock,
  DnDMathProps,
  DnDMathRow,
  DnDMathScore,
  DnDMathValue,
} from './dnd-math.types'
import {
  addToSum,
  carryText,
  createEquationRow,
  createSumRow,
  rowsToSteps,
  rowValue,
  scoreRows,
  solveRow,
} from './dnd-math.utils'
import { DropRipple, type DropRippleSpot } from './dnd-math-ripple'
import {
  useDnDMathDrag,
  type DragPayload,
  type DropLanding,
  type DropTarget,
} from './use-dnd-math-drag'
import { useDnDMathHistory } from './use-dnd-math-history'

/** Canvas and row boxes, read once per drag instead of on every pointer move. */
type CanvasLayout = { bounds: DOMRect; rows: Array<{ id: string; rect: DOMRect }> } | null

const SCORE_PARTS = [
  { key: 'result', label: 'Result' },
  { key: 'steps', label: 'Steps' },
  { key: 'method', label: 'Method' },
  { key: 'errorFree', label: 'Error-free' },
] as const

const initialRows = (equations: readonly string[] = []) =>
  equations.map((equation) => solveRow(createEquationRow(), equation))

/**
 * A step-by-step maths canvas. Drag an Equation block in and type a step (`40 × 8,50 €`); Enter
 * works it out with its unit. Drag the result into a new step, onto an unfinished one, or into a
 * Σ row to add results up. Check scores the steps against `solution` with PSCA.
 */
export function DnDMath({
  solution,
  points = DEFAULT_POINTS,
  weighting = 'full',
  mode = 'carry',
  graceful = false,
  locale = DEFAULT_LOCALE,
  defaultRows,
  onRowsChange,
  onCheck,
  showCheck = true,
  disabled = false,
  className,
  ref,
}: DnDMathProps) {
  const reducedMotion = useReducedMotion() === true
  const history = useDnDMathHistory(() => initialRows(defaultRows))
  const { rows } = history
  const [score, setScore] = useState<DnDMathScore | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [ripples, setRipples] = useState<DropRippleSpot[]>([])
  const rippleId = useRef(0)

  // every change clears a shown score: it no longer describes the canvas
  const publish = (next: DnDMathRow[] | null) => {
    if (!next) return
    setScore(null)
    onRowsChange?.(next)
  }
  /** `group` folds consecutive changes of the same kind into one undo step. */
  const update = (change: (rows: DnDMathRow[]) => DnDMathRow[], group?: string) =>
    publish(history.commit(change, group))
  const updateRow = (id: string, change: (row: DnDMathRow) => DnDMathRow, group?: string) =>
    update(
      (current) =>
        current.some((row) => row.id === id)
          ? current.map((row) => (row.id === id ? change(row) : row))
          : current,
      group,
    )

  const undo = () => publish(history.undo())
  const redo = () => publish(history.redo())

  const handleKeyDown = (event: KeyboardEvent) => {
    if (disabled || event.altKey || !(event.metaKey || event.ctrlKey)) return
    const key = event.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    event.preventDefault()
    if (key === 'y' || event.shiftKey) redo()
    else undo()
  }

  // a step undone while typing in it takes the focus with it: keep it here, so ⌘Z goes on working
  useLayoutEffect(() => {
    const root = rootRef.current
    const active = document.activeElement
    if (!root || !active || !root.contains(active)) return
    const id = active.closest<HTMLElement>('[data-row-id]')?.dataset.rowId
    if (id && !rows.some((row) => row.id === id)) root.focus({ preventScroll: true })
  }, [rows])

  const insertAt = (index: number, row: DnDMathRow) => {
    update((current) => [...current.slice(0, index), row, ...current.slice(index)])
    if (row.kind === 'equation') setFocusId(row.id)
  }

  const newBlock = (block: DnDMathBlock) => (block === 'sum' ? createSumRow() : createEquationRow())

  const carryInto = (index: number, value: DnDMathValue) =>
    insertAt(index, createEquationRow(`${carryText(value, locale)} `))

  /** Whether a value can land on this row, and why not. */
  const valueDrop = (rowId: string, value: DnDMathValue) => {
    const row = rows.find((candidate) => candidate.id === rowId)
    if (!row) return null
    if (row.kind === 'sum') return addToSum(row, value)
    return row.status === 'solved' ? null : ({ ok: true } as const)
  }

  const measure = (): CanvasLayout => {
    const canvas = canvasRef.current
    if (!canvas) return null
    return {
      bounds: canvas.getBoundingClientRect(),
      rows: Array.from(canvas.querySelectorAll<HTMLElement>('[data-row-id]'), (el) => ({
        id: el.dataset.rowId,
        rect: el.getBoundingClientRect(),
      })),
    }
  }

  const resolveTarget = (
    payload: DragPayload,
    x: number,
    y: number,
    layout: CanvasLayout,
  ): DropTarget | null => {
    if (!layout) return null
    const { bounds } = layout
    const inside =
      x >= bounds.left - DROP_SLOP &&
      x <= bounds.right + DROP_SLOP &&
      y >= bounds.top - DROP_SLOP &&
      y <= bounds.bottom + DROP_SLOP
    if (!inside) return null

    if (payload.type === 'value') {
      const hit = layout.rows.find(
        ({ rect }) => y >= rect.top && y <= rect.bottom && x >= rect.left && x <= rect.right,
      )
      if (hit?.id === payload.from) return null
      const verdict = hit && valueDrop(hit.id, payload.value)
      if (verdict) return { type: 'row', rowId: hit.id, accept: verdict.ok }
    }

    // between rows: count the rows whose middle is above the pointer
    const rects = layout.rows.map(({ rect }) => rect)
    const index = rects.filter((r) => r.top + r.height / 2 < y).length
    const lineY =
      rects.length === 0
        ? bounds.height / 2
        : index === 0
          ? rects[0].top - bounds.top - 2
          : rects[index - 1].bottom - bounds.top + 2
    return { type: 'gap', index, y: Math.round(lineY) }
  }

  /** The element a drop landed as, found once the drop is committed. */
  const landing = (selector: string, hidden: boolean): DropLanding => ({
    find: () => canvasRef.current?.querySelector<HTMLElement>(selector) ?? null,
    hidden,
  })

  const handleDrop = (payload: DragPayload, target: DropTarget): DropLanding | false => {
    if (target.type === 'gap') {
      const row =
        payload.type === 'block'
          ? newBlock(payload.block)
          : createEquationRow(`${carryText(payload.value, locale)} `)
      insertAt(target.index, row)
      return landing(`[data-row-id="${row.id}"] [data-land]`, true)
    }
    if (payload.type !== 'value') return false
    const row = rows.find((candidate) => candidate.id === target.rowId)
    if (!row) return false
    if (row.kind === 'sum') {
      const outcome = addToSum(row, payload.value)
      if ('message' in outcome) {
        updateRow(row.id, () => ({ ...row, message: outcome.message }))
        return false
      }
      updateRow(row.id, () => outcome.row)
      const added = outcome.row.items[outcome.row.items.length - 1]
      return landing(`[data-land-id="${added.id}"]`, true)
    }
    // onto an unfinished step: the value joins the end of what's typed
    const joined = `${row.input.trimEnd()} ${carryText(payload.value, locale)} `.trimStart()
    updateRow(row.id, () => ({ ...row, input: joined, status: 'draft', message: undefined }))
    setFocusId(row.id)
    return landing(`[data-row-id="${row.id}"] [data-land]`, false)
  }

  // a landed copy sends rounded shock rings out along the outline of where it landed
  const handleLand = (element: HTMLElement) => {
    const root = rootRef.current
    if (!root || reducedMotion) return
    const box = root.getBoundingClientRect()
    const spot = element.getBoundingClientRect()
    rippleId.current += 1
    const ripple: DropRippleSpot = {
      id: rippleId.current,
      x: spot.left - box.left,
      y: spot.top - box.top,
      width: spot.width,
      height: spot.height,
      radius: getComputedStyle(element).borderRadius,
    }
    setRipples((current) => [...current, ripple])
  }

  const handleRippleDone = (id: number) =>
    setRipples((current) => current.filter((ripple) => ripple.id !== id))

  const drag = useDnDMathDrag({
    measure,
    resolveTarget,
    onDrop: handleDrop,
    onLand: handleLand,
    disabled,
    reducedMotion,
  })

  const check = () => {
    if (!solution || disabled) return null
    const next = scoreRows(rows, solution, { points, weighting, mode, graceful })
    setScore(next)
    if (next) onCheck?.(next)
    return next
  }

  useImperativeHandle(ref, () => ({ check, reset: () => update(() => []) }))

  const clearFocus = useCallback(() => setFocusId(null), [])
  const canCheck = Boolean(solution?.length) && rowsToSteps(rows).length > 0 && !disabled

  return (
    <div
      ref={rootRef}
      data-slot="dnd-math"
      data-disabled={disabled || undefined}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      style={PALETTE_VARS}
      className={cn(
        'relative flex w-full flex-col overflow-hidden rounded-3xl border border-(--dnd-hairline) bg-(--dnd-surface) text-foreground outline-none',
        themeScope,
        className,
      )}
    >
      <div
        ref={canvasRef}
        className="relative min-h-44 p-2 sm:p-3"
        // a new press is a new undo step: two drags in a row undo one by one
        onPointerDownCapture={history.endGroup}
      >
        <DropZone store={drag.store} empty={rows.length === 0} />

        <Reorder.Group
          axis="y"
          values={rows}
          onReorder={(next) => update(() => next, 'reorder')}
          className="flex flex-col gap-1"
        >
          <AnimatePresence initial={false}>
            {rows.map((row, index) => {
              const value = rowValue(row)
              const result = value && (
                <ResultChip
                  key={`${row.id}:${value.value}:${value.unit}`}
                  rowId={row.id}
                  value={value}
                  locale={locale}
                  disabled={disabled}
                  sourceProps={drag.sourceProps}
                  onCarry={() => carryInto(index + 1, value)}
                />
              )
              return (
                <RowShell
                  key={row.id}
                  row={row}
                  index={index}
                  mark={score?.marks[row.id]}
                  checkKey={score}
                  store={drag.store}
                  disabled={disabled}
                  reducedMotion={reducedMotion}
                  onRemove={() =>
                    update((current) => current.filter((candidate) => candidate.id !== row.id))
                  }
                >
                  {row.kind === 'equation' ? (
                    <>
                      <EquationChip
                        row={row}
                        focus={focusId === row.id}
                        disabled={disabled}
                        reducedMotion={reducedMotion}
                        onFocused={clearFocus}
                        onInput={(input) =>
                          updateRow(
                            row.id,
                            () => ({
                              id: row.id,
                              kind: 'equation',
                              input,
                              status: 'draft',
                            }),
                            `type:${row.id}`,
                          )
                        }
                        onSubmit={(input) =>
                          updateRow(row.id, () => solveRow(row, input), `solve:${row.id}`)
                        }
                      />
                      <AnimatePresence initial={false}>{result}</AnimatePresence>
                    </>
                  ) : (
                    <SumBody
                      row={row}
                      locale={locale}
                      disabled={disabled}
                      result={result}
                      onRemoveItem={(itemId) =>
                        updateRow(row.id, () => ({
                          ...row,
                          message: undefined,
                          items: row.items.filter((item) => item.id !== itemId),
                        }))
                      }
                    />
                  )}
                </RowShell>
              )
            })}
          </AnimatePresence>
        </Reorder.Group>

        <GapLine store={drag.store} show={rows.length > 0} />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-(--dnd-hairline) px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Blocks">
          {BLOCKS.map(({ block, label, hint }) => (
            <BlockChip
              key={block}
              block={block}
              label={label}
              title={hint}
              disabled={disabled}
              {...drag.sourceProps({ type: 'block', block }, () =>
                insertAt(rows.length, newBlock(block)),
              )}
            />
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center" role="group" aria-label="History">
            <HistoryButton action="undo" disabled={disabled || !history.canUndo} onClick={undo} />
            <HistoryButton action="redo" disabled={disabled || !history.canRedo} onClick={redo} />
          </div>
          {solution && showCheck && (
            <>
              <AnimatePresence mode="wait" initial={false}>
                {score && (
                  <ScoreLine
                    key="score"
                    points={score.points}
                    maxPoints={score.maxPoints}
                    missing={score.missing}
                    parts={SCORE_PARTS.map(({ key, label }) => ({ label, value: score[key] }))}
                  />
                )}
              </AnimatePresence>
              <Button
                className={cn(
                  'h-11 rounded-full bg-foreground px-5 text-background shadow-none sm:h-10',
                  'transition-[transform,background-color,opacity] duration-150 ease-out active:scale-[0.97]',
                  'pointer-fine:hover:bg-foreground/85 focus-visible:ring-2 focus-visible:ring-(--dnd-accent-deep) focus-visible:ring-offset-2',
                )}
                disabled={!canCheck}
                onClick={check}
              >
                Check
              </Button>
            </>
          )}
        </div>
      </div>

      {/* drop shock rings, above the rows and gone once they fade */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
        {ripples.map((ripple) => (
          <DropRipple key={ripple.id} spot={ripple} onDone={handleRippleDone} />
        ))}
      </div>

      <DragGhost
        store={drag.store}
        x={drag.x}
        y={drag.y}
        shake={drag.shake}
        locale={locale}
        reducedMotion={reducedMotion}
      />
    </div>
  )
}
