import { Component, Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { family } from '../data/family'
import { asset, lerp, smooth } from '../utils/device'

// Jointed, code-built characters. Arms use two-bone inverse kinematics so hands
// can be placed exactly (clapping, holding the knife, cutting the cake).
const UPPER = 0.36
const FORE = 0.35
const UP = new THREE.Vector3(0, 1, 0)
const FWD = new THREE.Vector3(0, 0, 1)

const Mat = ({ color, rough = 0.78, ...p }) => <meshStandardMaterial color={color} roughness={rough} {...p} />

function Ball({ r, color, scale, position, rough, children }) {
  return (
    <mesh position={position} scale={scale} castShadow>
      <sphereGeometry args={[r, 24, 18]} />
      <Mat color={color} rough={rough} />
      {children}
    </mesh>
  )
}

/* ---------- arm solver ---------- */
const v = { dir: new THREE.Vector3(), perp: new THREE.Vector3(), elbow: new THREE.Vector3(), hand: new THREE.Vector3(), d: new THREE.Vector3() }

function place(mesh, a, b) {
  v.d.subVectors(b, a)
  const len = v.d.length()
  mesh.position.addVectors(a, b).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(UP, v.d.divideScalar(len))
  mesh.scale.y = len
}

function solveArm(parts, shoulder, target, side) {
  v.dir.subVectors(target, shoulder)
  const d = THREE.MathUtils.clamp(v.dir.length(), 0.12, UPPER + FORE - 0.002)
  v.dir.normalize()
  const a = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a))
  v.perp.set(side, -0.35, -0.45)
  v.perp.addScaledVector(v.dir, -v.perp.dot(v.dir)).normalize()
  v.elbow.copy(shoulder).addScaledVector(v.dir, a).addScaledVector(v.perp, h)
  v.hand.copy(shoulder).addScaledVector(v.dir, d)
  place(parts.upper, shoulder, v.elbow)
  place(parts.fore, v.elbow, v.hand)
  parts.joint.position.copy(v.elbow)
  parts.hand.position.copy(v.hand)
  parts.hand.quaternion.setFromUnitVectors(UP, v.d.subVectors(v.elbow, v.hand).normalize())
}

function Arm({ parts, sleeve, lower, skin }) {
  const set = (k) => (m) => m && (parts.current[k] = m)
  return (
    <>
      <mesh ref={set('upper')} castShadow>
        <cylinderGeometry args={[0.052, 0.072, 1, 14]} />
        <Mat color={sleeve} />
      </mesh>
      <mesh ref={set('joint')}>
        <sphereGeometry args={[0.053, 14, 12]} />
        <Mat color={sleeve} />
      </mesh>
      <mesh ref={set('fore')} castShadow>
        <cylinderGeometry args={[0.038, 0.05, 1, 14]} />
        <Mat color={lower} />
      </mesh>
      <group ref={set('hand')}>
        <Ball r={0.056} color={skin} scale={[0.9, 1.15, 0.65]} />
        <Ball r={0.022} color={skin} position={[0, 0.02, 0.04]} />
      </group>
    </>
  )
}

/* ---------- face + hair ---------- */
function Hair({ style, color }) {
  const cap = (
    <mesh rotation={[-0.42, 0, 0]} castShadow>
      <sphereGeometry args={[0.217, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
      <Mat color={color} rough={0.6} side={THREE.DoubleSide} />
    </mesh>
  )
  return (
    <group>
      {cap}
      <Ball r={0.2} color={color} position={[0, 0.015, -0.035]} rough={0.6} scale={[1.02, 0.98, 0.96]} />
      {style === 'long' && (
        <>
          <Ball r={0.2} color={color} position={[0, -0.14, -0.085]} scale={[1.12, 1.55, 0.62]} rough={0.55} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.185, -0.09, 0.02]} rotation={[0, 0, s * 0.1]}>
              <capsuleGeometry args={[0.05, 0.24, 6, 12]} />
              <Mat color={color} rough={0.55} />
            </mesh>
          ))}
          <Ball r={0.1} color={color} position={[0.07, 0.15, 0.11]} scale={[1.3, 0.5, 0.8]} />
        </>
      )}
      {style === 'bun' && (
        <>
          <Ball r={0.11} color={color} position={[0, 0.04, -0.23]} rough={0.55} />
          {[-1, 1].map((s) => (
            <Ball key={s} r={0.11} color={color} position={[s * 0.085, 0.135, 0.095]} scale={[1.05, 0.5, 0.8]} />
          ))}
          <mesh position={[0, 0.06, -0.21]} rotation={[0.3, 0, 0]}>
            <torusGeometry args={[0.11, 0.018, 8, 24]} />
            <Mat color="#f7f0e0" />
          </mesh>
        </>
      )}
      {style === 'side' && <Ball r={0.12} color={color} position={[0.045, 0.165, 0.075]} scale={[1.45, 0.52, 1]} />}
      {style === 'short' && <Ball r={0.13} color={color} position={[-0.02, 0.155, 0.085]} scale={[1.35, 0.5, 0.95]} />}
      {style === 'spiky' &&
        [[-0.1, 0.19, 0.05], [-0.04, 0.22, 0.09], [0.03, 0.23, 0.08], [0.09, 0.2, 0.06], [0, 0.23, -0.02], [-0.07, 0.21, -0.04], [0.07, 0.21, -0.03]].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[0.5, 0, -x * 3]}>
            <coneGeometry args={[0.052, 0.11, 10]} />
            <Mat color={color} rough={0.6} />
          </mesh>
        ))}
    </group>
  )
}

