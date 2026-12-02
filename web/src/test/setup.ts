import '@testing-library/jest-dom/vitest'

// jsdom does not implement scrolling and would report every call as an error.
window.scrollTo = () => {}

// jsdom does not implement media queries; pages see a device with animations on unless a test says otherwise.
window.matchMedia = (query: string) => ({ matches: false, media: query }) as MediaQueryList
