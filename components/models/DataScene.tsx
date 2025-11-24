import React, { useRef, useMemo } from 'react';
import { Instances, Instance } from '@react-three/drei';
import { Group, Color } from 'three';

export const DataScene: React.FC = () => {
  const groupRef = useRef<Group>(null);

  // Generate a "Digital Terrain" Voxel Grid
  const cubes = useMemo(() => {
    const c = [];
    const gridSizeX = 36; // Wider horizontally
    const gridSizeZ = 18; // Standard depth
    const minBase = -5; // Depth of the voxel ground

    for (let x = -gridSizeX; x <= gridSizeX; x++) {
      for (let z = -gridSizeZ; z <= gridSizeZ; z++) {
        // Terrain Noise Math for Hills
        const scale1 = 0.12;
        const scale2 = 0.05;
        
        // Height calculation
        const heightNoise = Math.sin(x * scale1) * Math.cos(z * scale1) * 4 
                          + Math.cos(x * scale2 + z * scale2) * 2;
        
        const surfaceY = Math.floor(heightNoise); // Snap to integer for voxel look

        // Create a column for this x,z coordinate to ensure "solid" ground (no gaps)
        for (let y = minBase; y <= surfaceY; y++) {
             let colorHex = '#064e3b'; 
             
             // Surface Color Logic based on height
             if (y === surfaceY) {
                 if (y > 3) colorHex = '#34d399'; // High points (Lighter Green)
                 else if (y > 1) colorHex = '#10b981'; // Mid Hills
                 else if (y > -1) colorHex = '#059669'; // Low Hills
                 else colorHex = '#065f46'; // Valleys
             } 

             const color = new Color(colorHex);
             
             // Darken blocks below the surface to fake ambient occlusion/depth
             if (y < surfaceY) {
                 const depthFactor = (y - minBase) / (surfaceY - minBase);
                 // Darker green base
                 color.setHex(0x022c22).lerp(new Color(0x064e3b), depthFactor);
             }

             c.push({ x, y, z, color });
        }
      }
    }
    return c;
  }, []);

  return (
    <group ref={groupRef} position={[0, -2, 0]}>
       <Instances range={cubes.length}>
            {/* Size 1.0 ensures no gaps between voxels */}
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial 
                roughness={0.4} 
                metalness={0.1} 
            />
            {cubes.map((data, i) => (
                <Instance 
                    key={i} 
                    position={[data.x, data.y, data.z]} 
                    color={data.color} 
                />
            ))}
       </Instances>
       
       {/* Digital Uplink Beam */}
       <mesh position={[0, 10, 0]}>
            <cylinderGeometry args={[2, 10, 40, 32, 1, true]} />
            <meshBasicMaterial color="#00FF88" transparent opacity={0.05} side={2} depthWrite={false} blending={2} />
       </mesh>

       {/* Floating Data Particles */}
       <Instances range={30}>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshBasicMaterial color="#00FF88" />
          {Array.from({length: 30}).map((_, i) => (
             <Instance 
                key={i}
                position={[
                    (Math.random() - 0.5) * 20,
                    6 + Math.random() * 6,
                    (Math.random() - 0.5) * 20
                ]}
             />
          ))}
       </Instances>
    </group>
  );
};