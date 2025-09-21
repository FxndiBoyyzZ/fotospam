"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/hooks/use-app";
import { useToast } from "@/hooks/use-toast";
import CameraView from "@/components/camera-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Upload, Camera as CameraIcon, AlertTriangle } from "lucide-react";
import Image from "next/image";
import { submitChallenge } from "@/lib/firebase-actions";

type CaptureStep = "front" | "side" | "back";

const steps: CaptureStep[] = ["front", "side", "back"];
const stepLabels: Record<CaptureStep, string> = {
  front: "Frente",
  side: "Lado",
  costas: "Costas",
};

export default function CapturePage() {
  const router = useRouter();
  const { participant } = useApp();
  const { toast } = useToast();

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [photos, setPhotos] = useState<Record<CaptureStep, string | null>>({
    front: null,
    side: null,
    back: null,
  });
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    if (!participant) {
      toast({
        variant: "destructive",
        title: "Sessão inválida",
        description: "Por favor, inicie o processo novamente.",
      });
      router.replace("/");
    }
  }, [participant, router, toast]);

  const handlePhotoCaptured = useCallback((dataUri: string) => {
    const currentStep = steps[currentStepIndex];
    setPhotos((prev) => ({ ...prev, [currentStep]: dataUri }));
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  }, [currentStepIndex]);

  const handleRetake = (step: CaptureStep) => {
    const stepIndex = steps.indexOf(step);
    setPhotos(prev => ({ ...prev, [step]: null }));
    setCurrentStepIndex(stepIndex);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participant || !photos.front || !photos.side || !photos.back) {
        toast({ variant: "destructive", title: "Erro", description: "Faltam informações para o envio." });
        return;
    }
    
    setIsSubmitting(true);

    try {
        await submitChallenge({
            frontPhotoDataUri: photos.front,
            sidePhotoDataUri: photos.side,
            backPhotoDataUri: photos.back,
            whatsAppNumber: participant.phone,
            uid: participant.uid,
            userAgent: navigator.userAgent,
        });

        toast({ title: "Sucesso!", description: "Suas fotos foram enviadas." });
        router.push("/sucesso");
    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Não foi possível enviar",
            description: error.message || "Ocorreu um erro inesperado. Tente novamente.",
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  const currentStep = steps[currentStepIndex];
  const allPhotosTaken = photos.front && photos.side && photos.back;
  const isFormReady = allPhotosTaken && termsAccepted && !isSubmitting;
  
  if (!participant) return null;

  if (cameraError) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
            <Alert variant="destructive" className="max-w-md">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Erro de Câmera</AlertTitle>
              <AlertDescription>{cameraError}</AlertDescription>
            </Alert>
        </div>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-2 sm:p-4">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-center text-xl sm:text-2xl text-primary">
            {allPhotosTaken 
              ? "Revise suas fotos" 
              : `Etapa ${currentStepIndex + 1}/3 – ${stepLabels[currentStep]}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!allPhotosTaken ? (
            <div>
              <p className="text-center text-muted-foreground mb-4">
                {currentStepIndex === 0 && "Posicione-se para a foto de FRENTE."}
                {currentStepIndex === 1 && "Agora tire a foto de LADO."}
                {currentStepIndex === 2 && "Para finalizar, tire a foto de COSTAS."}
              </p>
              <CameraView
                onPhotoCaptured={handlePhotoCaptured}
                angle={stepLabels[currentStep]}
                onError={setCameraError}
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {steps.map((step) => (
                  <div key={step} className="relative aspect-[3/4] group">
                    {photos[step] && (
                      <>
                        <Image
                          src={photos[step]!}
                          alt={`Foto de ${stepLabels[step]}`}
                          width={300}
                          height={400}
                          className="rounded-md object-cover w-full h-full"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                          <Button variant="secondary" size="sm" onClick={() => handleRetake(step)}>
                            Refazer
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-start space-x-3 rounded-md border p-4">
                <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(checked) => setTermsAccepted(checked as boolean)} />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="terms" className="cursor-pointer">
                    Li e aceito o <Link href="/termos" target="_blank" className="underline text-primary">regulamento e o uso das imagens</Link>.
                  </Label>
                </div>
              </div>

              <Button type="submit" className="w-full text-lg py-6" disabled={!isFormReady}>
                {isSubmitting ? (
                  "Enviando..."
                ) : (
                  <>
                    <Upload className="mr-2 h-5 w-5" />
                    Enviar 3 fotos agora
                  </>
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
