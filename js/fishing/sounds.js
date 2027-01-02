// sounds of the fishing game, made with web audio, no files
import { readStorage, writeStorage } from "../utils.js";
import { clamp } from "./art/canvas.js";
import { random } from "./rules.js";

const SETTING = "atulos-sound"; // storage key and event name
const VOLUME = 0.45;
const SILENT = 0.0001; // audio ramps cannot reach 0

let audio = null; // created on the first click, browsers ask for one
let output = null; // everything plays into this
let volume = null;
let noiseBuffer = null;
let isPaused = false;
const lastPlayed = {};

export const soundEnabled = () => readStorage("localStorage", SETTING) !== "0";
const canPlay = () => audio && !isPaused && !document.hidden && soundEnabled();

/* ---- setup ---- */

function createAudio() {
  audio = new AudioContext();
  output = audio.createDynamicsCompressor();
  volume = audio.createGain();
  volume.gain.value = soundEnabled() ? VOLUME : SILENT;
  output.connect(volume).connect(audio.destination);

  // two seconds of white noise, shared by splashes and wind
  noiseBuffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const samples = noiseBuffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
}

export function unlockSound() {
  if (!audio) createAudio();
  resumeSound();
}

export function pauseSound() {
  isPaused = true;
  setReelSpeed(0);
  audio?.suspend();
}

export function resumeSound() {
  isPaused = false;
  if (soundEnabled()) audio?.resume();
}

export function stopAllSound() {
  setReelSpeed(0);
  setAmbience(false);
}

export function setSoundEnabled(on) {
  writeStorage("localStorage", SETTING, on ? "1" : "0");
  if (audio) {
    rampTo(volume.gain, on ? VOLUME : SILENT, 0.08);
    if (on && !isPaused) audio.resume();
    if (on && ambienceWanted) startAmbience();
    if (!on) stopAmbience();
  }
  if (on) playSound("toggle");
  window.dispatchEvent(new CustomEvent(SETTING, { detail: { on } }));
}

/* ---- building blocks ---- */

// from the current value, without a click
function rampTo(param, value, seconds) {
  const now = audio.currentTime;
  param.cancelScheduledValues(now);
  param.setValueAtTime(Math.max(param.value, SILENT), now);
  param.exponentialRampToValueAtTime(value, now + seconds);
}

// fades in over attack seconds, then out until the end
function envelope(time, { seconds, loudness, attack }) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(SILENT, time);
  gain.gain.exponentialRampToValueAtTime(loudness, time + attack);
  gain.gain.exponentialRampToValueAtTime(SILENT, time + seconds);
  gain.connect(output);
  return gain;
}

function playFrom(source, time, seconds, offset) {
  source.start(time, offset);
  source.stop(time + seconds + 0.03);
}

// a note, slides from one pitch to another
function tone(wave, from, to, time, seconds, loudness, attack = 0.008) {
  const oscillator = audio.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, time);
  oscillator.frequency.exponentialRampToValueAtTime(to, time + seconds);
  oscillator.connect(envelope(time, { seconds, loudness, attack }));
  playFrom(oscillator, time, seconds);
}

// a burst of filtered noise, for splashes and scrapes
function noise(filterType, from, to, sharpness, time, seconds, loudness, attack) {
  const source = audio.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = audio.createBiquadFilter();
  filter.type = filterType;
  filter.Q.value = sharpness;
  filter.frequency.setValueAtTime(from, time);
  filter.frequency.exponentialRampToValueAtTime(to, time + seconds);
  source.connect(filter).connect(envelope(time, { seconds, loudness, attack }));
  playFrom(source, time, seconds, random(0, 1.5));
}

/* ---- one sound per event ---- */

