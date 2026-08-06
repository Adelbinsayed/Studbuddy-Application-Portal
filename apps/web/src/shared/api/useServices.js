import { useQuery } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

export function useServices(filters = {}) {
  return useQuery({
    queryKey: ['services', filters],
    queryFn: async () => {
      const response = await axiosClient.get('/services', { params: filters });
      return response.data.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}
