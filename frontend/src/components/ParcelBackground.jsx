import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, PerspectiveCamera } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function Parcel({ position, size, color }) {
  const meshRef = useRef(null)
  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.getElapsedTime()
    meshRef.current.rotation.x = 0.4 + Math.sin(t / 2 + position[0]) * 0.3
    meshRef.current.rotation.y = 0.6 + Math.cos(t / 3 + position[2]) * 0.4
    meshRef.current.position.y = position[1] + Math.sin(t + position[0]) * 0.3
  })
  return (
    <mesh ref={meshRef} position={position} castShadow receiveShadow>
      <boxGeometry args={[size, size * 0.8, size]} />
      <meshStandardMaterial color={color} metalness={0.1} roughness={0.7} />
      <mesh position={[0, 0.01 + size * 0.4, 0]}>
        <boxGeometry args={[size * 1.02, size * 0.05, size * 1.02]} />
        <meshStandardMaterial color="#d9d3c7" roughness={0.4} />
      </mesh>
    </mesh>
  )
}

export default function ParcelBackground() {
  const parcels = useMemo(() => {
    const colors = ['#f1c27d', '#d9a05b', '#c28e47']
    return new Array(14).fill(0).map((_, i) => ({
      position: [THREE.MathUtils.randFloatSpread(16), THREE.MathUtils.randFloat(-1, 2), THREE.MathUtils.randFloatSpread(14)],
      size: THREE.MathUtils.randFloat(0.4, 0.9),
      color: colors[i % colors.length],
    }))
  }, [])

  return (
    <div className="absolute inset-0 -z-10 pointer-events-none">
      <Canvas shadows dpr={[1, 1.5]}>
        <color attach="background" args={["#eef4ff"]} />
        <PerspectiveCamera makeDefault position={[0, 1.2, 6]} fov={55} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[4, 6, 3]} intensity={1.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
        <Environment preset="city" environmentIntensity={0.15} />
        <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.6}>
          {parcels.map((p, i) => (
            <Parcel key={i} position={p.position} size={p.size} color={p.color} />
          ))}
        </Float>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
          <planeGeometry args={[80, 80, 1, 1]} />
          <meshStandardMaterial color="#e8eefc" />
        </mesh>
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/40 to-white/70" />
    </div>
  )
}


