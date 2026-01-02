import { VideoDownloaderForm } from "@/components/video-downloader-form";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">
          VideoVault
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Easily download videos from your favorite platforms.
        </p>
        <VideoDownloaderForm />
      </div>
    </main>
  );
}
