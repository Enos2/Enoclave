// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/50-call.jsx
// Purpose : The 📞 and 📹 buttons in the message box row (a composerTools
//           plug-in), for DIRECT chats only (calls are between two people).
//           Clicking one starts a voice or video call with the person of the open
//           chat (actions/calls.js asks for microphone/camera permission, sets the
//           call up and shows the call screen). The buttons are disabled while
//           another call is in progress, while the chat is not ready, and when the
//           person is blocked. The server decides whether the call may go through
//           (people you have chatted with or added; someone who blocked you or is
//           busy simply never answers - you are not told which); an immediate
//           problem such as an unsupported browser is shown in the chat's error
//           banner.
// =============================================================================
import { startCall } from '../../actions/calls.js';
import { useStore } from '../../lib/store.js';

export default function CallTool({ ctx, disabled, onError }) {
  const phase = useStore((s) => s.call.phase);
  if (ctx?.kind !== 'direct') return null;
  const busy = phase !== 'idle' && phase !== 'ended';

  const start = (kind) => {
    onError('');
    startCall(ctx.id, kind).catch((err) => onError(err.message));
  };

  return (
    <>
      <button type="button" className="ghost tool" disabled={disabled || busy} onClick={() => start('audio')} title="Voice call" aria-label="Voice call">📞</button>
      <button type="button" className="ghost tool" disabled={disabled || busy} onClick={() => start('video')} title="Video call" aria-label="Video call">📹</button>
    </>
  );
}

// File: client/src/plugins/composerTools/50-call.jsx
// End of file