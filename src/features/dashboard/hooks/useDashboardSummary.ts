import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/src/services/api/client';
import type { DashboardSummary } from '../types';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () =>
      (await apiClient.get<DashboardSummary>('/dashboard/summary')).data,
  });
}
