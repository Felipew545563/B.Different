/**
 * Seleção DETERMINÍSTICA da "frase do dia" (ESPECIFICACAO §7.1, §14.4).
 * Estável durante todo o dia local; muda à meia-noite. Mesmo seed → mesma frase.
 */
import type { Quote } from '@/types/domain';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function dayKey(date: Date = new Date()): string {
  // Data LOCAL (não UTC) para respeitar o fuso do utilizador.
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function pickQuoteOfTheDay(
  quotes: Quote[],
  seedKey: string,
  date: Date = new Date(),
): Quote | null {
  if (quotes.length === 0) return null;
  const index = hashString(`${seedKey}:${dayKey(date)}`) % quotes.length;
  return quotes[index] ?? null;
}
