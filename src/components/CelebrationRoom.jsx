import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { settings } from '../data/settings'
import { smooth, lerp } from '../utils/device'
import { bannerTexture, glowTexture, skyTexture, wallTexture, woodTexture } from '../utils/textures'

const Mat = ({ color, rough = 0.8, ...p }) => <meshStandardMaterial color={color} roughness={rough} {...p} />

const Box = ({ args, position, color, rotation, ...p }) => (
  <mesh position={position} rotation={rotation} castShadow receiveShadow>
    <boxGeometry args={args} />
    <Mat color={color} {...p} />
  </mesh>
)

function Balloons() {
  const refs = useRef([])
  const list = useMemo(
    () => [
      [-2.35, 2.05, -1.2, '#e8c27a'], [-2.65, 1.65, -1.0, '#3d5aa8'], [-2.05, 1.55, -1.45, '#f7f0e0'],
      [2.35, 2.1, -1.2, '#c4566a'], [2.66, 1.7, -0.95, '#e8c27a'], [2.05, 1.52, -1.45, '#3d5aa8'],
      [-3.2, 2.4, -1.6, '#c4566a'], [3.2, 2.45, -1.6, '#f7f0e0'],
    ],
    [],
  )
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * settings.animationSpeed
    refs.current.forEach((g, i) => {
      if (!g) return
      g.position.y = list[i][1] + Math.sin(t * 0.8 + i * 1.3) * 0.05
      g.rotation.z = Math.sin(t * 0.55 + i) * 0.06
    })
  })
  return list.map(([x, y, z, c], i) => (
    <group key={i} ref={(g) => (refs.current[i] = g)} position={[x, y, z]}>
      <mesh scale={[1, 1.22, 1]} castShadow>
        <sphereGeometry args={[0.24, 28, 20]} />
        <Mat color={c} rough={0.22} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.31, 0]}>
        <coneGeometry args={[0.035, 0.05, 8]} />
        <Mat color={c} />
      </mesh>
      <mesh position={[0, -0.82, 0]}>
        <cylinderGeometry args={[0.003, 0.003, 1, 4]} />
        <meshBasicMaterial color="#d8c7a0" />
      </mesh>
    </group>
  ))
}

function FairyLights() {
  const glow = useMemo(glowTexture, [])
  const sprites = useRef([])
  const { points, wires } = useMemo(() => {
    const strands = [
      [[-4.2, 3.25], [-2.1, 2.85], [0, 3.3]],
      [[0, 3.3], [2.1, 2.85], [4.2, 3.25]],
    ]
    const points = []
    const wires = strands.map((s) => {
      const curve = new THREE.QuadraticBezierCurve3(...s.map(([x, y]) => new THREE.Vector3(x, y, -1.88)))
      points.push(...curve.getPoints(16))
      return curve
    })
    return { points, wires }
  }, [])
  useFrame(({ clock }) => {
    sprites.current.forEach((s, i) => s && (s.material.opacity = 0.65 + 0.35 * Math.sin(clock.elapsedTime * 2 + i * 1.9)))
  })
  return (
    <>
      {wires.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[c, 30, 0.006, 4]} />
          <meshBasicMaterial color="#3a2a1c" />
        </mesh>
      ))}
      {points.map((p, i) => (
        <group key={i} position={[p.x, p.y - 0.04, p.z]}>
          <mesh>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshBasicMaterial color="#ffe7ad" toneMapped={false} />
          </mesh>
          <sprite ref={(s) => (sprites.current[i] = s)} scale={0.26}>
            <spriteMaterial map={glow} color="#ffc766" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      ))}
    </>
  )
}

