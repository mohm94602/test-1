// src/app/actions.ts
"use server";

import { z } from "zod";
import { getVideoDetails, type VideoDetails } from "@/lib/downloader";

const FormSchema = z.object({
  platform: z.enum(["youtube", "tiktok", "instagram", "facebook"]),
  url: z.string().url({ message: "Please enter a valid URL." }),
});

export type FormState = {
  status: "success" | "error" | "idle";
  message: string;
  videoDetails?: VideoDetails;
};

export async function downloadVideo(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const validatedFields = FormSchema.safeParse({
      platform: formData.get("platform"),
      url: formData.get("url"),
    });

    if (!validatedFields.success) {
      return {
        status: "error",
        message:
          validatedFields.error.flatten().fieldErrors.url?.[0] ||
          "Invalid input.",
      };
    }

    const { platform, url } = validatedFields.data;

    const videoDetails = await getVideoDetails(url, platform);

    return {
      status: "success",
      message: "Video details fetched successfully.",
      videoDetails,
    };
    
  } catch (error: any) {
    console.error(error);
    return {
      status: "error",
      message: error.message || "An unexpected error occurred. Please try again.",
    };
  }
}