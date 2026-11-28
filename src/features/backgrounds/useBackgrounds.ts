/** Hook de fundos de foto (TanStack Query) — ESPECIFICACAO §7.4. */
import { useQuery } from '@tanstack/react-query';
import { fetchPhotoBackgrounds } from './api';

export const backgroundKeys = {
  photos: ['backgrounds', 'photos'] as const,
};

export function usePhotoBackgrounds() {
  return useQuery({
    queryKey: backgroundKeys.photos,
    queryFn: fetchPhotoBackgrounds,
    staleTime: 5 * 60_000,
  });
}
