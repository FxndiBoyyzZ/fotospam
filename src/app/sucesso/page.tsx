"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, LogOut, Camera } from "lucide-react";
import { getAuth, signOut } from "firebase/auth";
import { useApp } from "@/hooks/use-app";
import { app } from "@/lib/firebase";

export default function SucessoPage() {
  const router = useRouter();
  const { setParticipant } = useApp();

  const handleCaptureAgain = () => {
    // The participant data is kept for the new session
    router.push("/captura");
  };

  const handleExit = async () => {
    try {
      const auth = getAuth(app);
      await signOut(auth);
      setParticipant(null); // Clear participant data from context/localStorage
      router.push("/");
    } catch (error) {
      console.error("Sign out failed:", error);
      // Even if sign-out fails, clear local state and redirect
      setParticipant(null);
      router.push("/");
    }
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
              <Camera className="mr-2 h-4 w-4" />
              Capturar novamente
            </Button>
            <Button onClick={handleExit} className="w-full">
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
