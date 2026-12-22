import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setMockConfig } from '../../api/config'
import type { Order } from '../../api/types'
import { createOrder } from '../../api/orders'
import { formatDate, formatRupees, todayIso, toIsoDate } from '../../lib/format'
import { renderWithProviders } from '../../test/render'
import { useCartStore } from '../cart/cartStore'
import { OrderPage } from './OrderPage'

vi.mock('../../api/orders', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/orders')>()
  return { ...actual, createOrder: vi.fn(actual.createOrder) }
})

const createOrderSpy = vi.mocked(createOrder)

beforeEach(() => {
  createOrderSpy.mockClear()
})

afterEach(() => {
  useCartStore.setState({ carts: {} })
})

async function renderPage() {
  renderWithProviders(<OrderPage />)
  await screen.findByText('Aravana')
  await waitFor(() => expect(screen.getByRole('combobox', { name: 'Collection counter' })).toBeEnabled())
}

async function fillValidForm() {
  await userEvent.type(screen.getByRole('textbox', { name: 'Devotee name' }), 'Lakshmi')
  await userEvent.type(screen.getByRole('textbox', { name: 'Phone number' }), '98470 12345')
  const counter = screen.getByRole('combobox', { name: 'Collection counter' })
  await userEvent.selectOptions(counter, within(counter).getAllByRole('option')[1] as HTMLOptionElement)
  await userEvent.type(screen.getByLabelText('Collection date'), todayIso())
}

function placeOrder() {
  return userEvent.click(screen.getByRole('button', { name: 'Place order' }))
}

