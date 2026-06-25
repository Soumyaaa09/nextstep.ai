import { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei'
import * as THREE from 'three'

// ─── Particle Field (Neural Network / Constellation) ───
function ParticleField({ count = 1800, mouse }) {
  const mesh = useRef()
  const light = useRef()

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const speeds = new Float32Array(count)

    const violet = new THREE.Color('#F7931A') // Bitcoin Orange
    const cyan = new THREE.Color('#EA580C')   // Burnt Orange
    const white = new THREE.Color('#FFD600')  // Digital Gold

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      // Spread particles in a sphere-ish distribution
      const radius = 4 + Math.random() * 12
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i3 + 2] = radius * Math.cos(phi) - 6

      // Color variety
      const colorChoice = Math.random()
      const color = colorChoice < 0.4 ? violet : colorChoice < 0.7 ? cyan : white
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b

      sizes[i] = Math.random() * 3 + 0.5
      speeds[i] = Math.random() * 0.5 + 0.2
    }

    return { positions, colors, sizes, speeds }
  }, [count])

  useFrame((state) => {
    if (!mesh.current) return
    const time = state.clock.elapsedTime

    const posArray = mesh.current.geometry.attributes.position.array
    const { speeds } = particles

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      // Subtle floating motion
      posArray[i3 + 1] += Math.sin(time * speeds[i] + i) * 0.002
      posArray[i3] += Math.cos(time * speeds[i] * 0.7 + i) * 0.001
    }
    mesh.current.geometry.attributes.position.needsUpdate = true

    // Subtle rotation following mouse
    mesh.current.rotation.y = THREE.MathUtils.lerp(
      mesh.current.rotation.y,
      mouse.current[0] * 0.15,
      0.02
    )
    mesh.current.rotation.x = THREE.MathUtils.lerp(
      mesh.current.rotation.x,
      mouse.current[1] * 0.08,
      0.02
    )
  })

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={particles.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

// ─── Connection Lines Between Nearby Particles ───
function ConnectionLines({ mouse }) {
  const linesRef = useRef()
  const lineCount = 120

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(lineCount * 6)
    const col = new Float32Array(lineCount * 6)

    const violet = new THREE.Color('#F7931A')
    const cyan = new THREE.Color('#FFD600')

    for (let i = 0; i < lineCount; i++) {
      const i6 = i * 6
      const radius1 = 3 + Math.random() * 8
      const theta1 = Math.random() * Math.PI * 2
      const phi1 = Math.acos(2 * Math.random() - 1)

      pos[i6] = radius1 * Math.sin(phi1) * Math.cos(theta1)
      pos[i6 + 1] = radius1 * Math.sin(phi1) * Math.sin(theta1)
      pos[i6 + 2] = radius1 * Math.cos(phi1) - 6

      const offset = 1.5 + Math.random() * 2
      pos[i6 + 3] = pos[i6] + (Math.random() - 0.5) * offset
      pos[i6 + 4] = pos[i6 + 1] + (Math.random() - 0.5) * offset
      pos[i6 + 5] = pos[i6 + 2] + (Math.random() - 0.5) * offset

      const c = Math.random() > 0.5 ? violet : cyan
      col[i6] = c.r; col[i6 + 1] = c.g; col[i6 + 2] = c.b
      col[i6 + 3] = c.r; col[i6 + 4] = c.g; col[i6 + 5] = c.b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame((state) => {
    if (!linesRef.current) return
    linesRef.current.rotation.y = THREE.MathUtils.lerp(
      linesRef.current.rotation.y,
      mouse.current[0] * 0.12,
      0.015
    )
    linesRef.current.rotation.x = THREE.MathUtils.lerp(
      linesRef.current.rotation.x,
      mouse.current[1] * 0.06,
      0.015
    )
  })

  return (
    <lineSegments ref={linesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={lineCount * 2} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={lineCount * 2} array={colors} itemSize={3} />
      </bufferGeometry>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.12}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineSegments>
  )
}

// ─── Floating Central Geometry ───
function FloatingGeometry() {
  const meshRef = useRef()
  const glowRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (meshRef.current) {
      meshRef.current.rotation.x = t * 0.15
      meshRef.current.rotation.y = t * 0.2
      meshRef.current.rotation.z = t * 0.1
    }
    if (glowRef.current) {
      glowRef.current.rotation.x = t * 0.1
      glowRef.current.rotation.y = t * 0.15
      glowRef.current.scale.setScalar(1.08 + Math.sin(t * 1.5) * 0.04)
    }
  })

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={1.2}>
      <group position={[3.5, 0.5, -3]}>
        {/* Wireframe outer */}
        <mesh ref={glowRef}>
          <icosahedronGeometry args={[1.6, 1]} />
          <meshBasicMaterial
            color="#F7931A"
            wireframe
            transparent
            opacity={0.15}
          />
        </mesh>
        {/* Solid inner with distortion */}
        <mesh ref={meshRef}>
          <icosahedronGeometry args={[1.1, 4]} />
          <MeshDistortMaterial
            color="#2a1205"
            emissive="#EA580C"
            emissiveIntensity={0.6}
            roughness={0.3}
            metalness={0.8}
            distort={0.25}
            speed={2}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>
    </Float>
  )
}

