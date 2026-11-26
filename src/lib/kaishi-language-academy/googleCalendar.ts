export interface GoogleCalendarScheduleInput {
  title: string;
  description?: string;
  classDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm (24h, Asia/Colombo)
  endTime: string; // HH:mm (24h, Asia/Colombo)
  attendeeEmails: string[];
  autoGenerateMeet?: boolean;
  existingMeetingLink?: string;
  location?: string;
  existingEventId?: string;
}

export interface GoogleCalendarSyncResult {
  synced: boolean;
  configured: boolean;
  eventId?: string;
  htmlLink?: string;
  meetLink?: string;
  error?: string;
}

function getGoogleCalendarCredentials() {
  const clientId =
    process.env.GOOGLE_CALENDAR_CLIENT_ID ||
    process.env.GOOGLE_CLIENT_ID ||
    "";
  const clientSecret =
    process.env.GOOGLE_CALENDAR_CLIENT_SECRET ||
    process.env.GOOGLE_CLIENT_SECRET ||
    "";
  const refreshToken =
    process.env.GOOGLE_CALENDAR_REFRESH_TOKEN ||
    process.env.GOOGLE_REFRESH_TOKEN ||
    "";
  const calendarId =
    process.env.GOOGLE_CALENDAR_ID || "primary";

  return {
    clientId: clientId.trim(),
    clientSecret: clientSecret.trim(),
    refreshToken: refreshToken.trim(),
    calendarId: calendarId.trim() || "primary",
    isConfigured: Boolean(
      clientId.trim() && clientSecret.trim() && refreshToken.trim()
    ),
  };
}

export function isGoogleCalendarConfigured(): boolean {
  return getGoogleCalendarCredentials().isConfigured;
}

async function fetchGoogleAccessToken(): Promise<string> {
  const { clientId, clientSecret, refreshToken, isConfigured } =
    getGoogleCalendarCredentials();

  if (!isConfigured) {
    throw new Error(
      "Google Calendar OAuth credentials are not configured in .env"
    );
  }

  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(
      data.error_description ||
        data.error ||
        "Failed to refresh Google OAuth access token"
    );
  }

  return data.access_token as string;
}

function buildColomboIsoDateTime(dateStr: string, timeStr: string): string {
  const cleanDate = (dateStr || "").trim();
  const cleanTime = (timeStr || "19:00").trim();
  const [hh = "19", mm = "00"] = cleanTime.split(":");
  const paddedH = String(hh).padStart(2, "0");
  const paddedM = String(mm).padStart(2, "0");
  return `${cleanDate}T${paddedH}:${paddedM}:00+05:30`;
}

