import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ScrollControls, useScroll, Stars, Cloud, Float, Sparkles } from '@react-three/drei';
import { 
  Color, 
  SphereGeometry, 
  BufferAttribute, 
  MathUtils, 
  FogExp2, 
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

// Tropical Tree Component
const ForestTree: React.FC<{ position: [number, number, number]; scale: number }> = ({ position, scale }) => {
  const group = useRef<Group>(null);
  
  // Randomize canopy rotation for variety
  const rotationY = useMemo(() => Math.random() * Math.PI, []);

  return (
    <group ref={group} position={position} scale={scale}>
      {/* Tall Slender Trunk */}
      <mesh position={[0, 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.25, 4, 6]} />
        <meshStandardMaterial color="#4a3728" roughness={0.9} />
      </mesh>
      
      {/* Tropical Canopy - Broad and Round */}
      <group position={[0, 4, 0]} rotation={[0, rotationY, 0]}>
          {/* Main Canopy Mass */}
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.5, 0]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} flatShading />
          </mesh>
          {/* Secondary Lumps for irregular shape */}
          <mesh position={[0.8, 0, 0.5]} scale={0.7} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.2, 0]} />
            <meshStandardMaterial color="#16a34a" roughness={0.8} flatShading />
          </mesh>
           <mesh position={[-0.8, 0.2, -0.5]} scale={0.7} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.2, 0]} />
            <meshStandardMaterial color="#14532d" roughness={0.8} flatShading />
          </mesh>
          <mesh position={[0, 1.2, 0]} scale={0.6} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.2, 0]} />
            <meshStandardMaterial color="#22c55e" roughness={0.8} flatShading />
          </mesh>
      </group>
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
  const colorData = useMemo(() => new Color('#020617'), []); // Darker Data Blue/Black

  // Procedural Planet Texture (Vertex Colors) 
  const planetGeometry = useMemo(() => { 
    // Increase resolution for better terrain detail 
    const geo = new SphereGeometry(18, 256, 256, 0, Math.PI * 2, 0, Math.PI/2); 
    const count = geo.attributes.position.count; 
    const colors = new Float32Array(count * 3); 
    const pos = geo.attributes.position; 
    const colorDeepWater = new Color('#002050'); 
    // Darker Ocean 
    const colorWater = new Color('#1e60a0'); 
    // Lighter Ocean 
    const colorSand = new Color('#eecfa1'); 
    // Golden Sand 
    const colorGreen = new Color('#15803d'); 
    // Lush Green 
    const colorForest = new Color('#064e3b'); // Deep Forest 
    const colorMountain = new Color('#555555'); // Grey Mountain 
    const colorSnow = new Color('#ffffff'); // White Snow 
    
    for(let i=0; i<count; i++) { 
        const x = pos.getX(i); 
        const y = pos.getY(i); 
        const z = pos.getZ(i); 
        // Multi-layered noise for organic continents 
        // Layer 1: Large continents 
        const n1 = Math.sin(x * 0.12) * Math.cos(z * 0.12) + Math.cos(y * 0.1); 
        // Layer 2: Medium detail 
        const n2 = Math.sin(x * 0.5) * Math.cos(y * 0.5) * 0.5; 
        const noise = n1 + n2; // Range approx -2 to 2 
        
        let c = colorWater; 
        if (noise > 1.4) c = colorSnow; 
        else if (noise > 1.1) c = colorMountain; 
        else if (noise > 0.4) c = colorForest; 
        else if (noise > 0.1) c = colorGreen; 
        else if (noise > -0.1) c = colorSand; 
        else if (noise > -0.8) c = colorWater; 
        else c = colorDeepWater; 
        
        colors[i*3] = c.r; colors[i*3+1] = c.g; colors[i*3+2] = c.b; 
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
    let targetZ = 5; // Default Z start

    // Phase 1: Vertical Descent (Space -> Sky -> Forest)
    // 0% to 65% scroll maps to Y: 0 to -50
    if (scrollOffset < 0.65) {
        targetY = (scrollOffset / 0.65) * -50;
        targetX = 0;
        targetZ = 20;
    } 
    // Phase 2: Horizontal Pan (Forest -> Data)
    // 65% to 100% scroll maps to X: 0 to 35 (Y stays at -50)
    else {
        targetY = -50;
        const horizontalProgress = (scrollOffset - 0.65) / 0.35;
        targetX = horizontalProgress * 35; // Pan right to 35
        // Pull back on Z to see the wide data scene (10 -> 50)
        targetZ = 10 + (horizontalProgress * 40); 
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
        // DATA - Very low fog to see distance
        scene.background = colorForest.clone().lerp(colorData, (scrollOffset - 0.85) * 5);
        scene.fog = new FogExp2(scene.background as Color, 0.01);
    }

    // Airplane Animation
    if (airplaneRef.current) {
        const flyProgress = scroll.range(1.5/9, 1.5/9); // Adjusted for 9 pages
        // Fly from -125 to +125 (Extended Path)
        airplaneRef.current.position.x = (flyProgress * 250) - 125; 
        
        airplaneRef.current.rotation.z = -Math.PI / 12 + (Math.sin(state.clock.elapsedTime * 2) * 0.1);
        airplaneRef.current.position.y = -6 + Math.sin(state.clock.elapsedTime * 1.5) * 0.5;
        
        if(planeLightRef.current) {
            planeLightRef.current.position.copy(airplaneRef.current.position);
            planeLightRef.current.position.y += 2;
            planeLightRef.current.position.z += 2;
        }
    }

    // Laser Beam Follows Plane
    if (laserRef.current && airplaneRef.current) {
        laserRef.current.position.x = airplaneRef.current.position.x;
        laserRef.current.position.y = airplaneRef.current.position.y - 5; 
        laserRef.current.position.z = airplaneRef.current.position.z;
        
        const laserOpacity = scroll.curve(1.8/9, 1/9);
        (laserRef.current.material as MeshBasicMaterial).opacity = laserOpacity * 0.4;
    }
  });

  return (
    <>
     {/* Global Lighting */} 
     <ambientLight intensity={0.4} /> 
     <directionalLight position={[10, 10, 5]} intensity={1} castShadow /> 
     
     {/* --- SCENE 1: SPACE --- */} 
     <group position={[0, -2, -30]}> 
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} /> 
        {/* Satellite */} 
        <group position={[0, 5, 20]} rotation={[0.5, 0.5, 0]} scale={1.2}> 
            <Float speed={2} rotationIntensity={0.5} floatIntensity={1}> 
                <Satellite /> 
            </Float> 
        </group> 
        <pointLight position={[-5, 5, 25]} intensity={5} color="white" distance={50} /> 
        {/* Earth Hemisphere */} 
        <mesh geometry={planetGeometry} rotation={[0.5, 0, 0]} position={[0, -8, 0]}> 
            <meshStandardMaterial vertexColors roughness={0.8} metalness={0.1} flatShading={false} /> 
        </mesh> 

        <Cloud position={[0, -15, 10]} opacity={0.8} speed={0.2} bounds={[20, 2, 5]} segments={20} /> 
     </group>
     
     <Cloud opacity={0.9} speed={0.3} bounds={[40, 6, 10]} segments={50} position={[0, -18, -5]} color="#e0f2fe" />
     <Cloud opacity={0.9} speed={0.3} bounds={[40, 6, 10]} segments={50} position={[0, -17, -5]} color="#e0f2fe" />

      {/* --- SCENE 2: SKY (Y: -25) --- */}
      <group position={[0, -25, 0]}>
        <group ref={airplaneRef} position={[-125, 0, -25]}>
            <Airplane scale={5} />
        </group>
        <pointLight ref={planeLightRef} intensity={1.5} distance={15} decay={2} />
        <mesh ref={laserRef} rotation={[0, 0, 0]}>
            <coneGeometry args={[4, 18, 32, 1, true]} />
            <meshBasicMaterial color="#00FF88" transparent opacity={0} side={DoubleSide} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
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
      {/* Positioned at X=35 to align with end of camera pan */}
      <group position={[35, -60, 0]} rotation={[0, Math.PI, 0]} scale={1}>
         <pointLight position={[0, 30, 0]} intensity={2} color="#00FF88" distance={60} />
         <DataScene />
      </group>
    </>
  );
};

export const Experience: React.FC = () => {
  return (
    <ScrollControls pages={9} damping={0.3}>
      <SceneContent />
      <Overlay />
    </ScrollControls>
  );
};