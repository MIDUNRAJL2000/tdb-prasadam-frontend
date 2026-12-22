import { useQuery } from '@tanstack/react-query'
import { getCounters } from '../../api/temples'

export function useCounters(templeId: string) {
  return useQuery({ queryKey: ['counters', templeId], queryFn: () => getCounters(templeId), retry: false })
}
