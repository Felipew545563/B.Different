/**
 * Sincronização de dados app → widget (ESPECIFICACAO §11).
 *
 * A app grava a "frase atual do widget" num armazenamento PARTILHADO:
 *  - iOS: App Group (UserDefaults do grupo `config.appGroup`).
 *  - Android: SharedPreferences.
 * O widget nativo (WidgetKit / AppWidgetProvider) lê essa chave.
 *
 * O módulo nativo é carregado de forma DEFENSIVA: no Expo Go não existe, por isso
 * guardamos SEMPRE uma cópia em AsyncStorage (estado inicial do widget — §11 DoD:
 * "não quebra se a app nunca abriu"). Nunca lança.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config } from '@/constants/config';
import { logger } from '@/lib/logger';
import type { Quote } from '@/types/domain';

interface SharedGroupPreferences {
  setItem(key: string, value: string, appGroup: string): Promise<void>;
  getItem(key: string, appGroup: string): Promise<string | null>;
}

let SharedPrefs: SharedGroupPreferences | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require('react-native-shared-group-preferences') as {
    default: SharedGroupPreferences;
  };
  SharedPrefs = mod.default ?? null;
} catch {
  SharedPrefs = null;
}

/** Chave lida pelo widget nativo. Manter em sincronia com o código Swift/Kotlin. */
export const WIDGET_QUOTE_KEY = 'currentQuote';
const CACHE_KEY = 'widget:current:v1';

export interface WidgetQuote {
  id: string;
  text: string;
  author: string | null;
  updatedAt: string;
}

/** Grava a frase atual para o widget (partilhado + cache local). À prova de falhas. */
export async function syncWidgetQuote(quote: Quote): Promise<void> {
  const payload: WidgetQuote = {
    id: quote.id,
    text: quote.text,
    author: quote.authorName,
    updatedAt: new Date().toISOString(),
  };
  const json = JSON.stringify(payload);

  try {
    await AsyncStorage.setItem(CACHE_KEY, json);
  } catch (err) {
    logger.warn('Falha ao cachear frase do widget', err);
  }

  if (!SharedPrefs) return;
  try {
    await SharedPrefs.setItem(WIDGET_QUOTE_KEY, json, config.appGroup);
    logger.debug('Frase do widget sincronizada.');
  } catch (err) {
    logger.warn('Falha ao sincronizar frase do widget (grupo partilhado)', err);
  }
}

/** Lê a última frase gravada (fallback/estado inicial). */
export async function getCachedWidgetQuote(): Promise<WidgetQuote | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as WidgetQuote) : null;
  } catch (err) {
    logger.warn('Falha ao ler frase do widget em cache', err);
    return null;
  }
}

/** Verdadeiro quando o armazenamento partilhado nativo está disponível (dev build). */
export const isWidgetSyncAvailable = SharedPrefs != null;
