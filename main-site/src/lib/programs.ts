import { getCollection } from 'astro:content';

export async function getPrograms() {
  const events = await getCollection('events');
  // Date-only entries remain upcoming through their final UTC day.
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const upcomingEvents = events
    .filter(({ data }) => (data.endDate ?? data.date) >= todayStart)
    .sort((a, b) => {
      const orderA = a.data.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.data.order ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB || a.data.date.getTime() - b.data.date.getTime();
    });
  const pastEvents = events
    .filter(({ data }) => (data.endDate ?? data.date) < todayStart)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  const nextUpcomingEvent = upcomingEvents.find((event) => event.data.featured) ?? upcomingEvents[0];

  return { upcomingEvents, pastEvents, nextUpcomingEvent };
}
