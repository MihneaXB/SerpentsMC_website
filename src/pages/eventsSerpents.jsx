import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NextEvent, { eventEnd } from "./nextEvent";
import { fetchEvents } from "../lib/events";
import { TZ } from "../lib/tz";
import "./eventsSerpents.css";

const EVENTS = [
];

const cardFromApi = (e) => ({
    ...e,
    date: new Date(e.startsAt)
        .toLocaleDateString("ro-RO", { timeZone: TZ, day: "2-digit", month: "long", year: "numeric" })
        .replace(/\s(\p{Ll})/u, (_, c) => ` ${c.toUpperCase()}`),
    gallery: e.gallery ?? [],
});

function EventCard({ event }) {
    const navigate = useNavigate();
    const isExternal = /^https?:\/\//.test(event.link ?? "");

    return (
        <article className="event-card">
            <div className="event-poster">
                <img src={event.poster} alt={`Afiș ${event.title}`} />
            </div>

            <div className="event-caption">
                <div className="event-caption-date">{event.date}</div>
                <div className="event-caption-title">{event.title}</div>
            </div>

            <div className="event-overlay">
                <div className="event-overlay-eyebrow">{event.location}</div>
                <div className="event-overlay-title">{event.title}</div>
                <div className="event-overlay-meta">{event.date}</div>
                <p className="event-overlay-desc">{event.description}</p>

                {event.link && (
                    isExternal ? (
                        <a
                            className="event-link"
                            href={event.link}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {event.linkLabel || "Vezi detalii"} →
                        </a>
                    ) : (
                        <button
                            type="button"
                            className="event-link"
                            onClick={() => navigate(event.link)}
                        >
                            {event.linkLabel || "Vezi detalii"} →
                        </button>
                    )
                )}

                <div className="event-gallery">
                    {(event.gallery ?? []).map((src, i) => (
                        <img key={i} src={src} alt={`${event.title} - poza ${i + 1}`} />
                    ))}
                </div>
            </div>
        </article>
    );
}

export default function EventsSerpents() {
    const [added, setAdded] = useState([]);

    useEffect(() => {
        fetchEvents().then(setAdded).catch(() => {});
    }, []);

    const now = Date.now();

    const upcoming = added.filter((e) => eventEnd(e) > now);
    const [nextEvent = null, ...others] = upcoming;

    const pastEvents = [
        ...EVENTS,
        ...added.filter((e) => eventEnd(e) <= now).map(cardFromApi),
    ];

    return (
        <section className="events-page">
            <div className="events-main">
                <button type="button" className="events-back" onClick={() => window.history.back()}>
                    ← Înapoi
                </button>

                <div className="events-head">
                    <div className="events-eyebrow">Serpents MC · Arhivă</div>
                    <h1 className="events-title">
                        EVENIMENTE <span className="events-accent">TRECUTE</span>
                    </h1>
                    <p className="events-lede">
                        Fiecare ieșire, petrecere și strângere lasă urme. Treci cu mouse-ul
                        peste un afiș ca să vezi poze și detalii de la eveniment.
                    </p>
                </div>

                <div className="events-grid">
                    {pastEvents.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            </div>

            <footer className="site-footer">
                <div className="footer-line"></div>

                <div className="footer-content">
                    <div className="footer-brand">
                        <span className="footer-mark">◆</span>
                        <span>SERPENTS MC</span>
                    </div>

                    <div className="footer-credit">
                        <span className="footer-label">WEBSITE BY</span>
                        <span className="footer-author">MIHNEA GALUSCA</span>
                    </div>

                    <div className="footer-copy">
                        © {new Date().getFullYear()} Serpents MC x Mino. Toate drepturile rezervate.
                    </div>
                </div>
            </footer>
        </section>
    );
}
