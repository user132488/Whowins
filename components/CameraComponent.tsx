
import React, { useRef, useState, useEffect } from 'react';
import { RefreshIcon, CameraIcon, XCircleIcon } from './Icons';

interface CameraProps {
  onCapture: (image: string) => void;
  onCancel: () => void;
}

const CameraComponent: React.FC<CameraProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("לא ניתן לגשת למצלמה. אנא בדקו את ההרשאות.");
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg');
        onCapture(imageData);
      }
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center p-8 bg-red-50 rounded-2xl text-red-600 text-center">
        <p className="font-bold mb-4">{error}</p>
        <button onClick={onCancel} className="underline uppercase font-black text-xs">חזור</button>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-square overflow-hidden rounded-[2.5rem] bg-black shadow-2xl border-4 border-slate-200">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-8">
        <button
          onClick={onCancel}
          className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors"
        >
          <XCircleIcon className="w-8 h-8" />
        </button>
        
        <button
          onClick={captureImage}
          className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-all border-[6px] border-indigo-500"
        >
          <div className="w-14 h-14 rounded-full border-2 border-slate-100 bg-white"></div>
        </button>
        
        <button
          onClick={startCamera}
          className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors"
        >
          <RefreshIcon className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default CameraComponent;