function Banner() {
  const tex = useMemo(() => bannerTexture(`Happy Birthday ${settings.fatherName}`), [])
  useEffect(() => {
    // redraw once the web font has arrived
    document.fonts?.load('600 100px "Playfair Display"').then(() => {
      const fresh = bannerTexture(`Happy Birthday ${settings.fatherName}`)
      tex.image = fresh.image
      tex.needsUpdate = true
    })
  }, [tex])
  return (
    <mesh position={[0, 2.5, -1.82]}>
      <planeGeometry args={[2.7, 0.5]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  )
}

function Bunting() {
  const flags = Array.from({ length: 25 }, (_, i) => {
    const u = i / 24
    const x = lerp(-3.3, 3.3, u)
    return [x, 2.96 - Math.sin(u * Math.PI * 3) ** 2 * 0.1, i]
  })
  return flags.map(([x, y, i]) => (
    <mesh key={i} position={[x, y, -1.93]} rotation={[0, 0, Math.PI]}>
      <circleGeometry args={[0.11, 3, Math.PI / 2]} />
      <meshStandardMaterial color={['#e8c27a', '#c4566a', '#f7f0e0', '#3d5aa8'][i % 4]} side={THREE.DoubleSide} />
    </mesh>
  ))
}

function Gift({ position, size, color, ribbon }) {
  const [w, h, d] = size
  return (
    <group position={position} rotation={[0, position[0] * 0.3, 0]}>
      <Box args={size} position={[0, h / 2, 0]} color={color} />
      <Box args={[w * 0.16, h + 0.01, d + 0.01]} position={[0, h / 2, 0]} color={ribbon} metalness={0.5} rough={0.4} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.07, h + 0.04, 0]} rotation={[Math.PI / 2.4, s * 0.5, 0]}>
          <torusGeometry args={[0.06, 0.018, 8, 20]} />
          <Mat color={ribbon} metalness={0.5} rough={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function Room() {
  const wood = useMemo(woodTexture, [])
  const wall = useMemo(wallTexture, [])
  const sky = useMemo(skyTexture, [])
  const glow = useMemo(glowTexture, [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial map={wood} roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.2]} receiveShadow>
        <circleGeometry args={[2.3, 48]} />
        <Mat color="#7c2f38" rough={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.2]}>
        <ringGeometry args={[2.0, 2.07, 64]} />
        <Mat color="#d9ab62" />
      </mesh>
      <mesh position={[0, 3, -2]} receiveShadow>
        <planeGeometry args={[16, 7]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <Box args={[16, 0.9, 0.06]} position={[0, 0.45, -1.96]} color="#4d3123" />
      <Box args={[16, 0.05, 0.09]} position={[0, 0.92, -1.95]} color="#c99d5c" />

      {[-3.35, 3.35].map((x) => (
        <group key={x} position={[x, 2.0, -1.95]}>
          <mesh>
            <planeGeometry args={[0.95, 1.3]} />
            <meshBasicMaterial map={sky} />
          </mesh>
          <Box args={[1.05, 0.07, 0.07]} position={[0, 0.66, 0.02]} color="#e9d9bb" />
          <Box args={[1.05, 0.09, 0.14]} position={[0, -0.67, 0.04]} color="#e9d9bb" />
          <Box args={[0.04, 1.3, 0.04]} position={[0, 0, 0.02]} color="#e9d9bb" />
          {[-0.6, 0.6].map((cx) =>
            [0, 1, 2].map((k) => (
              <mesh key={`${cx}${k}`} position={[cx + (k - 1) * 0.085, -0.12, 0.09]} castShadow>
                <cylinderGeometry args={[0.05, 0.07, 1.75, 10]} />
                <Mat color="#9e3f4c" />
              </mesh>
            )),
          )}
        </group>
      ))}

      {[[-1.95, 1.75, 0.34, 0.42], [1.95, 1.8, 0.42, 0.32], [-2.3, 2.45, 0.28, 0.28], [2.3, 2.42, 0.26, 0.34]].map(([x, y, w, h], i) => (
        <group key={i} position={[x, y, -1.96]}>
          <Box args={[w, h, 0.04]} color="#d4a85c" metalness={0.6} rough={0.35} />
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[w - 0.07, h - 0.07]} />
            <Mat color={['#2c3d6b', '#6d3b46', '#2f5b55', '#7a5230'][i]} />
          </mesh>
        </group>
      ))}

      {[-2.55, 2.55].map((x) => (
        <group key={x} position={[x, 0, -1.45]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.03, 0.14, 1.2, 14]} />
            <Mat color="#b8893f" metalness={0.7} rough={0.35} />
          </mesh>
          <mesh position={[0, 1.28, 0]}>
            <cylinderGeometry args={[0.16, 0.27, 0.3, 24, 1, true]} />
            <meshStandardMaterial color="#f7dfae" emissive="#d99a45" emissiveIntensity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <sprite position={[0, 1.25, 0.1]} scale={1.3}>
            <spriteMaterial map={glow} color="#ffb04d" transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      ))}

      <Gift position={[-1.95, 0, 0.35]} size={[0.42, 0.34, 0.42]} color="#1f3a68" ribbon="#e8c27a" />
      <Gift position={[-2.3, 0, 0.75]} size={[0.28, 0.22, 0.28]} color="#a83c50" ribbon="#f7f0e0" />
      <Gift position={[1.98, 0, 0.45]} size={[0.36, 0.46, 0.36]} color="#e9dcc0" ribbon="#a83c50" />
    </group>
  )
}

