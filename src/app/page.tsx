import { Video } from 'lucide-react';
import { VideoDownloaderForm } from "@/components/video-downloader-form";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 bg-gradient-to-b from-background to-white dark:from-background dark:to-slate-950">
      <div className="w-full max-w-2xl text-center">
        <div className="inline-flex items-center justify-center p-3 mb-4 bg-primary/10 rounded-xl">
            <Video className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-slate-800 dark:text-white">
          Video Downloader
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Download videos from YouTube, TikTok, Instagram, and Facebook
        </p>
        <VideoDownloaderForm />
      </div>
    </main>
  );
}