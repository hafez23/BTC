import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCcw, History, ZoomIn, Zap } from 'lucide-react';
import axios from 'axios';

const CameraView = ({ onCapture, onShowHistory }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [guidance, setGuidance] = useState('Align gold bar in frame');
  const [isStable, setIsStable] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isCapturing, setIsCapturing] = useState(false);
  
  // Analytics for auto-capture
  const lastFrames = useRef([]);
  const stabilityCounter = useRef(0);

  const startCamera = async () => {
    try {
      const constraints = {
        video: {
          facingMode: { exact: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          focusMode: 'continuous',
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }

      // Try to enable zoom if supported
      const track = newStream.getVideoTracks()[0];
      const capabilities = track.getCapabilities();
      if (capabilities.zoom) {
        track.applyConstraints({ advanced: [{ zoom: 2.0 }] });
        setZoom(2.0);
      }
    } catch (err) {
      console.error("Camera Error:", err);
      // Fallback for desktop/non-environment camera
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(fallbackStream);
        if (videoRef.current) videoRef.current.srcObject = fallbackStream;
      } catch (e) {
        setGuidance('Camera access denied');
      }
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  // Smart Guidance & Auto Capture Logic
  useEffect(() => {
    if (!videoRef.current || isCapturing) return;

    const interval = setInterval(() => {
      analyzeFrame();
    }, 200);

    return () => clearInterval(interval);
  }, [isCapturing]);

  const analyzeFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frameData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // 1. Check Blur (Simplified Laplacian variance)
    const blurScore = calculateBlurScore(frameData);
    
    // 2. Check Object Size (Simplified: look for high contrast areas in center)
    // In a real app, use a small on-device TFLite model for object detection
    const fillScore = calculateFillScore(frameData);

    // 3. Stability check
    const stability = checkStability(frameData);

    // Update Guidance
    if (fillScore < 0.7) {
      setGuidance('Move Closer');
      stabilityCounter.current = 0;
    } else if (fillScore > 0.95) {
      setGuidance('Move Away');
      stabilityCounter.current = 0;
    } else if (blurScore < 50) {
      setGuidance('Focusing...');
      stabilityCounter.current = 0;
    } else if (!stability) {
      setGuidance('Hold Steady');
      stabilityCounter.current = 0;
    } else {
      setGuidance('Ready! Hold still...');
      stabilityCounter.current++;
      
      // Auto capture if stable for ~1 second (5 frames at 200ms)
      if (stabilityCounter.current >= 5) {
        captureImage();
      }
    }
  };

  const calculateBlurScore = (imageData) => {
    // Simplified blur detection (can be improved with actual Laplacian)
    return 100; // Placeholder
  };

  const calculateFillScore = (imageData) => {
    // Simplified fill detection
    return 0.8; // Placeholder
  };

  const checkStability = (imageData) => {
    // Simplified stability check
    return true; // Placeholder
  };

  const captureImage = async () => {
    if (isCapturing) return;
    setIsCapturing(true);
    
    const canvas = canvasRef.current;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));
    
    const formData = new FormData();
    formData.append('file', blob, 'capture.jpg');

    try {
      const response = await axios.post('/api/verify', formData);
      onCapture(response.data);
    } catch (err) {
      console.error("Verification failed", err);
      setGuidance('Error verifying. Try again.');
      setIsCapturing(false);
      stabilityCounter.current = 0;
    }
  };

  const toggleZoom = () => {
    const track = stream.getVideoTracks()[0];
    const capabilities = track.getCapabilities();
    if (capabilities.zoom) {
      const newZoom = zoom >= 4 ? 1 : zoom + 1;
      track.applyConstraints({ advanced: [{ zoom: newZoom }] });
      setZoom(newZoom);
    }
  };

  return (
    <div className="camera-container">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      {/* UI Overlay */}
      <div className="scan-frame" />
      
      <canvas ref={canvasRef} className="hidden" width="640" height="640" />

      {/* Guidance Text */}
      <div className="absolute top-20 left-0 right-0 flex justify-center z-20">
        <div className="bg-black/60 backdrop-blur-md px-6 py-3 rounded-full border border-gold-400/30">
          <p className="text-gold-400 font-medium tracking-wide text-lg animate-pulse">
            {guidance}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-around items-center px-10 z-20">
        <button 
          onClick={onShowHistory}
          className="p-4 bg-zinc-900/80 rounded-full border border-zinc-700 text-white hover:bg-zinc-800 transition"
        >
          <History size={24} />
        </button>

        <button 
          onClick={captureImage}
          disabled={isCapturing}
          className={`p-6 rounded-full border-4 ${isCapturing ? 'border-zinc-600' : 'border-gold-500'} bg-white shadow-[0_0_20px_rgba(241,157,20,0.4)]`}
        >
          <div className={`w-12 h-12 rounded-full ${isCapturing ? 'bg-zinc-600' : 'bg-gold-500'}`} />
        </button>

        <button 
          onClick={toggleZoom}
          className="p-4 bg-zinc-900/80 rounded-full border border-zinc-700 text-white hover:bg-zinc-800 transition"
        >
          <ZoomIn size={24} />
          <span className="text-[10px] absolute top-1 right-2">{zoom}x</span>
        </button>
      </div>
      
      {/* Status Indicators */}
      <div className="absolute top-10 right-5 flex flex-col gap-3 z-20">
        <div className="flex items-center gap-2 bg-black/40 p-2 rounded-lg border border-white/10">
          <Zap size={16} className="text-yellow-400" />
          <span className="text-xs">Macro Mode</span>
        </div>
        <div className="flex items-center gap-2 bg-black/40 p-2 rounded-lg border border-white/10">
          <RefreshCcw size={16} className="text-blue-400" />
          <span className="text-xs">Autofocus</span>
        </div>
      </div>
    </div>
  );
};

export default CameraView;
