/**
 * Campanhas sazonais (ESPECIFICACAO §12 Fase 7).
 *
 * Seleciona de forma DETERMINÍSTICA uma campanha ativa com base na data local.
 * Puro (sem efeitos), fácil de testar. As campanhas apontam para uma categoria
 * existente e os textos vêm de i18n (`campaigns.<id>.title` / `.body`).
 */
export interface SeasonalCampaign {
  id: string;
  titleKey: string;
  bodyKey: string;
  /** Categoria para onde o banner leva (slug) ou null. */
  categorySlug: string | null;
}

interface CampaignWindow extends SeasonalCampaign {
  /** Mês (1–12) e dia de início/fim, inclusive. */
  from: { month: number; day: number };
  to: { month: number; day: number };
}

const CAMPAIGNS: CampaignWindow[] = [
  {
    id: 'newYear',
    titleKey: 'campaigns.newYear.title',
    bodyKey: 'campaigns.newYear.body',
    categorySlug: 'disciplina',
    from: { month: 1, day: 1 },
    to: { month: 1, day: 10 },
  },
  {
    id: 'backToWork',
    titleKey: 'campaigns.backToWork.title',
    bodyKey: 'campaigns.backToWork.body',
    categorySlug: 'sucesso',
    from: { month: 9, day: 1 },
    to: { month: 9, day: 15 },
  },
  {
    id: 'yearEnd',
    titleKey: 'campaigns.yearEnd.title',
    bodyKey: 'campaigns.yearEnd.body',
    categorySlug: 'desenvolvimento',
    from: { month: 12, day: 18 },
    to: { month: 12, day: 31 },
  },
];

function inWindow(month: number, day: number, w: CampaignWindow): boolean {
  const v = month * 100 + day;
  return v >= w.from.month * 100 + w.from.day && v <= w.to.month * 100 + w.to.day;
}

/** Devolve a campanha ativa hoje (ou null). A primeira que casar vence. */
export function getActiveCampaign(date = new Date()): SeasonalCampaign | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const match = CAMPAIGNS.find((w) => inWindow(month, day, w));
  if (!match) return null;
  return {
    id: match.id,
    titleKey: match.titleKey,
    bodyKey: match.bodyKey,
    categorySlug: match.categorySlug,
  };
}
