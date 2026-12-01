export const fold = (value = '') => value.trim().normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').toLowerCase();

export function matchEvents(events, filters) {
  const words = fold(filters.query).split(/\s+/).filter(Boolean);
  return events.filter(event => {
    const haystack = fold([event.title, event.city, event.category, event.host, event.description, ...event.tags].join(' '));
    return words.every(word => haystack.includes(word))
      && (!filters.category || event.category === filters.category)
      && (!filters.city || event.city === filters.city)
      && (!filters.language || event.language.includes(filters.language))
      && (!filters.from || event.date >= filters.from)
      && (!filters.to || event.date <= filters.to)
      && (!filters.price || (filters.price === 'free' ? event.price === 0 : event.price > 0));
  });
}

export function addDays(date, days) {
  const value = new Date(date + 'T12:00:00Z');
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function weekStart(date) {
  const day = new Date(date + 'T12:00:00Z').getUTCDay();
  return addDays(date, -((day + 6) % 7));
}
