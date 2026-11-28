/**
 * Paletas do editor de imagem (ESPECIFICACAO §7.4, §9.1).
 * São CONTEÚDO da arte exportada (não cromagem da UI), por isso vivem aqui e não
 * nos tokens do tema. Gratuito: os 3 primeiros fundos (FREE_LIMITS.imageBackgrounds).
 */
export interface EditorBackground {
  key: string;
  color: string;
  premium: boolean;
}

export const EDITOR_BACKGROUNDS: EditorBackground[] = [
  { key: 'forest', color: '#2F6F5E', premium: false },
  { key: 'ink', color: '#14201C', premium: false },
  { key: 'amber', color: '#B5791F', premium: false },
  { key: 'plum', color: '#4A2C4D', premium: true },
  { key: 'ocean', color: '#1E3A5F', premium: true },
  { key: 'rose', color: '#7A2E43', premium: true },
];

/** Cores de texto disponíveis (todas no gratuito — contraste garantido). */
export const EDITOR_TEXT_COLORS = ['#FFFFFF', '#14201C', '#F5E6C8'] as const;

export type EditorAlign = 'left' | 'center' | 'right';
