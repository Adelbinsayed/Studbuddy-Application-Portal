import { useQuery } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

/**
 * Custom React Query hook for searching and filtering universities.
 * React Native ready (no browser APIs, platform-agnostic).
 */
export function useUniversities(filters = {}) {
  return useQuery({
    queryKey: ['universities', filters],
    queryFn: async () => {
      const response = await axiosClient.get('/universities', { params: filters });
      return response.data; // { success, data: [...], pagination }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });
}

/**
 * Custom React Query hook for fetching a single university profile by ID.
 */
export function useUniversity(id) {
  return useQuery({
    queryKey: ['university', id],
    queryFn: async () => {
      if (!id) return null;
      const response = await axiosClient.get(`/universities/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
}

/**
 * Custom React Query hook for fetching visa guidelines for a country.
 */
export function useGuidelines(country) {
  return useQuery({
    queryKey: ['guidelines', country],
    queryFn: async () => {
      if (!country) return null;
      const response = await axiosClient.get(`/guidelines/${country}`);
      return response.data.data;
    },
    enabled: !!country,
  });
}
