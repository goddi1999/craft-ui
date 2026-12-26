import * as THREE from 'three'

/** A sharp picture on a phone, but not eight million pixels behind the text of a large screen. */
const MOST_RATIO = 2
const MOST_PIXELS = 4_000_000

/** A canvas that fills `host`. It is see-through: the sky is plain CSS behind it. */
export function createRenderer(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.shadowMap.enabled = true
  // nothing here moves far once it stands, so shadows are only drawn when asked for
  renderer.shadowMap.autoUpdate = false
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  return {
    renderer,
    resize: (width: number, height: number) => {
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, MOST_RATIO, Math.sqrt(MOST_PIXELS / (width * height))),
      )
      renderer.setSize(width, height, false)
    },
    dispose: () => {
      renderer.dispose()
      // a browser keeps only a few WebGL contexts, and frees a dropped one late: give it back now
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
