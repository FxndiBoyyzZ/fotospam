import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function TermosPage() {
  return (
    <main className="flex min-h-screen flex-col items-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-3xl">
        <Link href="/captura" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para a captura
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>Regulamento e Política de Privacidade</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none dark:prose-invert">
            <h2>Uso e Autorização de Imagem</h2>
            <p>
              Ao enviar, você autoriza o uso das imagens para fins de validação do desafio e divulgação de resultados.
            </p>
            
            <h2>Regras de Envio</h2>
            <p>
              As fotos devem ser capturadas exclusivamente através deste site, utilizando a câmera do seu dispositivo. Não são permitidas fotos da galeria ou com edições. O envio de conteúdo fraudulento, incluindo, mas não se limitando a, fotos editadas ou que não correspondam à pessoa, implicará na desclassificação imediata do desafio.
            </p>

            <h2>Dados Coletados</h2>
            <p>
              Para participar do desafio, coletamos os seguintes dados:
            </p>
            <ul>
              <li>Seu número de WhatsApp (para identificação).</li>
              <li>Três imagens (frente, lado e costas) capturadas pelo site.</li>
              <li>A data e hora local no momento da captura.</li>
              <li>Informações técnicas do seu dispositivo e navegador (User Agent).</li>
              <li>Um identificador de sessão anônimo (UID anônimo do Firebase).</li>
            </ul>

            <h2>Armazenamento e Segurança</h2>
            <p>
              Seus dados são armazenados de forma segura utilizando os serviços do Google Firebase. As imagens são guardadas no Firebase Storage e os registros de envio no Cloud Firestore. Implementamos regras de segurança para garantir que apenas administradores autorizados possam acessar os dados.
            </p>

            <h2>Retenção dos Dados</h2>
            <p>
              Os dados coletados (imagens e registros) serão mantidos por um período de até 180 dias após o envio. Após este período, serão permanentemente excluídos. Você pode solicitar a remoção dos seus dados antes deste prazo entrando em contato pelo e-mail do organizador do desafio.
            </p>

            <h2>Privacidade</h2>
            <p>
              Seus dados não são e não serão vendidos, compartilhados ou alugados a terceiros para fins comerciais. O uso é restrito à administração e validação do "Desafio 21 Dias".
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
