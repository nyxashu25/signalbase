import '@testing-library/jest-dom/vitest';

// jsdom has no window.matchMedia. The video player asks it how wide the
// window is; this one always answers no, as on a phone.
if (typeof globalThis.matchMedia === 'undefined') {
  globalThis.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false;
    },
  });
}

// Same story for ResizeObserver, which cmdk's command palette calls on mount.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// RTK Query's fetchBaseQuery always builds a `new Request(url, ...)`, even
// with a stubbed global fetch (see @reduxjs/toolkit/dist/query/rtk-query.*
// — the Request is constructed outside its own try/catch). In jsdom, the
// global Request is Node's undici implementation, which — unlike a real
// browser — has no implicit document base and throws on the app's relative
// "/api/v1/..." URLs. Resolve them against jsdom's window.location instead.
const OriginalRequest = globalThis.Request;
globalThis.Request = class extends OriginalRequest {
  constructor(input, init) {
    if (typeof input === 'string' && input.startsWith('/')) {
      input = new URL(input, window.location.origin).toString();
    }
    super(input, init);
  }
};
