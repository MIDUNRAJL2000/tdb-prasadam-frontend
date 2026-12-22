import { useQuery } from '@tanstack/react-query'
import { getItems } from '../../api/temples'

export function useItems(templeId: string) {
  return useQuery({
    queryKey: ['items', templeId],
    queryFn: () => getItems(templeId),
    retry: false,
    select: (items) => items.filter((item) => item.active),
  })
}
