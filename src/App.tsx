import { NavLink, Route, Routes } from 'react-router'
import { OrderPage } from './features/order/OrderPage'
import { OrdersPage } from './features/orders/OrdersPage'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center rounded-lg px-3 font-semibold ${isActive ? 'bg-brand text-white' : 'text-brand hover:bg-brand-soft'}`

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <p className="text-lg font-bold text-brand">TDB Prasadam</p>
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-2">
              <li>
                <NavLink to="/" end className={navLinkClass}>
                  Order prasadam
                </NavLink>
              </li>
              <li>
                <NavLink to="/orders" className={navLinkClass}>
                  Orders
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<OrderPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Routes>
      </main>
    </div>
  )
}
