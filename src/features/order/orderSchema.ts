import { z } from 'zod'
import { todayIso } from '../../lib/format'

export const orderSchema = z.object({
  devoteeName: z
    .string()
    .trim()
    .min(1, 'Enter the devotee name')
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be at most 60 characters'),
  phone: z
    .string()
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9')),
  counterId: z.string().min(1, 'Choose a collection counter'),
  collectionDate: z
    .string()
    .min(1, 'Choose a collection date')
    .refine((date) => date >= todayIso(), "Collection date can't be in the past"),
})

export type OrderFormInput = z.input<typeof orderSchema>
export type OrderFormValues = z.output<typeof orderSchema>