function Face({ look, face }) {
  const { skin, hairColor } = look
  const female = look.hair === 'long' || look.hair === 'bun'
  return (
    <>
      <Ball r={0.205} color={skin} scale={[1, 1.06, 0.98]} />
      {[-1, 1].map((s) => (
        <Ball key={s} r={0.045} color={skin} position={[s * 0.202, -0.005, 0]} scale={[0.55, 1, 0.8]}>
          {female && (
            <mesh position={[s * 0.01, -0.055, 0]}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <Mat color="#e8c27a" metalness={0.8} rough={0.3} />
            </mesh>
          )}
        </Ball>
      ))}
      <group ref={(m) => (face.current.eyes = m)} position={[0, 0.018, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.074, 0, 0.183]}>
            <Ball r={0.041} color="#fffaf3" scale={[1, 1.08, 0.45]} rough={0.35} />
            <Ball r={0.025} color="#3a2015" position={[-s * 0.004, -0.002, 0.014]} scale={[1, 1.05, 0.55]} rough={0.25} />
            <mesh position={[0.008, 0.01, 0.031]}>
              <sphereGeometry args={[0.0065, 8, 8]} />
              <meshBasicMaterial color="#fff" />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={(m) => (face.current.brows = m)}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.076, 0.085, 0.19]} rotation={[0, s * 0.35, Math.PI / 2 - s * 0.1]}>
            <capsuleGeometry args={[female ? 0.006 : 0.01, 0.05, 4, 8]} />
            <Mat color={hairColor} />
          </mesh>
        ))}
      </group>
      <Ball r={0.03} color={skin} position={[0, -0.028, 0.2]} scale={[1, 0.9, 0.9]} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.115, -0.048, 0.1665]} rotation={[0.2, s * 0.6, 0]}>
          <circleGeometry args={[0.033, 20]} />
          <meshBasicMaterial color="#e0685e" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      ))}
      <mesh ref={(m) => (face.current.smile = m)} position={[0, -0.052, 0.19]} rotation={[0.2, 0, Math.PI * 1.15]}>
        <torusGeometry args={[0.052, 0.0085, 8, 20, Math.PI * 0.7]} />
        <Mat color={female ? '#a8323f' : '#7a3329'} />
      </mesh>
      <group ref={(m) => (face.current.open = m)} position={[0, -0.078, 0.192]} rotation={[0.3, 0, 0]}>
        <mesh>
          <circleGeometry args={[0.054, 24, Math.PI, Math.PI]} />
          <meshBasicMaterial color="#4a1418" />
        </mesh>
        <mesh position={[0, -0.009, 0.001]}>
          <planeGeometry args={[0.08, 0.016]} />
          <meshBasicMaterial color="#fffaf3" />
        </mesh>
      </group>
      {look.mustache && [-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.035, -0.06, 0.2]} rotation={[0, s * 0.3, Math.PI / 2 - s * 0.28]}>
          <capsuleGeometry args={[0.016, 0.048, 4, 8]} />
          <Mat color={hairColor} />
        </mesh>
      ))}
      {look.beard && <Ball r={0.11} color={hairColor} position={[0, -0.155, 0.085]} scale={[1.35, 0.65, 0.9]} />}
      {look.glasses && (
        <group position={[0, 0.018, 0.226]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.077, 0, 0]}>
              <torusGeometry args={[0.052, 0.0065, 8, 28]} />
              <Mat color="#4a3218" metalness={0.6} rough={0.35} />
            </mesh>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.005, 0.005, 0.05, 6]} />
            <Mat color="#4a3218" />
          </mesh>
        </group>
      )}
      {look.id === 'mother' && (
        <mesh position={[0, 0.093, 0.2]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshBasicMaterial color="#b3122b" />
        </mesh>
      )}
      <Hair style={look.hair} color={hairColor} />
    </>
  )
}

