import {
  useQuery
} from '@tanstack/react-query';
import {
  getErrors,
  OutputType as ErrorOutputType
} from '../endpoints/monitoring/errors_GET.schema';

export const USE_ERROR_MONITORING_KEY = ['monitoring', 'errors'];

export const useErrorMonitoring = () => {
  return useQuery < ErrorOutputType, Error > ({
    queryKey: USE_ERROR_MONITORING_KEY,
    queryFn: () => getErrors(),
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 15000,
  });
};