// src/lib/downloader.ts
import ytdl from 'ytdl-core';
import ytDlp from 'yt-dlp-exec';

export type VideoDetails = {
  title: string;
  duration: string;
  thumbnail: string;
  formats: { quality: string; url: string }[];
};

export async function getVideoDetails(url: string, platform: string): Promise<VideoDetails> {
  console.log(`Fetching details for ${platform} URL: ${url}`);
  
  if (!url) {
    throw new Error("URL is required.");
  }

  if (platform === 'youtube') {
    const info = await ytdl.getInfo(url);
    const duration = info.videoDetails.lengthSeconds;
    const minutes = Math.floor(parseInt(duration) / 60);
    const seconds = parseInt(duration) % 60;

    return {
      title: info.videoDetails.title,
      duration: `${minutes}:${seconds.toString().padStart(2, '0')}`,
      thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url,
      formats: info.formats
        .filter(f => f.hasVideo && f.hasAudio)
        .map(f => ({
          quality: f.qualityLabel,
          url: f.url,
        }))
        .filter((f, i, self) => i === self.findIndex(t => t.quality === f.quality)) // unique quality
    };
  }

  // Fallback to yt-dlp for other platforms
  const metadata = await ytDlp(url, {
    dumpSingleJson: true,
    noWarnings: true,
    noCallHome: true,
    noCheckCertificate: true,
    preferFreeFormats: true,
    youtubeSkipDashManifest: true,
  });

  const duration = metadata.duration;
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  return {
    title: metadata.title,
    duration: `${minutes}:${seconds.toString().padStart(2, '0')}`,
    thumbnail: metadata.thumbnail,
    formats: metadata.formats
      .filter((f: any) => f.url && f.format_note)
      .map((f: any) => ({
        quality: f.format_note,
        url: f.url,
      }))
       .filter((f: any, i: number, self: any[]) => i === self.findIndex(t => t.quality === f.quality)) // unique quality
  };
}
