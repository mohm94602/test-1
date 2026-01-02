"use client";

import * as React from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Download, Youtube, Instagram, ArrowLeft } from "lucide-react";

import { downloadVideo, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { TikTokIcon, FacebookIcon } from "./icons";

const platforms = [
  { id: "youtube", name: "YouTube", icon: <Youtube className="h-8 w-8" />, color: "bg-red-600 hover:bg-red-700", disabled: false },
  { id: "tiktok", name: "TikTok", icon: <TikTokIcon className="h-8 w-8" />, color: "bg-black hover:bg-gray-800", disabled: true },
  { id: "instagram", name: "Instagram", icon: <Instagram className="h-8 w-8" />, color: "bg-pink-600 hover:bg-pink-700", disabled: true },
  { id: "facebook", name: "Facebook", icon: <FacebookIcon className="h-8 w-8" />, color: "bg-blue-600 hover:bg-blue-700", disabled: true },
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
    <Button type="submit" disabled={pending} className="w-full text-lg py-6 bg-primary hover:bg-primary/90">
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
  const [selectedPlatform, setSelectedPlatform] = React.useState<PlatformId | null>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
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
      // Clear form on successful download
      form.reset();
      setSelectedPlatform(null);
    }
  }, [state, toast, form]);

  const platformDetails = selectedPlatform ? platforms.find(p => p.id === selectedPlatform) : null;

  return (
    <Card className="mt-8 w-full shadow-lg border-2 border-primary/10">
      <CardContent className="p-6">
        <Form {...form}>
          <form action={formAction} className="space-y-6">
            {!selectedPlatform ? (
              <div className="space-y-4">
                <p className="text-center text-base font-semibold text-foreground">
                  Choose a platform to start
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {platforms.map((platform) => (
                    <Button
                      key={platform.id}
                      type="button"
                      onClick={() => handlePlatformSelect(platform.id)}
                      disabled={platform.disabled}
                      className={`h-24 text-lg font-bold text-white ${platform.color} flex flex-col items-center justify-center gap-2`}
                    >
                      {platform.icon}
                      {platform.name}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedPlatform(null)}
                    aria-label="Go back"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-md text-white ${platformDetails?.color}`}>
                      {React.cloneElement(platformDetails?.icon as React.ReactElement, { className: "h-6 w-6" })}
                    </div>
                    <h2 className="text-2xl font-bold">{platformDetails?.name}</h2>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold text-foreground">Video URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://..."
                          className="text-base py-6"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Hidden platform field */}
                <input type="hidden" {...form.register("platform")} />

                <SubmitButton />
              </>
            )}
            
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
