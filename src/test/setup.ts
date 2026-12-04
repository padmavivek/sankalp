import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() { /* jsdom has no layout engine; charts still render structurally. */ }
    unobserve() { /* no-op */ }
    disconnect() { /* no-op */ }
  } as unknown as typeof ResizeObserver;
}
