// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/emoji.js
// Purpose : The emoji offered by the picker in the message box: eighty common
//           ones - faces, hands, hearts, symbols, food and celebrations - as plain
//           text characters. They are inserted into the message like typed text, so
//           they travel inside the encrypted message and nothing is fetched from any
//           server or image host. The list is checked by a test for duplicates and
//           stray whitespace.
// =============================================================================
export const EMOJI = [
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍', '🥰', '😘', '😋',
  '😛', '😜', '🤪', '🤔', '🤨', '😐', '😑', '🙄', '😏', '😴', '😮', '😲', '😳', '🥺', '😢', '😭',
  '😤', '😡', '🤯', '😱', '🥵', '🥶', '😷', '🤒', '🤝', '👍', '👎', '👏', '🙌', '🙏', '💪', '👋',
  '🤞', '👌', '🤟', '👀', '❤', '🧡', '💛', '💚', '💙', '💜', '🖤', '💔', '🔥', '✨', '🎉', '🎂',
  '🎁', '⭐', '🌙', '🌈', '☕', '🍕', '🍔', '🍟', '🍎', '⚽', '🎵', '💡', '✅', '❌', '❓', '💯',
];

// File: client/src/lib/emoji.js
// End of file