import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';

export const Airplane: React.FC<any> = (props) => {
  const group = useRef<Group>(null);
  const propRef = useRef<Group>(null);

  useFrame((state) => {
    if (propRef.current) {
        propRef.current.rotation.z += 0.3; // Spin propeller
    }
    if (group.current) {
        // Simulate flight sway
        group.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 1) * 0.05;
    }
  });

  return (
    <group ref={group} {...props}>
      {/* Fuselage - Dark Grey for visibility */}
      <mesh castShadow receiveShadow rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.4, 3, 4, 16]} />
        <meshStandardMaterial color="#333" roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Wings - Dark Grey */}
      <mesh position={[0.5, 0, 0]} castShadow receiveShadow>
         <boxGeometry args={[1.5, 0.1, 5]} />
         <meshStandardMaterial color="#333" roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Tail - Green Accents */}
      <mesh position={[-1.2, 0.4, 0]}>
        <boxGeometry args={[0.8, 1, 0.1]} />
        <meshStandardMaterial color="#00FF88" emissive="#00FF88" emissiveIntensity={0.2} />
      </mesh>
       <mesh position={[-1.2, 0, 0]}>
        <boxGeometry args={[0.5, 0.1, 2]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {/* Lidar Scanner Belly */}
      <mesh position={[0, -0.3, 0]}>
         <boxGeometry args={[0.5, 0.2, 0.5]} />
         <meshStandardMaterial color="#111" />
      </mesh>
      {/* Laser Beam Origin */}
      <mesh position={[0, -0.4, 0]} rotation={[Math.PI/2,0,0]}>
         <circleGeometry args={[.1]} />
         <meshBasicMaterial color="#00FF88" />
      </mesh>

      {/* Propeller */}
      <group ref={propRef} position={[1.5, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI/2]}>
            <boxGeometry args={[0.1, 2.2, 0.2]} />
            <meshStandardMaterial color="#666" transparent opacity={0.6} />
        </mesh>
      </group>
    </group>
  );
};