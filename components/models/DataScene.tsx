import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instances, Instance } from '@react-three/drei';
import { Group, Color, Mesh } from 'three';

export const DataScene: React.FC = () => {
  const groupRef = useRef<Group>(null);

  // Configuration
  const gridSize = 20;
  const cubeSize = 1.5;
  const gap = 0.1;
  const step = cubeSize + gap;

  const cubes = useMemo(() => {
    const c = [];
    
    // Center the grid
    const offset = (gridSize * step) / 2;

    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        
        // World X/Z positions
        const wx = (x * step) - offset;
        const wz = (z * step) - offset;

        // Height Logic: "Lower in front, taller at back"
        // Assuming 'Back' is positive Z here relative to the grid rotation
        const rowFactor = z / gridSize; // 0 to 1
        const baseHeight = 2;
        const rampHeight = rowFactor * 12; // Ramp up to 12 blocks high at the back
        const randomVariation = Math.floor(Math.random() * 3); 
        
        const height = Math.floor(baseHeight + rampHeight + randomVariation);

        // Create the column of cubes
        for (let y = 0; y < height; y++) {
            // Color Logic based on height within the column
            const heightPct = y / height;
            const color = new Color();

            if (y === height - 1) {
                // Top Cube - Bright Highlight
                color.set('#ffffff');
            } else if (heightPct > 0.6) {
                // Upper section - Emerald
                color.set('#10b981');
            } else if (heightPct > 0.3) {
                // Mid section - Teal
                color.set('#0ea5e9');
            } else {
                // Base - Dark Blue/Slate
                color.set('#0f172a');
            }

            c.push({
                x: wx,
                y: y * step, // Stack vertically
                z: wz,
                color
            });
        }
      }
    }
    return c;
  }, []);

  return (
    <group ref={groupRef}>
       {/* High-Performance Instanced Mesh for the Cubes */}
       <Instances range={cubes.length}>
            <boxGeometry args={[cubeSize, cubeSize, cubeSize]} />
            <meshStandardMaterial 
                roughness={0.1} 
                metalness={0.8} 
                emissive="#10b981"
                emissiveIntensity={0.1}
            />
            {cubes.map((data, i) => (
                <Instance 
                    key={i} 
                    position={[data.x, data.y, data.z]} 
                    color={data.color} 
                />
            ))}
       </Instances>
       
       {/* Grid Floor Outline */}
       <gridHelper 
         args={[gridSize * step + 4, gridSize, '#00FF88', '#1e293b']} 
         position={[0, -0.1, 0]} 
       />
    </group>
  );
};