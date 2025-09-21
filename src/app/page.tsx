"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getAuth, signInAnonymously } from "firebase/auth";
import { useApp } from "@/hooks/use-app";
import { app } from "@/lib/firebase";

const FormSchema = z.object({
  phone: z.string().regex(/^\d{10,11}$/, "Insira um WhatsApp válido (somente números com DDD)."),
});

export default function Home() {
  const router = useRouter();
  const { toast } = useToast();
  const { setParticipant } = useApp();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      phone: "",
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    try {
      const auth = getAuth(app);
      const userCredential = await signInAnonymously(auth);
      const uid = userCredential.user.uid;
      
      setParticipant({ phone: data.phone, uid });
      
      toast({
        title: "Bem-vindo(a)!",
        description: "Agora você pode iniciar a captura das fotos.",
      });

      router.push("/captura");
    } catch (error: any) {
      console.error("Anonymous sign-in failed:", error);
      let description = "Não foi possível iniciar a sessão. Tente novamente.";
      if (error.code === 'auth/operation-not-allowed' || error.code === 'auth/configuration-not-found') {
        description = "A autenticação anônima não está ativada. Por favor, ative-a no seu painel do Firebase em (Authentication > Sign-in method).";
      }
      toast({
        variant: "destructive",
        title: "Erro de Autenticação",
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary text-primary-foreground rounded-full p-3 w-fit mb-4">
              <Camera className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl font-bold text-primary">Captura de Fotos – Desafio 21 Dias</CardTitle>
            <CardDescription>Tire agora 3 fotos (Frente, Lado e Costas) usando a câmera do seu celular.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>WhatsApp (com DDD) cadastrado</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: 11987654321" 
                          type="tel"
                          autoComplete="tel"
                          {...field} 
                          className="text-base"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full text-lg py-6" disabled={isLoading}>
                  {isLoading ? (
                    "Entrando..."
                  ) : (
                    <>
                      <LogIn className="mr-2 h-5 w-5" />
                      Entrar e abrir câmera
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
