import { Video, Youtube } from "lucide-react";
import VideoDownloaderForm from "@/components/video-downloader-form";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 bg-gray-50">
      <div className="w-full max-w-2xl text-center">
        <div className="flex justify-center items-center mb-4">
          <Video className="w-12 h-12 text-rose-500" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-gray-800">
          Video Downloader
        </h1>
        <p className="mt-2 text-lg text-gray-600">
          Paste a link to a video and start downloading
        </p>
        <VideoDownloaderForm />
      </div>
    </main>
  );
}
