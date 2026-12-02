// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Group.jsx
// Purpose : The page for one group chat at "#/group/<groupId>" (auto-registered
//           by lib/registry.js through its exported route). The shell passes the
//           :groupId parameter as a prop and gives the page a key based on the
//           path, so moving to another group remounts the view cleanly.
// =============================================================================
import GroupChatView from '../components/GroupChatView.jsx';

export const route = { path: '/group/:groupId' };

export default function GroupPage({ groupId }) {
  return <GroupChatView groupId={groupId} />;
}

// File: client/src/pages/Group.jsx
// End of file