import { useEffect, useState } from "react";
import "./nextEvent.css";

const TZ = "Europe/Bucharest";
const DEFAULT_DURATION_HOURS = 3;

export const eventEnd = (event) =>
    event.endsAt
        ? new Date(event.endsAt).getTime()
        : new Date(event.startsAt).getTime() +
        (event.durationHours ?? DEFAULT_DURATION_HOURS) * 3600000;

const pad = (n) => String(n).padStart(2, "0");

const calendarStamp = (ms) =>
    new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

const icsEscape = (text) =>
    String(text ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,")
        .replace(/\r?\n/g, "\\n");

function downloadIcs(event) {
    const start = new Date(event.startsAt).getTime();
    const end = eventEnd(event);

    const content = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Serpents MC//Evenimente//RO",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        `UID:${event.id}@serpents-mc`,
        `DTSTAMP:${calendarStamp(Date.now())}`,
        `DTSTART:${calendarStamp(start)}`,
        `DTEND:${calendarStamp(end)}`,
        `SUMMARY:${icsEscape(event.title)}`,
        `DESCRIPTION:${icsEscape(`${event.description}\n\n${window.location.href}`)}`,
        `LOCATION:${icsEscape(event.location)}`,
        "END:VEVENT",
        "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${event.id}.ics`;
    link.click();

    URL.revokeObjectURL(url);
}

function googleCalendarUrl(event) {
    const start = new Date(event.startsAt).getTime();
    const end = eventEnd(event);

    const params = new URLSearchParams({
        action: "TEMPLATE",
        text: event.title,
        dates: `${calendarStamp(start)}/${calendarStamp(end)}`,
        details: `${event.description}\n\n${window.location.href}`,
        location: event.location ?? "",
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function DetailList({ title, items, ordered = false }) {
    if (!items?.length) {
        return null;
    }

    const Tag = ordered ? "ol" : "ul";

    return (
        <div className="next-ev-block">
            <h3>{title}</h3>

            <Tag>
                {items.map((item, i) => (
                    <li key={i}>{item}</li>
                ))}
            </Tag>
        </div>
    );
}

export default function NextEvent({ event, discordUrl }) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!event) {
            return;
        }

        const timer = setInterval(() => setNow(Date.now()), 1000);

        return () => clearInterval(timer);
    }, [event]);


    if (!event) {
        return (
            <section className="next-ev next-ev-empty">
                <div className="next-ev-eyebrow">Următorul eveniment</div>
                <h2 className="next-ev-title">Revenim în curând</h2>
                <p className="next-ev-desc">
                    Încă nu am anunțat următorul eveniment. Când îl stabilim,
                    îl vei găsi aici, cu program, reguli și premii.
                </p>
            </section>
        );
    }


    const start = new Date(event.startsAt).getTime();
    const end = eventEnd(event);

    const status = now < start ? "soon" : now < end ? "live" : "ended";
    const diff = Math.max(0, start - now);

    const countdown = [
        { label: "zile", value: Math.floor(diff / 86400000) },
        { label: "ore", value: Math.floor(diff / 3600000) % 24 },
        { label: "minute", value: Math.floor(diff / 60000) % 60 },
        { label: "secunde", value: Math.floor(diff / 1000) % 60 },
    ];

    const dateText = new Date(start).toLocaleDateString("ro-RO", {
        timeZone: TZ,
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const timeText = new Date(start).toLocaleTimeString("ro-RO", {
        timeZone: TZ,
        hour: "2-digit",
        minute: "2-digit",
    });

    const statusLabel = {
        soon: "În curând",
        live: "Acum · se desfășoară",
        ended: "Încheiat",
    }[status];

    const hasDetails =
        event.program?.length ||
        event.rules?.length ||
        event.prizes?.length ||
        event.bring?.length;

    return (
        <section className="next-ev" aria-labelledby="next-ev-title">
            <div className="next-ev-top">
                <figure className="next-ev-poster">
                    <img src={event.poster} alt={`Afiș ${event.title}`} />
                </figure>

                <div className="next-ev-info">
                    <div className="next-ev-eyebrow">Următorul eveniment</div>

                    <span className={`next-ev-status ${status}`}>{statusLabel}</span>

                    <h2 className="next-ev-title" id="next-ev-title">
                        {event.title}
                    </h2>

                    <p className="next-ev-when">
                        <span>{dateText}</span>
                        <span>ora {timeText}</span>
                    </p>

                    {event.location && <p className="next-ev-where">{event.location}</p>}

                    {status === "soon" && (
                        <div className="next-ev-countdown" role="timer" aria-label="Timp rămas până la eveniment">
                            {countdown.map((unit) => (
                                <div key={unit.label}>
                                    <b>{pad(unit.value)}</b>
                                    <span>{unit.label}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {status === "live" && (
                        <p className="next-ev-live">Evenimentul a început. Te așteptăm!</p>
                    )}

                    {status !== "ended" && (
                        <div className="next-ev-actions">
                            <a
                                className="next-ev-btn"
                                href={googleCalendarUrl(event)}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Google Calendar →
                            </a>

                            <button type="button" className="next-ev-btn ghost" onClick={() => downloadIcs(event)}>
                                Descarcă .ics
                            </button>

                            {event.link && (
                                <a
                                    className="next-ev-btn ghost"
                                    href={event.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {event.linkLabel || "Vezi pe Discord"} →
                                </a>
                            )}
                        </div>
                    )}

                    {event.description && <p className="next-ev-desc">{event.description}</p>}
                </div>
            </div>

            {hasDetails && (
                <div className="next-ev-details">
                    {event.program?.length > 0 && (
                        <div className="next-ev-block">
                            <h3>Program</h3>

                            <ol className="next-ev-timeline">
                                {event.program.map((step, i) => (
                                    <li key={i} className={step.time ? "" : "no-time"}>
                                        {step.time && <b>{step.time}</b>}
                                        <span>{step.text}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}

                    <DetailList title="Reguli" items={event.rules} />
                    <DetailList title="Premii" items={event.prizes} />
                    <DetailList title="Ce să aduci" items={event.bring} />
                </div>
            )}

            {event.mapImage && (
                <figure className="next-ev-map">
                    <a href={event.mapImage} target="_blank" rel="noopener noreferrer">
                        <img src={event.mapImage} alt={`Hartă: ${event.location ?? event.title}`} loading="lazy" />
                    </a>

                    <figcaption>Locația · {event.location}</figcaption>
                </figure>
            )}
        </section>
    );
}
