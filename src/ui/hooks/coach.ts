import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import { todayISO } from '../../core/dates';
import { buildForecast, type Forecast } from '../../core/forecast';
import { detectSeries, type Series } from '../../core/recurring';
import type { Planned } from '../../core/types';
import { db, DEFAULT_CUSHION, SETTINGS } from '../../db/db';
import { useBalance, useCatMap, useSetting, useTransactions } from './data';

export interface Coach {
  forecast: Forecast | null;
  series: Series[];
  planned: Planned[];
  ignored: string[];
  cushion: number;
  /** rentrées irrégulières pour lesquelles on ne t'a pas encore demandé si tu peux compter dessus */
  questions: Series[];
}

export function usePlanned(): Planned[] | undefined {
  return useLiveQuery(() => db.planned.toArray(), []);
}

/** Tout ce que calcule le coach, à jour à chaque changement dans la base. */
export function useCoach(): Coach | undefined {
  const txs = useTransactions();
  const cats = useCatMap();
  const balance = useBalance();
  const planned = usePlanned();
  const cushion = useSetting<number>(SETTINGS.cushion);
  const ignored = useSetting<string[]>(SETTINGS.ignoredSeries);
  const answered = useSetting<string[]>(SETTINGS.incomeQuestions);
  const today = todayISO();

  return useMemo(() => {
    if (!txs || !planned || balance === undefined || cats.size === 0) return undefined;
    const imported = txs.filter((t) => t.source === 'import');
    const dataEnd = balance?.date ?? imported[0]?.date ?? today;
    const dataStart = imported.reduce((m, t) => (t.date < m ? t.date : m), dataEnd);
    const series = detectSeries(txs, cats, dataEnd, dataStart);
    const ign = ignored ?? [];
    const c = cushion ?? DEFAULT_CUSHION;
    const forecast = buildForecast({ txs, cats, anchor: balance, series, planned, ignoredSeries: ign, cushion: c, today });
    const asked = new Set(answered ?? []);
    const questions = series.filter((s) => s.cadence === 'irregular' && !asked.has(s.id) && !ign.includes(s.id) && !planned.some((p) => p.seriesId === s.id));
    return { forecast, series, planned, ignored: ign, cushion: c, questions };
  }, [txs, cats, balance, planned, cushion, ignored, answered, today]);
}
