import { EventsCalendar } from "./EventsCalendar";

/**
 * Página pública da agenda (`/eventos`): grade interativa de 30 dias com
 * painel de detalhes e inscrição via WhatsApp por evento.
 */
export function EventsPage() {
  return <EventsCalendar />;
}
