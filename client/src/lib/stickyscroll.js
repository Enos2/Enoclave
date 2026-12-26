// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/stickyscroll.js
// Purpose : Keeps a message list at the bottom only while the reader is there. A new message
//           of your own always scrolls down; someone else's, arriving while you read back, only
//           raises the "unseen" flag. Give listRef and onScroll to the scrolling element.
// =============================================================================
import { useEffect, useRef, useState } from 'react';

const NEAR = 80; // pixels from the bottom that still count as "at the bottom"

export function useStickyScroll(newest) {
  const listRef = useRef(null);
  const atBottom = useRef(true);
  const [unseen, setUnseen] = useState(false);

  function jump() {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    atBottom.current = true;
    setUnseen(false);
  }

  function onScroll() {
    const el = listRef.current;
    atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR;
    if (atBottom.current) setUnseen(false);
  }

  useEffect(() => {
    if (!newest) return;
    if (atBottom.current || newest.mine) jump();
    else setUnseen(true);
  }, [newest?.id]);

  return { listRef, onScroll, unseen, jump };
}

// File: client/src/lib/stickyscroll.js
// End of file
