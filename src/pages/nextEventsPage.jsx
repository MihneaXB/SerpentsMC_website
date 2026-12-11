import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NextEvent, { eventEnd } from "./nextEvent";
import { fetchEvents } from "../lib/events";
import { TZ } from "../lib/tz";
import "./nextEventsPage.css";

const DISCORD_URL = "https://discord.gg/csAMTMZVKf";

const dateText = (iso) =>
    new Date(iso).toLocaleDateString("ro-RO", {
        timeZone: TZ,
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

export default function NextEventsPage() {
    const [events, setEvents] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchEvents()
            .then(setEvents)
            .catch((err) => {
                console.error(err);
                setError("Nu am putut încărca evenimentele. Încearcă din nou mai târziu.");
            });
    }, []);

    const upcoming = (events ?? []).filter((e) => eventEnd(e) > Date.now());
    const [next, ...others] = upcoming;

    return (
        <div className="nxt-page">
            <main className="nxt-main">
                <nav className="nxt-nav">
                    <button type="button" onClick={() => window.history.back()}>
                        ← Înapoi
                    </button>

                    <Link to="/pastEvents">Evenimente trecute →</Link>
                </nav>

                {error && <p className="nxt-msg">{error}</p>}
                {!error && events === null && <p className="nxt-msg">Se încarcă…</p>}

                {events && (
                    <>
                        <NextEvent event={next} discordUrl={DISCORD_URL} />

                        {others.length > 0 && (
                            <section className="nxt-more">
                                <h2>Urmează și</h2>

                                <ul>
                                    {others.map((e) => (
                                        <li key={e.id}>
                                            {e.poster && <img src={e.poster} alt="" loading="lazy" />}

                                            <div>
                                                <h3>{e.title}</h3>
                                                <p>
                                                    {dateText(e.startsAt)}
                                                    {e.location ? ` · ${e.location}` : ""}
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
 