
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';

interface CameraViewProps {
  onCapture: (imageData: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: facingMode,
          width: { ideal: 1080 },
          height: { ideal: 1080 }
        },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsReady(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("カメラへのアクセスを許可してください。");
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [startCamera]);

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Horizontal flip for 'user' camera
        if (facingMode === 'user') {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onCapture(dataUrl);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center overflow-hidden">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
      />
      
      <canvas ref={canvasRef} className="hidden" />

      {/* UI Overlay */}
      <div className="absolute inset-0 flex flex-col justify-between p-6 pointer-events-none">
        <div className="flex justify-between items-start pointer-events-auto">
          <button 
            onClick={onCancel}
            className="p-3 bg-black/40 backdrop-blur-md rounded-full text-white border border-white/20"
          >
            <X size={24} />
          </button>
          <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-bold tracking-widest border border-white/20">
            FUJI SWAP MODE
          </div>
        </div>

        {/* Framing Guide */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-64 h-80 border-2 border-white/30 rounded-3xl relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white rounded-br-xl" />
          </div>
        </div>

        <div className="flex justify-around items-center w-full pointer-events-auto pb-8">
          <button 
            onClick={toggleCamera}
            className="p-4 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 active:scale-95 transition-transform"
          >
            <RefreshCw size={28} />
          </button>
          
          <button 
            onClick={capture}
            disabled={!isReady}
            className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform disabled:opacity-50"
          >
            <div className="w-16 h-16 border-2 border-black rounded-full flex items-center justify-center">
              <Camera size={32} className="text-black" />
            </div>
          </button>

          <div className="w-14" /> {/* Spacer */}
        </div>
      </div>
    </div>
  );
};

export default CameraView;
