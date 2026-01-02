"use client";

import * as React from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Download, AlertCircle } from "lucide-react";

import { downloadVideo, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

const platforms = [
  { id: "youtube", name: "YouTube", color: "hover:bg-red-600/50 [&:has([data-state=checked])]:border-red-600 [&:has([data-state=checked])]:bg-red-600/20 [&:has([data-state=checked])]:text-red-800 dark:[&:has([data-state=checked])]:text-red-300", disabled: false },
  { id: "tiktok", name: "TikTok", color: "hover:bg-black/50 [&:has([data-state=checked])]:border-black [&:has([data-state=checked])]:bg-black/20 [&:has([data-state=checked])]:text-black dark:[&:has([data-state=checked])]:border-white dark:[&:has([data-state=checked])]:bg-white/20 dark:[&:has([data-state=checked])]:text-white", disabled: true },
  { id: "instagram", name: "Instagram", color: "hover:bg-pink-500/50 [&:has([data-state=checked])]:border-pink-500 [&:has([data-state=checked])]:bg-pink-500/20 [&:has([data-state=checked])]:text-pink-800 dark:[&:has([data-state=checked])]:text-pink-300", disabled: true },
  { id: "facebook", name: "Facebook", color: "hover:bg-blue-600/50 [&:has([data-state=checked])]:border-blue-600 [&:has([data-state=checked])]:bg-blue-600/20 [&:has([data-state=checked])]:text-blue-800 dark:[&:has([data-state=checked])]:text-blue-300", disabled: true },
] as const;

const FormSchema = z.object({
  platform: z.enum(["youtube", "tiktok", "instagram", "facebook"], {
    required_error: "You need to select a platform.",
  }),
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
          Downloading...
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

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      url: "",
      platform: "youtube",
    },
  });

  React.useEffect(() => {
    if (state.status === "error") {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.message,
      });
    } else if (state.status === 'success' && !state.downloadUrl) {
      toast({
        title: "Processing",
        description: state.message,
      });
    }
  }, [state, toast]);

  return (
    <Card className="mt-8 w-full shadow-lg border-2 border-primary/10">
      <CardContent className="p-6">
        <Form {...form}>
          <form action={formAction} className="space-y-6">
            <FormField
              control={form.control}
              name="platform"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-base font-semibold text-foreground">Select a Platform</FormLabel>
                  <FormControl>
                    <RadioGroup
                      name={field.name}
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-2 md:grid-cols-4 gap-4"
                    >
                      {platforms.map((platform) => (
                        <FormItem key={platform.id}>
                          <FormControl>
                            <RadioGroupItem value={platform.id} disabled={platform.disabled} className="sr-only" />
                          </FormControl>
                          <Label
                            htmlFor={platform.id}
                            className={`flex h-20 items-center justify-center rounded-md border-2 border-muted bg-popover p-4 text-lg font-bold transition-colors ${
                              platform.disabled
                                ? "cursor-not-allowed opacity-50"
                                : `cursor-pointer ${platform.color}`
                            }`}
                          >
                            {platform.name}
                          </Label>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
            
            <SubmitButton />

            {state.status === "success" && state.downloadUrl && (
              <Alert className="bg-green-100 border-green-400 text-green-800 dark:bg-green-900/50 dark:border-green-700 dark:text-green-300">
                 <AlertCircle className="h-4 w-4 !text-green-800 dark:!text-green-300" />
                <AlertTitle>Success!</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                  {state.message}
                  <Button asChild size="sm" className="bg-primary hover:bg-primary/90">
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
