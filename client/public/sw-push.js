// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/public/sw-push.js
// Purpose : The DECISIONS of the service worker about notifications, kept in a
//           separate plain script so they can be tested in Node (the service
//           worker loads it with importScripts and it publishes
//           self.EnoclavePush). describe(data) turns the tiny push payload
//           { v, type, chat } into what to show: ONLY a fixed text per type ("New
//           message", "New group message", "Incoming call", "Notifications are
//           working") - the payload never contains message content, and anything
//           unexpected falls back to a plain "New message". The chat id is used only
//           if it is a UUID, to build the address to open ("/#/chat/<id>" or
//           "/#/group/<id>") and a tag, so a newer notification for the same chat
//           replaces the older one. safeUrl(url) accepts only addresses of the form
//           "/#/..." made of letters, digits, slash, dash and underscore and
//           returns "/#/" for everything else, so a notification can never open an
//           outside site.
// =============================================================================
(function publish(scope) {
  var TEXT = {
    message: 'New message',
    group: 'New group message',
    call: 'Incoming call',
    test: 'Notifications are working',
  };
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  function describe(data) {
    var d = data && typeof data === 'object' ? data : {};
    var type = typeof d.type === 'string' && Object.prototype.hasOwnProperty.call(TEXT, d.type) ? d.type : 'message';
    var chat = typeof d.chat === 'string' && UUID.test(d.chat) ? d.chat.toLowerCase() : null;
    var path = '/';
    if (chat && type === 'group') path = '/group/' + chat;
    else if (chat && (type === 'message' || type === 'call')) path = '/chat/' + chat;
    return {
      type: type,
      title: 'Enoclave',
      body: TEXT[type],
      tag: type === 'call' ? 'call' : chat ? 'chat-' + chat : type,
      url: '/#' + path,
      urgent: type === 'call',
    };
  }

  function safeUrl(url) {
    return typeof url === 'string' && /^\/#\/[A-Za-z0-9/_-]{0,80}$/.test(url) ? url : '/#/';
  }

  scope.EnoclavePush = { describe: describe, safeUrl: safeUrl };
})(self);

// File: client/public/sw-push.js
// End of file