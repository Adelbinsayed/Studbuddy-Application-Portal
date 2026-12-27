import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

export function useAgentLeads() {
  return useQuery({
    queryKey: ['agentLeads'],
    queryFn: async () => {
      const response = await axiosClient.get('/agents/students');
      return response.data.data;
    },
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leadData) => {
      const response = await axiosClient.post('/agents/students', leadData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agentLeads'] });
    },
  });
}

export function useAgentCommissions() {
  return useQuery({
    queryKey: ['agentCommissions'],
    queryFn: async () => {
      const response = await axiosClient.get('/agents/commissions');
      return response.data.data; // { commissions, summary }
    },
  });
}

export function useAgentApplications() {
  return useQuery({
    queryKey: ['agentApplications'],
    queryFn: async () => {
      const response = await axiosClient.get('/agents/applications');
      return response.data.data;
    },
  });
}

export function useClaimCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (commissionId) => {
      const response = await axiosClient.post(`/agents/commissions/${commissionId}/claim`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agentCommissions'] });
    },
  });
}
