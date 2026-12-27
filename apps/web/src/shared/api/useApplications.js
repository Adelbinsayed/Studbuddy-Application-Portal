import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

/**
 * Fetch applications for logged-in user (Student or Agent)
 */
export function useApplications() {
  return useQuery({
    queryKey: ['applications'],
    queryFn: async () => {
      const response = await axiosClient.get('/applications');
      return response.data.data;
    },
    staleTime: 1000 * 30, // 30s
  });
}

/**
 * Fetch single application details by ID
 */
export function useApplication(id) {
  return useQuery({
    queryKey: ['application', id],
    queryFn: async () => {
      if (!id) return null;
      const response = await axiosClient.get(`/applications/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
}

/**
 * Submit a new application
 */
export function useCreateApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const response = await axiosClient.post('/applications', payload);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

/**
 * Upload document file to application
 */
export function useUploadDocument(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file, documentName }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (documentName) formData.append('documentName', documentName);

      const response = await axiosClient.post(`/applications/${id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] });
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

/**
 * Respond to an issued Offer Letter (ACCEPTED / REJECTED)
 */
export function useRespondToOffer(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ decision, note }) => {
      const response = await axiosClient.patch(`/applications/${id}/respond-offer`, { decision, note });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] });
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

/**
 * Admin or University Staff contacts applicant via email + message thread
 */
export function useContactApplicant(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ subject, message, requestDocs = false }) => {
      const response = await axiosClient.post(`/applications/${id}/contact`, {
        subject,
        message,
        requestDocs,
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminApplications'] });
      queryClient.invalidateQueries({ queryKey: ['universityInbox'] });
      queryClient.invalidateQueries({ queryKey: ['thread', id] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });
}