/* ---------- body ---------- */
function Lathe({ points, color, scale = [1, 1, 0.74] }) {
  const pts = useMemo(() => points.map(([x, y]) => new THREE.Vector2(x, y)), [points])
  return (
    <mesh scale={scale} castShadow receiveShadow>
      <latheGeometry args={[pts, 28]} />
      <Mat color={color} side={THREE.DoubleSide} />
    </mesh>
  )
}
const TORSO = [[0.155, 0.84], [0.165, 1.0], [0.2, 1.24], [0.215, 1.38], [0.17, 1.465], [0.06, 1.51]]
const KURTA = [[0.225, 0.58], [0.19, 0.86], [0.18, 1.02], [0.212, 1.27], [0.23, 1.39], [0.18, 1.47], [0.06, 1.51]]
const SKIRT = [[0.3, 0.14], [0.27, 0.4], [0.2, 0.75], [0.15, 1.02]]
const BLOUSE = [[0.15, 0.98], [0.165, 1.14], [0.19, 1.3], [0.195, 1.39], [0.15, 1.465], [0.055, 1.51]]

function Body({ look }) {
  const { outfit, top, bottom, accent, skin } = look
  const gown = outfit === 'dress' || outfit === 'saree'
  const pallu = useMemo(
    () => new THREE.CatmullRomCurve3([[-0.15, 0.98, 0.1], [-0.03, 1.15, 0.155], [0.09, 1.34, 0.15], [0.15, 1.45, 0.03], [0.12, 1.3, -0.14]].map((p) => new THREE.Vector3(...p))),
    [],
  )
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          {!gown && (
            <mesh position={[s * 0.085, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.062, 0.86, 14]} />
              <Mat color={bottom} />
            </mesh>
          )}
          <Ball r={0.07} color="#2b1a12" position={[s * 0.09, 0.045, 0.035]} scale={[1, 0.65, 1.55]} />
        </group>
      ))}
      {gown && <Lathe points={SKIRT} color={bottom} />}
      <Lathe points={gown ? BLOUSE : outfit === 'kurta' ? KURTA : TORSO} color={top} />
      {gown && (
        <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.74, 1]}>
          <torusGeometry args={[0.155, 0.022, 8, 28]} />
          <Mat color={accent} metalness={0.4} rough={0.4} />
        </mesh>
      )}
      {outfit === 'saree' && (
        <>
          <mesh>
            <tubeGeometry args={[pallu, 24, 0.038, 8]} />
            <Mat color={accent} />
          </mesh>
          <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.74, 1]}>
            <torusGeometry args={[0.296, 0.02, 8, 36]} />
            <Mat color={accent} metalness={0.4} rough={0.4} />
          </mesh>
        </>
      )}
      {(outfit === 'kurta' || outfit === 'shirt') && (
        <>
          <mesh position={[0, 1.25, 0.152]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[0.04, 0.34, 0.012]} />
            <Mat color={accent} />
          </mesh>
          {[1.37, 1.27, 1.17].map((y) => (
            <Ball key={y} r={0.012} color="#8a6a30" position={[0, y, 0.165]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.055, 1.465, 0.1]} rotation={[0.5, 0, s * 0.6]}>
              <boxGeometry args={[0.09, 0.045, 0.015]} />
              <Mat color={accent} />
            </mesh>
          ))}
        </>
      )}
      {outfit === 'tee' && (
        <mesh position={[0, 1.22, 0.155]}>
          <circleGeometry args={[0.06, 24]} />
          <Mat color={accent} />
        </mesh>
      )}
      {[-1, 1].map((s) => (
        <Ball key={s} r={0.08} color={top} position={[s * 0.185, 1.405, 0]} scale={[1, 0.95, 0.9]} />
      ))}
      <mesh position={[0, 1.54, 0]}>
        <cylinderGeometry args={[0.058, 0.066, 0.14, 16]} />
        <Mat color={skin} />
      </mesh>
    </>
  )
}

/* ---------- animation ---------- */
const make = () => new THREE.Vector3()

