import '@testing-library/jest-dom/vitest'

// jsdom does not implement scrolling and would report every call as an error.
window.scrollTo = () => {}

// jsdom does not implement media queries; pages see a device with animations on unless a test says otherwise.
// The screen is narrow, like a phone, and never changes its size.
window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }) as unknown as MediaQueryList

// jsdom knows no pointer behind an event that a test fires, and refuses to capture it.
Element.prototype.setPointerCapture = () => {}
