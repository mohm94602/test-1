// src/components/video-downloader-form.tsx
"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { downloadVideo, FormState } from "../app/actions";
import { Loader2, Youtube, Instagram, Facebook } from "lucide-react";
import { TikTokIcon } from "./icons";
import Image from "next/image";

const platforms = [
  { name: "YouTube", icon: Youtube, color: "bg-red-500", hoverColor: "hover:bg-red-600" },
  { name: "TikTok", icon: TikTokIcon, color: "bg-black", hoverColor: "hover:bg-gray-800" },
  { name: "Instagram", icon: Instagram, color: "bg-pink-500", hoverColor: "hover:bg-pink-600" },
  { name: "Facebook", icon: Facebook, color: "bg-blue-600", hoverColor: "hover:bg-blue-700" },
];

const initialState: FormState = {
  status: "idle",
  message: "",
};


function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-semibold p-3 rounded-lg w-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-transform transform hover:scale-105" disabled={disabled || pending}>
       {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Fetching...
        </>
      ) : (
        "Fetch Video"
      )}
    </button>
  );
}


export default function VideoDownloaderForm() {
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [state, formAction] = useFormState(downloadVideo, initialState);

  const handlePlatformClick = (platformName: string) => {
    setSelectedPlatform(platformName);
    setUrl(''); // Reset URL when platform changes
  };

  return (
    <div className="p-4 max-w-2xl mx-auto mt-8">

      {/* Platform Buttons */}
      <div className="flex gap-4 mb-6 justify-center">
        {platforms.map((p) => (
          <button
            key={p.name}
            className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors ${
              selectedPlatform === p.name ? `${p.color} text-white` : "bg-gray-100 hover:bg-gray-200"
            }`}
            onClick={() => handlePlatformClick(p.name)}
          >
            <p.icon className="w-5 h-5" />
            <span>{p.name}</span>
          </button>
        ))}
      </div>

      {/* URL Input */}
      {selectedPlatform && (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="platform" value={selectedPlatform.toLowerCase()} />
          <input
            type="text"
            name="url"
            placeholder={`Enter ${selectedPlatform} URL`}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="border p-3 rounded-lg text-center"
          />
          <SubmitButton disabled={!url} />
        </form>
      )}

       {state.status === "error" && (
        <p className="text-red-500 mt-4 text-center">{state.message}</p>
      )}

      {/* Video Details */}
      {state.status === 'success' && state.videoDetails && (
        <div className="mt-8 border p-4 rounded-lg bg-white shadow-md">
          <div className="relative w-full aspect-video mb-4">
            <Image 
              src={state.videoDetails.thumbnail} 
              alt="Thumbnail" 
              layout="fill"
              objectFit="cover"
              className="rounded-lg"
            />
          </div>
          <h2 className="font-bold text-lg mb-2">{state.videoDetails.title}</h2>
          <p className="text-gray-600 mb-4">Duration: {state.videoDetails.duration}</p>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {state.videoDetails.formats.map((opt: any, i: number) => (
              <a
                key={i}
                href={opt.url}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-semibold px-3 py-2 rounded-lg inline-block text-center transition-transform transform hover:scale-105"
              >
                Download {opt.quality}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
