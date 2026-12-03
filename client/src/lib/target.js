// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/target.js
// Purpose : Tells a component which chat is open, from the URL: useChatTarget()
//           returns { kind: 'direct', id } on "#/chat/<id>", { kind: 'group', id }
//           on "#/group/<id>" and null elsewhere. The result is memoised, so it
//           only changes when the open chat changes (safe in effect dependency
//           lists). It lets components that sit deep inside a chat - the message
//           box tools - know where to send without every chat view having to pass
//           the information down.
// =============================================================================
import { useMemo } from 'react';
import { match, usePath } from './router.js';

export function useChatTarget() {
  const path = usePath();
  const direct = match('/chat/:peerId', path);
  const group = match('/group/:groupId', path);
  const kind = direct ? 'direct' : group ? 'group' : null;
  const id = direct ? direct.peerId : group ? group.groupId : null;
  return useMemo(() => (kind ? { kind, id } : null), [kind, id]);
}

// File: client/src/lib/target.js
// End of file