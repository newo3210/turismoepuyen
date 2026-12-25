// Public index row - identity used to place a card after ranking.
export type RankIndexItem = {
  legacyId: string;
  slug: string;
  rubro: string;
  title: string;
  rankScore?: number;
};

// Guide card lookup - titles can repeat on a same-named service, so match guides only.
export function matchGuideItem(
  items: RankIndexItem[],
  card: { title: string; legacyId?: string | null; slug?: string | null },
): RankIndexItem | undefined {
  const guides = items.filter((item) => item.rubro === "guide");
  if (card.legacyId) {
    const byId = guides.find((item) => item.legacyId === card.legacyId || item.slug === card.legacyId);
    if (byId) return byId;
  }
  if (card.slug) {
    const bySlug = guides.find((item) => item.slug === card.slug);
    if (bySlug) return bySlug;
  }
  return guides.find((item) => item.title === card.title);
}

// Directory contact target - card id first, then the open detail sheet.
export function resolveDirectoryContact(
  items: RankIndexItem[],
  target: {
    kind: string;
    cardLegacyId?: string | null;
    sheetLegacyId?: string | null;
    sheetTitle?: string | null;
  },
): RankIndexItem | undefined {
  const inKind = (item: RankIndexItem) => !target.kind || item.rubro === target.kind;
  const legacyId = target.cardLegacyId || target.sheetLegacyId || "";
  if (legacyId) {
    return items.find((item) => (item.legacyId === legacyId || item.slug === legacyId) && inKind(item));
  }
  if (target.sheetTitle) {
    return items.find((item) => item.title === target.sheetTitle && inKind(item));
  }
  return undefined;
}

// Rank order - higher score first, then title, then slug.
export function compareRanked(
  left: { score: number; title: string; slug: string },
  right: { score: number; title: string; slug: string },
): number {
  if (right.score !== left.score) return right.score - left.score;
  return left.title.localeCompare(right.title) || left.slug.localeCompare(right.slug);
}