const SOUNDS = {
  start(time) {
    noise("bandpass", 3200, 400, 1.2, time, 0.32, 0.22, 0.03);
    tone("sine", 520, 190, time + 0.36, 0.14, 0.3, 0.005);
    noise("lowpass", 900, 300, 0.7, time + 0.36, 0.12, 0.12, 0.005);
  },
  bite(time) {
    tone("square", 330, 250, time, 0.07, 0.14);
    tone("square", 330, 250, time + 0.11, 0.07, 0.14);
    for (let i = 0; i < 4; i++) {
      tone("sine", random(250, 330), random(480, 700), time + 0.24 + i * 0.06, 0.07, 0.1, 0.005);
    }
  },
  land(time, fish) {
    noise("bandpass", 2400, 600, 0.9, time, 0.28, 0.2, 0.01);
    const notes = fish === "grouper" ? [659, 784, 1047] : [784, 1047];
    const gap = fish === "grouper" ? 0.09 : 0.1;
    notes.forEach((note, i) => {
      tone("square", note, note, time + 0.18 + i * gap, 0.16, 0.1);
      tone("triangle", note * 2, note * 2, time + 0.18 + i * gap, 0.14, 0.05);
    });
  },
  cut(time) {
    tone("sawtooth", 1100, 140, time, 0.3, 0.1, 0.004);
    tone("triangle", 2200, 280, time, 0.2, 0.06, 0.004);
    noise("highpass", 3000, 3000, 0.7, time + 0.03, 0.04, 0.2, 0.002);
  },
  zap(time) {
    // two slightly different low notes, chopped 38 times a second
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1800;
    filter.connect(envelope(time, { seconds: 0.5, loudness: 0.1, attack: 0.01 }));
    const chopped = audio.createGain();
    chopped.gain.value = 0.5;
    chopped.connect(filter);
    const depth = audio.createGain();
    depth.gain.value = 0.5;
    depth.connect(chopped.gain);

    const addOscillator = (wave, from, to, target) => {
      const oscillator = audio.createOscillator();
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(from, time);
      oscillator.frequency.exponentialRampToValueAtTime(to, time + 0.5);
      oscillator.connect(target);
      playFrom(oscillator, time, 0.52);
    };
    addOscillator("sine", 38, 38, depth);
    addOscillator("sawtooth", 110, 70, chopped);
    addOscillator("square", 117, 75, chopped);
    noise("bandpass", 4000, 2500, 2, time, 0.35, 0.05, 0.01);
  },
  clank(time) {
    [410, 687, 1043, 1471, 2150].forEach((pitch, i) => {
      tone("square", pitch, pitch, time, 0.28 - i * 0.04, 0.06 / (1 + i * 0.4), 0.002);
    });
    noise("bandpass", 1800, 1800, 3, time, 0.05, 0.12, 0.002);
  },
  warn(time) {
    tone("sine", 880, 880, time, 0.28, 0.14, 0.01);
    tone("sine", 880, 880, time + 0.2, 0.34, 0.11, 0.01);
  },
  rebait(time) {
    tone("sine", 220, 520, time, 0.07, 0.07, 0.004);
    noise("lowpass", 700, 350, 0.7, time, 0.06, 0.05, 0.004);
  },
  over(time) {
    [392, 330, 262, 196].forEach((note, i, notes) => {
      const seconds = i === notes.length - 1 ? 0.5 : 0.18;
      tone("square", note, note * 0.97, time + i * 0.2, seconds, 0.09, 0.01);
      tone("triangle", note / 2, note / 2, time + i * 0.2, seconds, 0.08, 0.01);
    });
  },
  best(time) {
    [523, 659, 784, 1047, 784, 1047].forEach((note, i, notes) => {
      const seconds = i === notes.length - 1 ? 0.4 : 0.1;
      tone("square", note, note, time + i * 0.1, seconds, 0.08, 0.006);
      tone("triangle", note * 2, note * 2, time + i * 0.1, seconds, 0.04, 0.006);
    });
  },
  toggle(time) {
    tone("triangle", 660, 880, time, 0.1, 0.12, 0.005);
  },
};

export function playSound(name, detail) {
  if (!canPlay()) return;
  const now = Date.now();
  if (now - (lastPlayed[name] || 0) < 60) return; // no double sounds
  lastPlayed[name] = now;
  SOUNDS[name](audio.currentTime + 0.01, detail);
}

/* ---- reel ---- */

let reelSpeed = 0;
let reelTimer = 0;

function playReelClick() {
  reelTimer = 0;
  if (!reelSpeed || !canPlay()) return;
  const time = audio.currentTime + 0.005;
  const pitch = random(0.92, 1.1);
  noise("bandpass", 2600 * pitch, 1800 * pitch, 2.5, time, 0.03, 0.12, 0.002);
  tone("square", 1250 * pitch, 800 * pitch, time, 0.025, 0.045, 0.002);

  const gap = clamp(140 - ((reelSpeed - 0.1) / 0.9) * 95, 45, 140);
  reelTimer = setTimeout(playReelClick, gap * random(0.92, 1.08));
}

// 0 stops, 1 is the fastest clicking
export function setReelSpeed(speed) {
  reelSpeed = speed;
  if (speed && !reelTimer) playReelClick();
  if (!speed) {
    clearTimeout(reelTimer);
    reelTimer = 0;
  }
}

/* ---- wind and hum in the background ---- */

let ambience = null; // { gain, sources }
let ambienceWanted = false;

function startAmbience() {
  if (ambience) return;
  const gain = audio.createGain();
  gain.gain.value = SILENT;
  gain.connect(output);

  const wind = audio.createBufferSource();
  wind.buffer = noiseBuffer;
  wind.loop = true;
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 520;
  filter.Q.value = 0.8;
  wind.connect(filter).connect(gain);

  // slow swell of the wind
  const swell = audio.createOscillator();
  swell.frequency.value = 0.11;
  const swellDepth = audio.createGain();
  swellDepth.gain.value = 220;
  swell.connect(swellDepth).connect(filter.frequency);

  const hum = audio.createOscillator();
  hum.frequency.value = 55;
  const humVolume = audio.createGain();
  humVolume.gain.value = 0.35;
  hum.connect(humVolume).connect(gain);

  const sources = [wind, swell, hum];
  sources.forEach((source) => source.start());
  rampTo(gain.gain, 0.04, 0.6);
  ambience = { gain, sources };
}

function stopAmbience() {
  if (!ambience) return;
  rampTo(ambience.gain.gain, SILENT, 0.6);
  ambience.sources.forEach((source) => source.stop(audio.currentTime + 0.7));
  ambience = null;
}

export function setAmbience(on) {
  ambienceWanted = on;
  if (!on) stopAmbience();
  else if (audio && soundEnabled()) startAmbience();
}
