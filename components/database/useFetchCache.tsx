import { useState, useRef, useCallback } from 'react';

interface fetchedData {
  ID: number,
  LATITUDE: string,
  LONGITUDE: string,
  TOURID: number,
  RECORDTIME: string,
}

interface CacheEntry<ID> {
  data: GpsEntry[],
  timestamp: number
}

export function useFetchCache<ID>() {
  const cache = useRef(new Map<number, CacheEntry<ID>>());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<GpsEntry[] | null>(null);

  const fetchWithCache = useCallback(async (posID: number, forceRefresh = false) => {
    setLoading(true);
    setError(null);

    if (isNaN(posID)) {
      setError('posID is not numeric');
      setLoading(false);
      return;
    }

    if (!forceRefresh && cache.current.has(posID)) {
      const cached = cache.current.get(posID)!;

      const isStale = Date.now() - cached.timestamp > 5 * 60 * 1000;

      if (!isStale) {
        setData(cached.data);
        setLoading(false);
        return cached.data;
      }
    }

    try {
      const loc = `http://jonatan.serv.imavgs.no/api/v1/tracker/tour/${posID}`;
      const response = await fetch(loc);

      if (!response.ok) throw new Error('Position not found');

      const result: fetchedData[] = await response.json();

      const formattedData: GpsEntry[] = result.map(item => ({
        ID: item.ID,
        LATITUDE: parseFloat(item.LATITUDE),
        LONGITUDE: parseFloat(item.LONGITUDE),
        TOURID: item.TOURID,
        RECORDTIME: new Date(item.RECORDTIME)
      }));

      cache.current.set(posID, {
        data: formattedData,
        timestamp: Date.now()
      });

      setData(formattedData);
      console.debug(formattedData)
      return formattedData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occured';
      setError(errorMessage);
      console.error('Fetch error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearCacheEntry = useCallback((posID: number) => {
    cache.current.delete(posID);
  }, []);

  const clearAllCache = useCallback(() => {
    cache.current.clear();
  }, []);

  return {
    fetchWithCache,
    data,
    loading,
    error,
    clearCacheEntry,
    clearAllCache,
    cacheSize: cache.current.size
  };
}