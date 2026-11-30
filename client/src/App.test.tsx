import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { vi } from 'vitest'

vi.mock('@/lib/axios', () => ({
  api: {
    post: vi.fn().mockRejectedValue({ response: { status: 401 } }),
  },
}))
import App from './App'

describe('App', () => {
  it('renders the landing page', () => {
    render(<App />)
    expect(screen.getByText(/Plan Smarter/)).toBeInTheDocument()
  })
})
