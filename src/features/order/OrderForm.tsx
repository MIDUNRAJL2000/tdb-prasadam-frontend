import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useForm, type FieldError } from 'react-hook-form'
import type { Order } from '../../api/types'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Skeleton } from '../../components/Skeleton'
import { StatusMessage } from '../../components/StatusMessage'
import { todayIso } from '../../lib/format'
import { useCartLines } from '../cart/cartStore'
import { loadOrderDraft, saveOrderDraft } from './orderDraft'
import { orderSchema, type OrderFormInput, type OrderFormValues } from './orderSchema'
import { usePlaceOrder } from './usePlaceOrder'
import { useCounters } from './useCounters'

interface OrderFormProps {
  templeId: string
  onPlaced: (order: Order) => void
}

const inputClasses =
  'min-h-11 rounded-lg border border-line bg-surface px-3 font-normal text-ink aria-invalid:border-danger'

function fieldA11y(name: string, error: FieldError | undefined) {
  return {
    id: name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${name}-error` : undefined,
  }
}

interface FieldProps {
  name: string
  label: string
  error: FieldError | undefined
  children: ReactNode
}

function Field({ name, label, error, children }: FieldProps) {
  return (
    <div className="grid gap-1">
      <label htmlFor={name} className="font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      )}
    </div>
  )
}

export function OrderForm({ templeId, onPlaced }: OrderFormProps) {
  const lines = useCartLines(templeId)
  const countersQuery = useCounters(templeId)
  const { placeOrder, isPending, error } = usePlaceOrder(templeId, onPlaced)
  const [showEmptyCart, setShowEmptyCart] = useState(false)
  const placeErrorRef = useRef<HTMLParagraphElement>(null)
  const {
    register,
    handleSubmit,
    subscribe,
    formState: { errors },
  } = useForm<OrderFormInput, unknown, OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: loadOrderDraft(templeId),
  })

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => saveOrderDraft(templeId, values),
      }),
    [subscribe, templeId],
  )

  useEffect(() => {
    if (error) placeErrorRef.current?.focus()
  }, [error])

  function submit(event: FormEvent<HTMLFormElement>) {
    const cartIsEmpty = lines.length === 0
    setShowEmptyCart(cartIsEmpty)
    return handleSubmit((values) => {
      if (!cartIsEmpty) placeOrder(values)
    })(event)
  }

  return (
    <Card role="region" aria-labelledby="order-form-heading">
      <form noValidate onSubmit={submit} className="grid gap-3">
        <h2 id="order-form-heading" className="text-xl font-bold">
          Collection details
        </h2>
        <Field name="devoteeName" label="Devotee name" error={errors.devoteeName}>
          <input
            type="text"
            autoComplete="name"
            className={inputClasses}
            {...fieldA11y('devoteeName', errors.devoteeName)}
            {...register('devoteeName')}
          />
        </Field>
        <Field name="phone" label="Phone number" error={errors.phone}>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            className={inputClasses}
            {...fieldA11y('phone', errors.phone)}
            {...register('phone')}
          />
        </Field>
        <Field name="counterId" label="Collection counter" error={errors.counterId}>
          <select
            disabled={!countersQuery.isSuccess}
            className={inputClasses}
            {...fieldA11y('counterId', errors.counterId)}
            {...register('counterId')}
          >
            <option value="">Choose a counter</option>
            {countersQuery.data?.map((counter) => (
              <option key={counter.id} value={counter.id}>
                {counter.name}
              </option>
            ))}
          </select>
        </Field>
        {countersQuery.isPending && <Skeleton count={1} label="Loading counters" />}
        {countersQuery.isError && (
          <StatusMessage
            kind="error"
            title="Could not load collection counters"
            message={countersQuery.error.message}
            actionLabel="Try again"
            onAction={() => void countersQuery.refetch()}
          />
        )}
        <Field name="collectionDate" label="Collection date" error={errors.collectionDate}>
          <input
            type="date"
            min={todayIso()}
            className={inputClasses}
            {...fieldA11y('collectionDate', errors.collectionDate)}
            {...register('collectionDate')}
          />
        </Field>
        {showEmptyCart && lines.length === 0 && (
          <p role="alert" className="text-danger">
            Add at least one prasadam item to your cart before ordering.
          </p>
        )}
        {error && !isPending && (
          <p ref={placeErrorRef} tabIndex={-1} role="alert" className="text-danger">
            Could not place the order. {error.message}
          </p>
        )}
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Placing order...' : 'Place order'}
        </Button>
      </form>
    </Card>
  )
}
