import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

// jsdom lacks implementation for these; provide stable no-ops.
window.scrollTo = vi.fn()
window.confirm = vi.fn(() => true)

// jsdom does not implement constraint validation, so forms with `required`
// inputs would silently skip onSubmit in tests. Let the app's own validation
// handle it instead.
HTMLFormElement.prototype.checkValidity = () => true
HTMLFormElement.prototype.reportValidity = () => true

if (!('ResizeObserver' in window)) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
}
