import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ScrollControls, useScroll, Stars, Cloud, Float, Sparkles } from '@react-three/drei';
import { 
  Color, 
  SphereGeometry, 
  BufferAttribute, 
  MathUtils, 
  FogExp2, 
  BackSide, 
  DoubleSide, 
  AdditiveBlending, 
  MeshBasicMaterial, 
  Group, 
  Mesh, 
  PointLight 
} from 'three';
import { Satellite } from './models/Satellite';
import { Airplane } from './models/Airplane';
import { Scanner } from './models/Scanner';
import { DataScene } from './models/DataScene';
import { Overlay } from './Overlay';

// Simple reusable Tree component
const ForestTree: React.FC<{ position: [number, number, number]; scale: number }> = ({ position, scale }) => {
  const group = useRef<Group>(null);
  return (
    <group ref={group} position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.4, 2, 8]} />
        <meshStandardMaterial color="#3e2723" roughness={0.9} />
      </mesh>
      {/* Foliage Layer 1 (Darker, Bottom) */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.8, 2.5, 16]} />
        <meshStandardMaterial color="#064e3b" roughness={0.8} />
      </mesh>
      {/* Foliage Layer 2 (Mid) */}
      <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.4, 2.2, 16]} />
        <meshStandardMaterial color="#065f46" roughness={0.8} />
      </mesh>
      {/* Foliage Layer 3 (Lighter, Top) */}
      <mesh position={[0, 4.8, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.0, 2.0, 16]} />
        <meshStandardMaterial color="#10b981" roughness={0.8} />
      </mesh>
    </group>
  );
};

