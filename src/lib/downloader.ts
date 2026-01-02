
"use server";

import ytdl from "ytdl-core";

export type VideoDetails = {
  title: string;
  thumbnail: string;
  duration: string;
  url: string;
  formats?: ytdl.videoFormat[];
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
  try {
    if (platform === "youtube") {
      const info = await ytdl.getInfo(url);
      const videoDetails: VideoDetails = {
        title: info.videoDetails.title,
        thumbnail: info.videoDetails.thumbnails.pop()?.url || "",
        duration: formatDuration(parseInt(info.videoDetails.lengthSeconds, 10)),
        url: info.videoDetails.video_url,
        formats: info.formats,
      };
      return videoDetails;
    } else {
       throw new Error("This platform is not supported at the moment.");
    }
  } catch (error) {
    console.error(error);
    throw new Error("Could not fetch video details. Please check the URL.");
  }
}
