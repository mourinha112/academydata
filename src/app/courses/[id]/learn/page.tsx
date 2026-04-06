import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { VideoPlayer } from "@/components/video-player";

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const { id } = await params;
  const { lesson: lessonId } = await searchParams;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: course } = await supabase
    .from("courses")
    .select("*, instructor:profiles!instructor_id(id, full_name)")
    .eq("id", id)
    .single();

  if (!course) notFound();

  const isOwner = user.id === course.instructor_id;

  // Check purchase (skip if free or owner)
  if (!isOwner && course.price > 0) {
    const { data: purchase } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", id)
      .eq("status", "completed")
      .single();

    if (!purchase) redirect(`/courses/${id}`);
  }

  const { data: modules } = await supabase
    .from("modules")
    .select("*, lessons(*)")
    .eq("course_id", id)
    .order("order_index", { ascending: true });

  modules?.forEach((mod) => {
    if (mod.lessons) {
      mod.lessons.sort((a: any, b: any) => a.order_index - b.order_index);
    }
  });

  // Find current lesson
  let currentLesson: any = null;
  if (lessonId) {
    for (const mod of modules || []) {
      const found = mod.lessons?.find((l: any) => l.id === lessonId);
      if (found) {
        currentLesson = found;
        break;
      }
    }
  }

  // Default to first lesson
  if (!currentLesson && modules && modules.length > 0 && modules[0].lessons?.length > 0) {
    currentLesson = modules[0].lessons[0];
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="grid lg:grid-cols-4">
        {/* Video Area */}
        <div className="lg:col-span-3">
          <VideoPlayer
            courseId={id}
            currentLesson={currentLesson}
            courseTitle={course.title}
          />
        </div>

        {/* Sidebar - Module List */}
        <div className="lg:col-span-1 bg-gray-800 border-l border-gray-700 overflow-y-auto max-h-screen">
          <div className="p-4 border-b border-gray-700">
            <h2 className="text-white font-bold text-lg truncate">{course.title}</h2>
            <p className="text-gray-400 text-sm mt-1">
              {modules?.reduce((acc, m) => acc + (m.lessons?.length || 0), 0)} aulas
            </p>
          </div>

          <div className="divide-y divide-gray-700">
            {modules?.map((mod, modIndex) => (
              <div key={mod.id}>
                <div className="px-4 py-3 bg-gray-750">
                  <h3 className="text-gray-300 font-semibold text-sm">
                    Módulo {modIndex + 1}: {mod.title}
                  </h3>
                </div>
                <div>
                  {mod.lessons?.map((lesson: any, lessonIndex: number) => (
                    <a
                      key={lesson.id}
                      href={`/courses/${id}/learn?lesson=${lesson.id}`}
                      className={`flex items-center gap-3 px-4 py-3 text-sm transition hover:bg-gray-700 ${
                        currentLesson?.id === lesson.id
                          ? "bg-violet-900/30 text-violet-300 border-l-2 border-violet-500"
                          : "text-gray-400"
                      }`}
                    >
                      <span className="text-xs font-mono opacity-50">
                        {modIndex + 1}.{lessonIndex + 1}
                      </span>
                      <span className="flex-1 truncate">{lesson.title}</span>
                      {lesson.duration_minutes && (
                        <span className="text-xs opacity-50">{lesson.duration_minutes}min</span>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
