import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Experience } from './components/Experience';

const App: React.FC = () => {
  return (
    <div className="relative w-full h-screen bg-black">
      <Canvas
        shadows
        camera={{ position: [0, 0, 10], fov: 35 }}
        dpr={[1, 2]} // Handle pixel ratio for sharper text/models
      >
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
      <Loader containerStyles={{ background: 'black' }} />
      
      {/* Fixed Logo Overlay */}
      <div className="absolute top-6 left-6 z-50 pointer-events-none">
        <div className="flex items-center space-x-2">
           {/* Simple Hexagon Logo SVG */}
           <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z" stroke="#00FF88" strokeWidth="2" fill="none"/>
              <path d="M12 6L16.33 8.5V13.5L12 16L7.67 13.5V8.5L12 6Z" fill="#00FF88"/>
           </svg>
           <div>
             <h1 className="text-white font-bold text-xl tracking-wider">R-evolution</h1>
             <p className="text-[#00FF88] text-xs font-semibold tracking-widest uppercase">Powered by Hexagon</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default App;