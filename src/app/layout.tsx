import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Academy Digital - Aprenda com os melhores",
  description: "Plataforma de cursos online. Aprenda novas habilidades com os melhores professores.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900`}
      >
        <Header />
        <main className="min-h-screen">
          {children}
        </main>
        <footer className="bg-gray-900 text-gray-400 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <h3 className="text-white text-lg font-bold mb-4">Academy Digital</h3>
                <p className="text-sm">A melhor plataforma de cursos online do Brasil. Aprenda novas habilidades com os melhores professores.</p>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">Explorar</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="/courses" className="hover:text-white transition">Todos os Cursos</a></li>
                  <li><a href="#" className="hover:text-white transition">Categorias</a></li>
                  <li><a href="#" className="hover:text-white transition">Instrutores</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">Suporte</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition">Central de Ajuda</a></li>
                  <li><a href="#" className="hover:text-white transition">Termos de Uso</a></li>
                  <li><a href="#" className="hover:text-white transition">Política de Privacidade</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">Ensine</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="/auth/register" className="hover:text-white transition">Seja um Instrutor</a></li>
                  <li><a href="#" className="hover:text-white transition">Como Funciona</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
              <p>&copy; 2026 Academy Digital. Todos os direitos reservados.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