const SceneContent: React.FC = () => {
  const scroll = useScroll();
  const { camera, scene } = useThree();
  
  const airplaneRef = useRef<Group>(null);
  const laserRef = useRef<Mesh>(null);
  const planeLightRef = useRef<PointLight>(null);
  
  // Colors
  const colorSpace = useMemo(() => new Color('#000000'), []);
  const colorSky = useMemo(() => new Color('#00BFFF'), []); // Deep Sky Blue
  const colorForest = useMemo(() => new Color('#052e16'), []); // Deep Jungle Green
  const colorData = useMemo(() => new Color('#000000'), []);

  // Procedural Planet Texture (Vertex Colors)
  const planetGeometry = useMemo(() => {
      const geo = new SphereGeometry(18, 128, 128, 0, Math.PI * 2, 0, Math.PI/2);
      const count = geo.attributes.position.count;
      const colors = new Float32Array(count * 3);
      const pos = geo.attributes.position;

      const colorWater = new Color('#1e3a8a');
      const colorSand = new Color('#d4b996');
      const colorGreen = new Color('#065f46');
      const colorSnow = new Color('#ffffff');

      for(let i=0; i<count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const z = pos.getZ(i);
          
          // Simple noise-like pattern based on position
          const noise = Math.sin(x * 0.2) * Math.cos(z * 0.2) + Math.sin(y * 0.5);
          
          let c = colorWater;
          if (noise > 0.8) c = colorSnow;
          else if (noise > 0.3) c = colorGreen;
          else if (noise > 0.15) c = colorSand;

          colors[i*3] = c.r;
          colors[i*3+1] = c.g;
          colors[i*3+2] = c.b;
      }
      geo.setAttribute('color', new BufferAttribute(colors, 3));
      return geo;
  }, []);

  // Generate a random forest with a CLEAR PATH in the middle
  const trees = useMemo(() => {
      return new Array(80).fill(0).map(() => {
          // Keep center clear (x < -3.5 or x > 3.5)
          const side = Math.random() > 0.5 ? 1 : -1;
          const x = (3.5 + Math.random() * 14) * side; 
          const z = (Math.random() - 0.5) * 40;
          const scale = 0.8 + Math.random() * 0.8; 
          return { x, z, scale };
      });
  }, []);

  useFrame((state) => {
    const scrollOffset = scroll.offset;
    
    // --- L-Shaped Camera Path ---
    let targetX = 0;
    let targetY = 0;
    let targetZ = 10; // Default Z start

    // Phase 1: Vertical Descent (Space -> Sky -> Forest)
    // 0% to 65% scroll maps to Y: 0 to -50
    if (scrollOffset < 0.65) {
        targetY = (scrollOffset / 0.65) * -50;
        targetX = 0;
        targetZ = 10;
    } 
    // Phase 2: Horizontal Pan (Forest -> Data)
    // 65% to 100% scroll maps to X: 0 to 60 (Y stays at -50)
    else {
        targetY = -50;
        const horizontalProgress = (scrollOffset - 0.65) / 0.35;
        targetX = horizontalProgress * 60;
        // Pull back significantly on Z to see the whole scene (10 -> 110)
        targetZ = 10 + (horizontalProgress * 100); 
    }
    
    // Smooth Camera Movement
    camera.position.y = MathUtils.lerp(camera.position.y, targetY, 0.1);
    camera.position.x = MathUtils.lerp(camera.position.x, targetX, 0.1);
    camera.position.z = MathUtils.lerp(camera.position.z, targetZ, 0.1);
    
    // --- Dynamic Background & Fog Transitions ---
    if (scrollOffset < 0.15) {
        // SPACE
        scene.background = colorSpace;
        scene.fog = null;
    } else if (scrollOffset < 0.30) {
        // TRANSITION: Space -> Sky
        const t = (scrollOffset - 0.15) / 0.15;
        scene.background = colorSpace.clone().lerp(colorSky, t);
        scene.fog = new FogExp2(scene.background as Color, t * 0.02);
    } else if (scrollOffset < 0.45) {
        // SKY
        scene.background = colorSky;
        scene.fog = new FogExp2(colorSky, 0.01); 
    } else if (scrollOffset < 0.55) {
         // TRANSITION: Sky -> Forest
         const t = (scrollOffset - 0.45) / 0.10;
         scene.background = colorSky.clone().lerp(colorForest, t);
         scene.fog = new FogExp2(scene.background as Color, 0.01 + (t * 0.03));
    } else if (scrollOffset < 0.85) {
        // FOREST
        scene.background = colorForest;
        scene.fog = new FogExp2(colorForest, 0.04); 
    } else {
        // DATA
        scene.background = colorForest.clone().lerp(colorData, (scrollOffset - 0.85) * 5);
        scene.fog = new FogExp2(scene.background as Color, 0.05);
    }

    // Airplane Animation
    if (airplaneRef.current) {
        const flyProgress = scroll.range(1.5/5, 1/4); // Active during section 2
        // Fly from -40 to +40
        airplaneRef.current.position.x = (flyProgress * 80) - 40; 
        // Banking animation
        airplaneRef.current.rotation.z = -Math.PI / 12 + (Math.sin(state.clock.elapsedTime * 2) * 0.1);
        
        // Bobbing + LOWERING POSITION
        airplaneRef.current.position.y = -6 + Math.sin(state.clock.elapsedTime * 1.5) * 0.5;
        
        // Update plane light
        if(planeLightRef.current) {
            planeLightRef.current.position.copy(airplaneRef.current.position);
            planeLightRef.current.position.y += 2;
            planeLightRef.current.position.z += 2;
        }
    }

    // Laser Beam Follows Plane
    if (laserRef.current && airplaneRef.current) {
        laserRef.current.position.x = airplaneRef.current.position.x - 0.5;
        laserRef.current.position.y = airplaneRef.current.position.y - 10; 
        laserRef.current.position.z = airplaneRef.current.position.z;
        
        const laserOpacity = scroll.curve(1.8/5, 1/5);
        (laserRef.current.material as MeshBasicMaterial).opacity = laserOpacity * 0.4;
    }
  });

  return (
    <>
      {/* Global Lighting */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-bias={-0.0001} />

      {/* --- SCENE 1: SPACE (Y: 0) --- */}
      <group position={[0, 0, 0]}>
        <Stars radius={100} depth={50} count={7000} factor={4} saturation={0} fade speed={0.5} />
        <pointLight position={[5, 5, 10]} intensity={2} color="white" />
        
        <spotLight position={[-5, 2, 10]} intensity={5} angle={0.6} penumbra={1} color="#ffffff" />

        <pointLight position={[0, -10, -25]} intensity={4} color="#4488ff" distance={50} decay={1} />
        <pointLight position={[0, -20, -20]} intensity={5} color="#0044aa" distance={60} decay={2} />

        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <Satellite scale={0.8} rotation={[0.5, 0.5, 0]} />
        </Float>
        
        <mesh position={[0, -14, -20]} rotation={[-Math.PI/2, 0, 0]} geometry={planetGeometry}>
            <meshStandardMaterial vertexColors roughness={0.8} metalness={0.1} emissiveIntensity={0.6}
  emissive={'#0a0a0a'} />
        </mesh>
        <mesh position={[0, -14, -20]} rotation={[-Math.PI/2, 0, 0]} scale={1.02}>
            <sphereGeometry args={[18, 64, 64, 0, Math.PI * 2, 0, Math.PI/2]} />
            <meshBasicMaterial color="#4488ff" transparent opacity={0.15} side={BackSide} depthWrite={false} blending={AdditiveBlending} />
        </mesh>

        <Cloud opacity={0.8} speed={0.1} bounds={[40, 4, 10]} segments={30} position={[0, -10, -5]} color="#ffffff" />
      </group>

      {/* --- SCENE 2: SKY (Y: -25) --- */}
      <group position={[0, -25, 0]}>
        <Cloud opacity={0.3} speed={0.2} bounds={[50, 4, 15]} segments={20} position={[0, 8, -60]} color="#ffffff" />
        
        <group ref={airplaneRef} position={[-40, 0, -25]}>
            <Airplane scale={5} />
        </group>
        <pointLight ref={planeLightRef} intensity={1.5} distance={15} decay={2} />
        
        <mesh ref={laserRef} rotation={[0, 0, 0]}>
            <coneGeometry args={[4, 18, 32, 1, true]} />
            <meshBasicMaterial color="#00FF88" transparent opacity={0} side={DoubleSide} blending={AdditiveBlending} depthWrite={false} />
        </mesh>

        <Cloud opacity={0.9} speed={0.3} bounds={[40, 6, 10]} segments={50} position={[0, -10, -5]} color="#e0f2fe" />
      </group>

      {/* --- SCENE 3: FOREST (Y: -50) --- */}
      <group position={[0, -50, 0]}>
        <group position={[0, 0, 0]}>
             <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                <Scanner scale={1.5} rotation={[0.5, -0.5, 0]} />
             </Float>
        </group>

        <group position={[0, -5, 0]}>
             {trees.map((t, i) => (
                 <ForestTree key={i} position={[t.x, 0, t.z]} scale={t.scale} />
             ))}
        </group>
        
        <Sparkles count={400} scale={25} size={8} speed={0.4} opacity={0.6} color="#00FF88" position={[0, 2, 0]} />
      </group>

      {/* --- SCENE 4: DATA/VOXELS --- */}
      {/* Positioned to the right (X=60), flipped upright (rot 0), and moved down to align with floor */}
      <group position={[60, -60, -40]} rotation={[0, 0, 0]} scale={2.5}>
         <DataScene />
      </group>
    </>
  );
};

export const Experience: React.FC = () => {
  return (
    <ScrollControls pages={5} damping={0.3}>
      <SceneContent />
      <Overlay />
    </ScrollControls>
  );
};