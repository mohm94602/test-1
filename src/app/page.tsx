
import { VideoDownloaderForm } from "@/components/video-downloader-form";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 bg-gradient-to-b from-background to-white dark:from-background dark:to-slate-950">
      <div className="w-full max-w-2xl text-center">
        <VideoDownloaderForm />
      </div>
    </main>
  );
}
