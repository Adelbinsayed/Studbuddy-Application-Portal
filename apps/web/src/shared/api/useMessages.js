import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

export function useMessageThread(applicationId) {
  return useQuery({
    queryKey: ['messageThread', applicationId],
    queryFn: async () => {
      if (!applicationId) return null;
      const response = await axiosClient.get(`/threads/${applicationId}`);
      return response.data.data;
    },
    enabled: !!applicationId,
    refetchInterval: 5000, // Poll for new chat messages every 5 seconds
  });
}

export function useSendMessage(applicationId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ text, fileUrl }) => {
      const response = await axiosClient.post(`/threads/${applicationId}/messages`, { text, fileUrl });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messageThread', applicationId] });
    },
  });
}
