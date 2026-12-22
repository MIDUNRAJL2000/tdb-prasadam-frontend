import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../../test/render'
import { OrderPage } from '../order/OrderPage'
import { useCartStore } from './cartStore'

async function renderPage(route = '/') {
  renderWithProviders(<OrderPage />, { route })
  await screen.findByText('Aravana')
}

function addToCart(name: string) {
  return userEvent.click(screen.getByRole('button', { name: `Add ${name} to cart` }))
}

afterEach(() => {
  useCartStore.setState({ carts: {} })
})

describe('Cart', () => {
  it('adds an item and increases its quantity when added again', async () => {
    await renderPage()
    await addToCart('Aravana')
    expect(screen.getByRole('status', { name: 'Quantity of Aravana' })).toHaveTextContent('1')
    await addToCart('Aravana')
    expect(screen.getByRole('status', { name: 'Quantity of Aravana' })).toHaveTextContent('2')
  })

  it('shows line totals and the cart total in rupees', async () => {
    await renderPage()
    await addToCart('Aravana')
    await addToCart('Aravana')
    await addToCart('Appam')
    expect(screen.getByLabelText('Line total for Aravana')).toHaveTextContent('₹200')
    expect(screen.getByLabelText('Line total for Appam')).toHaveTextContent('₹50')
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹250')
  })

  it('increases, decreases and removes lines', async () => {
    await renderPage()
    await addToCart('Aravana')
    const decrease = screen.getByRole('button', { name: 'Decrease quantity of Aravana' })
    expect(decrease).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity of Aravana' }))
    expect(screen.getByRole('status', { name: 'Quantity of Aravana' })).toHaveTextContent('2')
    await userEvent.click(decrease)
    expect(screen.getByRole('status', { name: 'Quantity of Aravana' })).toHaveTextContent('1')
    await userEvent.click(screen.getByRole('button', { name: 'Remove Aravana' }))
    expect(screen.queryByRole('status', { name: 'Quantity of Aravana' })).not.toBeInTheDocument()
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument()
  })

  it('caps the quantity at 20 per item', async () => {
    await renderPage()
    await addToCart('Aravana')
    const increase = screen.getByRole('button', { name: 'Increase quantity of Aravana' })
    for (let step = 0; step < 19; step += 1) await userEvent.click(increase)
    expect(screen.getByRole('status', { name: 'Quantity of Aravana' })).toHaveTextContent('20')
    expect(increase).toBeDisabled()
    await addToCart('Aravana')
    expect(screen.getByRole('status', { name: 'Quantity of Aravana' })).toHaveTextContent('20')
  })

  it('keeps the cart in local storage across a refresh', async () => {
    await renderPage()
    await addToCart('Appam')
    const saved = localStorage.getItem('prasadam-cart') ?? ''
    expect(saved).toContain('sb-appam')
    act(() => useCartStore.setState({ carts: {} }))
    expect(screen.queryByRole('status', { name: 'Quantity of Appam' })).not.toBeInTheDocument()
    localStorage.setItem('prasadam-cart', saved)
    await act(() => useCartStore.persist.rehydrate())
    expect(await screen.findByRole('status', { name: 'Quantity of Appam' })).toHaveTextContent('1')
  })

  it('keeps a separate cart per temple', async () => {
    await renderPage()
    await addToCart('Aravana')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Temple' }), 'ettumanoor')
    await screen.findByText('Palpayasam')
    expect(screen.queryByRole('status', { name: 'Quantity of Aravana' })).not.toBeInTheDocument()
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument()
  })
})
