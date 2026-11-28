/**
 * Tipos de letra do editor de imagem (ESPECIFICACAO §7.4, §9.1).
 * Gratuito: os 2 primeiros (FREE_LIMITS.imageFonts). Premium: todos.
 */
import { Platform } from 'react-native';

export interface EditorFont {
  key: string;
  /** Rótulo i18n-independente (nome próprio do tipo de letra). */
  label: string;
  /** `undefined` = tipo de letra do sistema. */
  fontFamily?: string;
  premium: boolean;
}

export const EDITOR_FONTS: EditorFont[] = [
  { key: 'system', label: 'Sistema', fontFamily: undefined, premium: false },
  {
    key: 'serif',
    label: 'Serifa',
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
    premium: false,
  },
  {
    key: 'rounded',
    label: 'Arredondada',
    fontFamily: Platform.select({ ios: 'Arial Rounded MT Bold', default: 'sans-serif-medium' }),
    premium: true,
  },
  {
    key: 'mono',
    label: 'Mono',
    fontFamily: Platform.select({ ios: 'Courier New', default: 'monospace' }),
    premium: true,
  },
];
