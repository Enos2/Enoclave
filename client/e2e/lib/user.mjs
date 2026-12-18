// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/lib/user.mjs
// Purpose : One simulated person in the end-to-end tests: a separate browser
//           CONTEXT (its own cookies and IndexedDB - so its own encryption keys,
//           exactly like another device) with one page, plus the actions a person
//           performs, written the way a person would find things: by visible text,
//           accessible names and labels. createUser(browser, label, tag, options)
//           builds one (microphone and camera permission granted, downloads
//           allowed, confirmation dialogs accepted, generous default timeouts, and
//           an init script that switches on the app's debugging window - see
//           src/events/e2e.js) and records what went wrong in the page - console
//           errors and warnings, uncaught page errors, failed requests and HTTP
//           error answers (the expected 401 of the login check is ignored) - so a
//           failing test can show it. DIAGNOSIS HELPERS for failure reports:
//           probe(path) asks the API as this person and returns "status + start of
//           the answer"; snapshot() returns a short summary of what the app itself
//           holds and which realtime events this browser has received. Actions:
//           register, login, logout, waitReady (the app shows the user and the
//           connection is online), startChatWith / openChat / openGroup (search or
//           list click, then WAIT UNTIL THE CHAT HEADER SHOWS THE WANTED NAME: the
//           message box of the PREVIOUS chat is still on screen for a moment after the
//           click, and text typed into it is lost when the new chat replaces it - the
//           race that broke the first run of the features scenario), send, bubble and
//           msg (find a message by its text), menuAction (open a message's menu and
//           choose an entry), go (a menu link), section (a titled card on the
//           Security page).
// =============================================================================
import { APP, PASSWORD, excerpt, uniqueName } from './util.mjs';

const API = 'http://localhost:5000';

export class User {
  constructor({ label, name, context, page }) {
    this.label = label;
    this.name = name;
    this.context = context;
    this.page = page;
    this.password = PASSWORD;
    this.diag = [];
  }

  note(kind, text) {
    this.diag.push(`${kind}: ${text}`);
    if (this.diag.length > 60) this.diag.shift();
  }

  async probe(path) {
    try {
      const res = await this.context.request.get(`${API}${path}`, { headers: { Origin: APP } });
      return `${res.status()} ${excerpt(await res.text(), 220)}`;
    } catch (err) {
      return `failed: ${excerpt(err.message, 120)}`;
    }
  }

