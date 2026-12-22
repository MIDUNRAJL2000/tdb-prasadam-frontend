import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../../App'
import { todayIso } from '../../lib/format'
import { renderWithProviders } from '../../test/render'
import { useCartStore } from '../cart/cartStore'

afterEach(() => {
  useCartStore.setState({ carts: {} })
})

async function tabTo(element: HTMLElement) {
  for (let step = 0; step < 60 && document.activeElement !== element; step += 1) {
    await userEvent.tab()
  }
  expect(element).toHaveFocus()
}

describe('Ordering with the keyboard alone', () => {
  it('picks a temple, searches, adds items, fills the form and places the order', async () => {
    renderWithProviders(<App />)
    await screen.findByText('Aravana')

    const temple = screen.getByRole('combobox', { name: 'Temple' })
    await tabTo(temple)
    await userEvent.selectOptions(temple, within(temple).getAllByRole('option')[0] as HTMLOptionElement)

    await tabTo(screen.getByRole('searchbox', { name: 'Search prasadam' }))
    await userEvent.keyboard('ara')
    const addAravana = await screen.findByRole('button', { name: 'Add Aravana to cart' })
    await tabTo(addAravana)
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{Enter}')
    await tabTo(screen.getByRole('button', { name: 'Increase quantity of Aravana' }))

    await tabTo(screen.getByRole('textbox', { name: 'Devotee name' }))
    await userEvent.keyboard('Lakshmi')
    await userEvent.tab()
    expect(screen.getByRole('textbox', { name: 'Phone number' })).toHaveFocus()
    await userEvent.keyboard('9847012345')
    await userEvent.tab()
    const counter = screen.getByRole('combobox', { name: 'Collection counter' })
    await waitFor(() => expect(counter).toBeEnabled())
    expect(counter).toHaveFocus()
    await userEvent.selectOptions(counter, within(counter).getAllByRole('option')[1] as HTMLOptionElement)
    await userEvent.tab()
    expect(screen.getByLabelText('Collection date')).toHaveFocus()
    await userEvent.keyboard(todayIso())

    await tabTo(screen.getByRole('button', { name: 'Place order' }))
    await userEvent.keyboard('{Enter}')

    const heading = await screen.findByRole('heading', { name: 'Order placed' })
    expect(heading).toHaveFocus()
    expect(screen.getByText(/Order number/)).toBeInTheDocument()
  })
})
