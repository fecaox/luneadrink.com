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

export function monthStart(date) {
  return date.slice(0, 7) + '-01';
}

export function moveMonths(date, months) {
  const value = new Date(monthStart(date) + 'T12:00:00Z');
  value.setUTCMonth(value.getUTCMonth() + months);
  return value.toISOString().slice(0, 10);
}

export function monthDays(date) {
  const first = monthStart(date);
  const next = moveMonths(first, 1);
  const start = weekStart(first);
  const last = addDays(next, -1);
  const end = addDays(weekStart(last), 7);
  const days = [];
  for (let day = start; day < end; day = addDays(day, 1)) {
    days.push(day >= first && day < next ? day : null);
  }
  return days;
}
