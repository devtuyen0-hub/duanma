"use client";

let audioCtx: AudioContext | null = null;
let rainGain: GainNode | null = null;
let rainSource: AudioBufferSourceNode | null = null;
let padGain: GainNode | null = null;
let padOscillators: OscillatorNode[] = [];

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function setRainAmbienceVolume(volume: number) {
  const ctx = ensureCtx();
  if (!ctx) return;

  if (!rainSource) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 1.8;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 950;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    rainSource = src;
    rainGain = gain;
  }

  if (rainGain) {
    rainGain.gain.setTargetAtTime(
      Math.max(0, Math.min(0.22, volume * 0.22)),
      ctx.currentTime,
      0.08
    );
  }
}

export function setLofiPadVolume(volume: number) {
  const ctx = ensureCtx();
  if (!ctx) return;

  if (padOscillators.length === 0) {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 460;

    gain.connect(filter);
    filter.connect(ctx.destination);

    // Warm Cmaj7 Lofi pad chord frequencies
    for (const freq of [130.81, 164.81, 196.0, 246.94]) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start();
      padOscillators.push(osc);
    }
    padGain = gain;
  }

  if (padGain) {
    padGain.gain.setTargetAtTime(
      Math.max(0, Math.min(0.055, volume * 0.055)),
      ctx.currentTime,
      0.1
    );
  }
}

export function stopAllRoomAmbience() {
  try {
    rainSource?.stop();
    rainSource?.disconnect();
    rainSource = null;
    rainGain = null;
    for (const osc of padOscillators) {
      osc.stop();
      osc.disconnect();
    }
    padOscillators = [];
    padGain = null;
  } catch {
    // Ignore audio context teardown errors
  }
}
