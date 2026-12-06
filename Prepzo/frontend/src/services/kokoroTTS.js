
import { KokoroTTS } from "kokoro-js";

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
const FEMALE_VOICE = "af_heart";

let ttsInstance = null;
let loadingPromise = null;

export async function preloadFemaleVoice() {
  if (ttsInstance) return ttsInstance;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    console.log("Loading Kokoro using WASM backend...");

    ttsInstance = await KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: "q8",
      device: "wasm",
    });

    console.log("Kokoro female voice model loaded.");

    return ttsInstance;
  })();

  try {
    return await loadingPromise;
  } catch (error) {
    ttsInstance = null;
    loadingPromise = null;
    console.error("Kokoro model loading failed:", error);
    throw error;
  }
}

export async function generateFemaleSpeech(text) {
  if (!text?.trim()) {
    throw new Error("Speech text cannot be empty.");
  }

  const tts = await preloadFemaleVoice();

  console.log("Generating female speech:", text);

  const audio = await tts.generate(text.trim(), {
    voice: FEMALE_VOICE,
    speed: 0.95,
  });

  const audioBlob = audio.toBlob();

  if (!audioBlob || audioBlob.size === 0) {
    throw new Error("Kokoro generated an empty audio file.");
  }

  console.log("Generated audio size:", audioBlob.size, "bytes");

  return audioBlob;
}
