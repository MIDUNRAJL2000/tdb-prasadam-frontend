import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setMockConfig } from '../../api/config'
import { todayIso, toIsoDate } from '../../lib/format'
import { renderWithProviders } from '../../test/render'
import { useCartStore } from '../cart/cartStore'
import { OrderPage } from './OrderPage'

afterEach(() => {
  useCartStore.setState({ carts: {} })
})

async function renderPage() {
  const onSubmitOrder = vi.fn()
  renderWithProviders(<OrderPage onSubmitOrder={onSubmitOrder} />)
  await screen.findByText('Aravana')
  await waitFor(() => expect(screen.getByRole('combobox', { name: 'Collection counter' })).toBeEnabled())
  return onSubmitOrder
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
    const onSubmitOrder = await renderPage()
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
    expect(onSubmitOrder).not.toHaveBeenCalled()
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
    const onSubmitOrder = await renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm()
    await placeOrder()
    expect(onSubmitOrder).toHaveBeenCalledTimes(1)
    expect(onSubmitOrder.mock.calls[0]?.[0]).toMatchObject({
      devoteeName: 'Lakshmi',
      phone: '9847012345',
      collectionDate: todayIso(),
    })
  })

  it('blocks submitting with an empty cart', async () => {
    const onSubmitOrder = await renderPage()
    await fillValidForm()
    await placeOrder()
    expect(screen.getByRole('alert')).toHaveTextContent('Add at least one prasadam item to your cart before ordering.')
    expect(onSubmitOrder).not.toHaveBeenCalled()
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