describe('Order form', () => {
  it('labels name, phone, counter and date fields with counters of the selected temple', async () => {
    await renderPage()
    expect(screen.getByRole('textbox', { name: 'Devotee name' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Phone number' })).toBeInTheDocument()
    expect(screen.getByLabelText('Collection date')).toBeInTheDocument()
    const counter = screen.getByRole('combobox', { name: 'Collection counter' })
    expect(counter).toHaveTextContent(/counter/i)
    expect(within(counter).getAllByRole('option').length).toBeGreaterThan(2)
  })

  it('shows a message next to each invalid field and links it to the input', async () => {
    await renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await placeOrder()
    const name = screen.getByRole('textbox', { name: 'Devotee name' })
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription('Enter the devotee name')
    expect(screen.getByRole('textbox', { name: 'Phone number' })).toHaveAccessibleDescription(
      'Enter a 10-digit mobile number starting with 6, 7, 8 or 9',
    )
    expect(screen.getByRole('combobox', { name: 'Collection counter' })).toHaveAccessibleDescription(
      'Choose a collection counter',
    )
    expect(screen.getByLabelText('Collection date')).toHaveAccessibleDescription('Choose a collection date')
    expect(createOrderSpy).not.toHaveBeenCalled()
  })

  it('rejects a short name and a phone that does not start with 6 to 9', async () => {
    await renderPage()
    await userEvent.type(screen.getByRole('textbox', { name: 'Devotee name' }), 'L')
    await userEvent.type(screen.getByRole('textbox', { name: 'Phone number' }), '5847012345')
    await placeOrder()
    expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument()
    expect(screen.getByText('Enter a 10-digit mobile number starting with 6, 7, 8 or 9')).toBeInTheDocument()
  })

  it('rejects a collection date in the past', async () => {
    await renderPage()
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    await userEvent.type(screen.getByLabelText('Collection date'), toIsoDate(yesterday))
    await placeOrder()
    expect(screen.getByText("Collection date can't be in the past")).toBeInTheDocument()
  })

  it('submits valid values with today allowed and spaces removed from the phone', async () => {
    await renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm()
    await placeOrder()
    await screen.findByRole('heading', { name: 'Order placed' })
    expect(createOrderSpy).toHaveBeenCalledTimes(1)
    expect(createOrderSpy.mock.calls[0]?.[0]).toMatchObject({
      devoteeName: 'Lakshmi',
      phone: '9847012345',
      collectionDate: todayIso(),
    })
  })

  it('blocks submitting with an empty cart', async () => {
    await renderPage()
    await fillValidForm()
    await placeOrder()
    expect(screen.getByRole('alert')).toHaveTextContent('Add at least one prasadam item to your cart before ordering.')
    expect(createOrderSpy).not.toHaveBeenCalled()
  })

  it('keeps the form draft across a refresh', async () => {
    await renderPage()
    await userEvent.type(screen.getByRole('textbox', { name: 'Devotee name' }), 'Lakshmi')
    await userEvent.type(screen.getByRole('textbox', { name: 'Phone number' }), '9847012345')
    renderWithProviders(<OrderPage />)
    const names = await screen.findAllByRole('textbox', { name: 'Devotee name' })
    expect(names.at(-1)).toHaveValue('Lakshmi')
    expect(screen.getAllByRole('textbox', { name: 'Phone number' }).at(-1)).toHaveValue('9847012345')
  })

  it('shows a counters error with Try again that recovers', async () => {
    setMockConfig('counters', { failureRate: 1 })
    renderWithProviders(<OrderPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load collection counters')
    setMockConfig('counters', { failureRate: 0 })
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Collection counter' })).toBeEnabled())
  })

  it('shows the counter field disabled while counters load and still reports its error', async () => {
    setMockConfig('counters', { minDelayMs: 10_000, maxDelayMs: 10_000 })
    renderWithProviders(<OrderPage />)
    await screen.findByText('Aravana')
    expect(screen.getByRole('status', { name: 'Loading counters' })).toBeInTheDocument()
    const counter = screen.getByRole('combobox', { name: 'Collection counter' })
    expect(counter).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await placeOrder()
    expect(counter).toHaveAccessibleDescription('Choose a collection counter')
  })

  it('resets the counter when the temple changes', async () => {
    await renderPage()
    const counter = screen.getByRole('combobox', { name: 'Collection counter' })
    await userEvent.selectOptions(counter, within(counter).getAllByRole('option')[1] as HTMLOptionElement)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Temple' }), 'ettumanoor')
    await screen.findByText('Palpayasam')
    expect(await screen.findByRole('combobox', { name: 'Collection counter' })).toHaveValue('')
  })
})

describe('Placing an order', () => {
  async function addItemAndFill() {
    await renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm()
  }

  it('sends temple, counter, devotee, date and cart lines to createOrder', async () => {
    await addItemAndFill()
    const counter = screen.getByRole('combobox', { name: 'Collection counter' })
    const counterId = (counter as HTMLSelectElement).value
    await placeOrder()
    await screen.findByRole('heading', { name: 'Order placed' })
    expect(createOrderSpy).toHaveBeenCalledWith({
      templeId: 'sabarimala',
      counterId,
      devoteeName: 'Lakshmi',
      phone: '9847012345',
      collectionDate: todayIso(),
      lines: [{ itemId: expect.any(String) as string, quantity: 1 }],
    })
  })

  it('creates exactly one order on double click', async () => {
    setMockConfig('createOrder', { minDelayMs: 50, maxDelayMs: 50 })
    await addItemAndFill()
    await userEvent.dblClick(screen.getByRole('button', { name: 'Place order' }))
    await screen.findByRole('heading', { name: 'Order placed' })
    expect(createOrderSpy).toHaveBeenCalledTimes(1)
  })

  it('disables the button and shows Placing order... while pending', async () => {
    setMockConfig('createOrder', { minDelayMs: 50, maxDelayMs: 50 })
    await addItemAndFill()
    await placeOrder()
    expect(await screen.findByRole('button', { name: 'Placing order...' })).toBeDisabled()
    await screen.findByRole('heading', { name: 'Order placed' })
  })

  it('keeps cart and form after a failure and succeeds on the next try', async () => {
    setMockConfig('createOrder', { failureRate: 1 })
    await addItemAndFill()
    await placeOrder()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not place the order.')
    expect(screen.getByRole('textbox', { name: 'Devotee name' })).toHaveValue('Lakshmi')
    expect(screen.getByRole('textbox', { name: 'Phone number' })).toHaveValue('98470 12345')
    expect(screen.getByRole('button', { name: 'Remove Aravana' })).toBeInTheDocument()
    setMockConfig('createOrder', { failureRate: 0 })
    await placeOrder()
    expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  })

  it('shows the server message when the order is rejected', async () => {
    createOrderSpy.mockRejectedValueOnce(new Error('One of the items is no longer available.'))
    await addItemAndFill()
    await placeOrder()
    expect(await screen.findByRole('alert')).toHaveTextContent('One of the items is no longer available.')
  })

  it('confirms with order number, counter, date and total and empties the cart and draft', async () => {
    await addItemAndFill()
    const counter = screen.getByRole('combobox', { name: 'Collection counter' }) as HTMLSelectElement
    const counterName = counter.selectedOptions[0]?.textContent ?? ''
    await placeOrder()
    const confirmation = await screen.findByRole('region', { name: 'Order placed' })
    expect(screen.getByRole('heading', { name: 'Order placed' })).toHaveFocus()
    const order = await (createOrderSpy.mock.results[0]?.value as Promise<Order>)
    expect(confirmation).toHaveTextContent(order.orderNumber)
    expect(confirmation).toHaveTextContent(counterName)
    expect(confirmation).toHaveTextContent(formatDate(todayIso()))
    expect(confirmation).toHaveTextContent(formatRupees(order.total))
    expect(useCartStore.getState().carts.sabarimala).toEqual([])
    expect(localStorage.getItem('prasadam-order-draft')).toBeNull()
  })

  it('keeps the confirmation after a refresh until Place another order', async () => {
    await addItemAndFill()
    await placeOrder()
    await screen.findByRole('heading', { name: 'Order placed' })
    cleanup()
    renderWithProviders(<OrderPage />)
    expect(screen.getAllByRole('heading', { name: 'Order placed' })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Place another order' }))
    expect(await screen.findAllByText('Aravana')).not.toHaveLength(0)
    expect(screen.getByRole('textbox', { name: 'Devotee name' })).toHaveValue('')
  })

  it('moves focus to the first invalid field and announces field errors', async () => {
    await renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await placeOrder()
    expect(screen.getByRole('textbox', { name: 'Devotee name' })).toHaveFocus()
    expect(screen.getAllByRole('alert').map((alert) => alert.textContent)).toContain('Enter the devotee name')
  })

  it('moves focus to the error message when placing the order fails', async () => {
    await renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm()
    setMockConfig('createOrder', { failureRate: 1 })
    await placeOrder()
    expect(await screen.findByText(/Could not place the order/)).toHaveFocus()
  })

})
