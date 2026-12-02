// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Avatar.jsx
// Purpose : A round avatar showing the first two letters of a username on a
//           background colour derived from the name (the same name always gets
//           the same colour, no images or network requests involved). Purely
//           decorative, so it is hidden from screen readers; the name next to it
//           carries the meaning.
// =============================================================================
function hue(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

export default function Avatar({ name, size = 40 }) {
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.4, background: `hsl(${hue(name)} 45% 40%)` }}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

// File: client/src/components/Avatar.jsx
// End of file