// ─── Secondary Floating Shape ───
function SecondaryShape() {
  const ref = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ref.current) {
      ref.current.rotation.x = t * 0.2
      ref.current.rotation.z = t * 0.15
    }
  })

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.8}>
      <mesh ref={ref} position={[-4, -1.5, -4]}>
        <torusGeometry args={[0.8, 0.25, 16, 48]} />
        <MeshWobbleMaterial
          color="#312200"
          emissive="#FFD600"
          emissiveIntensity={0.6}
          roughness={0.4}
          metalness={0.6}
          factor={0.3}
          speed={1.5}
          transparent
          opacity={0.7}
        />
      </mesh>
    </Float>
  )
}

// ─── Ambient Orbs ───
function AmbientOrbs() {
  const orbs = useMemo(() => [
    { pos: [-6, 3, -8], color: '#8EE7D8', size: 0.5, speed: 0.8 },
    { pos: [5, -3, -10], color: '#57D8A4', size: 0.4, speed: 1.2 },
    { pos: [-3, -4, -6], color: '#75e6c4', size: 0.3, speed: 1.0 },
    { pos: [7, 2, -12], color: '#2d9472', size: 0.6, speed: 0.6 },
    { pos: [0, 4, -9], color: '#135c43', size: 0.35, speed: 1.4 },
  ], [])

  return orbs.map((orb, i) => (
    <Float key={i} speed={orb.speed} floatIntensity={1.5}>
      <mesh position={orb.pos}>
        <sphereGeometry args={[orb.size, 16, 16]} />
        <meshBasicMaterial
          color={orb.color}
          transparent
          opacity={0.2}
        />
      </mesh>
    </Float>
  ))
}

// ─── Mouse-Reactive Camera Rig ───
function CameraRig({ mouse }) {
  useFrame((state) => {
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      mouse.current[0] * 1.2,
      0.025
    )
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      mouse.current[1] * 0.6,
      0.025
    )
    state.camera.lookAt(0, 0, -4)
  })
  return null
}

// ─── Main HeroScene Component ───
export default function HeroScene() {
  const mouse = useRef([0, 0])

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouse.current[0] = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.current[1] = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div className="hero-scene-container">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <fog attach="fog" args={['#030305', 8, 24]} />

        {/* Lighting */}
        <ambientLight intensity={0.15} />
        <pointLight position={[5, 5, 5]} intensity={0.8} color="#8EE7D8" />
        <pointLight position={[-5, -3, 3]} intensity={0.4} color="#57D8A4" />
        <pointLight position={[0, 3, -2]} intensity={0.3} color="#75e6c4" />

        {/* Scene Elements */}
        <ParticleField mouse={mouse} />
        <ConnectionLines mouse={mouse} />
        <FloatingGeometry />
        <SecondaryShape />
        <AmbientOrbs />
        <CameraRig mouse={mouse} />
      </Canvas>
    </div>
  )
}
