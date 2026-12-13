import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { lerp, smooth } from '../utils/device'
import { glowTexture } from '../utils/textures'

export const CAKE = { z: 0.14, base: 0.93, r: 0.33, h: 0.25 }
const WEDGE = 0.3 // half-angle of the slice facing the camera

const Mat = ({ color, rough = 0.6, ...p }) => <meshStandardMaterial color={color} roughness={rough} side={THREE.DoubleSide} {...p} />

function Band({ r, h, y, start, len, color, ...p }) {
  return (
    <mesh position={[0, y, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, h, 48, 1, true, start, len]} />
      <Mat color={color} {...p} />
    </mesh>
  )
}

// The inside of the cake, seen once it is cut.
function CutFace({ angle }) {
  const { r, h } = CAKE
  return (
    <group rotation={[0, angle - Math.PI / 2, 0]}>
      {[['#8a5432', 0.13, 0.32], ['#f3d9c0', 0.395, 0.21], ['#8a5432', 0.605, 0.21], ['#d98b95', 0.79, 0.16], ['#fff3e2', 0.935, 0.13]].map(([c, at, size], i) => (
        <mesh key={i} position={[r / 2, h * at, 0]}>
          <planeGeometry args={[r, h * size]} />
          <Mat color={c} rough={0.85} />
        </mesh>
      ))}
    </group>
  )
}

function Sector({ start, len }) {
  const { r, h } = CAKE
  const pearls = Math.max(2, Math.round(len * 7))
  return (
    <group>
      <Band r={r} h={h} y={h / 2} start={start} len={len} color="#fbeedb" />
      <Band r={r + 0.004} h={0.035} y={h * 0.45} start={start} len={len} color="#d98b95" />
      <Band r={r + 0.006} h={0.03} y={0.018} start={start} len={len} color="#e8c27a" metalness={0.7} rough={0.3} />
      <Band r={r + 0.007} h={0.04} y={h - 0.018} start={start} len={len} color="#6b3b24" />
      <mesh position={[0, h, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* circle angle 0 is +x, cylinder angle 0 is +z */}
        <circleGeometry args={[r + 0.007, 48, start - Math.PI / 2, len]} />
        <Mat color="#fff5e6" />
      </mesh>
      {Array.from({ length: pearls }, (_, i) => {
        const a = start + ((i + 0.5) / pearls) * len
        return (
          <group key={i}>
            <mesh position={[Math.sin(a) * (r - 0.025), h + 0.012, Math.cos(a) * (r - 0.025)]}>
              <sphereGeometry args={[0.022, 10, 8]} />
              <Mat color="#f2cf8c" metalness={0.5} rough={0.35} />
            </mesh>
            <mesh position={[Math.sin(a) * (r + 0.006), h - 0.055, Math.cos(a) * (r + 0.006)]}>
              <capsuleGeometry args={[0.016, 0.025 + (i % 3) * 0.018, 4, 8]} />
              <Mat color="#6b3b24" />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export default function BirthdayCake({ story }) {
  const slice = useRef(null)
  const flames = useRef([])
  const light = useRef(null)
  const grooves = useRef([])
  const glow = useMemo(glowTexture, [])
  // five candles, one for each of us, kept clear of the knife
  const candles = useMemo(() => [1.25, 2.15, Math.PI, -2.15, -1.25].map((a) => [Math.sin(a) * 0.19, Math.cos(a) * 0.19]), [])

  useFrame(({ clock }) => {
    const p = story.current
    const t = clock.elapsedTime
    const out = smooth(p, 0.73, 0.81)
    slice.current.position.z = lerp(0, 0.17, out)
    slice.current.position.y = out * 0.004
    // the cut lines open as the knife comes down
    const cut = smooth(p, 0.64, 0.73)
    grooves.current.forEach((g) => {
      if (!g) return
      g.visible = cut > 0.01
      g.scale.z = Math.max(cut, 0.01)
    })
    flames.current.forEach((f, i) => {
      if (!f) return
      const n = Math.sin(t * 11 + i * 2.1) * 0.5 + Math.sin(t * 23 + i * 5.3) * 0.3
      f.scale.set(1 - n * 0.08, 1 + n * 0.2, 1)
      f.rotation.z = Math.sin(t * 5 + i) * 0.09
    })
    light.current.intensity = 1.4 + Math.sin(t * 13) * 0.14 + Math.sin(t * 29) * 0.08
  })

  return (
    <group position={[0, 0, CAKE.z]}>
      <mesh position={[0, 0.875, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.17, 0.05, 32]} />
        <Mat color="#d9b168" metalness={0.75} rough={0.3} />
      </mesh>
      <mesh position={[0, 0.915, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.43, 0.41, 0.03, 48]} />
        <Mat color="#e8c27a" metalness={0.7} rough={0.3} />
      </mesh>
      <group position={[0, CAKE.base, 0]}>
        <Sector start={WEDGE} len={Math.PI * 2 - WEDGE * 2} />
        <CutFace angle={WEDGE} />
        <CutFace angle={-WEDGE} />
        <group ref={slice}>
          <Sector start={-WEDGE} len={WEDGE * 2} />
          <CutFace angle={WEDGE - 0.003} />
          <CutFace angle={-WEDGE + 0.003} />
        </group>
        {[-WEDGE, WEDGE].map((a, i) => (
          <group key={a} position={[0, CAKE.h + 0.004, 0]} rotation={[0, a, 0]}>
            <group ref={(g) => (grooves.current[i] = g)}>
              <mesh position={[0, 0, CAKE.r / 2]}>
                <boxGeometry args={[0.012, 0.006, CAKE.r + 0.014]} />
                <meshStandardMaterial color="#8a5432" />
              </mesh>
            </group>
          </group>
        ))}
        {candles.map(([x, z], i) => (
          <group key={i} position={[x, CAKE.h, z]}>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.11, 10]} />
              <Mat color={i % 2 ? '#e8c27a' : '#8fb0e0'} />
            </mesh>
            <group ref={(m) => (flames.current[i] = m)} position={[0, 0.125, 0]}>
              <mesh position={[0, 0.02, 0]} scale={[0.6, 1.5, 0.6]}>
                <sphereGeometry args={[0.025, 10, 10]} />
                <meshBasicMaterial color="#ffd978" toneMapped={false} />
              </mesh>
              <sprite position={[0, 0.02, 0]} scale={0.14}>
                <spriteMaterial map={glow} color="#ffb850" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
              </sprite>
            </group>
          </group>
        ))}
      </group>
      <pointLight ref={light} position={[0, 1.5, 0.25]} color="#ffb765" distance={3.5} decay={1.6} />
    </group>
  )
}