  async snapshot() {
    try {
      const data = await this.page.evaluate(() => {
        const hook = window.__enoclave;
        if (!hook) return null;
        const s = hook.getState();
        const sizes = (o) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k.slice(0, 8), v.length]));
        return {
          phase: s.phase,
          me: s.me?.username,
          connection: s.connection,
          chat: s.direct?.active?.slice(0, 8),
          conversations: (s.direct?.conversations ?? []).map((c) => c.username),
          messages: sizes(s.direct?.messages),
          reactions: Object.keys(s.reactions?.byMessage ?? {}).length,
          requests: (s.requests?.list ?? []).map((r) => r.username),
          groups: (s.groups?.list ?? []).map((g) => g.name),
          polls: sizes(s.polls?.byGroup),
          call: s.call?.phase,
          eventsSeen: hook.seen,
        };
      });
      return data ? excerpt(JSON.stringify(data), 700) : '';
    } catch {
      return '';
    }
  }

  async waitReady() {
    await this.page.locator('.account-name strong', { hasText: `@${this.name}` }).waitFor({ timeout: 30_000 });
    await this.page.locator('.status.online').waitFor({ timeout: 30_000 });
  }

  async register() {
    await this.page.goto('/');
    await this.page.getByRole('button', { name: 'Need an account? Create one' }).click();
    await this.page.getByLabel('Username', { exact: true }).fill(this.name);
    await this.page.getByLabel('Passphrase', { exact: true }).fill(this.password);
    await this.page.getByLabel('Repeat the passphrase').fill(this.password);
    await this.page.getByRole('button', { name: 'Create account' }).click();
    await this.waitReady();
  }

  async fillLogin(name, password) {
    await this.page.getByLabel('Username', { exact: true }).fill(name);
    await this.page.getByLabel('Passphrase', { exact: true }).fill(password);
    await this.page.getByRole('button', { name: 'Log in', exact: true }).click();
  }

  async login() {
    await this.page.goto('/');
    await this.fillLogin(this.name, this.password);
    await this.waitReady();
  }

  async logout() {
    await this.page.locator('summary[aria-label="Menu"]').click();
    await this.page.getByRole('button', { name: 'Log out', exact: true }).click();
    await this.page.getByRole('button', { name: 'Log in', exact: true }).waitFor();
  }

  async reload() {
    await this.page.reload();
    await this.waitReady();
  }

  go(label) {
    return this.page.getByRole('link', { name: label, exact: true }).click();
  }

  // The header of the chat that is OPEN now shows this text (a person "@name" or a group title).
  async chatOpen(headerText) {
    await this.page.locator('.chat-head strong', { hasText: headerText }).waitFor();
    await this.page.getByLabel('Message', { exact: true }).waitFor();
  }

  async startChatWith(name) {
    await this.page.getByLabel('Find a username').fill(name);
    await this.page.locator('.results .chat-item', { hasText: `@${name}` }).click();
    await this.chatOpen(`@${name}`);
  }

  async openChat(name) {
    await this.page.locator('nav.chats a.chat-item', { hasText: `@${name}` }).click();
    await this.chatOpen(`@${name}`);
  }

  async openGroup(title) {
    await this.page.locator('.groups a.chat-item', { hasText: title }).click();
    await this.chatOpen(title);
  }

  async send(text) {
    await this.page.getByLabel('Message', { exact: true }).fill(text);
    await this.page.getByRole('button', { name: 'Send', exact: true }).click();
  }

  bubble(text) {
    return this.page.locator('.messages .bubble', { hasText: text }).first();
  }

  msg(text) {
    return this.page.locator('.messages .msg', { hasText: text }).first();
  }

  async menuAction(text, item) {
    await this.msg(text).getByRole('button', { name: 'Message actions' }).click();
    await this.page.getByRole('menu').getByRole('button', { name: item }).click();
  }

  section(title) {
    return this.page.locator('section.card-section').filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }
}

export async function createUser(browser, label, tag, { name } = {}) {
  const context = await browser.newContext({
    baseURL: APP,
    permissions: ['microphone', 'camera'],
    acceptDownloads: true,
    viewport: { width: 1280, height: 800 },
  });
  context.setDefaultTimeout(20_000);
  context.setDefaultNavigationTimeout(30_000);
  await context.addInitScript(() => {
    window.__ENOCLAVE_E2E__ = true;
  });
  const page = await context.newPage();
  const user = new User({ label, name: name ?? uniqueName(label, tag), context, page });

  page.on('dialog', (dialog) => dialog.accept().catch(() => {}));
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') user.note(`console.${message.type()}`, message.text().slice(0, 300));
  });
  page.on('pageerror', (err) => user.note('pageerror', String(err.message).slice(0, 300)));
  page.on('requestfailed', (request) => {
    let where = request.url();
    try {
      where = new URL(request.url()).pathname;
    } catch {
      /* keep the raw address */
    }
    user.note('requestfailed', `${request.method()} ${where} ${request.failure()?.errorText ?? ''}`);
  });
  page.on('response', (response) => {
    if (response.status() < 400) return;
    const { pathname } = new URL(response.url());
    if (response.status() === 401 && pathname.endsWith('/auth/me')) return;
    user.note('http', `${response.status()} ${response.request().method()} ${pathname}`);
  });
  return user;
}

// File: client/e2e/lib/user.mjs
// End of file