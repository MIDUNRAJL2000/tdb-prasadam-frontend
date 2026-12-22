import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'
import { Card } from './Card'
import { Skeleton } from './Skeleton'
import { StatusMessage } from './StatusMessage'

describe('shared components', () => {
  it('renders a non-submitting button that can be disabled', () => {
    render(<Button disabled>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toBeDisabled()
  })

  it('renders card content', () => {
    render(<Card>Aravana</Card>)
    expect(screen.getByText('Aravana')).toBeInTheDocument()
  })

  it('announces loading', () => {
    render(<Skeleton />)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })

  it('shows an error alert with a working action', async () => {
    const onAction = vi.fn()
    render(<StatusMessage kind="error" title="Could not load" actionLabel="Try again" onAction={onAction} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('shows an empty state as a status', () => {
    render(<StatusMessage kind="empty" title="No orders" message="Try other filters" />)
    expect(screen.getByRole('status')).toHaveTextContent('No orders')
  })
})
