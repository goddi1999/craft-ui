import gsap from 'gsap'
import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'

import {
  DEFAULT_TILT,
  FLY_DURATION,
  FLY_EASE,
  FOCUS_DISTANCE,
  FOCUS_SHIFT,
  GLOBE_RADIUS,
  IDLE_SPIN,
  OVERVIEW_DISTANCE,
  RETURN_DURATION,
  WIDE_STAGE,
  ZOOM_DURATION,
} from './location-globe.constants'
import type { GlobeLocation } from './location-globe.types'
import { drawLandCanvas, latLngToVector3, nearestAngle, rotationFor } from './location-globe.utils'

type View = { spin: number; tilt: number; distance: number; shift: number }

type Options = {
  locations: readonly GlobeLocation[]
  selected: number | null
  zoom: number
  autoRotate: boolean
  reduced: boolean
}

const MAX_TILT = 1.25

/**
 * Mounts the globe into `hostRef` and keeps the HTML pins in `pinRefs` glued to their
 * places every frame. Selecting a location tweens spin, tilt, distance and a sideways
 * view shift together, so the globe turns, flies in and makes room for the card at once.
 */
export function useGlobeScene(
  hostRef: RefObject<HTMLDivElement | null>,
  pinRefs: RefObject<(HTMLElement | null)[]>,
  options: Options,
) {
  const viewRef = useRef<View>({ spin: 0, tilt: DEFAULT_TILT, distance: OVERVIEW_DISTANCE, shift: 0 })
  const optionsRef = useRef(options)
  useEffect(() => {
    optionsRef.current = options
  })

  // the scene: one textured sphere, re-used for the component's lifetime
  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.className = 'block size-full touch-none cursor-grab active:cursor-grabbing'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
    const tiltGroup = new THREE.Group()
    const spinGroup = new THREE.Group()
    tiltGroup.add(spinGroup)
    scene.add(tiltGroup)

    const texture = new THREE.CanvasTexture(drawLandCanvas())
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    const geometry = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 64)
    const material = new THREE.MeshBasicMaterial({ map: texture })
    spinGroup.add(new THREE.Mesh(geometry, material))

    let width = 1
    let height = 1
    const resize = () => {
      width = host.clientWidth || 1
      height = host.clientHeight || 1
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)

    // drag to turn the globe
    let drag: { x: number; y: number; id: number } | null = null
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      drag = { x: event.clientX, y: event.clientY, id: event.pointerId }
      renderer.domElement.setPointerCapture(event.pointerId)
      gsap.killTweensOf(viewRef.current, 'spin,tilt')
    }
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const view = viewRef.current
      const speed = 2.4 / (height * (OVERVIEW_DISTANCE / view.distance))
      view.spin += (event.clientX - drag.x) * speed
      view.tilt = THREE.MathUtils.clamp(view.tilt + (event.clientY - drag.y) * speed, -MAX_TILT, MAX_TILT)
      drag.x = event.clientX
      drag.y = event.clientY
    }
    const onUp = () => {
      drag = null
    }
    const canvas = renderer.domElement
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    const view = viewRef.current
    const anchor = new THREE.Vector3()
    const world = new THREE.Vector3()
    const toCamera = new THREE.Vector3()
    const timer = new THREE.Timer()
    timer.connect(document)

    renderer.setAnimationLoop(() => {
      timer.update()
      const dt = Math.min(timer.getDelta(), 0.1)
      const { locations, selected, autoRotate, reduced } = optionsRef.current

      if (autoRotate && selected === null && !drag && !reduced && !gsap.isTweening(view)) {
        view.spin += IDLE_SPIN * dt
      }

      spinGroup.rotation.y = view.spin
      tiltGroup.rotation.x = view.tilt
      camera.position.set(0, 0, view.distance)
      camera.lookAt(0, 0, 0)
      const shift = width >= WIDE_STAGE ? view.shift : 0
      camera.setViewOffset(width, height, shift * width, 0, width, height)
      scene.updateMatrixWorld()

      const pins = pinRefs.current
      locations.forEach((location, index) => {
        const pin = pins[index]
        if (!pin) return
        latLngToVector3(location.lat, location.lng, GLOBE_RADIUS, anchor)
        world.copy(anchor).applyMatrix4(spinGroup.matrixWorld)
        // how squarely the pin faces the camera: below zero it is round the back
        toCamera.copy(camera.position).sub(world).normalize()
        const facing = world.clone().normalize().dot(toCamera)
        const opacity = THREE.MathUtils.smoothstep(facing, 0.02, 0.22)
        world.project(camera)
        const x = ((world.x + 1) / 2) * width
        const y = ((1 - world.y) / 2) * height
        pin.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
        pin.style.opacity = opacity.toFixed(3)
        pin.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none'
      })

      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      gsap.killTweensOf(view)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      timer.dispose()
      geometry.dispose()
      material.dispose()
      texture.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }, [hostRef, pinRefs])

  const { locations, selected, zoom, reduced } = options
  const target = selected === null ? null : locations[selected]
  const lastTargetRef = useRef<GlobeLocation | null | undefined>(undefined)

  // fly to the chosen location or back out to the overview; a zoom step alone only dollies
  useEffect(() => {
    const view = viewRef.current
    const flying = lastTargetRef.current !== target
    lastTargetRef.current = target
    const distance = (target ? FOCUS_DISTANCE : OVERVIEW_DISTANCE) * zoom

    if (!flying) {
      gsap.to(view, { distance, duration: reduced ? 0 : ZOOM_DURATION, ease: 'power2.out', overwrite: 'auto' })
      return
    }

    gsap.killTweensOf(view)
    if (target) {
      const { spin, tilt } = rotationFor(target.lat, target.lng)
      gsap.to(view, {
        spin: nearestAngle(view.spin, spin),
        tilt: THREE.MathUtils.clamp(tilt, -MAX_TILT, MAX_TILT),
        distance,
        shift: FOCUS_SHIFT,
        duration: reduced ? 0 : FLY_DURATION,
        ease: FLY_EASE,
      })
    } else {
      gsap.to(view, {
        tilt: DEFAULT_TILT,
        distance,
        shift: 0,
        duration: reduced ? 0 : RETURN_DURATION,
        ease: FLY_EASE,
      })
    }
  }, [target, zoom, reduced])
}
