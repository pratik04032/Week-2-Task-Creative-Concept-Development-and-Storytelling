import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Plus, Trash2, Volume2 } from 'lucide-react';
import { CampaignBrief } from '../types/campaign';

interface LiveTranslatePanelProps {
  brief: CampaignBrief;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
  onNotify: (msg: string) => void;
}

interface TranscriptTurn {
  id: string;
  input: string;
  output: string;
  targetLang: string;
  timestamp: string;
}

const TARGET_LANGUAGES = [
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'ja', label: 'Japanese' },
  { code: 'hi', label: 'Hindi' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh', label: 'Chinese (Mandarin)' },
  { code: 'it', label: 'Italian' },
  { code: 'ar', label: 'Arabic' },
  { code: 'en', label: 'English' },
  { code: 'nl', label: 'Dutch' },
  { code: 'sv', label: 'Swedish' },
  { code: 'tr', label: 'Turkish' },
];

function float32ToBase64Pcm16(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

export const LiveTranslatePanel: React.FC<LiveTranslatePanelProps> = ({
  brief,
  onUpdate,
  onNotify,
}) => {
  const [targetLang, setTargetLang] = useState('es');
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveInputBuffer, setLiveInputBuffer] = useState('');
  const [liveOutputBuffer, setLiveOutputBuffer] = useState('');
  const [turns, setTurns] = useState<TranscriptTurn[]>([]);

  // Refs for audio callbacks and WebSocket lifecycle (prevents stale closures)
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const isStreamingRef = useRef<boolean>(false);
  const inputBufferRef = useRef<string>('');
  const outputBufferRef = useRef<string>('');
  const targetLangRef = useRef<string>(targetLang);

  useEffect(() => {
    targetLangRef.current = targetLang;
  }, [targetLang]);

  const clearPlaybackQueue = () => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore already-stopped sources
      }
    }
    activeSourcesRef.current = [];
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  };

  const playPcm24Chunk = (base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const samples = base64Pcm16ToFloat32(base64Audio);
    if (samples.length === 0) return;

    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const startAt = Math.max(ctx.currentTime + 0.015, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
    };
  };

  const flushTurnToHistory = () => {
    const inp = inputBufferRef.current.trim();
    const out = outputBufferRef.current.trim();
    if (!inp && !out) return;
    const langLabel =
      TARGET_LANGUAGES.find((l) => l.code === targetLangRef.current)?.label ||
      targetLangRef.current;
    setTurns((prev) => [
      {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        input: inp,
        output: out,
        targetLang: langLabel,
        timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      },
      ...prev,
    ]);
    inputBufferRef.current = '';
    outputBufferRef.current = '';
    setLiveInputBuffer('');
    setLiveOutputBuffer('');
  };

  const stopSession = () => {
    isStreamingRef.current = false;
    flushTurnToHistory();

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      void inputCtxRef.current.close();
      inputCtxRef.current = null;
    }

    clearPlaybackQueue();
    if (outputCtxRef.current) {
      void outputCtxRef.current.close();
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }

    setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
  };

  useEffect(() => {
    return () => {
      stopSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSession = async () => {
    setErrorMessage(null);
    setStatus('connecting');
    inputBufferRef.current = '';
    outputBufferRef.current = '';
    setLiveInputBuffer('');
    setLiveOutputBuffer('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProto}//${window.location.host}/ws/live-translate?targetLanguageCode=${encodeURIComponent(
        targetLang
      )}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (!isStreamingRef.current) return;
          const socket = wsRef.current;
          if (!socket || socket.readyState !== WebSocket.OPEN) return;
          const channelData = event.inputBuffer.getChannelData(0);
          const base64 = float32ToBase64Pcm16(channelData);
          socket.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
        isStreamingRef.current = true;
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            text?: string;
            audio?: string;
            message?: string;
          };
          if (msg.type === 'ready') {
            setStatus('live');
          } else if (msg.type === 'inputTranscript' && msg.text) {
            inputBufferRef.current = `${inputBufferRef.current}${msg.text}`;
            setLiveInputBuffer(inputBufferRef.current);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            outputBufferRef.current = `${outputBufferRef.current}${msg.text}`;
            setLiveOutputBuffer(outputBufferRef.current);
          } else if (msg.type === 'audio' && msg.audio) {
            playPcm24Chunk(msg.audio);
          } else if (msg.type === 'interrupted') {
            clearPlaybackQueue();
          } else if (msg.type === 'turnComplete') {
            flushTurnToHistory();
          } else if (msg.type === 'error') {
            setErrorMessage(msg.message || 'Live translation encountered an error.');
            setStatus('error');
            stopSession();
          }
        } catch {
          // Ignore malformed server payload
        }
      };

      ws.onerror = () => {
        setErrorMessage('Could not connect to the live translation bridge.');
        setStatus('error');
        stopSession();
      };

      ws.onclose = () => {
        if (isStreamingRef.current) {
          stopSession();
        }
      };
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Microphone access was denied or unavailable in this browser.';
      setErrorMessage(msg);
      setStatus('error');
      stopSession();
    }
  };

  const addTranslationAsTagline = (text: string, lang: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    onUpdate({
      taglines: [
        ...brief.taglines,
        {
          id: `tg-tr-${Date.now()}`,
          line: cleaned,
          channel: 'Digital & Social',
          cadenceNote: `Live spoken adaptation (${lang})`,
          rationale: 'Adapted for international campaign resonance via live voice translation.',
          isHero: false,
        },
      ],
    });
    onNotify(`Added ${lang} translation to Taglines.`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E4E0] pb-5">
          <div>
            <p className="text-xs text-[#575752]">
              Real-Time Speech-to-Speech Interpreter · 16kHz PCM In / 24kHz PCM Out
            </p>
            <h3 className="mt-1 font-display text-2xl font-medium text-[#141413]">
              Live Campaign Voice Translation
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-[#575752]">
              Read your campaign manifesto, film dialogue, or taglines aloud and hear them
              interpreted live into another language to test global cadence and emotional weight.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="translate-target-lang">
              Target language
            </label>
            <select
              id="translate-target-lang"
              value={targetLang}
              disabled={status === 'live' || status === 'connecting'}
              onChange={(e) => setTargetLang(e.target.value)}
              className="rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2 text-xs font-medium text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none disabled:opacity-60"
            >
              {TARGET_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  Translate to {lang.label}
                </option>
              ))}
            </select>

            {status === 'live' || status === 'connecting' ? (
              <button
                type="button"
                onClick={stopSession}
                className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0"
              >
                <MicOff className="h-3.5 w-3.5" />
                {status === 'connecting' ? 'Connecting…' : 'Stop Live Session'}
              </button>
            ) : (
              <button
                type="button"
                onClick={startSession}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
              >
                <Mic className="h-3.5 w-3.5" />
                Start Live Translation
              </button>
            )}
          </div>
        </div>

        {errorMessage && (
          <div className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
            {errorMessage}
          </div>
        )}

        {/* Active Live Feed */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] p-4 min-h-[120px]">
            <div className="flex items-center justify-between text-xs text-[#575752]">
              <span className="font-semibold text-[#141413]">Spoken Input Transcript</span>
              <span className="font-mono-tabular">
                {status === 'live' ? 'Listening' : status === 'connecting' ? 'Starting' : 'Standby'}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#242422]">
              {liveInputBuffer ||
                (status === 'live'
                  ? 'Speak a tagline or passage from your campaign brief…'
                  : 'Press Start Live Translation and speak into your microphone.')}
            </p>
          </div>

          <div className="rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] p-4 min-h-[120px]">
            <div className="flex items-center justify-between text-xs text-[#575752]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#141413]">
                <Volume2 className="h-3.5 w-3.5 text-[#2563EB]" />
                Translated Spoken Output (
                {TARGET_LANGUAGES.find((l) => l.code === targetLang)?.label})
              </span>
              <span className="font-mono-tabular">24kHz PCM</span>
            </div>
            <p className="mt-2.5 font-display text-base leading-relaxed text-[#141413]">
              {liveOutputBuffer || 'Real-time translated audio and transcript appear here.'}
            </p>
          </div>
        </div>

        {/* Helpful Prompt Lines from Active Brief */}
        {brief.taglines.length > 0 && (
          <div className="border-t border-[#E4E4E0] pt-4 space-y-2">
            <p className="text-xs font-semibold text-[#141413]">
              Read Aloud from Your Active Campaign
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {brief.taglines.slice(0, 4).map((tg) => (
                <div
                  key={tg.id}
                  className="rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-xs text-[#40403C]"
                >
                  <span className="font-display text-sm text-[#141413]">“{tg.line}”</span>
                  <span className="ml-2 text-[#7A7A73]">· {tg.channel}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Translation Turn History */}
      {turns.length > 0 && (
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4E4E0] pb-3">
            <h4 className="font-display text-lg font-medium text-[#141413]">
              Session Transcript Log ({turns.length})
            </h4>
            <button
              type="button"
              onClick={() => setTurns([])}
              className="inline-flex items-center gap-1 text-xs text-[#575752] hover:text-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Log
            </button>
          </div>
          <div className="divide-y divide-[#E4E4E0]">
            {turns.map((turn) => (
              <div key={turn.id} className="py-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[#575752]">
                  <span>
                    {turn.targetLang} · {turn.timestamp}
                  </span>
                  {turn.output && (
                    <button
                      type="button"
                      onClick={() => addTranslationAsTagline(turn.output, turn.targetLang)}
                      className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add to Taglines
                    </button>
                  )}
                </div>
                {turn.input && <p className="text-xs text-[#575752]">Original: {turn.input}</p>}
                {turn.output && (
                  <p className="font-display text-base text-[#141413]">{turn.output}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
