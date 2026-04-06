import { createClient } from "@/lib/supabase/server";
import { CourseCard } from "@/components/course-card";
import { SearchBar } from "@/components/search-bar";
import { BookOpen, Users, Award, TrendingUp, Code, Palette, BarChart3, Camera, Music, Globe, Cpu, Briefcase, Play, Shield, Clock, Star, CheckCircle, ArrowRight, Zap, Heart } from "lucide-react";
import Link from "next/link";

const CATEGORIES = [
  { name: "Programação", icon: Code, color: "bg-blue-100 text-blue-600" },
  { name: "Design", icon: Palette, color: "bg-pink-100 text-pink-600" },
  { name: "Marketing", icon: BarChart3, color: "bg-green-100 text-green-600" },
  { name: "Fotografia", icon: Camera, color: "bg-yellow-100 text-yellow-600" },
  { name: "Música", icon: Music, color: "bg-purple-100 text-purple-600" },
  { name: "Idiomas", icon: Globe, color: "bg-red-100 text-red-600" },
  { name: "Tecnologia", icon: Cpu, color: "bg-indigo-100 text-indigo-600" },
  { name: "Negócios", icon: Briefcase, color: "bg-orange-100 text-orange-600" },
];

export default async function HomePage() {
  const supabase = await createClient();

  const { data: courses } = await supabase
    .from("courses")
    .select("*, instructor:profiles!instructor_id(id, full_name, avatar_url)")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(8);

  const { count: totalCourses } = await supabase
    .from("courses")
    .select("*", { count: "exact", head: true })
    .eq("is_published", true);

  const { count: totalStudents } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "student");

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full mb-6">
                <TrendingUp className="h-4 w-4" />
                Mais de {totalCourses || 0}+ cursos disponíveis
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                Aprenda novas<br />
                <span className="text-yellow-300">habilidades</span> online
              </h1>
              <p className="text-lg text-violet-100 mb-8 max-w-lg">
                Milhares de cursos com os melhores professores. Comece sua jornada de aprendizado hoje e transforme sua carreira.
              </p>
              <div className="max-w-xl">
                <SearchBar large />
              </div>
              <div className="flex items-center gap-8 mt-8 text-white/80 text-sm">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  <span>{totalCourses || 0}+ Cursos</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <span>{totalStudents || 0}+ Alunos</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  <span>Certificados</span>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="relative">
                <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop"
                    alt="Estudantes aprendendo"
                    className="rounded-2xl shadow-2xl w-full"
                  />
                  <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-lg p-4 flex items-center gap-3">
                    <div className="bg-green-100 rounded-full p-2">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900">+95%</div>
                      <div className="text-xs text-gray-500">Satisfação</div>
                    </div>
                  </div>
                  <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-lg p-4 flex items-center gap-3">
                    <div className="bg-violet-100 rounded-full p-2">
                      <Users className="h-5 w-5 text-violet-600" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900">{totalStudents || 0}+</div>
                      <div className="text-xs text-gray-500">Alunos ativos</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Explore por Categorias</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Encontre o curso perfeito para você entre nossas diversas categorias</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/courses?category=${encodeURIComponent(cat.name)}`}
                className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:shadow-md transition group border border-gray-100 hover:border-violet-200"
              >
                <div className={`p-3 rounded-xl ${cat.color} group-hover:scale-110 transition-transform`}>
                  <cat.icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-medium text-gray-700 text-center">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Cursos em Destaque</h2>
              <p className="text-gray-600">Os cursos mais populares da plataforma</p>
            </div>
            <Link
              href="/courses"
              className="hidden sm:flex items-center gap-1 text-violet-600 font-semibold hover:text-violet-700 transition"
            >
              Ver todos →
            </Link>
          </div>

          {courses && courses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course as any} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Nenhum curso ainda</h3>
              <p className="text-gray-500 mb-6">Seja o primeiro a publicar um curso na plataforma!</p>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-lg hover:bg-violet-700 transition font-semibold"
              >
                Comece a Ensinar
              </Link>
            </div>
          )}

          <div className="sm:hidden text-center mt-8">
            <Link
              href="/courses"
              className="text-violet-600 font-semibold hover:text-violet-700 transition"
            >
              Ver todos os cursos →
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Como Funciona</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Comece a aprender em apenas 3 passos simples</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: CheckCircle,
                title: "Crie sua Conta",
                description: "Cadastre-se gratuitamente em menos de 1 minuto e acesse todo o catálogo de cursos.",
                color: "bg-violet-100 text-violet-600",
              },
              {
                step: "02",
                icon: Play,
                title: "Escolha seu Curso",
                description: "Navegue por categorias, veja avaliações e encontre o curso ideal para seus objetivos.",
                color: "bg-blue-100 text-blue-600",
              },
              {
                step: "03",
                icon: Award,
                title: "Aprenda e Conquiste",
                description: "Assista às aulas no seu ritmo, pratique com exercícios e receba seu certificado.",
                color: "bg-green-100 text-green-600",
              },
            ].map((item) => (
              <div key={item.step} className="relative text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
                  <span className="text-5xl font-black text-violet-100">{item.step}</span>
                </div>
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${item.color} mb-4`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 bg-violet-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-violet-700 transition shadow-lg shadow-violet-200"
            >
              Começar Agora — É Grátis
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits / Trust Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Por que escolher a <span className="text-violet-600">Academy Digital</span>?
              </h2>
              <div className="space-y-6">
                {[
                  {
                    icon: Play,
                    title: "Aulas em Vídeo HD",
                    description: "Conteúdo gravado em alta qualidade com os melhores instrutores do mercado.",
                  },
                  {
                    icon: Clock,
                    title: "Aprenda no Seu Ritmo",
                    description: "Acesso vitalício aos cursos. Assista quando e onde quiser, quantas vezes precisar.",
                  },
                  {
                    icon: Shield,
                    title: "Garantia de 7 Dias",
                    description: "Não gostou? Devolvemos 100% do valor sem burocracia nos primeiros 7 dias.",
                  },
                  {
                    icon: Award,
                    title: "Certificado de Conclusão",
                    description: "Receba um certificado reconhecido ao completar cada curso para turbinar seu currículo.",
                  },
                ].map((benefit) => (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
                      <benefit.icon className="h-6 w-6 text-violet-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">{benefit.title}</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden md:block">
              <div className="relative">
                <div className="bg-gradient-to-br from-violet-100 to-indigo-100 rounded-3xl p-8">
                  <img
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=450&fit=crop"
                    alt="Aprendizado online"
                    className="rounded-2xl shadow-lg w-full"
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-5 flex items-center gap-3">
                  <div className="bg-yellow-100 rounded-full p-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">4.9/5.0</div>
                    <div className="text-xs text-gray-500">Avaliação média</div>
                  </div>
                </div>
                <div className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-xl p-5 flex items-center gap-3">
                  <div className="bg-red-100 rounded-full p-2">
                    <Heart className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">98%</div>
                    <div className="text-xs text-gray-500">Recomendariam</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full mb-6">
            <Zap className="h-4 w-4" />
            Comece hoje mesmo — é gratuito
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Transforme sua carreira com<br />
            <span className="text-yellow-300">educação de qualidade</span>
          </h2>
          <p className="text-violet-100 text-lg mb-10 max-w-2xl mx-auto">
            Junte-se a milhares de alunos que já estão aprendendo novas habilidades. Crie sua conta gratuita ou comece a ensinar e ganhar dinheiro.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 bg-white text-violet-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition shadow-lg w-full sm:w-auto justify-center"
            >
              Criar Conta Grátis
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition w-full sm:w-auto justify-center"
            >
              <Play className="h-5 w-5" />
              Explorar Cursos
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 mt-10 text-white/70 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Sem cartão de crédito</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Cancele quando quiser</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Garantia de 7 dias</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
