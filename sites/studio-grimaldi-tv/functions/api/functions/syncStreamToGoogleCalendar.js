import { createClient } from '@supabase/supabase-js';
import { requireUser, json, jsonError } from './_auth.js';

// Base44 handled Google OAuth via its built-in "connectors" feature
// (base44.asServiceRole.connectors.getConnection('googlecalendar')).
// That's gone now, so this refreshes an access token from a stored refresh
// token on each call. One-time setup needed — see README "Google Calendar"
// section for how to obtain GOOGLE_CALENDAR_REFRESH_TOKEN.
async function getGoogleAccessToken(env) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: env.GOOGLE_CALENDAR_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error_description || 'Failed to refresh Google token');
  return data.access_token;
}

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { event, data: stream } = await request.json();

    if (event.type !== 'create' && event.type !== 'update') {
      return json({ status: 'skipped' });
    }
    if (!stream?.title) return jsonError('Invalid stream data', 400);

    const accessToken = await getGoogleAccessToken(env);
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    const startTime = stream.scheduled_start;
    const endTime =
      stream.scheduled_end || new Date(new Date(startTime).getTime() + 60 * 60000).toISOString();

    const calendarEvent = {
      summary: stream.title,
      description: stream.description || '',
      start: { dateTime: startTime },
      end: { dateTime: endTime },
    };

    let calendarEventId = stream.google_calendar_event_id;
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

    if (calendarEventId && event.type === 'update') {
      const updateRes = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events/${calendarEventId}`,
        {
          method: 'PATCH',
          headers: { ...authHeader, 'Content-Type': 'application/json' },
          body: JSON.stringify(calendarEvent),
        }
      );
      if (!updateRes.ok) return jsonError('Failed to update calendar event', 500);
      return json({ status: 'updated', eventId: calendarEventId });
    }

    const createRes = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify(calendarEvent),
    });
    if (!createRes.ok) return jsonError('Failed to create calendar event', 500);

    const createdEvent = await createRes.json();
    calendarEventId = createdEvent.id;

    await supabase.from('streams').update({ google_calendar_event_id: calendarEventId }).eq('id', stream.id);

    return json({ status: 'created', eventId: calendarEventId });
  } catch (error) {
    return jsonError(error.message);
  }
}
