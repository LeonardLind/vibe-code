import React, { useState } from 'react';
import { Scroll } from '@react-three/drei';
import { ChevronDown, FileText, Download, Zap } from 'lucide-react';
import { generateSustainabilityReport } from '../services/geminiService';

const Section: React.FC<{ 
    children: React.ReactNode; 
    align?: 'left' | 'right' | 'center';
    className?: string 
}> = ({ children, align = 'left', className = '' }) => {
    const alignClass = align === 'right' ? 'items-end text-right' : align === 'center' ? 'items-center text-center' : 'items-start text-left';
    
    return (
        <section className={`h-screen w-screen flex flex-col justify-center p-10 ${alignClass} ${className}`}>
            <div className="max-w-xl bg-black/30 backdrop-blur-md p-8 rounded-xl border border-white/10 shadow-2xl">
                {children}
            </div>
        </section>
    );
};

export const Overlay: React.FC = () => {
    const [report, setReport] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleGenerateReport = async () => {
        setLoading(true);
        const result = await generateSustainabilityReport();
        setReport(result);
        setLoading(false);
    };

    return (
        <Scroll html>
            <div className="w-full">
                {/* Scene 1: Space */}
                <Section align="right">
                    <h2 className="text-4xl font-bold mb-4 text-white">Planetary Overview</h2>
                    <p className="text-lg text-gray-200 mb-6">
                        It starts from above. R-evolution leverages high-resolution satellite imagery to monitor global forest changes in real-time.
                    </p>
                    <div className="flex items-center space-x-2 text-[#00FF88]">
                         <Zap size={20} />
                         <span className="uppercase tracking-widest font-bold text-sm">Orbital Analysis</span>
                    </div>
                </Section>

                {/* Scene 2: Sky */}
                <Section align="left">
                    <h2 className="text-4xl font-bold mb-4 text-white">Aerial Precision</h2>
                    <p className="text-lg text-gray-200 mb-6">
                        Airborne Lidar sweeps through the clouds, capturing canopy height and density with centimeter-level accuracy. 
                        Mapping the breathing lungs of our planet.
                    </p>
                     <div className="flex items-center space-x-2 text-[#00FF88]">
                         <Zap size={20} />
                         <span className="uppercase tracking-widest font-bold text-sm">Lidar Mapping</span>
                    </div>
                </Section>

                {/* Scene 3: Forest */}
                <Section align="right">
                    <h2 className="text-4xl font-bold mb-4 text-white">Ground Truth</h2>
                    <p className="text-lg text-gray-200 mb-6">
                        Deep inside the forest, the <span className="text-[#00FF88] font-bold">BLK2GO</span> handheld scanner creates rapid mobile reality captures.
                        We digitize the trunk structure, biodiversity, and carbon biomass.
                    </p>
                     <div className="flex items-center space-x-2 text-[#00FF88]">
                         <Zap size={20} />
                         <span className="uppercase tracking-widest font-bold text-sm">Mobile Reality Capture</span>
                    </div>
                </Section>

                {/* Scene 4: Data */}
                <Section align="center">
                    <h2 className="text-5xl font-bold mb-6 text-white"><span className="text-[#00FF88]">Voxel</span> Transformation</h2>
                    <p className="text-xl text-gray-200 mb-8 max-w-lg mx-auto">
                        Raw scans morph into intelligent data. Our voxel grid represents a digital twin of the ecosystem, ready for sustainability analysis.
                    </p>
                    
                    {!report ? (
                        <button 
                            onClick={handleGenerateReport}
                            disabled={loading}
                            className="group relative px-8 py-4 bg-[#00FF88] text-black font-bold text-lg rounded-full overflow-hidden transition-transform hover:scale-105 active:scale-95"
                        >
                             {loading ? 'Analyzing...' : 'Analyze Forest Data with AI'}
                             <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        </button>
                    ) : (
                        <div className="mt-6 p-6 bg-[#00FF88]/10 border border-[#00FF88] rounded-lg text-left animate-fade-in">
                            <h4 className="text-[#00FF88] font-bold mb-2 flex items-center">
                                <Zap size={16} className="mr-2"/> AI Insight Generated
                            </h4>
                            <p className="text-white text-sm leading-relaxed">{report}</p>
                        </div>
                    )}
                </Section>

                 {/* Footer */}
                 <Section align="center" className="bg-gradient-to-t from-[#00FF88]/20 to-transparent">
                    <h2 className="text-3xl font-bold mb-8">Ready to revolutionize sustainability?</h2>
                    <div className="flex space-x-4">
                        <button className="flex items-center px-6 py-3 bg-white text-black font-bold rounded hover:bg-gray-200 transition">
                            <FileText className="mr-2" size={20} />
                            Read Whitepaper
                        </button>
                         <button className="flex items-center px-6 py-3 border-2 border-white text-white font-bold rounded hover:bg-white hover:text-black transition">
                            <Download className="mr-2" size={20} />
                            Download Report
                        </button>
                    </div>
                    <div className="mt-12 opacity-50">
                        <p className="text-sm">© 2025 R-evolution. Powered by Hexagon.</p>
                    </div>
                 </Section>
            </div>
        </Scroll>
    );
};