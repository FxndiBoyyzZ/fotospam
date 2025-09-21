"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, RefreshCw, Home } from "lucide-react";
import { useApp } from "@/hooks/use-app";

export default function SucessoPage() {
  const router = useRouter();
  const { setParticipant } = useApp();

  const handleCaptureAgain = () => {
    // The participant data is kept for the new session
    router.push("/captura");
  };

  const handleStartOver = () => {
    setParticipant(null); // Clear participant data from context/localStorage
    router.push("/");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl text-center">
          <CardHeader>
            <div className="mx-auto bg-green-500 text-white rounded-full p-3 w-fit mb-4">
              <CheckCircle className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl font-bold text-primary">Enviado com sucesso!</CardTitle>
            <CardDescription>Recebemos suas fotos. Obrigado pela participação!</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleCaptureAgain} className="w-full" variant="secondary">
              <RefreshCw className="mr-2 h-4 w-4" />
              Capturar novamente
            </Button>
            <Button onClick={handleStartOver} className="w-full">
              <Home className="mr-2 h-4 w-4" />
              Início
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
