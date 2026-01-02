"use server";

import { z } from "zod";

const FormSchema = z.object({
  platform: z.enum(["youtube", "tiktok", "instagram", "facebook"]),
  url: z.string().url({ message: "Please enter a valid URL." }),
});

export type FormState = {
  status: "success" | "error" | "idle";
  message: string;
  downloadUrl?: string;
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

    if (platform !== 'youtube') {
      return {
        status: 'error',
        message: `Downloading from ${platform} is not supported yet.`,
      };
    }

    // Simulate network delay and processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // For this demonstration, we'll return a placeholder URL.
    const downloadUrl = "#"; // Replace with actual download link logic

    return {
      status: "success",
      message: `Video from ${platform} is ready for download.`,
      downloadUrl: downloadUrl,
    };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      message: "An unexpected error occurred. Please try again.",
    };
  }
}
