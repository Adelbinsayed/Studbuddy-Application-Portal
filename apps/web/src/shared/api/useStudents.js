import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../lib/axiosClient';

/**
 * Fetch current authenticated student profile
 */
export function useStudentProfile() {
  return useQuery({
    queryKey: ['studentProfile'],
    queryFn: async () => {
      const response = await axiosClient.get('/students/me');
      return response.data.data;
    },
    staleTime: 1000 * 60 * 2, // 2 mins
  });
}

/**
 * Update authenticated student profile
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileData) => {
      const response = await axiosClient.put('/students/me/profile', profileData);
      return response.data.data;
    },
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(['studentProfile'], updatedProfile);
    },
  });
}

/**
 * Fetch AI Match Score for a specific course
 */
export function useMatchScore(courseId) {
  return useQuery({
    queryKey: ['matchScore', courseId],
    queryFn: async () => {
      if (!courseId) return null;
      const response = await axiosClient.post(`/students/me/match/${courseId}`);
      return response.data.data; // { score, breakdown }
    },
    enabled: !!courseId,
  });
}

/**
 * Fetch Visa Prediction for a destination country
 */
export function useVisaPrediction(country) {
  return useQuery({
    queryKey: ['visaPrediction', country],
    queryFn: async () => {
      if (!country) return null;
      const response = await axiosClient.post(`/students/me/visa-prediction/${country}`);
      return response.data.data; // { band, riskFactors, disclaimer }
    },
    enabled: !!country,
  });
}
