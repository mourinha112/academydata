"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Save, Plus, Trash2, GripVertical, Eye, EyeOff,
  ChevronDown, ChevronUp, Play, Video, CheckCircle
} from "lucide-react";

const CATEGORIES = [
  "Programação", "Design", "Marketing", "Fotografia",
  "Música", "Idiomas", "Tecnologia", "Negócios",
];

interface Lesson {
  id?: string;
  title: string;
  description: string;
  video_url: string;
  duration_minutes: number | null;
  order_index: number;
  is_free: boolean;
  isNew?: boolean;
}

interface Module {
  id?: string;
  title: string;
  description: string;
  order_index: number;
  lessons: Lesson[];
  isNew?: boolean;
  expanded?: boolean;
}

export default function EditCoursePage() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Course fields
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Programação");
  const [level, setLevel] = useState("beginner");
  const [price, setPrice] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isPublished, setIsPublished] = useState(false);

  // Modules
  const [modules, setModules] = useState<Module[]>([]);

  useEffect(() => {
    loadCourse();
  }, []);

  const loadCourse = async () => {
    const { data: course } = await supabase
      .from("courses")
      .select("*")
      .eq("id", id)
      .single();

    if (!course) {
      router.push("/instructor/dashboard");
      return;
    }

    setTitle(course.title);
    setShortDescription(course.short_description || "");
    setDescription(course.description || "");
    setCategory(course.category);
    setLevel(course.level);
    setPrice(String(course.price));
    setThumbnailUrl(course.thumbnail_url || "");
    setIsPublished(course.is_published);

    const { data: mods } = await supabase
      .from("modules")
      .select("*, lessons(*)")
      .eq("course_id", id)
      .order("order_index", { ascending: true });

    if (mods) {
      setModules(
        mods.map((m) => ({
          ...m,
          description: m.description || "",
          expanded: true,
          lessons: (m.lessons || [])
            .sort((a: any, b: any) => a.order_index - b.order_index)
            .map((l: any) => ({
              ...l,
              description: l.description || "",
              video_url: l.video_url || "",
            })),
        }))
      );
    }

    setLoading(false);
  };

  const handleSaveCourse = async () => {
    setSaving(true);

    // Update course
    await supabase
      .from("courses")
      .update({
        title,
        short_description: shortDescription,
        description,
        category,
        level,
        price: parseFloat(price) || 0,
        thumbnail_url: thumbnailUrl || null,
        is_published: isPublished,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    // Save modules and lessons
    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];

      if (mod.isNew) {
        const { data: newMod } = await supabase
          .from("modules")
          .insert({
            course_id: id as string,
            title: mod.title,
            description: mod.description || null,
            order_index: i,
          })
          .select()
          .single();

        if (newMod) {
          mod.id = newMod.id;
          mod.isNew = false;
        }
      } else if (mod.id) {
        await supabase
          .from("modules")
          .update({
            title: mod.title,
            description: mod.description || null,
            order_index: i,
          })
          .eq("id", mod.id);
      }

      // Save lessons
      for (let j = 0; j < mod.lessons.length; j++) {
        const lesson = mod.lessons[j];

        if (lesson.isNew) {
          const { data: newLesson } = await supabase
            .from("lessons")
            .insert({
              module_id: mod.id as string,
              title: lesson.title,
              description: lesson.description || null,
              video_url: lesson.video_url || null,
              duration_minutes: lesson.duration_minutes,
              order_index: j,
              is_free: lesson.is_free,
            })
            .select()
            .single();

          if (newLesson) {
            lesson.id = newLesson.id;
            lesson.isNew = false;
          }
        } else if (lesson.id) {
          await supabase
            .from("lessons")
            .update({
              title: lesson.title,
              description: lesson.description || null,
              video_url: lesson.video_url || null,
              duration_minutes: lesson.duration_minutes,
              order_index: j,
              is_free: lesson.is_free,
            })
            .eq("id", lesson.id);
        }
      }
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setSaving(false);
  };

  const addModule = () => {
    setModules([
      ...modules,
      {
        title: `Módulo ${modules.length + 1}`,
        description: "",
        order_index: modules.length,
        lessons: [],
        isNew: true,
        expanded: true,
      },
    ]);
  };

  const removeModule = async (index: number) => {
    const mod = modules[index];
    if (mod.id) {
      await supabase.from("modules").delete().eq("id", mod.id);
    }
    setModules(modules.filter((_, i) => i !== index));
  };

  const addLesson = (moduleIndex: number) => {
    const updated = [...modules];
    updated[moduleIndex].lessons.push({
      title: `Aula ${updated[moduleIndex].lessons.length + 1}`,
      description: "",
      video_url: "",
      duration_minutes: null,
      order_index: updated[moduleIndex].lessons.length,
      is_free: false,
      isNew: true,
    });
    setModules(updated);
  };

  const removeLesson = async (moduleIndex: number, lessonIndex: number) => {
    const lesson = modules[moduleIndex].lessons[lessonIndex];
    if (lesson.id) {
      await supabase.from("lessons").delete().eq("id", lesson.id);
    }
    const updated = [...modules];
    updated[moduleIndex].lessons.splice(lessonIndex, 1);
    setModules(updated);
  };

  const updateModule = (index: number, field: string, value: any) => {
    const updated = [...modules];
    (updated[index] as any)[field] = value;
    setModules(updated);
  };

  const updateLesson = (moduleIndex: number, lessonIndex: number, field: string, value: any) => {
    const updated = [...modules];
    (updated[moduleIndex].lessons[lessonIndex] as any)[field] = value;
    setModules(updated);
  };

  const toggleExpand = (index: number) => {
    const updated = [...modules];
    updated[index].expanded = !updated[index].expanded;
    setModules(updated);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-violet-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/instructor/dashboard" className="flex items-center gap-1 text-gray-600 hover:text-violet-600 transition">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPublished(!isPublished)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${
                isPublished
                  ? "bg-green-100 text-green-700 hover:bg-green-200"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {isPublished ? "Publicado" : "Rascunho"}
            </button>
            <button
              onClick={handleSaveCourse}
              disabled={saving}
              className="flex items-center gap-2 bg-violet-600 text-white px-5 py-2 rounded-lg hover:bg-violet-700 transition font-semibold disabled:opacity-50"
            >
              {saved ? (
                <><CheckCircle className="h-4 w-4" /> Salvo!</>
              ) : (
                <><Save className="h-4 w-4" /> {saving ? "Salvando..." : "Salvar Tudo"}</>
              )}
            </button>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Editar Curso</h1>

        {/* Course Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Informações do Curso</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição Curta</label>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                maxLength={200}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição Completa</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition resize-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nível</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                >
                  <option value="beginner">Iniciante</option>
                  <option value="intermediate">Intermediário</option>
                  <option value="advanced">Avançado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail URL</label>
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modules & Lessons */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Módulos & Aulas</h2>
          <button
            onClick={addModule}
            className="flex items-center gap-1.5 text-violet-600 font-semibold text-sm hover:text-violet-700 transition"
          >
            <Plus className="h-4 w-4" />
            Adicionar Módulo
          </button>
        </div>

        <div className="space-y-4">
          {modules.map((mod, modIndex) => (
            <div key={mod.id || `new-${modIndex}`} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Module Header */}
              <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-200">
                <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
                <button onClick={() => toggleExpand(modIndex)} className="text-gray-400 hover:text-gray-600">
                  {mod.expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                <input
                  type="text"
                  value={mod.title}
                  onChange={(e) => updateModule(modIndex, "title", e.target.value)}
                  className="flex-1 font-semibold bg-transparent border-none outline-none text-gray-900"
                  placeholder="Nome do módulo"
                />
                <span className="text-xs text-gray-400">{mod.lessons.length} aulas</span>
                <button
                  onClick={() => removeModule(modIndex)}
                  className="text-gray-400 hover:text-red-500 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Module Content */}
              {mod.expanded && (
                <div className="p-5">
                  <input
                    type="text"
                    value={mod.description}
                    onChange={(e) => updateModule(modIndex, "description", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm mb-4 outline-none focus:ring-2 focus:ring-violet-500"
                    placeholder="Descrição do módulo (opcional)"
                  />

                  {/* Lessons */}
                  <div className="space-y-3">
                    {mod.lessons.map((lesson, lessonIndex) => (
                      <div
                        key={lesson.id || `new-${lessonIndex}`}
                        className="border border-gray-200 rounded-xl p-4"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <Video className="h-4 w-4 text-violet-500" />
                          <input
                            type="text"
                            value={lesson.title}
                            onChange={(e) => updateLesson(modIndex, lessonIndex, "title", e.target.value)}
                            className="flex-1 font-medium bg-transparent border-none outline-none text-sm text-gray-900"
                            placeholder="Nome da aula"
                          />
                          <label className="flex items-center gap-1.5 text-xs">
                            <input
                              type="checkbox"
                              checked={lesson.is_free}
                              onChange={(e) => updateLesson(modIndex, lessonIndex, "is_free", e.target.checked)}
                              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                            />
                            <span className="text-gray-500">Grátis</span>
                          </label>
                          <button
                            onClick={() => removeLesson(modIndex, lessonIndex)}
                            className="text-gray-400 hover:text-red-500 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <input
                              type="url"
                              value={lesson.video_url}
                              onChange={(e) => updateLesson(modIndex, lessonIndex, "video_url", e.target.value)}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500"
                              placeholder="URL do vídeo (YouTube, Vimeo ou MP4)"
                            />
                          </div>
                          <input
                            type="number"
                            value={lesson.duration_minutes || ""}
                            onChange={(e) => updateLesson(modIndex, lessonIndex, "duration_minutes", parseInt(e.target.value) || null)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500"
                            placeholder="Duração (min)"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => addLesson(modIndex)}
                    className="flex items-center gap-1.5 text-sm text-violet-600 font-medium mt-3 hover:text-violet-700 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar Aula
                  </button>
                </div>
              )}
            </div>
          ))}

          {modules.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
              <Video className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">Nenhum módulo ainda. Comece adicionando o primeiro!</p>
              <button
                onClick={addModule}
                className="inline-flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-lg hover:bg-violet-700 transition font-semibold text-sm"
              >
                <Plus className="h-4 w-4" />
                Adicionar Primeiro Módulo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
