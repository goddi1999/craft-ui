import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark'
import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import { CAMERA_FOV, ORBIT_LIMITS, SWAY } from './photo-splat.constants'
import type { PhotoSplatSource } from './photo-splat.types'

type Stage = {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  controls: OrbitControls
  mesh: SplatMesh | null
  swayFrom: number | null
}

type Options = {
  source: PhotoSplatSource | null
  sway: boolean
  onReady?: () => void
  onError?: (error: Error) => void
}

const FORWARD_POLAR = Math.PI / 2

/**
 * Mounts a WebGL canvas into `hostRef` and shows one splat scene at a time.
 * SHARP scenes are in camera space (x right, y down, z forward), so the mesh is
 * flipped upright and the camera starts where the photo was taken, orbiting a
 * point at the scene's median depth.
 */
export function useSplatStage(hostRef: RefObject<HTMLDivElement | null>, options: Options) {
  const stageRef = useRef<Stage | null>(null)
  const optionsRef = useRef(options)
  useEffect(() => {
    optionsRef.current = options
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true })
    } catch {
      optionsRef.current.onError?.(new Error('WebGL is not available in this browser.'))
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.className = 'block size-full touch-none'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.add(new SparkRenderer({ renderer }))
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.01, 200)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = 0.5
    controls.zoomSpeed = 0.6
    controls.minAzimuthAngle = -ORBIT_LIMITS.azimuth
    controls.maxAzimuthAngle = ORBIT_LIMITS.azimuth
    controls.minPolarAngle = FORWARD_POLAR - ORBIT_LIMITS.polar
    controls.maxPolarAngle = FORWARD_POLAR + ORBIT_LIMITS.polar

    const stage: Stage = { renderer, scene, camera, controls, mesh: null, swayFrom: null }
    stageRef.current = stage
    const stopSway = () => {
      stage.swayFrom = null
    }
    controls.addEventListener('start', stopSway)

    const resize = () => {
      const { clientWidth, clientHeight } = host
      if (!clientWidth || !clientHeight) return
      renderer.setSize(clientWidth, clientHeight, false)
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    const offset = new THREE.Spherical()
    renderer.setAnimationLoop((time) => {
      if (stage.swayFrom !== null) {
        // Orbit on a slow figure of eight, easing in from rest so the start is not a jump.
        const t = (time - stage.swayFrom) / SWAY.periodMs
        const ease = Math.min(1, t * 2)
        offset.setFromVector3(camera.position.clone().sub(controls.target))
        offset.theta = SWAY.azimuth * ease * Math.sin(t * Math.PI * 2)
        offset.phi = FORWARD_POLAR + SWAY.polar * ease * Math.sin(t * Math.PI * 4)
        camera.position.setFromSpherical(offset).add(controls.target)
      }
      controls.update()
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      controls.removeEventListener('start', stopSway)
      controls.dispose()
      stage.mesh?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      stageRef.current = null
    }
  }, [hostRef])

  const { source, sway } = options
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !source) return

    let cancelled = false
    const mesh = new SplatMesh(
      typeof source === 'string' ? { url: source } : { fileBytes: source.slice() },
    )
    mesh.quaternion.set(1, 0, 0, 0)

    mesh.initialized
      .then(() => {
        if (cancelled) return
        stage.mesh?.dispose()
        if (stage.mesh) stage.scene.remove(stage.mesh)
        stage.scene.add(mesh)
        stage.mesh = mesh
        frameScene(stage, medianDepth(mesh))
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        stage.swayFrom = sway && !reduced ? performance.now() : null
        optionsRef.current.onReady?.()
      })
      .catch((error: unknown) => {
        if (cancelled) return
        mesh.dispose()
        optionsRef.current.onError?.(
          error instanceof Error ? error : new Error('The scene could not be loaded.'),
        )
      })

    return () => {
      cancelled = true
      if (stage.mesh !== mesh) mesh.dispose()
    }
  }, [source, sway])
}

/** Puts the camera back where the photo was taken, looking at the middle of the scene. */
function frameScene(stage: Stage, depth: number) {
  const { camera, controls } = stage
  controls.target.set(0, 0, -depth)
  camera.position.set(0, 0, 0)
  controls.minDistance = depth * ORBIT_LIMITS.nearZoom
  controls.maxDistance = depth * ORBIT_LIMITS.farZoom
  camera.near = depth / 200
  camera.far = depth * 40
  camera.updateProjectionMatrix()
  controls.update()
}

/** Median distance of a sample of splats from the camera, in scene units. */
function medianDepth(mesh: SplatMesh) {
  const depths: number[] = []
  mesh.forEachSplat((index, center, _scales, _quaternion, opacity) => {
    if (index % 97 === 0 && opacity > 0.3) depths.push(center.z)
  })
  if (depths.length === 0) return 2
  depths.sort((a, b) => a - b)
  return Math.max(depths[Math.floor(depths.length / 2)], 0.1)
}
