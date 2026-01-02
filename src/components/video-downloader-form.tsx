
"use client";

import * as React from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Download, Youtube, Instagram, Video, Link as LinkIcon, ArrowLeft } from "lucide-react";
import Image from 'next/image';

import { downloadVideo, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { TikTokIcon, FacebookIcon } from "./icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import type { VideoDetails } from "@/lib/downloader";


const platforms = [
  { id: "youtube", name: "YouTube", icon: Youtube, color: "hover:bg-red-600/10 text-red-600", selectedColor: "bg-red-600 text-white", enabled: true},
  { id: "tiktok", name: "TikTok", icon: TikTokIcon, color: "hover:bg-black/10 text-black dark:text-white dark:hover:bg-white/10", selectedColor: "bg-black text-white", enabled: false},
  { id: "instagram", name: "Instagram", icon: Instagram, color: "hover:bg-pink-500/10 text-pink-500", selectedColor: "bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white", enabled: false},
  { id: "facebook", name: "Facebook", icon: FacebookIcon, color: "hover:bg-blue-600/10 text-blue-600", selectedColor: "bg-blue-600 text-white", enabled: false},
] as const;

type PlatformId = (typeof platforms)[number]["id"];

const FormSchema = z.object({
  platform: z.enum(["youtube", "tiktok", "instagram", "facebook"]),
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const initialState: FormState = {
  status: "idle",
  message: "",
};

function SubmitButton({ selectedPlatform }: { selectedPlatform: PlatformId | null }) {
  const { pending } = useFormStatus();

  if (!selectedPlatform) return null;

  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full text-lg py-6 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold"
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Fetching...
        </>
      ) : (
        <>
          <LinkIcon className="mr-2 h-5 w-5" />
          Fetch Video
        </>
      )}
    </Button>
  );
}

export function VideoDownloaderForm() {
  // useFormState returns the current state and an action to update it.
  const [state, formAction] = useFormState(downloadVideo, initialState);
  const { toast } = useToast();
  const [selectedPlatform, setSelectedPlatform] = React.useState<PlatformId | null>(null);
  const [selectedFormatUrl, setSelectedFormatUrl] = React.useState<string | undefined>(undefined);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      platform: "youtube",
      url: "",
    },
  });

  const handlePlatformSelect = (platformId: PlatformId) => {
    const platform = platforms.find(p => p.id === platformId);
    if (platform?.enabled) {
      setSelectedPlatform(platformId);
      form.setValue("platform", platformId);
      form.reset({ platform: platformId, url: "" });
    }
  };
  
  const resetForm = () => {
    setSelectedPlatform(null);
    form.reset({ platform: "youtube", url: "" });
     // Manually create a new initial state object and pass it to the form action
     // This is a way to reset the form state managed by useFormState
    const newInitialState: FormState = { status: "idle", message: "" };
    (formAction as any)(newInitialState); // Casting to any to bypass strict typing for this one-off action
    setSelectedFormatUrl(undefined);
  }

  React.useEffect(() => {
    if (state.status === "error" && state.message) {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.message,
      });
    }
    if (state.status === "success" && state.videoDetails?.formats) {
        // Find the best quality format that has both video and audio
        const bestFormat = 
            state.videoDetails.formats.find(f => f.hasVideo && f.hasAudio) || 
            state.videoDetails.formats.find(f => f.qualityLabel) || 
            state.videoDetails.formats[0];
        
        if(bestFormat) {
          setSelectedFormatUrl(bestFormat.url);
        }
    }
  }, [state, toast]);

  return (
    <Card className="mt-8 w-full shadow-xl border-none rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <CardContent className="p-6">
        {selectedPlatform && (
          <Button variant="ghost" size="sm" onClick={resetForm} className="absolute top-4 left-4 text-muted-foreground z-10">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        )}
        <div className="flex flex-col items-center justify-center pt-8">
            <div className="inline-flex items-center justify-center p-3 mb-4 bg-primary/10 rounded-xl">
                <Video className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold font-headline text-slate-800 dark:text-white">
              Video Downloader
            </h1>
            <p className="mt-2 text-base text-muted-foreground">
              Easily download videos from your favorite platforms
            </p>
        </div>


        {!selectedPlatform && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-8">
            {platforms.map((platform) => {
              const Icon = platform.icon;
              return (
                <button
                  key={platform.id}
                  type="button"
                  onClick={() => handlePlatformSelect(platform.id)}
                  disabled={!platform.enabled}
                  className={cn(
                    "flex items-center justify-center gap-3 py-4 px-4 rounded-lg font-semibold transition-all duration-200 border-2",
                    "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900",
                    !platform.enabled && "opacity-50 cursor-not-allowed",
                    platform.enabled && `focus:ring-2 focus:ring-primary/50 ${platform.color}`,
                    platform.enabled && "hover:border-primary/50 hover:bg-primary/5 dark:hover:bg-primary/10",
                  )}
                >
                  <Icon className="w-7 h-7" />
                  <span className="text-lg">{platform.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {selectedPlatform && !state.videoDetails && (
          <Form {...form}>
            <form action={formAction} className="space-y-6 pt-8">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder={`Paste ${platforms.find(p=>p.id === selectedPlatform)?.name} video URL here...`}
                        className="text-base py-6 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:ring-primary/50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <input type="hidden" {...form.register("platform")} value={selectedPlatform} />

              <SubmitButton selectedPlatform={selectedPlatform} />
            </form>
          </Form>
        )}

        {state.status === "success" && state.videoDetails && (
          <div className="pt-8 space-y-6">
            <Card className="overflow-hidden">
              <div className="relative w-full aspect-video">
                <Image
                  src={state.videoDetails.thumbnail}
                  alt={state.videoDetails.title}
                  layout="fill"
                  objectFit="cover"
                />
              </div>
              <CardContent className="p-4 bg-slate-50 dark:bg-slate-800">
                <h3 className="font-bold text-lg truncate">{state.videoDetails.title}</h3>
                <p className="text-sm text-muted-foreground">Duration: {state.videoDetails.duration}</p>
              </CardContent>
            </Card>

            <div>
              <h4 className="font-semibold mb-2">Download Options:</h4>
              <Select onValueChange={setSelectedFormatUrl} defaultValue={selectedFormatUrl}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a format" />
                </SelectTrigger>
                <SelectContent>
                {state.videoDetails.formats
                  ?.filter(f => f.qualityLabel || f.container)
                  .sort((a,b) => (parseInt((b as any).height || '0', 10) - parseInt((a as any).height || '0', 10)))
                  .map((format, index) => (
                    <SelectItem key={index} value={format.url}>
                      {format.qualityLabel || 'Audio'} - {format.container} {format.hasVideo && format.hasAudio ? '(Video+Audio)' : format.hasVideo ? '(Video only)' : '(Audio only)'}
                    </SelectItem>
                ))}

                </SelectContent>
              </Select>
               <Button asChild className="w-full mt-2 text-lg py-6 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-bold">
                 <a href={selectedFormatUrl} download>
                  <Download className="mr-2 h-5 w-5" />
                  Download
                 </a>
               </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
