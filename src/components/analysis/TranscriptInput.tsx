import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Download, FileText } from "lucide-react";

interface TranscriptInputProps {
  onAutoFetch: () => Promise<void>;
  onManualSubmit: (transcript: string) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

export function TranscriptInput({
  onAutoFetch,
  onManualSubmit,
  isLoading,
  error,
}: TranscriptInputProps) {
  const [manualTranscript, setManualTranscript] = useState("");
  const [mode, setMode] = useState<"choice" | "manual">("choice");

  const handleManualSubmit = async () => {
    if (manualTranscript.trim()) {
      await onManualSubmit(manualTranscript.trim());
    }
  };

  if (mode === "manual") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Paste Transcript
          </CardTitle>
          <CardDescription>
            Paste the YouTube transcript below. Include timestamps if available
            (e.g., [1:23] Some text...)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Paste transcript here..."
            value={manualTranscript}
            onChange={(e) => setManualTranscript(e.target.value)}
            rows={12}
            className="font-mono text-sm"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setMode("choice")}
              disabled={isLoading}
            >
              Back
            </Button>
            <Button
              onClick={() => void handleManualSubmit()}
              disabled={isLoading || !manualTranscript.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Analyze Transcript"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Get Transcript</CardTitle>
        <CardDescription>
          Choose how to provide the YouTube video transcript for AI analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && <p className="text-sm text-destructive mb-4">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Auto-fetch option */}
          <button
            onClick={() => void onAutoFetch()}
            disabled={isLoading}
            className="flex flex-col items-center gap-3 p-6 rounded-lg border-2 border-dashed hover:border-primary hover:bg-accent/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="h-10 w-10 text-muted-foreground animate-spin" />
            ) : (
              <Download className="h-10 w-10 text-muted-foreground" />
            )}
            <div className="text-center">
              <p className="font-medium">Fetch Automatically</p>
              <p className="text-sm text-muted-foreground">
                Try to download transcript from YouTube
              </p>
            </div>
          </button>

          {/* Manual paste option */}
          <button
            onClick={() => setMode("manual")}
            disabled={isLoading}
            className="flex flex-col items-center gap-3 p-6 rounded-lg border-2 border-dashed hover:border-primary hover:bg-accent/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileText className="h-10 w-10 text-muted-foreground" />
            <div className="text-center">
              <p className="font-medium">Paste Manually</p>
              <p className="text-sm text-muted-foreground">
                Copy transcript from YouTube and paste
              </p>
            </div>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
