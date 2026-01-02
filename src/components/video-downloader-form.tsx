"use client";

import * as React from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Download } from "lucide-react";

import { downloadVideo, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const platforms = [
  { id: "youtube", name: "YouTube", disabled: false, color: "bg-red-600", textColor: "text-white" },
  { id: "tiktok", name: "TikTok", disabled: true, color: "bg-slate-100", textColor: "text-slate-600" },
  { id: "instagram", name: "Instagram", disabled: true, color: "bg-slate-100", textColor: "text-slate-600" },
  { id: "facebook", name: "Facebook", disabled: true, color: "bg-slate-100", textColor: "text-slate-600" },
] as const;

type PlatformId = typeof platforms[number]["id"];

const FormSchema = z.object({
  platform: z.enum(["youtube", "tiktok", "instagram", "facebook"]),
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const initialState: FormState = {
  status: "idle",
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="w-full text-lg py-6 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <Download className="mr-2 h-5 w-5" />
          Download Video
        </>
      )}
    </Button>
  );
}

export function VideoDownloaderForm() {
  const [state, formAction] = useFormState(downloadVideo, initialState);
  const { toast } = useToast();
  const [selectedPlatform, setSelectedPlatform] = React.useState<PlatformId>("youtube");

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      platform: "youtube",
      url: "",
    },
  });

  const handlePlatformSelect = (platformId: PlatformId) => {
    const platform = platforms.find(p => p.id === platformId);
    if (platform?.disabled) {
      toast({
        variant: "destructive",
        title: "Not Supported",
        description: `${platform.name} is not supported for downloads yet.`,
      });
      return;
    }
    setSelectedPlatform(platformId);
    form.setValue("platform", platformId);
  };

  React.useEffect(() => {
    if (state.status === "error") {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.message,
      });
    } else if (state.status === "success" && state.downloadUrl) {
      form.reset({ platform: selectedPlatform, url: "" });
    }
  }, [state, toast, form, selectedPlatform]);


  return (
    <Card className="mt-8 w-full shadow-xl border-none rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <CardContent className="p-6">
        <Form {...form}>
          <form action={formAction} className="space-y-6">
            <div className="space-y-2">
              <FormLabel className="text-left font-semibold text-slate-700 dark:text-slate-300">Select Platform</FormLabel>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {platforms.map((platform) => (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => handlePlatformSelect(platform.id)}
                    disabled={platform.disabled}
                    className={cn(
                      "py-2 px-4 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
                      selectedPlatform === platform.id ? `${platform.color} ${platform.textColor} shadow-md` : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    )}
                  >
                    {platform.name}
                  </button>
                ))}
              </div>
            </div>

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-left font-semibold text-slate-700 dark:text-slate-300">Video URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Paste video URL here..."
                      className="text-base py-6 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:ring-primary/50"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <input type="hidden" {...form.register("platform")} />

            <SubmitButton />
            
            {state.status === "success" && state.downloadUrl && (
              <Alert className="bg-green-100 border-green-400 text-green-800 dark:bg-green-900/50 dark:border-green-700 dark:text-green-300">
                <Download className="h-4 w-4 !text-green-800 dark:!text-green-300" />
                <AlertTitle>Success!</AlertTitle>
                <AlertDescription className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <span>Your video is ready to download.</span>
                  <Button asChild size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                    <a href={state.downloadUrl} download>Download Now</a>
                  </Button>
                </AlertDescription>
              </Alert>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}