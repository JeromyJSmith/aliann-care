"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Mic, Square, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatRecordingTime } from "@/lib/utils";

interface VoiceRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
}

type RecorderState = "idle" | "recording" | "recorded";

export function VoiceRecorder({ onRecordingComplete }: VoiceRecorderProps) {
  const [recorderState, setRecorderState] = useState<RecorderState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    chunksRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [cleanup, audioUrl]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setRecorderState("recorded");
        onRecordingComplete(blob);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };

      mediaRecorder.start();
      setRecorderState("recording");
      setElapsed(0);

      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } catch {
      toast.error("Microphone access denied. Please enable microphone permissions.");
      setRecorderState("idle");
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }

  function reRecord() {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setElapsed(0);
    setRecorderState("idle");
  }

  if (recorderState === "idle") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-muted-foreground/25 px-4 py-6">
        <Button
          type="button"
          variant="destructive"
          size="icon-lg"
          className="h-14 w-14 rounded-full bg-red-500 text-white hover:bg-red-600"
          onClick={startRecording}
        >
          <Mic className="h-6 w-6" />
        </Button>
        <p className="text-sm text-muted-foreground">
          Tap to record voice memo
        </p>
      </div>
    );
  }

  if (recorderState === "recording") {
    return (
      <div className="relative flex flex-col items-center gap-3 rounded-xl border-2 border-red-400 px-4 py-6 animate-pulse-border">
        {/* Waveform bars */}
        <div className="flex items-center gap-1 h-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="w-1 rounded-full bg-red-500 animate-waveform"
              style={{
                animationDelay: `${i * 0.1}s`,
                height: "100%",
              }}
            />
          ))}
        </div>

        {/* Timer */}
        <div className="text-lg font-mono font-semibold text-red-600">
          {formatRecordingTime(elapsed)}
        </div>

        <p className="text-sm text-red-600 font-medium">
          Recording... Tap to stop
        </p>

        <Button
          type="button"
          variant="destructive"
          size="icon-lg"
          className="h-14 w-14 rounded-full bg-red-600 text-white hover:bg-red-700"
          onClick={stopRecording}
        >
          <Square className="h-5 w-5" />
        </Button>

      </div>
    );
  }

  // recorded state
  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 px-4 py-4">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500">
          <Mic className="h-4 w-4 text-white" />
        </div>
        <span className="text-sm font-medium text-emerald-700">
          Voice memo recorded!
        </span>
      </div>

      {audioUrl && (
        <audio controls src={audioUrl} className="w-full h-10" />
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={reRecord}
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Re-record
      </Button>
    </div>
  );
}
