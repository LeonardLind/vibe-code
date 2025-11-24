import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';

export const Scanner: React.FC<any> = (props) => {
  const headRef = useRef<Group>(null);

  useFrame(() => {
    if (headRef.current) {
        headRef.current.rotation.y -= 0.1; // Spinning LiDAR head
    }
  });

  return (
    <group {...props}>
      {/* Handle */}
      <mesh position={[0, -0.5, 0]} castShadow>
        <capsuleGeometry args={[0.15, 1.2, 4, 16]} />
        <meshStandardMaterial color="#111" roughness={0.2} />
      </mesh>
      
      {/* Leica Logo Ring */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.05, 32]} />
        <meshStandardMaterial color="#00FF88" emissive="#00FF88" emissiveIntensity={0.5} />
      </mesh>

      {/* Rotating Head Dome */}
      <group ref={headRef} position={[0, 0.5, 0]}>
         <mesh castShadow>
             <capsuleGeometry args={[0.15, 0.4, 4, 16]} />
             <meshStandardMaterial color="black" roughness={0.1} metalness={0.8} />
         </mesh>
         {/* Sensors */}
         <mesh position={[0, 0, 0.14]}>
             <sphereGeometry args={[0.05]} />
             <meshStandardMaterial color="#333" />
         </mesh>
         <mesh position={[0.14, 0.1, 0]}>
             <sphereGeometry args={[0.05]} />
             <meshStandardMaterial color="#333" />
         </mesh>
          <mesh position={[-0.14, -0.1, 0]}>
             <sphereGeometry args={[0.05]} />
             <meshStandardMaterial color="#333" />
         </mesh>
      </group>
    </group>
  );
};