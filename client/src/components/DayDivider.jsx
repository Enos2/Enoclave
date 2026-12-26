// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/DayDivider.jsx
// Purpose : The date line drawn above the first message of each day.
// =============================================================================
import { dayLabel, sameDay } from '../lib/daylabel.js';

export default function DayDivider({ previous, message }) {
  if (previous && sameDay(previous.createdAt, message.createdAt)) return null;
  return <div className="day-divider">{dayLabel(message.createdAt)}</div>;
}

// File: client/src/components/DayDivider.jsx
// End of file
