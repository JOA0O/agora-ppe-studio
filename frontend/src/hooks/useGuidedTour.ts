import { useCallback, useState } from 'react';
import type { TourStop, WeekModule } from '../types/atlas';

export function useGuidedTour() {
  const [stops, setStops] = useState<readonly TourStop[] | null>(null);
  const [weekId, setWeekId] = useState<string>('W01');
  const [index, setIndex] = useState(0);

  const startForWeek = useCallback((week: WeekModule) => {
    const built: TourStop[] = week.dailyPropositions.map((dp) => ({
      day: dp.day,
      propId: dp.id,
      thinkerId: dp.thinkerId,
      title: dp.proposition,
      subtitle: `${dp.context} 👉 引申：${dp.nextTopic}`,
    }));
    setWeekId(week.id);
    setStops(built);
    setIndex(0);
    return built[0] ?? null;
  }, []);

  const stop = useCallback(() => {
    setStops(null);
    setIndex(0);
  }, []);

  const step = useCallback(
    (delta: number): TourStop | null => {
      if (!stops) return null;
      const next = index + delta;
      if (next < 0) return stops[0];
      if (next >= stops.length) {
        setStops(null);
        return null;
      }
      setIndex(next);
      return stops[next];
    },
    [index, stops],
  );

  const goTo = useCallback(
    (idx: number): TourStop | null => {
      if (!stops || idx < 0 || idx >= stops.length) return null;
      setIndex(idx);
      return stops[idx];
    },
    [stops],
  );

  return {
    active: stops !== null,
    stops,
    weekId,
    index,
    currentStop: stops ? stops[index] ?? null : null,
    startForWeek,
    stop,
    step,
    goTo,
  };
}
