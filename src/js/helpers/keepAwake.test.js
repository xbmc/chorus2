'use strict';

// Usage: node src/js/helpers/keepAwake.test.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const coffee = require('grunt-contrib-coffee/node_modules/coffee-script');

async function testKeepAwake(hasVideo) {
  const listeners = new Map();
  const documentListeners = new Map();
  const appListeners = new Map();
  const notifications = [];
  const debugMessages = [];
  let wakeLock;
  let resolveEnable;
  let rejectEnable;
  let requests = 0;
  let disables = 0;
  class NoSleep {
    constructor() {
      wakeLock = this;
      this.isEnabled = false;
      if (hasVideo) this.noSleepVideo = { muted: false };
    }
    enable() {
      requests++;
      return new Promise((resolve, reject) => {
        resolveEnable = () => { this.isEnabled = true; resolve(); };
        rejectEnable = reject;
      });
    }
    disable() { disables++; this.isEnabled = false; }
  }
  const helpers = {};
  const Kodi = {
    execute: (...args) => notifications.push(args),
    vent: { on(name, callback) { appListeners.set(name, callback); } }
  };
  const window = {
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name) { listeners.delete(name); }
  };
  const document = {
    hidden: false,
    addEventListener(name, callback) { documentListeners.set(name, callback); }
  };
  vm.runInNewContext(coffee.compile(
    fs.readFileSync('src/js/helpers/keepAwake.js.coffee', 'utf8'),
    { bare: true }
  ), {
    helpers, window, document, NoSleep, Promise,
    console: { error() {}, debug: message => debugMessages.push(message) },
    Kodi,
    tr: text => text
  });
  const flush = () => new Promise(resolve => setImmediate(resolve));
  const keepAwake = helpers.keepAwake;

  assert.strictEqual(listeners.size, 0);
  documentListeners.get('visibilitychange')();
  assert.strictEqual(requests, 0);
  keepAwake.configure(true);
  assert.strictEqual(requests, 1);
  keepAwake.configure(true);
  assert.strictEqual(requests, 1);
  document.hidden = true;
  documentListeners.get('visibilitychange')();
  assert.strictEqual(requests, 1);
  document.hidden = false;
  documentListeners.get('visibilitychange')();
  assert.strictEqual(requests, 1);
  listeners.get('touchstart')();
  assert.strictEqual(requests, 1);
  if (hasVideo) assert.strictEqual(wakeLock.noSleepVideo.muted, true);
  listeners.get('click')();
  assert.strictEqual(requests, 1);
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, true);
  assert.strictEqual(listeners.size, 5);
  listeners.get('click')();
  assert.strictEqual(requests, 1);
  assert.deepStrictEqual(debugMessages, ['[keep-awake] enabled']);
  keepAwake.configure(false);
  assert.strictEqual(wakeLock.isEnabled, false);
  assert.deepStrictEqual(debugMessages, ['[keep-awake] enabled', '[keep-awake] disabled']);

  keepAwake.configure(true);
  assert.strictEqual(requests, 2);
  keepAwake.configure(false);
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, false);
  assert.ok(disables >= 3);

  keepAwake.configure(true);
  rejectEnable(new Error('denied'));
  await flush();
  assert.strictEqual(notifications.length, 1);
  assert.ok(listeners.has('click'));
  listeners.get('click')();
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, true);
  document.hidden = true;
  documentListeners.get('visibilitychange')();
  assert.strictEqual(requests, 4);
  document.hidden = false;
  documentListeners.get('visibilitychange')();
  assert.strictEqual(requests, 4);
  keepAwake.configure(false);
  assert.strictEqual(listeners.size, 0);

  keepAwake.configure(true);
  document.hidden = true;
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, false);
  document.hidden = false;
  documentListeners.get('visibilitychange')();
  assert.strictEqual(requests, 6);
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, true);

  Kodi.kodiPolling = { failures: 1 };
  appListeners.get('polling:update')();
  assert.strictEqual(wakeLock.isEnabled, true);
  Kodi.kodiPolling.failures = 2;
  appListeners.get('polling:update')();
  assert.strictEqual(wakeLock.isEnabled, false);
  assert.strictEqual(listeners.size, 5);
  listeners.get('click')();
  assert.strictEqual(requests, 6);

  Kodi.kodiPolling.failures = 0;
  appListeners.get('polling:update')();
  assert.strictEqual(requests, 7);
  Kodi.kodiPolling.failures = 2;
  appListeners.get('polling:update')();
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, false);

  Kodi.kodiPolling.failures = 0;
  appListeners.get('polling:update')();
  assert.strictEqual(requests, 8);
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, true);
  keepAwake.configure(false);
  Kodi.kodiPolling.failures = 2;
  appListeners.get('polling:update')();
  Kodi.kodiPolling.failures = 0;
  appListeners.get('polling:update')();
  assert.strictEqual(requests, 8);
  assert.strictEqual(listeners.size, 0);

  Kodi.kodiPolling.failures = 2;
  appListeners.get('polling:update')();
  keepAwake.configure(true);
  assert.strictEqual(listeners.size, 5);
  listeners.get('click')();
  assert.strictEqual(requests, 8);
  Kodi.kodiPolling.failures = 0;
  appListeners.get('polling:update')();
  assert.strictEqual(requests, 9);
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, true);
  keepAwake.configure(false);
  assert.strictEqual(listeners.size, 0);

  document.hidden = true;
  keepAwake.configure(true);
  assert.strictEqual(requests, 9);
  document.hidden = false;
  documentListeners.get('visibilitychange')();
  assert.strictEqual(requests, 10);
  resolveEnable();
  await flush();
  assert.strictEqual(wakeLock.isEnabled, true);
  keepAwake.configure(false);
}

async function testNativeReleaseLogging() {
  const messages = [];
  const listeners = new Map();
  let release;
  let wakeLock;
  let requests = 0;
  class NoSleep {
    enable() {
      requests++;
      this.isEnabled = true;
      wakeLock = this._wakeLock = {
        released: false,
        addEventListener(name, callback) { if (name === 'release') release = callback; }
      };
      return Promise.resolve();
    }
    disable() {
      if (this._wakeLock && !this._wakeLock.released) {
        this._wakeLock.released = true;
        release();
      }
      this._wakeLock = null;
    }
  }
  const helpers = {};
  vm.runInNewContext(coffee.compile(
    fs.readFileSync('src/js/helpers/keepAwake.js.coffee', 'utf8'),
    { bare: true }
  ), {
    helpers, NoSleep, Promise,
    window: {
      addEventListener(name, callback) { listeners.set(name, callback); },
      removeEventListener(name) { listeners.delete(name); }
    },
    document: { hidden: false, addEventListener() {} },
    console: { error() {}, debug: message => messages.push(message) },
    Kodi: { execute() {}, vent: { on() {} } },
    tr: text => text
  });
  helpers.keepAwake.configure(true);
  listeners.get('click')();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepStrictEqual(messages, ['[keep-awake] enabled']);
  listeners.get('click')();
  assert.strictEqual(requests, 1);
  wakeLock.released = true;
  release();
  assert.deepStrictEqual(messages, ['[keep-awake] enabled', '[keep-awake] disabled']);
  listeners.get('click')();
  await new Promise(resolve => setImmediate(resolve));
  assert.strictEqual(requests, 2);
}

async function main() {
  await testKeepAwake(true);
  await testKeepAwake(false);
  await testNativeReleaseLogging();
  console.log('Keep awake tests passed');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
