import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router'
import { setMockConfig } from '../../api/config'
import { db } from '../../api/db'
import { renderWithProviders } from '../../test/render'
import { OrderPage } from '../order/OrderPage'

function LocationProbe() {
  const location = useLocation()
  return <output aria-label="Current URL">{location.search}</output>
}

function renderPage(route = '/') {
  return renderWithProviders(
    <Routes>
      <Route
        path="/"
        element={
          <>
            <OrderPage />
            <LocationProbe />
          </>
        }
      />
    </Routes>,
    { route },
  )
}

async function findItemNames() {
  const list = await screen.findByRole('list', { name: 'Prasadam items' })
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent?.replace('Add to cart', ''))
}

describe('Prasadam items list', () => {
  it('lists the picked temple items with prices in rupees', async () => {
    renderPage()
    const select = await screen.findByRole('combobox', { name: 'Temple' })
    expect(await findItemNames()).toContain('Aravana₹100')
    await userEvent.selectOptions(select, 'ettumanoor')
    expect(await screen.findByText('Palpayasam')).toBeInTheDocument()
    expect(screen.getByText('₹90')).toBeInTheDocument()
    expect(screen.queryByText('Aravana')).not.toBeInTheDocument()
  })

  it('filters items by a case-insensitive name search', async () => {
    renderPage()
    await screen.findByText('Aravana')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search prasadam' }), 'ARA')
    expect(await findItemNames()).toEqual(['Aravana₹100'])
  })

  it('does not show inactive items', async () => {
    renderPage()
    await screen.findByText('Aravana')
    expect(screen.queryByText('Kadumpayasam')).not.toBeInTheDocument()
    expect(screen.queryByText('Manjal Prasadam')).not.toBeInTheDocument()
  })

  it('shows loading skeletons while temples and items load', async () => {
    renderPage()
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    await screen.findByText('Aravana')
    expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument()
  })

  it('offers to clear the search when nothing matches', async () => {
    renderPage()
    await screen.findByText('Aravana')
    const search = screen.getByRole('searchbox', { name: 'Search prasadam' })
    await userEvent.type(search, 'xyz')
    expect(screen.getByText('No prasadam matches your search')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(search).toHaveValue('')
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
  })

  it('says a temple has no prasadam when it has no active items and the search is blank', async () => {
    db.items = db.items.map((item) => (item.templeId === 'sabarimala' ? { ...item, active: false } : item))
    renderPage()
    expect(await screen.findByText('No prasadam available at this temple')).toBeInTheDocument()
    expect(screen.queryByText('No prasadam matches your search')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Choose another temple' }))
    expect(screen.getByRole('combobox', { name: 'Temple' })).toHaveFocus()
  })

  it('shows an error and recovers after Try again when items fail', async () => {
    setMockConfig('items', { failureRate: 1 })
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load prasadam items')
    setMockConfig('items', { failureRate: 0 })
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
  })

  it('shows an error and recovers after Try again when temples fail', async () => {
    setMockConfig('temples', { failureRate: 1 })
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load temples')
    setMockConfig('temples', { failureRate: 0 })
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
  })

  it('restores temple and search from the URL', async () => {
    renderPage('/?temple=ettumanoor&q=pay')
    expect(await findItemNames()).toEqual(['Palpayasam₹90', 'Neyppayasam₹80'])
    expect(screen.getByRole('combobox', { name: 'Temple' })).toHaveValue('ettumanoor')
    expect(screen.getByRole('searchbox', { name: 'Search prasadam' })).toHaveValue('pay')
  })

  it('writes temple and search to the URL', async () => {
    renderPage()
    await userEvent.selectOptions(await screen.findByRole('combobox', { name: 'Temple' }), 'ettumanoor')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search prasadam' }), 'ada')
    expect(screen.getByRole('status', { name: 'Current URL' })).toHaveTextContent('?temple=ettumanoor&q=ada')
  })

  it('falls back to the first temple when the URL temple is unknown', async () => {
    renderPage('/?temple=unknown')
    expect(await screen.findByRole('combobox', { name: 'Temple' })).toHaveValue('sabarimala')
    expect(await screen.findByText('Aravana')).toBeInTheDocument()
  })

  it('trims the search and shows all active items for a blank search', async () => {
    renderPage('/?q=%20%20')
    expect(await findItemNames()).toHaveLength(7)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search prasadam' }), 'appam ')
    expect(await findItemNames()).toEqual(['Appam₹50', 'Unniyappam₹60'])
  })
})
