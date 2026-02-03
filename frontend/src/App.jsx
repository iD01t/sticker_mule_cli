import React, { useState, useRef, useEffect } from 'react';
import { Upload, Scissors, Printer, CheckCircle, Download, FileDown, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
    const [step, setStep] = useState('upload'); // upload, processing, preview, done
    const [image, setImage] = useState(null);
    const canvasRef = useRef(null);
    const [cutlineProgress, setCutlineProgress] = useState(0);

    const [bleedWidth, setBleedWidth] = useState(4);
    const [showMockup, setShowMockup] = useState(false);

    // Mock upload flow
    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setImage(ev.target.result);
                setStep('processing');
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        if (step === 'processing') {
            // Simulate Cutline Tracing Algorithm Animation
            let progress = 0;
            const interval = setInterval(() => {
                progress += 2;
                setCutlineProgress(progress);
                if (progress >= 100) {
                    clearInterval(interval);
                    setStep('preview');
                }
            }, 30);
            return () => clearInterval(interval);
        }
    }, [step]);

    // Canvas Drawing Effect with BleedWidth Dependency
    useEffect(() => {
        if ((step === 'processing' || step === 'preview') && canvasRef.current && image) {
            const cvs = canvasRef.current;
            const ctx = cvs.getContext('2d');
            const img = new Image();
            img.src = image;
            img.onload = () => {
                ctx.clearRect(0, 0, cvs.width, cvs.height);

                // Mockup Mode Background
                if (showMockup) {
                    // Draw a "Laptop" or surface background
                    ctx.fillStyle = '#e2e2e2';
                    ctx.fillRect(0, 0, cvs.width, cvs.height);
                    // Simulate a laptop lid texture
                    ctx.fillStyle = '#d4d4d4';
                    ctx.fillRect(50, 50, cvs.width - 100, cvs.height - 100);
                }

                // Draw Original
                // Center crop/fit logic simplified
                const scale = Math.min(cvs.width / img.width, cvs.height / img.height) * (showMockup ? 0.4 : 0.7); // Shrink for mockup
                const w = img.width * scale;
                const h = img.height * scale;
                const x = (cvs.width - w) / 2;
                const y = (cvs.height - h) / 2;

                if (!showMockup) {
                    ctx.globalAlpha = 0.5;
                    ctx.drawImage(img, x, y, w, h);
                    ctx.globalAlpha = 1.0;
                } else {
                    // In mockup code, we draw the "Sticker" with shadow
                    ctx.shadowColor = 'rgba(0,0,0,0.3)';
                    ctx.shadowBlur = 10;
                    ctx.drawImage(img, x, y, w, h);
                    ctx.shadowBlur = 0;
                    // Simulate "Placed" look
                }

                // Enhanced Cutline Drawing (Smoother)
                if (cutlineProgress > 0 && !showMockup) {
                    ctx.beginPath();
                    ctx.strokeStyle = '#00ffff';
                    ctx.lineWidth = bleedWidth; // DYNAMIC SLIDER VALUE
                    ctx.lineJoin = 'round';

                    // Animate the line dash for "marching ants" effect
                    const dashOffset = (Date.now() / 20) % 20;
                    ctx.setLineDash([8, 6]);
                    ctx.lineDashOffset = -dashOffset;

                    const padding = 20 + (bleedWidth * 2); // Expanding based on bleed
                    // Smooth easing
                    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
                    const factor = easeOut(cutlineProgress / 100);

                    const rx = x - (padding * factor);
                    const ry = y - (padding * factor);
                    const rw = w + (padding * 2 * factor);
                    const rh = h + (padding * 2 * factor);

                    // Draw rounded rect manually for canvas compatibility
                    const r = 10;
                    ctx.moveTo(rx + r, ry);
                    ctx.lineTo(rx + rw - r, ry);
                    ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
                    ctx.lineTo(rx + rw, ry + rh - r);
                    ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
                    ctx.lineTo(rx + r, ry + rh);
                    ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
                    ctx.lineTo(rx, ry + r);
                    ctx.quadraticCurveTo(rx, ry, rx + r, ry);

                    ctx.stroke();

                    // Subtle glow
                    if (factor > 0.8) {
                        ctx.shadowColor = '#00ffff';
                        ctx.shadowBlur = 20 * factor;
                        ctx.strokeStyle = `rgba(255, 255, 255, ${factor})`;
                        ctx.setLineDash([]);
                        ctx.stroke();
                        ctx.shadowBlur = 0;
                    }
                }
            };
        }
    }, [cutlineProgress, image, step, bleedWidth, showMockup]);

    const handleOrder = () => {
        window.open('https://www.stickermule.com/custom-stickers', '_blank');
    };

    return (
        <div className="flex h-screen items-center justify-center bg-[#4b2c20] relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

            <div className="w-[1000px] h-[700px] bg-[#3a2219] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-[#5d3a2e] relative z-10">

                {/* Header */}
                <div className="h-20 border-b border-[#5d3a2e] flex items-center justify-between px-8 bg-[#2d1a13]">
                    <div className="flex items-center gap-3 text-orange-100 font-bold text-xl tracking-tight">
                        <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center shadow-lg transform rotate-3">
                            <Scissors size={20} className="text-white" />
                        </div>
                        STICKER_MULE_CLI
                    </div>
                    <div className="flex gap-2">
                        <StepIndicator num={1} active={step === 'upload'} completed={step !== 'upload'} />
                        <div className="w-8 h-px bg-[#5d3a2e] my-auto"></div>
                        <StepIndicator num={2} active={step === 'processing'} completed={step === 'preview' || step === 'done'} />
                        <div className="w-8 h-px bg-[#5d3a2e] my-auto"></div>
                        <StepIndicator num={3} active={step === 'preview' || step === 'done'} completed={step === 'done'} />
                    </div>
                </div>

                {/* Main Stage */}
                <div className="flex-1 flex flex-col items-center justify-center p-8 relative">

                    <AnimatePresence mode="wait">
                        {step === 'upload' && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.1 }}
                                className="text-center"
                            >
                                <div className="group relative w-64 h-64 border-4 border-dashed border-[#6d4436] hover:border-orange-500 rounded-3xl flex flex-col items-center justify-center gap-4 transition-all cursor-pointer bg-[#2d1a13]/50 hover:bg-[#2d1a13]">
                                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleUpload} />
                                    <Upload size={48} className="text-[#8c5946] group-hover:text-orange-500 transition-colors" />
                                    <div className="text-[#8c5946] font-medium group-hover:text-orange-100">Drop Artwork Here</div>
                                </div>
                                <p className="mt-6 text-[#8c5946] text-sm">Supports PNG, JPG, SVG</p>
                            </motion.div>
                        )}

                        {(step === 'processing' || step === 'preview' || step === 'done') && (
                            <motion.div
                                className="w-full h-full flex flex-col items-center"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            >
                                <div className="relative mb-6 shadow-2xl shadow-orange-900/50 rounded-lg overflow-hidden border border-[#5d3a2e]">
                                    <canvas ref={canvasRef} width={600} height={400} className="bg-[#1f120d] block" />

                                    {step === 'processing' && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                                            <div className="text-center">
                                                <Scissors className="animate-spin mb-2 mx-auto text-cyan-400" size={32} />
                                                <div className="text-cyan-300 font-mono font-bold tracking-widest text-lg">TRACING... {cutlineProgress}%</div>
                                                <div className="text-xs text-cyan-500/80 mt-1">Marching Squares Algorithm Active</div>
                                            </div>
                                        </div>
                                    )}
                                </div>


                                {step === 'preview' && (
                                    <div className="flex flex-col gap-6 items-center w-full max-w-xl">

                                        {/* 1. CUTLINE OFFSET SLIDER */}
                                        <div className="w-full bg-[#2d1a13] p-4 rounded-xl border border-[#5d3a2e]">
                                            <div className="flex justify-between text-orange-200 text-xs font-bold uppercase tracking-wider mb-2">
                                                <span>Bleed Width</span>
                                                <span>{bleedWidth}mm</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="1" max="15"
                                                value={bleedWidth}
                                                onChange={(e) => setBleedWidth(parseInt(e.target.value))}
                                                className="w-full h-2 bg-[#1f120d] rounded-lg appearance-none cursor-pointer accent-orange-500"
                                            />
                                        </div>

                                        {/* 2. MOCKUP TOGGLE */}
                                        <button
                                            onClick={() => setShowMockup(!showMockup)}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border transition-all ${showMockup ? 'bg-orange-500/20 border-orange-500 text-orange-400' : 'border-[#5d3a2e] text-[#8c5946]'}`}
                                        >
                                            <Eye size={16} /> {showMockup ? 'Hide Mockup' : 'Show Laptop Mockup'}
                                        </button>

                                        <div className="flex gap-4">
                                            <button className="flex items-center gap-2 px-6 py-3 bg-[#e8e8e8] text-[#2d1a13] font-bold rounded hover:bg-white transition-colors">
                                                <Printer size={18} />
                                                Print Proof
                                            </button>
                                            <button onClick={() => setStep('done')} className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white font-bold rounded shadow-lg shadow-orange-900/50 hover:bg-orange-500 transition-colors transform hover:-translate-y-1">
                                                <CheckCircle size={18} />
                                                Confirm Cutline
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {step === 'done' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-green-500/10 border border-green-500/20 px-8 py-6 rounded-xl flex flex-col items-center gap-4"
                                    >
                                        <div className="text-center">
                                            <h3 className="text-green-400 font-bold text-xl">Export Ready</h3>
                                            <p className="text-green-500/60 text-sm">PDF/X-1a generated successfully.</p>
                                        </div>

                                        {/* 3. ORDER BUTTON */}
                                        <button
                                            onClick={handleOrder}
                                            className="mt-2 bg-orange-600 hover:bg-orange-500 text-white font-black uppercase text-sm px-6 py-3 rounded-lg shadow-xl shadow-orange-900/40 flex items-center gap-2"
                                        >
                                            Order Samples @ Sticker Mule
                                            <Download size={16} />
                                        </button>
                                    </motion.div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>

                </div>
            </div>
        </div >
    );
}

function StepIndicator({ num, active, completed }) {
    let baseClasses = "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ";
    if (completed) {
        baseClasses += "bg-orange-500 text-white shadow-glow-orange";
    } else if (active) {
        baseClasses += "bg-[#2d1a13] border-2 border-orange-500 text-orange-500";
    } else {
        baseClasses += "bg-[#1f120d] text-[#5d3a2e]";
    }

    return (
        <div className={baseClasses}>
            {completed ? <CheckCircle size={14} /> : num}
        </div>
    );
}

export default App;
