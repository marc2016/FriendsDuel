import '@testing-library/jest-dom/vitest'

// jsdom does not implement scrolling and would report every call as an error.
window.scrollTo = () => {}