export function buildGoogleCalendarTemplateUrl(options: {
  title: string;
  description?: string;
  classDate: string;
  startTime: string;
  endTime: string;
  attendeeEmails?: string[];
  location?: string;
}): string {
  const cleanDate = (options.classDate || "").replace(/-/g, "");
  const cleanStart = (options.startTime || "19:00").replace(/:/g, "") + "00";
  const cleanEnd = (options.endTime || "21:00").replace(/:/g, "") + "00";

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: options.title || "Kaishi Language Academy Class",
    details: options.description || "Kaishi Language Academy Live Class Session",
    ctz: "Asia/Colombo",
  });

  if (cleanDate.length === 8) {
    params.set("dates", `${cleanDate}T${cleanStart}/${cleanDate}T${cleanEnd}`);
  }
  if (options.location) {
    params.set("location", options.location);
  }
  if (options.attendeeEmails && options.attendeeEmails.length > 0) {
    params.set("add", options.attendeeEmails.join(","));
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export async function createOrUpdateGoogleCalendarEvent(
  input: GoogleCalendarScheduleInput
): Promise<GoogleCalendarSyncResult> {
  const creds = getGoogleCalendarCredentials();
  if (!creds.isConfigured) {
    return {
      synced: false,
      configured: false,
      error: "Google Calendar OAuth keys not found in .env",
    };
  }

  if (!input.classDate) {
    return {
      synced: false,
      configured: true,
      error: "Class Date is required to create a Google Calendar event",
    };
  }

  try {
    const accessToken = await fetchGoogleAccessToken();
    const startDateTime = buildColomboIsoDateTime(
      input.classDate,
      input.startTime || "19:00"
    );
    const endDateTime = buildColomboIsoDateTime(
      input.classDate,
      input.endTime || "21:00"
    );

    const uniqueEmails = Array.from(
      new Set(
        (input.attendeeEmails || [])
          .map((e) => String(e || "").trim().toLowerCase())
          .filter((e) => e.includes("@"))
      )
    );

    const eventPayload: Record<string, any> = {
      summary: input.title,
      description: input.description || "Kaishi Language Academy Live Class Session",
      start: {
        dateTime: startDateTime,
        timeZone: "Asia/Colombo",
      },
      end: {
        dateTime: endDateTime,
        timeZone: "Asia/Colombo",
      },
      attendees: uniqueEmails.map((email) => ({
        email,
      })),
      guestsCanModify: false,
      guestsCanInviteOthers: false,
      guestsCanSeeOtherGuests: true,
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 60 },
          { method: "popup", minutes: 15 },
        ],
      },
    };

    if (input.location) {
      eventPayload.location = input.location;
    }

    const wantsAutoMeet =
      input.autoGenerateMeet !== false && !input.existingMeetingLink;

    if (wantsAutoMeet && !input.existingEventId) {
      eventPayload.conferenceData = {
        createRequest: {
          requestId: `kla_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      };
    }

    const calendarIdEnc = encodeURIComponent(creds.calendarId);
    const isUpdate = Boolean(input.existingEventId);
    const endpoint = isUpdate
      ? `https://www.googleapis.com/calendar/v3/calendars/${calendarIdEnc}/events/${encodeURIComponent(
          input.existingEventId!
        )}?conferenceDataVersion=1&sendUpdates=all`
      : `https://www.googleapis.com/calendar/v3/calendars/${calendarIdEnc}/events?conferenceDataVersion=1&sendUpdates=all`;

    const res = await fetch(endpoint, {
      method: isUpdate ? "PATCH" : "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventPayload),
      cache: "no-store",
    });

    // If updating a deleted event fails with 404/410, fallback to creating a new event
    if (isUpdate && (res.status === 404 || res.status === 410)) {
      return createOrUpdateGoogleCalendarEvent({
        ...input,
        existingEventId: undefined,
      });
    }

    const data = await res.json();
    if (!res.ok) {
      return {
        synced: false,
        configured: true,
        error:
          data?.error?.message ||
          `Google Calendar API error (${res.status})`,
      };
    }

    const generatedMeetLink =
      data.hangoutLink ||
      data.conferenceData?.entryPoints?.find(
        (ep: any) => ep.entryPointType === "video"
      )?.uri ||
      input.existingMeetingLink ||
      "";

    return {
      synced: true,
      configured: true,
      eventId: data.id || "",
      htmlLink: data.htmlLink || "",
      meetLink: generatedMeetLink,
    };
  } catch (err: any) {
    return {
      synced: false,
      configured: true,
      error: err?.message || "Failed to sync with Google Calendar",
    };
  }
}

export async function deleteGoogleCalendarEvent(
  eventId?: string
): Promise<boolean> {
  if (!eventId) return false;
  const creds = getGoogleCalendarCredentials();
  if (!creds.isConfigured) return false;

  try {
    const accessToken = await fetchGoogleAccessToken();
    const calendarIdEnc = encodeURIComponent(creds.calendarId);
    const endpoint = `https://www.googleapis.com/calendar/v3/calendars/${calendarIdEnc}/events/${encodeURIComponent(
      eventId
    )}?sendUpdates=all`;

    const res = await fetch(endpoint, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });
    return res.ok || res.status === 404 || res.status === 410;
  } catch (err) {
    console.error("Failed to delete Google Calendar event:", err);
    return false;
  }
}

