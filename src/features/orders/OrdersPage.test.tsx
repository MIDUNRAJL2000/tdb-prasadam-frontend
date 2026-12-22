import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { setMockConfig } from '../../api/config'
import { createSeedOrders } from '../../api/data/seed'
import { OrdersPage } from './OrdersPage'

function LocationSearch() {
  return <output aria-label="Current search">{useLocation().search}</output>
}

function renderOrders(path = '/orders') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <OrdersPage />
        <LocationSearch />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

async function orderNames() {
  const list = await screen.findByRole('list', { name: 'Orders' })
  return within(list).getAllByRole('heading', { level: 2 })
}

function currentSearch() {
  return screen.getByRole('status', { name: 'Current search' }).textContent
}

describe('OrdersPage', () => {
  it('lists orders with collection date, devotee name, items, total and status', async () => {
    renderOrders()
    expect(screen.getByRole('status', { name: 'Loading orders' })).toBeInTheDocument()
    expect(await orderNames()).toHaveLength(10)
    const firstOrder = screen.getAllByRole('listitem')[0]
    expect(within(firstOrder).getByText(/Collect on/)).toBeInTheDocument()
    expect(within(firstOrder).getByText(/^Total ₹/)).toBeInTheDocument()
    expect(within(firstOrder).getAllByText(/ x \d+$/).length).toBeGreaterThan(0)
    expect(within(firstOrder).getByText(/^(Confirmed|Collected|Cancelled)$/)).toBeInTheDocument()
  })

  it('pages through orders ten at a time', async () => {
    const user = userEvent.setup()
    renderOrders()
    expect(await screen.findByText('Page 1 of 5')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Page 2 of 5')).toBeInTheDocument()
    expect(currentSearch()).toBe('?page=2')
  })

  it('filters by status and goes back to the first page', async () => {
    const user = userEvent.setup()
    renderOrders('/orders?page=3')
    expect(await screen.findByText('Page 3 of 5')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Status'), 'Collected')
    expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument()
    expect(currentSearch()).toBe('?status=collected')
    expect(screen.queryByText('Confirmed', { selector: 'p' })).not.toBeInTheDocument()
    expect(screen.getAllByText('Collected', { selector: 'p' })).toHaveLength(10)
  })

  it('filters by collection date', async () => {
    const user = userEvent.setup()
    renderOrders()
    await orderNames()
    const date = createSeedOrders()[0].collectionDate
    await user.type(screen.getByLabelText('Collection date'), date)
    expect(await screen.findByText(`?date=${date}`, { selector: 'output' })).toBeInTheDocument()
    expect(await orderNames()).toHaveLength(4)
  })

  it('searches by partial phone digits after a short pause', async () => {
    const user = userEvent.setup()
    renderOrders('/orders?page=2')
    await orderNames()
    await user.type(screen.getByLabelText('Phone number'), '98460000')
    expect(currentSearch()).toBe('?page=2')
    expect(await screen.findByText('?phone=98460000', { selector: 'output' })).toBeInTheDocument()
    expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument()
    expect(await orderNames()).toHaveLength(1)
  })

  it('keeps filters and page from the URL after a refresh', async () => {
    renderOrders('/orders?status=confirmed&page=2&phone=9')
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument()
    expect(screen.getByLabelText('Status')).toHaveValue('confirmed')
    expect(screen.getByLabelText('Phone number')).toHaveValue('9')
  })

  it('clamps a page beyond the last page to the last page', async () => {
    renderOrders('/orders?page=99')
    expect(await screen.findByText('Page 5 of 5')).toBeInTheDocument()
    expect(currentSearch()).toBe('?page=5')
  })

  it('shows an empty state that clears the filters', async () => {
    const user = userEvent.setup()
    renderOrders('/orders?phone=1234567')
    await screen.findByText('No orders match these filters')
    const [emptyState] = screen
      .getAllByRole('status')
      .filter((element) => within(element).queryByText('No orders match these filters'))
    await user.click(within(emptyState).getByRole('button', { name: 'Clear filters' }))
    expect(await orderNames()).toHaveLength(10)
    expect(screen.getByLabelText('Phone number')).toHaveValue('')
  })

  it('shows an error with a working Try again action', async () => {
    const user = userEvent.setup()
    setMockConfig('orders', { failureRate: 1 })
    renderOrders()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load orders')
    setMockConfig('orders', { failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await orderNames()).toHaveLength(10)
  })

  it('cancels a confirmed order after confirming inline', async () => {
    const user = userEvent.setup()
    renderOrders('/orders?status=confirmed')
    const [firstHeading] = await orderNames()
    const order = firstHeading.closest('li')!
    await user.click(within(order).getByRole('button', { name: 'Cancel order' }))
    await user.click(within(order).getByRole('button', { name: 'Keep order' }))
    await user.click(within(order).getByRole('button', { name: 'Cancel order' }))
    await user.click(within(order).getByRole('button', { name: 'Yes, cancel order' }))
    expect(await within(order).findByText('Cancelled')).toBeInTheDocument()
    expect(within(order).queryByRole('button', { name: /cancel order/i })).not.toBeInTheDocument()
  })

  it('disables the confirm button while cancelling', async () => {
    const user = userEvent.setup()
    setMockConfig('cancelOrder', { minDelayMs: 50, maxDelayMs: 50 })
    renderOrders('/orders?status=confirmed')
    const order = (await orderNames())[0].closest('li')!
    await user.click(within(order).getByRole('button', { name: 'Cancel order' }))
    await user.click(within(order).getByRole('button', { name: 'Yes, cancel order' }))
    expect(within(order).getByRole('button', { name: 'Cancelling...' })).toBeDisabled()
    expect(await within(order).findByText('Cancelled')).toBeInTheDocument()
  })

  it('shows an error on the row and keeps the status when cancelling fails', async () => {
    const user = userEvent.setup()
    setMockConfig('cancelOrder', { failureRate: 1 })
    renderOrders('/orders?status=confirmed')
    const order = (await orderNames())[0].closest('li')!
    await user.click(within(order).getByRole('button', { name: 'Cancel order' }))
    await user.click(within(order).getByRole('button', { name: 'Yes, cancel order' }))
    expect(await within(order).findByRole('alert')).toHaveTextContent('Could not cancel this order.')
    expect(within(order).getByText('Confirmed')).toBeInTheDocument()
    expect(within(order).getByRole('button', { name: 'Yes, cancel order' })).toBeEnabled()
  })

  it('offers no cancel button for collected or cancelled orders', async () => {
    renderOrders('/orders?status=collected')
    await orderNames()
    expect(screen.queryByRole('button', { name: 'Cancel order' })).not.toBeInTheDocument()
  })
})
