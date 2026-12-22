import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { renderWithProviders } from './test/render'

describe('App', () => {
  it('navigates between the order page and the orders page', async () => {
    renderWithProviders(<App />)
    expect(screen.getByRole('heading', { name: 'Order prasadam' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Orders' }))
    expect(screen.getByRole('heading', { name: 'Orders' })).toBeInTheDocument()
  })
})
