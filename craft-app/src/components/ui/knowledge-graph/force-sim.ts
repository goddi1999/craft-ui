import { SIM } from './knowledge-graph.constants'

type SimNode = {
  x: number
  y: number
  vx: number
  vy: number
  /** Pinned position while dragged. */
  fx: number | null
  fy: number | null
  active: boolean
}

/** Space around a note's centre: half its width, and how far it reaches up and down. */
export type NodeBox = { half: number; top: number; bottom: number }

export type SimState = {
  width: number
  height: number
  /** Notes in the graph now. Others still paint while they fade out. */
  ids: readonly string[]
  edges: readonly (readonly [string, string])[]
  boxes: ReadonlyMap<string, NodeBox>
  focusId: string
  reduced: boolean
}

export const edgeKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`)

/**
 * A tiny d3-style force simulation (charge, link springs, an orbit around the centre) that writes
 * positions straight to registered svg elements every frame.
 */
export class ForceSim {
  private nodes = new Map<string, SimNode>()
  private nodeEls = new Map<string, SVGGElement>()
  private edgeEls = new Map<string, SVGLineElement>()
  private alpha = 0
  private frame = 0
  private state: SimState = {
    width: 0,
    height: 0,
    ids: [],
    edges: [],
    boxes: new Map(),
    focusId: '',
    reduced: false,
  }

  /** Takes the new set of notes: places the ones that join, retires the rest, and reheats. */
  sync(state: SimState) {
    this.state = state
    const { width, height, ids, focusId, reduced } = state
    if (!width || !height) return
    const focus = this.nodes.get(focusId)
    const origin = focus?.active ? { x: focus.x, y: focus.y } : { x: width / 2, y: height / 2 }
    const first = this.nodes.size === 0
    const spread = first ? Math.min(width, height) * 0.3 : 28
    const keep = new Set(ids)

    ids.forEach((id, index) => {
      const n = this.nodes.get(id)
      if (n?.active) {
        this.keepInside(id, n)
        return
      }
      // new notes come out of the one that was clicked, then the springs fan them out
      const angle = (index / Math.max(1, ids.length)) * Math.PI * 2 + Math.random() * 0.4
      const r = id === focusId && first ? 0 : spread * (0.6 + Math.random() * 0.4)
      this.nodes.set(id, {
        x: origin.x + Math.cos(angle) * r,
        y: origin.y + Math.sin(angle) * r,
        vx: 0,
        vy: 0,
        fx: null,
        fy: null,
        active: true,
      })
    })
    for (const [id, n] of this.nodes) if (!keep.has(id)) n.active = false

    this.alpha = 1
    if (reduced) {
      this.settle(300)
      return
    }
    this.paint()
    this.start()
  }

  registerNode = (id: string, el: SVGGElement | null) => {
    if (!el) {
      this.nodeEls.delete(id)
      return
    }
    this.nodeEls.set(id, el)
    const n = this.nodes.get(id)
    if (n) el.setAttribute('transform', `translate(${n.x},${n.y})`)
  }

  registerEdge = (key: string, el: SVGLineElement | null) => {
    if (!el) {
      this.edgeEls.delete(key)
      return
    }
    this.edgeEls.set(key, el)
    this.paint()
  }

  /** Where a note is now. */
  position(id: string) {
    return this.nodes.get(id)
  }

  /** Holds a note under the pointer while it is dragged. */
  pin(id: string, x: number, y: number) {
    const n = this.nodes.get(id)
    if (!n) return
    n.fx = x
    n.fy = y
    if (this.state.reduced) {
      n.x = x
      n.y = y
      this.alpha = Math.max(this.alpha, 0.3)
      this.settle(40)
      return
    }
    this.alpha = Math.max(this.alpha, 0.3)
    this.start()
  }

  release(id: string) {
    const n = this.nodes.get(id)
    if (!n) return
    n.fx = null
    n.fy = null
    this.alpha = Math.max(this.alpha, 0.15)
    if (!this.state.reduced) this.start()
  }

  stop() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }

  private start() {
    if (!this.frame) this.frame = requestAnimationFrame(this.loop)
  }

  private loop = () => {
    this.tick()
    this.paint()
    const dragging = [...this.nodes.values()].some((n) => n.fx !== null)
    this.frame = this.alpha > SIM.alphaMin || dragging ? requestAnimationFrame(this.loop) : 0
  }

  private settle(ticks: number) {
    for (let i = 0; i < ticks && this.alpha > SIM.alphaMin; i++) this.tick()
    this.paint()
  }

  private tick() {
    const { ids, edges, boxes, focusId, width: w, height: h } = this.state
    const a = this.alpha
    const list: [string, SimNode][] = []
    for (const id of ids) {
      const n = this.nodes.get(id)
      if (n) list.push([id, n])
    }
    const cx = w / 2
    const cy = h / 2

    // charge: outer notes push apart, harder up close; the centred one is left in the middle
    const charge = SIM.charge * w * h
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (list[i][0] === focusId || list[j][0] === focusId) continue
        const p = list[i][1]
        const q = list[j][1]
        let dx = q.x - p.x
        let dy = q.y - p.y
        let d2 = dx * dx + dy * dy
        if (d2 < 1) {
          dx = Math.random() - 0.5
          dy = Math.random() - 0.5
          d2 = 1
        }
        const f = ((charge * a) / Math.max(d2, 400)) * 0.05
        p.vx -= dx * f
        p.vy -= dy * f
        q.vx += dx * f
        q.vy += dy * f
      }
    }

    // links between outer notes bring them side by side; the orbit sets the way to the centre
    for (const [s, t] of edges) {
      const p = this.nodes.get(s)
      const q = this.nodes.get(t)
      if (!p || !q || s === focusId || t === focusId) continue
      const fx = (q.x - p.x) * SIM.link * a
      const fy = (q.y - p.y) * SIM.link * a
      p.vx += fx
      p.vy += fy
      q.vx -= fx
      q.vy -= fy
    }

    // the focused note glides to the middle; the rest settle on an oval around it
    for (const [id, n] of list) {
      const dx = n.x - cx
      const dy = n.y - cy
      if (id === focusId) {
        n.vx -= dx * SIM.focusPull * a
        n.vy -= dy * SIM.focusPull * a
        continue
      }
      const box = boxes.get(id)
      if (!box) continue
      const rx = Math.max(1, (cx - SIM.margin - box.half) * SIM.orbitSize)
      const ry = Math.max(1, (cy - SIM.margin - box.bottom) * SIM.orbitSize)
      const off = 1 / Math.max(0.05, Math.hypot(dx / rx, dy / ry)) - 1
      n.vx += dx * off * SIM.orbit * a
      n.vy += dy * off * SIM.orbit * a
    }

    for (const [, n] of list) {
      if (n.fx !== null && n.fy !== null) {
        n.x = n.fx
        n.y = n.fy
        n.vx = 0
        n.vy = 0
        continue
      }
      n.vx *= 1 - SIM.velocityDecay
      n.vy *= 1 - SIM.velocityDecay
      n.x += n.vx
      n.y += n.vy
    }
    this.separate(list)
    for (const [id, n] of list) if (n.fx === null) this.keepInside(id, n)
    this.alpha -= this.alpha * SIM.alphaDecay
  }

  /** Keeps a note and its name on the canvas. */
  private keepInside(id: string, n: SimNode) {
    const box = this.state.boxes.get(id)
    if (!box) return
    const { width, height } = this.state
    const m = SIM.margin
    n.x = Math.max(m + box.half, Math.min(width - m - box.half, n.x))
    n.y = Math.max(m + box.top, Math.min(height - m - box.bottom, n.y))
  }

  /** Moves two notes that overlap, names included, apart along the shorter way out. */
  private separate(list: readonly [string, SimNode][]) {
    const { boxes, focusId } = this.state
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const [pId, p] = list[i]
        const [qId, q] = list[j]
        const pBox = boxes.get(pId)
        const qBox = boxes.get(qId)
        if (!pBox || !qBox) continue
        const dx = q.x - p.x
        const dy = q.y - p.y
        const overX = pBox.half + qBox.half + SIM.clearance - Math.abs(dx)
        const reach = dy >= 0 ? pBox.bottom + qBox.top : pBox.top + qBox.bottom
        const overY = reach + SIM.clearance - Math.abs(dy)
        if (overX <= 0 || overY <= 0) continue
        // a held or centred note stays; the other one makes the room
        const pStays = p.fx !== null || pId === focusId
        const qStays = q.fx !== null || qId === focusId
        const share = pStays === qStays ? 0.5 : pStays ? 0 : 1
        // a part of the way per tick, so that notes slide apart instead of jumping
        if (overX < overY) {
          const push = (dx >= 0 ? overX : -overX) * 0.3
          p.x -= push * share
          q.x += push * (1 - share)
        } else {
          const push = (dy >= 0 ? overY : -overY) * 0.3
          p.y -= push * share
          q.y += push * (1 - share)
        }
      }
    }
  }

  private paint() {
    for (const [id, el] of this.nodeEls) {
      const n = this.nodes.get(id)
      if (n) el.setAttribute('transform', `translate(${n.x.toFixed(2)},${n.y.toFixed(2)})`)
    }
    for (const [key, el] of this.edgeEls) {
      const [a, b] = key.split('|')
      const na = this.nodes.get(a)
      const nb = this.nodes.get(b)
      if (!na || !nb) continue
      el.setAttribute('x1', na.x.toFixed(2))
      el.setAttribute('y1', na.y.toFixed(2))
      el.setAttribute('x2', nb.x.toFixed(2))
      el.setAttribute('y2', nb.y.toFixed(2))
    }
  }
}
