import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';

export const Airplane: React.FC<any> = (props) => {
  const group = useRef<Group>(null);
  const leftProp = useRef<Group>(null);
  const rightProp = useRef<Group>(null);

  useFrame((state) => {
    // Spin propellers
    if (leftProp.current && rightProp.current) {
        leftProp.current.rotation.x += 0.8;
        rightProp.current.rotation.x += 0.8;
    }
    // Banking and slight bobbing for flight realism
    if (group.current) {
        group.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.05;
        group.current.rotation.y = Math.cos(state.clock.getElapsedTime() * 0.5) * 0.03;
    }
  });

  // Palette
  const fuselageColor = "#222"; // Dark stealth/industrial look
  const wingColor = "#333";
  const accentColor = "#00FF88"; // Hexagon Green

  return (
    <group ref={group} {...props}>
      {/* --- FUSELAGE --- */}
      <group>
          {/* Main Body */}
          <mesh castShadow receiveShadow rotation={[0, 0, -Math.PI/2]}>
            <cylinderGeometry args={[0.45, 0.35, 4, 32]} />
            <meshStandardMaterial color={fuselageColor} roughness={0.4} metalness={0.6} />
          </mesh>
          
          {/* Nose Cone */}
          <mesh position={[2, 0, 0]} rotation={[0, 0, -Math.PI/2]} castShadow>
            <coneGeometry args={[0.45, 0.8, 32]} />
            <meshStandardMaterial color={fuselageColor} roughness={0.4} metalness={0.6} />
          </mesh>

          {/* Tail Cone */}
          <mesh position={[-2, 0, 0]} rotation={[0, 0, Math.PI/2]}>
            <coneGeometry args={[0.35, 0.6, 32]} />
            <meshStandardMaterial color={fuselageColor} roughness={0.4} metalness={0.6} />
          </mesh>

          {/* Cockpit Window */}
          <mesh position={[1.2, 0.3, 0]} rotation={[0.2, 0, 0]}>
             <boxGeometry args={[0.8, 0.35, 0.6]} />
             <meshStandardMaterial color="#4fd1c5" roughness={0.1} metalness={0.9} transparent opacity={0.7} />
          </mesh>
          
          {/* Windows Row */}
          {[-0.5, -1.0, -1.5].map((x, i) => (
             <mesh key={i} position={[x, 0.1, 0]} rotation={[0, 0, 0]}>
                <boxGeometry args={[0.3, 0.15, 0.72]} />
                <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
             </mesh>
          ))}
      </group>

      {/* --- WINGS --- */}
      <group position={[0.3, -0.1, 0]}>
          {/* Main Wing */}
          <mesh castShadow receiveShadow>
             <boxGeometry args={[1.4, 0.1, 6.5]} />
             <meshStandardMaterial color={wingColor} roughness={0.5} />
          </mesh>
          
          {/* Wing Flaps/Ailerons Detail */}
          <mesh position={[-0.7, 0, 0]}>
             <boxGeometry args={[0.3, 0.05, 6.3]} />
             <meshStandardMaterial color="#111" />
          </mesh>
      </group>

      {/* --- TAIL --- */}
      <group position={[-2.2, 0.2, 0]}>
          {/* Vertical Stabilizer */}
          <mesh position={[0, 0.8, 0]}>
             <boxGeometry args={[0.8, 1.6, 0.1]} />
             <meshStandardMaterial color={wingColor} />
          </mesh>
          {/* Green Brand Stripe */}
          <mesh position={[-0.1, 0.8, 0]}>
             <boxGeometry args={[0.2, 1.4, 0.12]} />
             <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.4} />
          </mesh>

          {/* Horizontal Stabilizers */}
          <mesh position={[0.2, 0.2, 0]}>
             <boxGeometry args={[0.6, 0.1, 2.6]} />
             <meshStandardMaterial color={wingColor} />
          </mesh>
      </group>

      {/* --- ENGINES (Twin Engine Survey Plane) --- */}
      {/* Left Engine */}
      <group position={[0.5, -0.15, 1.6]}>
          {/* Nacelle */}
          <mesh rotation={[0, 0, -Math.PI/2]} castShadow>
             <cylinderGeometry args={[0.25, 0.25, 1.4, 32]} />
             <meshStandardMaterial color="#444" />
          </mesh>
          <mesh position={[0.7, 0, 0]} rotation={[0, 0, -Math.PI/2]}>
              <coneGeometry args={[0.25, 0.4, 32]} />
              <meshStandardMaterial color="#111" />
          </mesh>
          {/* Propeller */}
          <group ref={leftProp} position={[0.9, 0, 0]}>
             <mesh>
                <boxGeometry args={[0.05, 2.4, 0.15]} />
                <meshStandardMaterial color="#888" transparent opacity={0.8} />
             </mesh>
             <mesh rotation={[Math.PI/2, 0, 0]}>
                <boxGeometry args={[0.05, 2.4, 0.15]} />
                <meshStandardMaterial color="#888" transparent opacity={0.8} />
             </mesh>
             {/* Spinner */}
             <mesh rotation={[0, 0, -Math.PI/2]}>
                <coneGeometry args={[0.1, 0.2, 16]} />
                <meshStandardMaterial color="#eee" metalness={0.8} />
             </mesh>
          </group>
      </group>

      {/* Right Engine */}
      <group position={[0.5, -0.15, -1.6]}>
           {/* Nacelle */}
          <mesh rotation={[0, 0, -Math.PI/2]} castShadow>
             <cylinderGeometry args={[0.25, 0.25, 1.4, 32]} />
             <meshStandardMaterial color="#444" />
          </mesh>
          <mesh position={[0.7, 0, 0]} rotation={[0, 0, -Math.PI/2]}>
              <coneGeometry args={[0.25, 0.4, 32]} />
              <meshStandardMaterial color="#111" />
          </mesh>
          {/* Propeller */}
          <group ref={rightProp} position={[0.9, 0, 0]}>
             <mesh>
                <boxGeometry args={[0.05, 2.4, 0.15]} />
                <meshStandardMaterial color="#888" transparent opacity={0.8} />
             </mesh>
             <mesh rotation={[Math.PI/2, 0, 0]}>
                <boxGeometry args={[0.05, 2.4, 0.15]} />
                <meshStandardMaterial color="#888" transparent opacity={0.8} />
             </mesh>
              {/* Spinner */}
             <mesh rotation={[0, 0, -Math.PI/2]}>
                <coneGeometry args={[0.1, 0.2, 16]} />
                <meshStandardMaterial color="#eee" metalness={0.8} />
             </mesh>
          </group>
      </group>

      {/* --- SURVEY EQUIPMENT --- */}
      {/* Lidar Sensor Pod */}
      <group position={[0.2, -0.45, 0]}>
         <mesh rotation={[0, 0, Math.PI/2]}>
            <capsuleGeometry args={[0.25, 0.8, 4, 16]} />
            <meshStandardMaterial color="#111" roughness={0.4} />
         </mesh>
         {/* The Laser Emitter Window */}
         <mesh position={[0, -0.2, 0]} rotation={[Math.PI/2, 0, 0]}>
            <circleGeometry args={[0.18, 32]} />
            <meshBasicMaterial color={accentColor} />
         </mesh>
      </group>

    </group>
  );
};
