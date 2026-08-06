import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

export function useAdminApplications(filters = {}) {
  return useQuery({
    queryKey: ['adminApplications', filters],
    queryFn: async () => {
      const response = await axiosClient.get('/admin/applications', { params: filters });
      return response.data; // { data: [...], pagination }
    },
    staleTime: 1000 * 15,
  });
}

export function useForwardApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const response = await axiosClient.post(`/admin/applications/${id}/forward-to-university`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminApplications'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });
}

export function usePendingAccounts() {
  return useQuery({
    queryKey: ['pendingAccounts'],
    queryFn: async () => {
      const response = await axiosClient.get('/admin/accounts');
      return response.data.data;
    },
  });
}

export function useApproveAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      const response = await axiosClient.patch(`/admin/accounts/${id}/approve`, { status });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });
}

export function useAdminCommissions() {
  return useQuery({
    queryKey: ['adminCommissions'],
    queryFn: async () => {
      const response = await axiosClient.get('/admin/commissions');
      return response.data.data;
    },
  });
}

export function useApproveCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, note }) => {
      const response = await axiosClient.patch(`/admin/commissions/${id}/approve`, { status, note });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCommissions'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });
}

export function useAuditLogs() {
  return useQuery({
    queryKey: ['auditLogs'],
    queryFn: async () => {
      const response = await axiosClient.get('/admin/audit-logs');
      return response.data.data;
    },
    staleTime: 1000 * 10,
  });
}
