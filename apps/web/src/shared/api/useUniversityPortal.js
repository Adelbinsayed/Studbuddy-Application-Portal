import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

export function useUniversityInbox() {
  return useQuery({
    queryKey: ['universityInbox'],
    queryFn: async () => {
      const response = await axiosClient.get('/university-portal/applications');
      return response.data.data;
    },
    staleTime: 1000 * 15,
  });
}

export function useUpdateAppStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, note }) => {
      const response = await axiosClient.patch(`/university-portal/applications/${id}/status`, { status, note });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['universityInbox'] });
    },
  });
}

export function useIssueOfferLetter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, fileUrl, type, scholarshipAmount, deadline }) => {
      const response = await axiosClient.post(`/university-portal/applications/${id}/offer-letter`, {
        fileUrl,
        type,
        scholarshipAmount,
        deadline,
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['universityInbox'] });
    },
  });
}

export function useUpdateRoutingSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const response = await axiosClient.patch('/university-portal/settings/routing', payload);
      return response.data.data;
    },
  });
}
