import { useQuery } from '@tanstack/react-query'
import { getTemples } from '../../api/temples'

export function useTemples() {
  return useQuery({ queryKey: ['temples'], queryFn: getTemples, retry: false })
}
