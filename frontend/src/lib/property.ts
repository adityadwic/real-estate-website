export const PROPERTY_STATUSES = ['draft', 'published', 'sold', 'rented', 'archived'] as const;

export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  draft: 'Draft',
  published: 'Published',
  sold: 'Sold',
  rented: 'Rented',
  archived: 'Archived',
};

export const PROPERTY_STATUS_BADGE_STYLES: Record<PropertyStatus, string> = {
  draft: 'bg-amber-100 text-amber-800',
  published: 'bg-emerald-100 text-emerald-800',
  sold: 'bg-slate-200 text-slate-800',
  rented: 'bg-sky-100 text-sky-800',
  archived: 'bg-gray-200 text-gray-700',
};
