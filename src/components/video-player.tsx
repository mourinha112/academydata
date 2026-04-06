"use client";

import { Play, MonitorPlay } from "lucide-react";

interface VideoPlayerProps {
  courseId: string;
  currentLesson: any;
  courseTitle: string;
}

export function VideoPlayer({ courseId, currentLesson, courseTitle }: VideoPlayerProps) {
  if (!currentLesson) {
    return (
      <div className="flex items-center justify-center h-[60vh] bg-gray-900">
        <div className="text-center">
          <MonitorPlay className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl text-gray-400">Nenhuma aula disponível</h2>
          <p className="text-gray-500 text-sm mt-2">O conteúdo será adicionado em breve</p>
        </div>
      </div>
    );
  }

  const videoUrl = currentLesson.video_url;

  // Check if it's a YouTube URL
  const youtubeMatch = videoUrl?.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );

  // Check if it's a Vimeo URL
  const vimeoMatch = videoUrl?.match(/vimeo\.com\/(\d+)/);

  return (
    <div>
      <div className="relative bg-black aspect-video">
        {youtubeMatch ? (
          <iframe
            src={`https://www.youtube.com/embed/${youtubeMatch[1]}?rel=0`}
            className="w-full h-full"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : vimeoMatch ? (
          <iframe
            src={`https://player.vimeo.com/video/${vimeoMatch[1]}`}
            className="w-full h-full"
            allowFullScreen
          />
        ) : videoUrl ? (
          <video
            src={videoUrl}
            controls
            className="w-full h-full"
            controlsList="nodownload"
          >
            Seu navegador não suporta vídeo.
          </video>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Play className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Vídeo não disponível</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-gray-900 border-b border-gray-800">
        <h1 className="text-xl font-bold text-white mb-2">{currentLesson.title}</h1>
        {currentLesson.description && (
          <p className="text-gray-400 text-sm">{currentLesson.description}</p>
        )}
      </div>
    </div>
  );
}
