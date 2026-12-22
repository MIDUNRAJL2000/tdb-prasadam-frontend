import { useQuery } from '@tanstack/react-query'
import { getItems } from '../../api/temples'

export function useItems(templeId: string | undefined) {
  return useQuery({
    queryKey: ['items', templeId],
    queryFn: () => getItems(templeId as string),
    enabled: templeId !== undefined,
    retry: false,
    select: (items) => items.filter((item) => item.active),
  })
}
