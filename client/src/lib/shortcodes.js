// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/shortcodes.js
// Purpose : Turns a few common :shortcodes: into emoji as a message is sent. Text between
//           backticks is code and is left alone; so are unknown names.
// =============================================================================
const EMOJI = {
  smile: '😄', joy: '😂', wink: '😉', heart: '❤️', thumbsup: '👍', thumbsdown: '👎',
  fire: '🔥', tada: '🎉', thinking: '🤔', cry: '😢', eyes: '👀', pray: '🙏',
  clap: '👏', rocket: '🚀', check: '✅', x: '❌', wave: '👋', ok: '👌',
};

export function withEmoji(text) {
  return text
    .split(/(```[\s\S]*?```|`[^`\n]*`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/:([a-z]+):/g, (all, name) => EMOJI[name] ?? all)))
    .join('');
}

// File: client/src/lib/shortcodes.js
// End of file
