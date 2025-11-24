import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D, InstancedMesh } from 'three';

export const Voxels: React.FC = () => {
  const meshRef = useRef<InstancedMesh>(null);
  const count = 300;
  
  const dummy = useMemo(() => new Object3D(), []);
  
  const particles = useMemo(() => {
      const temp = [];
      for(let i=0; i<count; i++) {
          const x = (Math.random() - 0.5) * 10;
          const z = (Math.random() - 0.5) * 10;
          const y = Math.random() * 2 + 0.5; // Height variation
          const scale = Math.random() * 0.4 + 0.1;
          temp.push({x, y, z, scale, speed: Math.random() * 0.02 + 0.01});
      }
      return temp;
  }, []);

  useFrame((state) => {
    if(!meshRef.current) return;

    particles.forEach((particle, i) => {
        // Bobbing animation
        const t = state.clock.getElapsedTime();
        dummy.position.set(
            particle.x, 
            particle.y + Math.sin(t * particle.speed * 10 + particle.x) * 0.2, 
            particle.z
        );
        dummy.scale.set(particle.scale, particle.scale, particle.scale);
        dummy.rotation.set(t * 0.5, t * 0.5, 0);
        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#00FF88" transparent opacity={0.6} wireframe={false} />
    </instancedMesh>
  );
};