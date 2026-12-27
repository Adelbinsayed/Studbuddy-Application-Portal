import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

export function useMailbox() {
  return useQuery({
    queryKey: ['mailbox'],
    queryFn: async () => {
      const response = await axiosClient.get('/threads/mailbox');
      return response.data.data; // { threads, applications }
    },
    refetchInterval: 8000,
  });
}

export function useMarkThreadRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (applicationId) => {
      const response = await axiosClient.post(`/threads/${applicationId}/read`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailbox'] });
    },
  });
}

export function useMessageThread(applicationId) {
  return useQuery({
    queryKey: ['messageThread', applicationId],
    queryFn: async () => {
      if (!applicationId) return null;
      const response = await axiosClient.get(`/threads/${applicationId}`);
      return response.data.data;
    },
    enabled: !!applicationId,
    refetchInterval: 5000,
  });
}

export function useSendMessage(applicationId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ text, subject, fileUrl }) => {
      const response = await axiosClient.post(`/threads/${applicationId}/messages`, { text, subject, fileUrl });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messageThread', applicationId] });
      queryClient.invalidateQueries({ queryKey: ['mailbox'] });
    },
  });
}
