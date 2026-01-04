
import React, { useRef, useEffect, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';

interface CameraFeedProps {
  onCapture: (imageData: string) => void;
  isActive: boolean;
}

const CameraFeed: React.FC<CameraFeedProps> = ({ onCapture, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (isActive) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(s => {
          setStream(s);
          if (videoRef.current) videoRef.current.srcObject = s;
        })
        .catch(err => console.error("Camera access denied", err));
    } else {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
        setStream(null);
      }
    }
    return () => stream?.getTracks().forEach(t => t.stop());
  }, [isActive]);

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const data = canvasRef.current.toDataURL('image/jpeg');
        onCapture(data);
      }
    }
  };

  useEffect(() => {
    (window as any).captureCameraFrame = captureFrame;
  }, [stream]);

  return (
    <div className="relative group w-full aspect-video bg-slate-200 dark:bg-slate-800 rounded-lg overflow-hidden border-2 border-slate-300 dark:border-slate-800">
      {!isActive ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
          <CameraOff size={48} className="mb-2" />
          <p className="text-xs font-medium uppercase">Sensor Disabled</p>
        </div>
      ) : (
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover grayscale opacity-80"
        />
      )}
      <canvas ref={canvasRef} className="hidden" />
      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 text-[10px] text-white rounded backdrop-blur-sm border border-white/10">
        AI VISION: {isActive ? 'FEEDING' : 'OFFLINE'}
      </div>
    </div>
  );
};

export default CameraFeed;
