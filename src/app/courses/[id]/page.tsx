import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Star, Users, Clock, BookOpen, Play, Lock, CheckCircle2, ShieldCheck } from "lucide-react";
import { BuyButton } from "@/components/buy-button";

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop",
  "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=450&fit=crop",
];

const levelLabels: Record<string, string> = {
  beginner: "Iniciante",
  intermediate: "Intermediário",
  advanced: "Avançado",
};

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: course } = await supabase
    .from("courses")
    .select("*, instructor:profiles!instructor_id(id, full_name, avatar_url, bio)")
    .eq("id", id)
    .single();

  if (!course) notFound();

  const { data: modules } = await supabase
    .from("modules")
    .select("*, lessons(*)")
    .eq("course_id", id)
    .order("order_index", { ascending: true });

  // Sort lessons within modules
  modules?.forEach((mod) => {
    if (mod.lessons) {
      mod.lessons.sort((a: any, b: any) => a.order_index - b.order_index);
    }
  });

  const { data: reviews } = await supabase
    .from("reviews")
    .select("*, profile:profiles!user_id(full_name, avatar_url)")
    .eq("course_id", id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: { user } } = await supabase.auth.getUser();

  let hasPurchased = false;
  if (user) {
    const { data: purchase } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", id)
      .eq("status", "completed")
      .single();
    hasPurchased = !!purchase;
  }

  const isOwner = user?.id === course.instructor_id;
  const totalLessons = modules?.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0) || 0;
  const totalDuration = modules?.reduce(
    (acc, mod) =>
      acc + (mod.lessons?.reduce((a: number, l: any) => a + (l.duration_minutes || 0), 0) || 0),
    0
  ) || 0;
  const avgRating = reviews?.length
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const imageUrl = course.thumbnail_url || PLACEHOLDER_IMAGES[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 bg-violet-600/20 text-violet-300 text-sm px-3 py-1 rounded-full mb-4">
                {course.category} • {levelLabels[course.level] || course.level}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{course.title}</h1>
              <p className="text-gray-300 text-lg mb-6">{course.short_description}</p>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-6">
                {avgRating && (
                  <span className="flex items-center gap-1 text-yellow-400">
                    <Star className="h-4 w-4 fill-yellow-400" />
                    {avgRating} ({reviews?.length} avaliações)
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {totalLessons} aulas
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {totalDuration > 60
                    ? `${Math.floor(totalDuration / 60)}h ${totalDuration % 60}min`
                    : `${totalDuration}min`}
                </span>
              </div>

              {course.instructor && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold">
                    {(course.instructor as any).full_name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <div>
                    <p className="text-white font-medium">{(course.instructor as any).full_name}</p>
                    <p className="text-gray-400 text-sm">Instrutor</p>
                  </div>
                </div>
              )}
            </div>

            {/* Price Card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden sticky top-24">
                <img src={imageUrl} alt={course.title} className="w-full h-48 object-cover" />
                <div className="p-6">
                  <div className="text-3xl font-bold text-gray-900 mb-4">
                    {course.price === 0 ? "Grátis" : `R$ ${Number(course.price).toFixed(2)}`}
                  </div>

                  {isOwner ? (
                    <a
                      href={`/instructor/courses/${course.id}`}
                      className="block w-full text-center bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 transition font-semibold"
                    >
                      Editar Curso
                    </a>
                  ) : hasPurchased || course.price === 0 ? (
                    <a
                      href={`/courses/${course.id}/learn`}
                      className="block w-full text-center bg-violet-600 text-white py-3 rounded-lg hover:bg-violet-700 transition font-semibold"
                    >
                      Assistir Agora
                    </a>
                  ) : (
                    <BuyButton courseId={course.id} price={Number(course.price)} />
                  )}

                  <div className="mt-6 space-y-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Acesso vitalício
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      {totalLessons} aulas em vídeo
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-green-500" />
                      Garantia de 7 dias
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-10">
            {/* Description */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Sobre o Curso</h2>
              <div className="prose prose-gray max-w-none">
                <p className="text-gray-600 whitespace-pre-line">{course.description}</p>
              </div>
            </section>

            {/* Modules / Curriculum */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Conteúdo do Curso</h2>
              <div className="space-y-3">
                {modules && modules.length > 0 ? (
                  modules.map((mod, modIndex) => (
                    <div key={mod.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                      <div className="px-5 py-4 bg-gray-50 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900">
                          Módulo {modIndex + 1}: {mod.title}
                        </h3>
                        {mod.description && (
                          <p className="text-sm text-gray-500 mt-1">{mod.description}</p>
                        )}
                      </div>
                      <div className="divide-y divide-gray-100">
                        {mod.lessons?.map((lesson: any, lessonIndex: number) => (
                          <div
                            key={lesson.id}
                            className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition"
                          >
                            <div className="flex items-center gap-3">
                              {hasPurchased || isOwner || lesson.is_free ? (
                                <Play className="h-4 w-4 text-violet-600" />
                              ) : (
                                <Lock className="h-4 w-4 text-gray-400" />
                              )}
                              <span className="text-sm text-gray-700">
                                {modIndex + 1}.{lessonIndex + 1} - {lesson.title}
                              </span>
                              {lesson.is_free && (
                                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                  Grátis
                                </span>
                              )}
                            </div>
                            {lesson.duration_minutes && (
                              <span className="text-xs text-gray-400">{lesson.duration_minutes}min</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-white rounded-xl border border-gray-200">
                    <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">Conteúdo em breve</p>
                  </div>
                )}
              </div>
            </section>

            {/* Reviews */}
            {reviews && reviews.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Avaliações</h2>
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-white rounded-xl border border-gray-200 p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-sm font-bold">
                          {(review.profile as any)?.full_name?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{(review.profile as any)?.full_name}</p>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
