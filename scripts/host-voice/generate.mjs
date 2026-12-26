// Makes the spoken lines of the show host from web/src/sound/hostLines.ts with the Gemini API.
// Only for whoever changes a line; running FriendsDuel needs neither key nor network.
//
//   GEMINI_API_KEY=… node --experimental-strip-types scripts/host-voice/generate.mjs [line …]
//
// Without names it makes the files that are missing. Needs ffmpeg.
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { HOST_LINES } from "../../web/src/sound/hostLines.ts";

const FOLDER = fileURLToPath(
  new URL("../../web/public/sounds/host/", import.meta.url),
);
const API = "https://generativelanguage.googleapis.com/v1beta/models";
const VOICE_MODEL = process.env.VOICE_MODEL ?? "gemini-2.5-pro-preview-tts";
const LISTENER = "gemini-3.5-flash";
const VOICE = "Puck";
const STYLE =
  "Sprich lebendig, warm und zügig, wie ein gut gelaunter Moderator einer deutschen TV-Spielshow: ";
const ATTEMPTS = 6;
const AT_ONCE = 4;

const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error("GEMINI_API_KEY is missing");

const sleep = (millis) => new Promise((resolve) => setTimeout(resolve, millis));

async function ask(model, body) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${API}/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return response.json();
    if (
      attempt === ATTEMPTS ||
      (response.status !== 429 && response.status < 500)
    ) {
      throw new Error(
        `${model}: ${response.status} ${(await response.text()).slice(0, 300)}`,
      );
    }
    await sleep(20_000);
  }
}

async function speak(text) {
  const answer = await ask(VOICE_MODEL, {
    contents: [{ parts: [{ text: STYLE + text }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } },
      },
    },
  });
  const audio = answer.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  return audio && Buffer.from(audio.data, "base64");
}

async function hear(file) {
  const mp3 = readFileSync(file).toString("base64");
  const answer = await ask(LISTENER, {
    contents: [
      {
        parts: [
          {
            text: "Schreibe genau auf, was gesagt wird. Nur der gesprochene Text.",
          },
          { inlineData: { mimeType: "audio/mpeg", data: mp3 } },
        ],
      },
    ],
  });
  return (
    answer.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("") ?? ""
  );
}

const lettersOf = (text) =>
  text
    .toLowerCase()
    .replaceAll("ß", "ss")
    .replace(/[^a-zäöü]/g, "");

const work = mkdtempSync(join(tmpdir(), "host-voice-"));
mkdirSync(FOLDER, { recursive: true });

async function make(line) {
  const text = HOST_LINES[line];
  let heard = "";
  // The voice sometimes reads its instructions aloud or adds words, so every line is listened to.
  for (let attempt = 0; attempt < 3; attempt++) {
    const samples = await speak(text);
    if (!samples) continue;
    const raw = join(work, `${line}.raw`);
    const file = join(work, `${line}.mp3`);
    writeFileSync(raw, samples);
    const trim = "silenceremove=start_periods=1:start_threshold=-45dB";
    execFileSync("ffmpeg", [
      ...[
        "-v",
        "error",
        "-y",
        "-f",
        "s16le",
        "-ar",
        "24000",
        "-ac",
        "1",
        "-i",
        raw,
      ],
      ...["-af", `${trim},areverse,${trim},areverse,loudnorm=I=-16:TP=-1.5`],
      ...["-ar", "24000", "-b:a", "48k", "-map_metadata", "-1", file],
    ]);
    heard = await hear(file);
    if (lettersOf(heard) === lettersOf(text)) {
      copyFileSync(file, join(FOLDER, `${line}.mp3`));
      console.log(`${line}: ok`);
      return;
    }
  }
  console.log(
    `${line}: NOT MADE, heard "${heard.trim()}" instead of "${text}"`,
  );
}

const chosen = process.argv.slice(2);
const lines = chosen.length
  ? chosen
  : Object.keys(HOST_LINES).filter(
      (line) => !existsSync(join(FOLDER, `${line}.mp3`)),
    );
try {
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (lines.length > 0) {
        const line = lines.shift();
        await make(line).catch((problem) =>
          console.log(`${line}: ${problem.message}`),
        );
      }
    }),
  );
} finally {
  rmSync(work, { recursive: true });
}
