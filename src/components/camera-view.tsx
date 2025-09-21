"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, SwitchCamera, Grid, Framer, Timer } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

interface CameraViewProps {
  onPhotoCaptured: (dataUri: string) => void;
  angle: string;
  onError: (message: string) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onPhotoCaptured, angle, onError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [showGrid, setShowGrid] = useState(false);
  const [mirror, setMirror] = useState(false);
  const [timer, setTimer] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const { toast } = useToast();

  const startCamera = useCallback(async (mode: "user" | "environment") => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 960 },
          aspectRatio: 3 / 4,
        },
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      onError("");
    } catch (err) {
      console.error("Camera error:", err);
      onError("Para continuar, ative a câmera nas permissões do navegador e recarregue a página.");
    }
  }, [stream, onError]);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  const handleCapture = useCallback(() => {
    if (timer > 0) {
      let count = timer;
      setCountdown(count);
      const interval = setInterval(() => {
        count--;
        setCountdown(count);
        if (count === 0) {
          clearInterval(interval);
          takePicture();
        }
      }, 1000);
    } else {
      takePicture();
    }
  }, [timer]);

  const takePicture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const aspectRatio = 3 / 4;
    canvas.width = 900;
    canvas.height = 1200;

    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;
    const videoAR = videoWidth / videoHeight;
    
    let sWidth, sHeight, sx, sy;

    if (videoAR > aspectRatio) {
        sHeight = videoHeight;
        sWidth = videoHeight * aspectRatio;
        sx = (videoWidth - sWidth) / 2;
        sy = 0;
    } else {
        sWidth = videoWidth;
        sHeight = videoWidth / aspectRatio;
        sx = 0;
        sy = (videoHeight - sHeight) / 2;
    }


    if (mirror && facingMode === 'user') {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }

    context.drawImage(video, sx, sy, sWidth, sHeight, 0, 0, canvas.width, canvas.height);

    // Reset transform if mirrored
    if (mirror && facingMode === 'user') {
        context.setTransform(1, 0, 0, 1, 0, 0);
    }

    // Add overlay
    const now = new Date();
    const dateTime = now.toLocaleString("pt-BR", {
      dateStyle: "short",
      timeStyle: "medium",
    });
    const overlayText = `Desafio 21 Dias • ${angle} • ${dateTime}`;
    context.fillStyle = "rgba(0, 0, 0, 0.6)";
    context.fillRect(0, canvas.height - 40, canvas.width, 40);
    context.fillStyle = "white";
    context.font = "18px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText(overlayText, canvas.width / 2, canvas.height - 15);

    onPhotoCaptured(canvas.toDataURL("image/png"));
  };
  
  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  return (
    <div className="relative w-full aspect-[3/4] bg-black rounded-lg overflow-hidden flex items-center justify-center">
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover ${mirror && facingMode === 'user' ? "transform -scale-x-100" : ""}`}
        />
      ) : (
        <div className="text-white flex flex-col items-center">
            <CameraOff className="w-16 h-16 mb-4" />
            <p>Câmera indisponível</p>
        </div>
      )}

      {showGrid && (
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
          <div className="border-r border-b border-white/30"></div>
          <div className="border-r border-b border-white/30"></div>
          <div className="border-b border-white/30"></div>
          <div className="border-r border-b border-white/30"></div>
          <div className="border-r border-b border-white/30"></div>
          <div className="border-b border-white/30"></div>
          <div className="border-r border-white/30"></div>
          <div className="border-r border-white/30"></div>
        </div>
      )}

      {countdown > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <p className="text-white text-9xl font-bold">{countdown}</p>
        </div>
      )}
      
      <canvas ref={canvasRef} className="hidden" />

      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
        <div className="flex gap-2">
            <Button size="icon" variant="secondary" onClick={toggleFacingMode}><SwitchCamera /></Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="secondary"><Timer /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuRadioGroup value={timer.toString()} onValueChange={(val) => setTimer(parseInt(val))}>
                        <DropdownMenuRadioItem value="0">Sem timer</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="3">3s</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="5">5s</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="10">10s</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
        
        <Button size="icon" className="w-16 h-16 rounded-full" onClick={handleCapture} disabled={!stream || countdown > 0}>
            <Camera className="w-8 h-8"/>
        </Button>
        
        <div className="flex gap-2">
            <Button size="icon" variant={showGrid ? "default" : "secondary"} onClick={() => setShowGrid(!showGrid)}><Grid /></Button>
            <Button size="icon" variant={mirror ? "default" : "secondary"} onClick={() => setMirror(!mirror)}><Framer /></Button>
        </div>
      </div>
    </div>
  );
};

export default CameraView;
