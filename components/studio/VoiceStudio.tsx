"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";
import { readError } from "@/lib/sse";
import { copyText } from "@/lib/utils";

const VOICES = [
  { id: "alloy", label: "Alloy — neutral" },
  { id: "echo", label: "Echo — warm" },
  { id: "fable", label: "Fable — expressive" },
  { id: "onyx", label: "Onyx — deep" },
  { id: "nova", label: "Nova — bright" },
  { id: "shimmer", label: "Shimmer — soft" },
];

export function VoiceStudio({ aiReady }: { aiReady: boolean }) {
  const { refresh } = useUser();
  const { toast } = useToast();

  // TTS
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("alloy");
  const [speaking, setSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // STT
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [sttError, setSttError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const speak = async () => {
    if (!text.trim()) {
      setTtsError("Type something to speak first.");
      return;
    }
    setSpeaking(true);
    setTtsError("");
    try {
      const res = await fetch("/api/ai/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice }),
      });
      if (!res.ok) {
        setTtsError(await readError(res));
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl(url);
      refresh();
      setTimeout(() => audioRef.current?.play().catch(() => {}), 60);
    } catch {
      setTtsError("Could not generate speech.");
    } finally {
      setSpeaking(false);
    }
  };

  const sendAudio = async (blob: Blob, filename: string) => {
    setTranscribing(true);
    setSttError("");
    try {
      const form = new FormData();
      form.append("audio", blob, filename);
      const res = await fetch("/api/ai/transcribe", { method: "POST", body: form });
      if (!res.ok) {
        setSttError(await readError(res));
        return;
      }
      const data = await res.json();
      setTranscript(data.text || "");
      refresh();
    } catch {
      setSttError("Transcription failed.");
    } finally {
      setTranscribing(false);
    }
  };

  const startRecording = async () => {
    setSttError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (blob.size) await sendAudio(blob, "recording.webm");
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      setSttError("Microphone access was blocked. Upload an audio file instead.");
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setRecording(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
            <Icon name="volume-2" className="h-4 w-4" />
          </span>
          <div>
            <p className="font-display text-sm font-semibold">Text to speech</p>
            <p className="text-[0.7rem] text-[rgb(var(--soft))]">Six voices, any language the model speaks.</p>
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder="Paste a paragraph, a script or a pronunciation drill…"
          className="input-base resize-y"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select value={voice} onChange={(e) => setVoice(e.target.value)} className="input-base max-w-[13rem]">
            {VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
          <Button onClick={speak} loading={speaking} icon="play" disabled={!aiReady}>
            Speak
          </Button>
          {audioUrl ? (
            <a
              href={audioUrl}
              download="nexus-speech.mp3"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[rgb(var(--line)/0.16)] px-3 text-[0.78rem] font-semibold"
            >
              <Icon name="download" className="h-3.5 w-3.5" />
              Save
            </a>
          ) : null}
        </div>

        {ttsError ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] text-rose-300">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {ttsError}
          </p>
        ) : null}

        {audioUrl ? (
          <audio ref={audioRef} src={audioUrl} controls className="mt-3 w-full" />
        ) : null}
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
            <Icon name="mic" className="h-4 w-4" />
          </span>
          <div>
            <p className="font-display text-sm font-semibold">Speech to text</p>
            <p className="text-[0.7rem] text-[rgb(var(--soft))]">Record in the browser or upload an audio file.</p>
          </div>
          {transcribing ? <Badge tone="accent">transcribing…</Badge> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {recording ? (
            <Button variant="danger" onClick={stopRecording} icon="square">
              Stop recording
            </Button>
          ) : (
            <Button onClick={startRecording} icon="mic" disabled={!aiReady || transcribing}>
              Start recording
            </Button>
          )}
          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[rgb(var(--line)/0.16)] px-3 text-[0.78rem] font-semibold">
            <Icon name="upload" className="h-3.5 w-3.5" />
            Upload audio
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) sendAudio(file, file.name);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {recording ? (
          <p className="mt-3 flex items-center gap-2 text-[0.76rem] text-rose-300">
            <span className="h-2 w-2 animate-blink rounded-full bg-rose-400" />
            Recording… speak clearly, then press stop.
          </p>
        ) : null}

        {sttError ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] text-rose-300">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {sttError}
          </p>
        ) : null}

        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={7}
          placeholder="Your transcript will appear here…"
          className="input-base mt-3 resize-y"
        />

        {transcript ? (
          <div className="mt-2 flex gap-2">
            <Button
              size="sm"
              variant="soft"
              icon="copy"
              onClick={async () => {
                if (await copyText(transcript)) toast("Transcript copied.");
              }}
            >
              Copy
            </Button>
            <Button
              size="sm"
              variant="soft"
              icon="save"
              onClick={async () => {
                const res = await fetch("/api/notes", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    title: `Transcript — ${new Date().toLocaleDateString()}`,
                    content: transcript,
                    tags: "voice,transcript",
                  }),
                });
                toast(res.ok ? "Saved to notes." : "Could not save.", res.ok ? "ok" : "error");
              }}
            >
              Save to notes
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
