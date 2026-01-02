
"use server";

import ytdl from "ytdl-core";
// import youtubedl from "yt-dlp-exec";

// Define a type for the video formats that yt-dlp-exec returns.
// This might need adjustment based on the actual structure of the library's output.
type YtDlpFormat = {
  format_id: string;
  url: string;
  ext: string;
  acodec: string;
  vcodec: string;
  quality?: number;
  format_note?: string;
  height?: number;
};

// Define a union type for formats from both libraries
type VideoFormat = ytdl.videoFormat | YtDlpFormat;

export type VideoDetails = {
  title: string;
  thumbnail: string;
  duration: string;
  url: string;
  formats?: VideoFormat[];
};

function formatDuration(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [h, m, s]
    .map((v) => (v < 10 ? "0" + v : v))
    .filter((v, i) => v !== "00" || i > 0)
    .join(":") || "00:00";
}

export async function getVideoDetails(
  platform: string,
  url: string
): Promise<VideoDetails> {
  console.log(`Fetching details for ${platform} URL: ${url}`);

  if (!url || !url.startsWith("http")) {
    throw new Error("Please enter a valid URL.");
  }
  
  // The 'yt-dlp-exec' package is causing installation issues.
  // For now, we only support YouTube until the issue is resolved.
  // The code for other platforms is kept here for future reference.

  try {
    if (platform === "youtube") {
      const info = await ytdl.getInfo(url);
      return {
        title: info.videoDetails.title,
        thumbnail: info.videoDetails.thumbnails.pop()?.url || "",
        duration: formatDuration(parseInt(info.videoDetails.lengthSeconds, 10)),
        url: info.videoDetails.video_url,
        formats: info.formats,
      };
    } else {
       throw new Error("This platform is not supported at the moment due to package installation issues.");
    }
    /*
    else if (["tiktok", "instagram", "facebook"].includes(platform)) {
      const info = await youtubedl(url, {
        dumpSingleJson: true,
        noWarnings: true,
        noCallHome: true,
        noCheckCertificate: true,
      });

      // Type assertion to let TypeScript know about the structure
      const videoInfo = info as any;

      return {
        title: videoInfo.title,
        thumbnail: videoInfo.thumbnail,
        duration: formatDuration(videoInfo.duration),
        url: videoInfo.webpage_url,
        formats: videoInfo.formats.map((f: YtDlpFormat) => ({
          // Map the yt-dlp format to a common structure
          qualityLabel: f.format_note || `${f.height}p` || 'Unknown',
          container: f.ext,
          hasVideo: f.vcodec !== 'none',
          hasAudio: f.acodec !== 'none',
          url: f.url,
          ...f
        }))
      };
    }
    */
  } catch (error) {
    console.error(error);
    throw new Error("Could not fetch video details. Please check the URL and ensure the platform is supported.");
  }
}
