import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import './App.css';

const FRAME_COUNT = 232;

const TextBeat = ({ progress, start, end, title, subtitle, cta }) => {
  // Opacity: [0, 1, 1, 0] at [start, start+0.1, end-0.1, end]
  const opacity = useTransform(
    progress,
    [start, start + 0.1, end - 0.1, end],
    [0, 1, 1, 0]
  );
  
  // Y-axis motion: 20px -> 0px -> 0px -> -20px
  const y = useTransform(
    progress,
    [start, start + 0.1, end - 0.1, end],
    [20, 0, 0, -20]
  );

  return (
    <motion.div
      style={{ opacity, y }}
      className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center z-10 px-4"
    >
      <h2 className="text-7xl md:text-9xl font-bold tracking-tight text-white/90 drop-shadow-2xl">
        {title}
      </h2>
      <p className="mt-6 text-xl md:text-3xl text-white/60 font-light max-w-2xl drop-shadow-md">
        {subtitle}
      </p>
      {cta && (
        <button className="mt-12 px-10 py-4 rounded-full bg-[#FF3B3B] hover:bg-[#FF5555] text-white text-lg font-medium transition-all duration-300 pointer-events-auto tracking-wide shadow-[0_0_30px_rgba(255,59,59,0.2)] hover:shadow-[0_0_50px_rgba(255,59,59,0.5)] transform hover:scale-105 active:scale-95">
          {cta}
        </button>
      )}
    </motion.div>
  );
};

export default function App() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [images, setImages] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  // Scroll configuration
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Mandatory Preloading Logic
  useEffect(() => {
    let isMounted = true;
    
    const preloadImages = async () => {
      let loadedCount = 0;
      
      const loadPromises = Array.from({ length: FRAME_COUNT }, (_, i) => {
        return new Promise((resolve) => {
          const num = String(i + 1).padStart(3, '0');
          const img = new window.Image();
          img.src = `/frames/ezgif-frame-${num}.jpg`; // Accessing ezgif extracted frames
          
          const handleCompletion = () => {
            loadedCount++;
            if (isMounted) {
              setLoadProgress((loadedCount / FRAME_COUNT) * 100);
            }
            resolve(img); // Resolve even if error occurs to avoid blocking execution
          };

          img.onload = handleCompletion;
          img.onerror = handleCompletion;
        });
      });

      const results = await Promise.all(loadPromises);
      if (isMounted) {
        setImages(results);
        // Add a slight delay to let the luxurious loader disappear smoothly
        setTimeout(() => setLoaded(true), 500);
      }
    };

    preloadImages();

    return () => {
      isMounted = false;
    };
  }, []);

  const frameIndex = useTransform(smoothProgress, [0, 1], [0, FRAME_COUNT - 1]);

  useEffect(() => {
    if (!loaded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderCanvas = (index) => {
      const img = images[index];
      // Black background is ensured if image is missing/broken
      if (!img || !img.complete || img.naturalWidth === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Aspect ratio maintain ("contain" logic)
      const hRatio = canvas.width / img.width;
      const vRatio = canvas.height / img.height;
      const ratio = Math.min(hRatio, vRatio);

      const centerShiftX = (canvas.width - img.width * ratio) / 2;
      const centerShiftY = (canvas.height - img.height * ratio) / 2;

      ctx.drawImage(
        img,
        0,
        0,
        img.width,
        img.height,
        centerShiftX,
        centerShiftY,
        img.width * ratio,
        img.height * ratio
      );
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderCanvas(Math.floor(frameIndex.get()));
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // Trigger once to size correctly

    const unsubscribe = frameIndex.on("change", (latestVal) => {
      requestAnimationFrame(() => {
        renderCanvas(Math.floor(latestVal));
      });
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      unsubscribe();
      // Safe canvas clearance
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [loaded, images, frameIndex]);

  // Indicator fading out early in scroll
  const indicatorOpacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);

  if (!loaded) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#050505] z-[100] w-full h-full">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="text-[#2ECC71] mb-8 tracking-[0.25em] font-sans text-xs font-medium"
        >
          PREPARING EXPERIENCE
        </motion.div>
        <div className="w-64 h-[1px] bg-white/10 relative overflow-hidden rounded-full">
          <motion.div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#2ECC71] to-[#FF3B3B]"
            style={{ width: `${loadProgress}%` }}
          />
        </div>
        <p className="text-white/40 text-[10px] mt-4 font-mono tracking-widest uppercase">
          {Math.floor(loadProgress)}%
        </p>
      </div>
    );
  }

  return (
    <main className="bg-[#050505] min-h-screen selection:bg-[#FF3B3B] selection:text-white">
      <div ref={containerRef} className="relative w-full bg-[#050505]" style={{ height: "400vh" }}>
        <div className="sticky top-0 w-full h-screen overflow-hidden">
          {/* Cinematic Scrollytelling Canvas */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

          {/* Optional Polish: Grain Texture Overlay */}
          <div 
            className="absolute inset-0 z-[1] opacity-[0.03] pointer-events-none mix-blend-screen" 
            style={{ 
              backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
              backgroundSize: "200px 200px" 
            }}
          />

          {/* Scroll To Explore Indicator */}
          <motion.div
            style={{ opacity: indicatorOpacity }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-20"
          >
            <span className="text-white/40 text-[11px] tracking-[0.2em] uppercase mb-4 font-medium">Scroll to Explore</span>
            <motion.div
              animate={{ y: [0, 10, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-[1px] h-16 bg-gradient-to-b from-white/60 to-transparent"
            />
          </motion.div>

          {/* Cinematic Story Beats */}
          {/* Beat A — 0–20% */}
          <TextBeat 
            progress={smoothProgress} 
            start={0} 
            end={0.2} 
            title="PURE" 
            subtitle="Nature. Simplified." 
          />

          {/* Beat B — 25–45% */}
          <TextBeat 
            progress={smoothProgress} 
            start={0.25} 
            end={0.45} 
            title="FRESHNESS" 
            subtitle="Engineered by nature, perfected by design." 
          />

          {/* Beat C — 50–70% */}
          <TextBeat 
            progress={smoothProgress} 
            start={0.5} 
            end={0.7} 
            title="REVEAL" 
            subtitle="Every layer tells a story." 
          />

          {/* Beat D — 75–95% */}
          <TextBeat 
            progress={smoothProgress} 
            start={0.75} 
            end={0.95} 
            title="WATERMELON" 
            subtitle="Not just a fruit. A moment." 
            cta="Diwakar Nagar"
          />
        </div>
      </div>
    </main>
  );
}