// Where Father's right hand (knife) goes. Values are in his own local space.
const KNIFE = {
  hold: { hand: [-0.36, 1.12, 0.24], dir: [-0.12, 0.92, 0.36] },
  above: { hand: [-0.33, 1.27, 0.53], dir: [0.74, -0.14, 0.66] },
  down: { hand: [-0.3, 1.07, 0.64], dir: [0.74, -0.22, 0.63] },
  after: { hand: [-0.4, 1.15, 0.22], dir: [-0.25, 0.9, 0.3] },
}

function knifePose(p, hand, dir) {
  const stages = [
    ['hold', 'above', smooth(p, 0.4, 0.59)],
    ['above', 'down', smooth(p, 0.61, 0.73)],
    ['down', 'after', smooth(p, 0.79, 0.88)],
  ]
  hand.fromArray(KNIFE.hold.hand)
  dir.fromArray(KNIFE.hold.dir)
  for (const [from, to, t] of stages) {
    if (t <= 0) break
    hand.fromArray(KNIFE[from].hand).lerp(tmpA.fromArray(KNIFE[to].hand), t)
    dir.fromArray(KNIFE[from].dir).lerp(tmpA.fromArray(KNIFE[to].dir), t)
  }
  dir.normalize()
}
const tmpA = make()

function Knife({ innerRef }) {
  return (
    <group ref={innerRef}>
      <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.022, 0.13, 10]} />
        <Mat color="#4a2a18" rough={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.25]} castShadow>
        <boxGeometry args={[0.012, 0.07, 0.3]} />
        <Mat color="#e9eef5" metalness={0.85} rough={0.22} emissive="#59606b" />
      </mesh>
      <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 4, 0, 0]}>
        <boxGeometry args={[0.012, 0.05, 0.05]} />
        <Mat color="#e9eef5" metalness={0.85} rough={0.22} emissive="#59606b" />
      </mesh>
      <mesh position={[0, 0.005, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.026, 0.009, 8, 16]} />
        <Mat color="#e8c27a" metalness={0.8} rough={0.3} />
      </mesh>
    </group>
  )
}

function Person({ look, index, story, x, z }) {
  const father = look.id === 'father'
  const root = useRef(null)
  const chest = useRef(null)
  const head = useRef(null)
  const knife = useRef(null)
  const face = useRef({})
  const left = useRef({}) // viewer's left = the character's right hand
  const right = useRef({})
  const s = useMemo(() => ({ sh: make(), tl: make(), tr: make(), dir: make(), alt: make() }), [])

  useFrame(({ clock }) => {
    const p = story.current
    const t = clock.elapsedTime * story.speed + index * 1.7
    const cheer = smooth(p, 0.8, 0.87)
    const clap = father ? 0 : smooth(p, 0.2, 0.27)
    const joy = father ? smooth(p, 0.72, 0.8) : Math.max(smooth(p, 0.64, 0.7), cheer)

    const breathe = Math.sin(t * 1.6) * 0.006
    const hop = !father && look.id !== 'mother' ? Math.abs(Math.sin(t * 5)) * 0.045 * cheer : 0
    root.current.position.set(x, hop, z)
    chest.current.position.y = breathe
    // Father leans in to reach the cake
    const lean = father ? smooth(p, 0.45, 0.6) * (1 - smooth(p, 0.79, 0.87)) : 0
    chest.current.position.z = lean * 0.04

    // hands at rest
    s.tl.set(-0.27, 0.8 + breathe, 0.06)
    s.tr.set(0.27, 0.8 + breathe, 0.06)

    if (father) {
      knifePose(p, s.tl, s.dir)
      s.tr.set(0.3, 0.94, 0.3)
      // warm wave once the cake is cut
      s.alt.set(0.47 + Math.sin(t * 4) * 0.07, 1.68, 0.18)
      s.tr.lerp(s.alt, cheer)
    } else {
      const beat = Math.abs(Math.sin(t * 6.2))
      const gap = 0.042 + 0.085 * beat
      s.alt.set(-gap, 1.2, 0.34)
      s.tl.lerp(s.alt, clap)
      s.alt.set(gap, 1.2, 0.34)
      s.tr.lerp(s.alt, clap)
      if (look.id !== 'mother') {
        s.alt.set(-0.42 - Math.sin(t * 5) * 0.06, 1.86, 0.14)
        s.tl.lerp(s.alt, cheer)
        s.alt.set(0.42 + Math.sin(t * 5) * 0.06, 1.86, 0.14)
        s.tr.lerp(s.alt, cheer)
      }
    }

    solveArm(left.current, s.sh.set(-0.225, 1.4 + breathe, lean * 0.1), s.tl, -1)
    solveArm(right.current, s.sh.set(0.225, 1.4 + breathe, 0), s.tr, 1)

    if (father) {
      knife.current.position.copy(left.current.hand.position)
      knife.current.quaternion.setFromUnitVectors(FWD, s.dir)
    }

    // head, eyes, mouth
    const lookDown = father ? smooth(p, 0.45, 0.6) * (1 - smooth(p, 0.75, 0.82)) : 0
    const toCake = !father ? smooth(p, 0.45, 0.62) * (1 - cheer) : 0
    head.current.rotation.set(
      lookDown * 0.2 + Math.sin(t * 0.9) * 0.025,
      -Math.sign(x) * toCake * 0.28 + Math.sin(t * 0.6) * 0.045,
      Math.sin(t * 0.75) * 0.035 + (father ? 0 : -Math.sign(x) * 0.04),
    )
    head.current.position.set(0, 1.745 + breathe, lean * 0.08)
    const cycle = (t * 0.9 + index) % 4.1
    face.current.eyes.scale.y = cycle < 0.14 ? 0.12 : 1 - joy * 0.22
    face.current.brows.position.y = joy * 0.016
    const open = smooth(joy, 0.2, 0.8)
    face.current.open.visible = open > 0.02
    face.current.open.scale.set(1, Math.max(0.01, open), 1)
    face.current.smile.visible = open < 0.6
    face.current.smile.scale.setScalar(lerp(0.9, 1.12, smooth(p, 0.1, father ? 0.55 : 0.3)))
  })

  const shortSleeve = look.outfit === 'tee' || look.outfit === 'dress' || look.outfit === 'saree'
  return (
    <group ref={root} scale={look.height}>
      <group ref={chest}>
        <Body look={look} />
      </group>
      <group ref={head} position={[0, 1.745, 0]} scale={look.id === 'brother' ? 1.09 : 1.02}>
        <Face look={look} face={face} />
      </group>
      <Arm parts={left} sleeve={look.top} lower={shortSleeve ? look.skin : look.top} skin={look.skin} />
      <Arm parts={right} sleeve={look.top} lower={shortSleeve ? look.skin : look.top} skin={look.skin} />
      {father && <Knife innerRef={knife} />}
    </group>
  )
}

