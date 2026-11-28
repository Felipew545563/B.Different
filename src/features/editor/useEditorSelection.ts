/**
 * Ponte entre ecrãs para o editor (ESPECIFICACAO §7.4, §7.6).
 * Guarda a frase escolhida para "Criar imagem" (ex.: a partir do detalhe), para
 * o separador Criar a usar. Mantém-se simples: só o id; o ecrã lê a frase por hook.
 */
import { create } from 'zustand';

interface EditorSelectionState {
  quoteId: string | null;
  select: (id: string) => void;
  clear: () => void;
}

export const useEditorSelection = create<EditorSelectionState>((set) => ({
  quoteId: null,
  select: (id) => set({ quoteId: id }),
  clear: () => set({ quoteId: null }),
}));
