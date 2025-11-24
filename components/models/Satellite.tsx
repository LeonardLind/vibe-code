import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Group } from 'three';

export const Satellite: React.FC<any> = (props) => {
  const group = useRef<Group>(null);
  const solarRef = useRef<Mesh>(null);

  useFrame((state) => {
    if (group.current) {
      // Faster rotation for better visual feedback
      group.current.rotation.y = state.clock.getElapsedTime() * 0.8;
      group.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 0.2) * 0.15;
    }
  });

  return (
    <group ref={group} {...props}>
      {/* Main Body - Gold Foil Texture Look */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.8, 2.5, 64]} />
        <meshStandardMaterial color="#d4af37" roughness={0.2} metalness={0.8} />
      </mesh>
      
      {/* Structural Rings */}
      <mesh position={[0, 0.8, 0]} rotation={[Math.PI/2, 0, 0]}>
        <torusGeometry args={[0.82, 0.05, 16, 64]} />
        <meshStandardMaterial color="#aa8822" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, -0.8, 0]} rotation={[Math.PI/2, 0, 0]}>
        <torusGeometry args={[0.82, 0.05, 16, 64]} />
        <meshStandardMaterial color="#aa8822" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Side RCS Thrusters */}
      {[0, Math.PI/2, Math.PI, -Math.PI/2].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]} position={[0.8, 0, 0]}>
            <mesh rotation={[0, 0, -Math.PI/2]}>
                <boxGeometry args={[0.2, 0.4, 0.3]} />
                <meshStandardMaterial color="#888" roughness={0.5} />
            </mesh>
            <mesh position={[0.15, 0, 0]} rotation={[0, 0, -Math.PI/2]}>
                <coneGeometry args={[0.08, 0.15, 16]} />
                <meshStandardMaterial color="#333" />
            </mesh>
        </group>
      ))}

      {/* Multi-Lens Sensor Array */}
      <group position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
        {/* Housing */}
        <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.4, 0.5, 0.4, 32]} />
            <meshStandardMaterial color="#111" roughness={0.4} />
        </mesh>
        {/* Main Lens */}
        <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.35, 0.35, 0.1, 32]} />
            <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
            <sphereGeometry args={[0.25, 32, 16, 0, Math.PI * 2, 0, Math.PI/2]} />
            <meshStandardMaterial color="#002244" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Scanner Laser Emitter */}
        <mesh position={[0, 0.06, 0]}>
             <ringGeometry args={[0.28, 0.3, 32]} />
             <meshBasicMaterial color="#00FF88" side={2} />
        </mesh>
      </group>

      {/* Communication Dish */}
      <group position={[0, 1.5, -0.3]} rotation={[0.5, 0, 0]}>
         <mesh>
            <sphereGeometry args={[0.6, 32, 16, 0, Math.PI * 2, 0, 1]} />
            <meshStandardMaterial color="#eee" side={2} metalness={0.2} />
         </mesh>
         <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.05, 0.02, 0.8]} />
            <meshStandardMaterial color="#333" />
         </mesh>
      </group>

      {/* Solar Panels - Detailed */}
      <group ref={solarRef}>
        {/* Left Panel */}
        <group position={[-3.2, 0, 0]}>
             <mesh>
                <boxGeometry args={[4.5, 0.1, 1.8]} />
                <meshStandardMaterial color="#1e3a8a" roughness={0.2} metalness={0.8} />
             </mesh>
             {/* Grid lines */}
             <mesh position={[0, 0.06, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[4.4, 1.7, 8, 2]} />
                <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.3} />
             </mesh>
             {/* Strut */}
             <mesh position={[2.5, 0, 0]}>
                <boxGeometry args={[1, 0.15, 0.2]} />
                <meshStandardMaterial color="#666" />
             </mesh>
        </group>

        {/* Right Panel */}
        <group position={[3.2, 0, 0]}>
             <mesh>
                <boxGeometry args={[4.5, 0.1, 1.8]} />
                <meshStandardMaterial color="#1e3a8a" roughness={0.2} metalness={0.8} />
             </mesh>
             {/* Grid lines */}
             <mesh position={[0, 0.06, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[4.4, 1.7, 8, 2]} />
                <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.3} />
             </mesh>
             {/* Strut */}
             <mesh position={[-2.5, 0, 0]}>
                <boxGeometry args={[1, 0.15, 0.2]} />
                <meshStandardMaterial color="#666" />
             </mesh>
        </group>
      </group>

      {/* Antenna */}
      <mesh position={[0, 1.25, 0]}>
         <cylinderGeometry args={[0.1, 0.1, 0.5]} />
         <meshStandardMaterial color="#888" />
      </mesh>
    </group>
  );
};