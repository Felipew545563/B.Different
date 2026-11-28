/**
 * Captura e exportação da imagem do editor (ESPECIFICACAO §7.4).
 *
 * Técnica: compõe a vista e captura com `react-native-view-shot`; guarda na galeria
 * com `expo-media-library`; partilha com `expo-sharing`.
 *
 * Os módulos nativos (view-shot, media-library) só existem em development build;
 * carregamento DEFENSIVO para não quebrar no Expo Go. O chamador recebe um estado
 * claro (`reason`) para desenhar o Toast/erro apropriado (§7.4 estados).
 */
import type { RefObject } from 'react';
import type { View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { logger } from './logger';

type ViewShotModule = typeof import('react-native-view-shot');
type MediaLibraryModule = typeof import('expo-media-library');

let ViewShot: ViewShotModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  ViewShot = require('react-native-view-shot') as ViewShotModule;
} catch {
  ViewShot = null;
}

let MediaLibrary: MediaLibraryModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  MediaLibrary = require('expo-media-library') as MediaLibraryModule;
} catch {
  MediaLibrary = null;
}

export type ExportReason = 'unavailable' | 'permission' | 'error';
export interface ExportResult {
  ok: boolean;
  reason?: ExportReason;
  uri?: string;
}

/** Captura a vista referenciada como PNG e devolve o URI do ficheiro temporário. */
async function capture(ref: RefObject<View | null>): Promise<string | null> {
  if (!ViewShot || !ref.current) return null;
  try {
    return await ViewShot.captureRef(ref, { format: 'png', quality: 1 });
  } catch (err) {
    logger.error('captureRef falhou', err);
    return null;
  }
}

/** Guarda a imagem do editor na galeria do dispositivo. */
export async function saveQuoteImage(ref: RefObject<View | null>): Promise<ExportResult> {
  if (!ViewShot || !MediaLibrary) return { ok: false, reason: 'unavailable' };
  const uri = await capture(ref);
  if (!uri) return { ok: false, reason: 'error' };
  try {
    const perm = await MediaLibrary.requestPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: 'permission', uri };
    await MediaLibrary.saveToLibraryAsync(uri);
    return { ok: true, uri };
  } catch (err) {
    logger.error('saveToLibraryAsync falhou', err);
    return { ok: false, reason: 'error', uri };
  }
}

/** Partilha a imagem do editor via folha de partilha nativa. */
export async function shareQuoteImage(ref: RefObject<View | null>): Promise<ExportResult> {
  if (!ViewShot) return { ok: false, reason: 'unavailable' };
  const uri = await capture(ref);
  if (!uri) return { ok: false, reason: 'error' };
  try {
    if (!(await Sharing.isAvailableAsync())) return { ok: false, reason: 'unavailable', uri };
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'DailyFlow' });
    return { ok: true, uri };
  } catch (err) {
    logger.error('shareAsync falhou', err);
    return { ok: false, reason: 'error', uri };
  }
}

/** Verdadeiro quando é possível capturar/exportar (dev build). */
export const isImageExportAvailable = ViewShot != null;