/* ---------- custom .glb models ---------- */
// Expected animation clips (all optional): "idle", "clap", "cut" (scrubbed by scroll), "celebrate".
function ModelPerson({ look, story, x, z }) {
  const group = useRef(null)
  const knife = useRef(null)
  const { scene, animations } = useGLTF(asset(look.model))
  const { actions } = useAnimations(animations, group)
  const father = look.id === 'father'
  const s = useMemo(() => ({ hand: make(), dir: make() }), [])

  useEffect(() => {
    scene.traverse((o) => o.isMesh && (o.castShadow = true))
    for (const [name, a] of Object.entries(actions)) {
      a.play()
      a.setEffectiveWeight(name === 'idle' ? 1 : 0)
      if (name === 'cut') a.paused = true
    }
  }, [scene, actions])

  useFrame(() => {
    const p = story.current
    const cheer = smooth(p, 0.8, 0.87)
    const clap = father ? 0 : smooth(p, 0.2, 0.27) * (1 - cheer)
    const cut = father ? smooth(p, 0.38, 0.42) * (1 - cheer) : 0
    actions.clap?.setEffectiveWeight(clap)
    actions.cut?.setEffectiveWeight(cut)
    if (actions.cut) actions.cut.time = smooth(p, 0.4, 0.8) * actions.cut.getClip().duration * 0.999
    actions.celebrate?.setEffectiveWeight(cheer)
    actions.idle?.setEffectiveWeight(Math.max(0.001, 1 - clap - cut - cheer))
    if (father) {
      knifePose(p, s.hand, s.dir)
      knife.current.position.copy(s.hand)
      knife.current.quaternion.setFromUnitVectors(FWD, s.dir)
    }
  })

  return (
    <group position={[x, 0, z]} scale={look.height}>
      <group ref={group}>
        <primitive object={scene} />
      </group>
      {father && <Knife innerRef={knife} />}
    </group>
  )
}

/** If a model file is missing or broken, fall back to the built-in character. */
class ModelBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function FamilyCharacters({ story, spread = 1 }) {
  return family.map((look, i) => {
    const props = { look, story, index: i, x: look.x * spread, z: look.z }
    const builtIn = <Person {...props} />
    if (!look.model) return <Person key={look.id} {...props} />
    return (
      <ModelBoundary key={look.id} fallback={builtIn}>
        <Suspense fallback={builtIn}>
          <ModelPerson {...props} />
        </Suspense>
      </ModelBoundary>
    )
  })
}
