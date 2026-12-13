import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import CelebrationRoom from './CelebrationRoom'
import FamilyCharacters from './FamilyCharacters'
import BirthdayCake from './BirthdayCake'
import { settings } from '../data/settings'
import { lerp, prefersReducedMotion } from '../utils/device'

// progress, camera height, look-at height, distance, half-width that must stay in view
const SHOTS = [
  [0.0, 2.3, 1.45, 8.4, 2.1],
  [0.2, 1.8, 1.4, 4.9, 1.65],
  [0.4, 1.72, 1.3, 3.55, 0.95],
  [0.6, 1.82, 1.27, 3.3, 0.9],
  [0.72, 1.8, 1.27, 3.3, 0.9],
  [0.82, 1.8, 1.42, 4.6, 1.6],
  [1.0, 2.15, 1.45, 6.3, 2.0],
]

function Rig({ target, story }) {
  const { camera, size, pointer } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  const reduced = useMemo(prefersReducedMotion, [])

  useFrame((_, dt) => {
    // damped scroll progress: this is what every animation reads
    const k = reduced ? 1 : 1 - Math.exp(-dt * 7)
    story.current = lerp(story.current, target.current, k)
    const p = story.current
    let i = 0
    while (i < SHOTS.length - 2 && p > SHOTS[i + 1][0]) i++
    const a = SHOTS[i]
    const b = SHOTS[i + 1]
    let t = THREE.MathUtils.clamp((p - a[0]) / (b[0] - a[0]), 0, 1)
    t = t * t * (3 - 2 * t)
    const at = (n) => lerp(a[n], b[n], t)

    const aspect = size.width / size.height
    const portrait = aspect < 0.85
    const fov = portrait ? 48 : 40
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const tanH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect
    // on tall phone screens keep all five of us in frame during the close shots
    const halfW = portrait ? Math.max(at(4) * 0.82, 1.32) : at(4)
    const dist = Math.max(at(3), halfW / tanH)
    const sway = reduced ? 0 : 1
    camera.position.set(pointer.x * 0.12 * sway, at(1) + (portrait ? 0.25 : 0) + pointer.y * 0.06 * sway, dist)
    look.set(0, at(2) - (portrait ? 0.05 : 0), 0)
    camera.lookAt(look)
  })
  return null
}

function Family({ target, tier }) {
  const story = useRef(target.current)
  story.speed = settings.animationSpeed
  const aspect = useThree((s) => s.size.width / s.size.height)
  return (
    <>
      <Rig target={target} story={story} />
      <CelebrationRoom story={story} tier={tier} />
      <BirthdayCake story={story} />
      <FamilyCharacters story={story} spread={aspect < 0.85 ? 0.82 : 1} />
    </>
  )
}

export default function FamilyScene({ target, tier, active, onLost }) {
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, tier === 'high' ? 1.75 : 1.4))
  return (
    <Canvas
      shadows={tier === 'high' ? 'percentage' : false}
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 40, position: [0, 2.3, 8.4], near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onLost)}
      aria-label="Animated family birthday celebration around a cake"
      role="img"
    >
      <color attach="background" args={[settings.colors.midnight]} />
      <fog attach="fog" args={[settings.colors.midnight, 11, 24]} />
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.35))} />
      <Family target={target} tier={tier} />
    </Canvas>
  )
}
