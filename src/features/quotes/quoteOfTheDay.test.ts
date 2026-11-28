import type { Quote } from '@/types/domain';
import { dayKey, pickQuoteOfTheDay } from './quoteOfTheDay';

const makeQuote = (id: string): Quote => ({
  id,
  text: id,
  authorName: null,
  categorySlug: null,
  language: 'pt',
  sourceUrl: null,
  sourceReference: null,
  isPremium: false,
  isFeatured: false,
});

const quotes = ['a', 'b', 'c', 'd', 'e'].map(makeQuote);

describe('pickQuoteOfTheDay (ESPECIFICACAO §14.4)', () => {
  it('é determinística no mesmo dia e seed', () => {
    const date = new Date(2026, 0, 1);
    const first = pickQuoteOfTheDay(quotes, 'guest', date);
    const second = pickQuoteOfTheDay(quotes, 'guest', date);
    expect(first).toEqual(second);
    expect(first).not.toBeNull();
  });

  it('seeds diferentes podem dar frases diferentes', () => {
    const date = new Date(2026, 0, 1);
    const picks = new Set(
      ['guest', 'user-1', 'user-2', 'user-3', 'user-4'].map(
        (seed) => pickQuoteOfTheDay(quotes, seed, date)?.id,
      ),
    );
    expect(picks.size).toBeGreaterThan(1);
  });

  it('varia ao longo dos dias', () => {
    const ids = new Set<string | undefined>();
    for (let d = 1; d <= 14; d++) {
      ids.add(pickQuoteOfTheDay(quotes, 'guest', new Date(2026, 0, d))?.id);
    }
    expect(ids.size).toBeGreaterThan(1);
  });

  it('devolve null para lista vazia', () => {
    expect(pickQuoteOfTheDay([], 'guest')).toBeNull();
  });

  it('dayKey usa data local no formato YYYY-MM-DD', () => {
    expect(dayKey(new Date(2026, 10, 27))).toBe('2026-11-27');
  });
});