function Table() {
  return (
    <group position={[0, 0, 0.17]}>
      <Box args={[2.5, 0.05, 0.74]} position={[0, 0.83, 0]} color="#f4ead6" />
      <Box args={[2.46, 0.34, 0.7]} position={[0, 0.65, 0]} color="#efe2c8" />
      <Box args={[2.48, 0.035, 0.72]} position={[0, 0.5, 0]} color="#d4a85c" metalness={0.5} rough={0.4} />
      {[[-1.1, -0.27], [1.1, -0.27], [-1.1, 0.27], [1.1, 0.27]].map(([x, z], i) => (
        <Box key={i} args={[0.08, 0.5, 0.08]} position={[x, 0.25, z]} color="#4d3123" />
      ))}
      {[-0.82, -0.6, 0.62].map((x, i) => (
        <group key={x} position={[x, 0.858, i === 1 ? 0.2 : 0.08]}>
          <mesh receiveShadow>
            <cylinderGeometry args={[0.11, 0.09, 0.012, 24]} />
            <Mat color="#fffaf0" rough={0.3} />
          </mesh>
          <mesh position={[0, 0.035, 0]} castShadow>
            <sphereGeometry args={[0.042, 14, 10]} />
            <Mat color={['#c9752e', '#e2a93b', '#d98b95'][i]} />
          </mesh>
        </group>
      ))}
      {[-1.02, 1.0].map((x) => (
        <group key={x} position={[x, 0.855, -0.02]}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.04, 0.18, 20]} />
            <Mat color="#2b4a7a" rough={0.25} metalness={0.3} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[Math.cos(i * 2.4) * 0.07 * (i % 3 ? 1 : 0.4), 0.22 + (i % 4) * 0.026, Math.sin(i * 2.4) * 0.06]}>
              <icosahedronGeometry args={[0.042, 1]} />
              <Mat color={['#f2a0ad', '#fff0d4', '#e8a23c'][i % 3]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function Confetti({ story, count }) {
  const mesh = useRef(null)
  const data = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1
        return { x: (r(1) - 0.5) * 4.8, z: (r(2) - 0.55) * 2.6, y: r(3), s: 0.07 + r(4) * 0.09, a: r(5) * 6.28, spin: 1 + r(6) * 3 }
      }),
    [count],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useLayoutEffect(() => {
    const c = new THREE.Color()
    data.forEach((_, i) => mesh.current.setColorAt(i, c.set(['#e8c27a', '#ffd978', '#f7f0e0', '#e8c27a', '#d4687a', '#7b96dd'][i % 6])))
    mesh.current.instanceColor.needsUpdate = true
  }, [data])
  useFrame(({ clock }) => {
    const burst = smooth(story.current, 0.665, 0.74)
    mesh.current.visible = burst > 0.001
    if (!mesh.current.visible) return
    const t = clock.elapsedTime * settings.animationSpeed
    data.forEach((d, i) => {
      const fall = (((d.y - t * d.s) % 1) + 1) % 1
      dummy.position.set(
        lerp(0, d.x + Math.sin(t + d.a) * 0.08, burst),
        lerp(1.25, fall * 3.2 + 0.05, burst) + Math.sin(burst * Math.PI) * 0.6 * d.y,
        lerp(0.2, d.z, burst),
      )
      dummy.rotation.set(t * d.spin + d.a, t * d.spin * 0.6, d.a)
      dummy.scale.setScalar(Math.min(1, burst * 3))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[null, null, count]} frustumCulled={false}>
      <planeGeometry args={[0.035, 0.055]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  )
}

// Soft golden bokeh drifting near the camera for a shallow depth-of-field feel.
function Bokeh({ count }) {
  const glow = useMemo(glowTexture, [])
  const ref = useRef(null)
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      a[i * 3] = Math.sin(i * 91.7) * 3.4
      a[i * 3 + 1] = 0.3 + (((Math.sin(i * 47.3) + 1) / 2) * 2.9)
      a[i * 3 + 2] = Math.sin(i * 17.9) * 1.6 + 0.3
    }
    return a
  }, [count])
  useFrame(({ clock }) => {
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.25) * 0.12
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.1) * 0.05
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={glow} color="#ffd58a" size={0.09} transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

export default function CelebrationRoom({ story, tier }) {
  const flash = useRef(null)
  const fill = useRef(null)
  useFrame(() => {
    const p = story.current
    flash.current.intensity = Math.sin(smooth(p, 0.66, 0.82) * Math.PI) * 5 + smooth(p, 0.8, 0.9) * 1.2
    fill.current.intensity = lerp(0.75, 1.05, smooth(p, 0.62, 0.85))
  })
  const shadows = tier === 'high'
  return (
    <>
      <hemisphereLight ref={fill} args={['#ffe6c2', '#2a2150', 0.8]} />
      <directionalLight
        position={[2.2, 4.2, 3.5]}
        intensity={1.7}
        color="#ffdcae"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-1}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-3, 2.5, 1]} intensity={0.55} color="#8ea6ff" />
      <pointLight ref={flash} position={[0, 2.4, 0.9]} color="#ffcf73" distance={6} />
      <Room />
      <Table />
      <Banner />
      <Bunting />
      <FairyLights />
      <Balloons />
      <Confetti story={story} count={tier === 'high' ? 320 : 150} />
      <Bokeh count={tier === 'high' ? 70 : 35} />
    </>
  )
}
