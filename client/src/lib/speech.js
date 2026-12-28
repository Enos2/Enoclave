// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/speech.js
// Purpose : Reads text aloud with a voice that runs on this device. Voices that send text to an
//           online service are never used, so message text does not leave the device.
// =============================================================================
const synth = () => (typeof window === 'undefined' ? null : window.speechSynthesis);

export const localVoice = (voices, language = 'en') =>
  voices.find((v) => v.localService && v.lang.startsWith(language)) ?? voices.find((v) => v.localService) ?? null;

export function speak(text, language) {
  const voice = localVoice(synth()?.getVoices() ?? [], language?.slice(0, 2));
  if (!voice) return false;
  synth().cancel();
  const words = new SpeechSynthesisUtterance(text);
  words.voice = voice;
  synth().speak(words);
  return true;
}

export const stopSpeaking = () => synth()?.cancel();

// File: client/src/lib/speech.js
// End of file