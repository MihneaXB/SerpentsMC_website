import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NextEvent, { eventEnd } from "./nextEvent";
import { fetchEvents } from "../lib/events";
import { TZ } from "../lib/tz";
import "./eventsSerpents.css";

const EVENTS = [
    {
        id: "blind-box-140626",
        title: "Blind Boxing Tournament",
        date: "14 Iunie 2026",
        location: "Langa salonul de Tatuaje din Paleto (in spatele Showroom-ului auto)",
        description: "Serpents MC va invita la un eveniment  de tipul \"Blind Boxing\". Daca sunteti gata sa va spargeti dintii cu sacul pe cap, premiul cel mare este al vostru!!!",
        poster: "/eventsIMG/blind-box-140626.png",
        gallery: [
            "/eventsIMG/blind-box-photo1.png",
            "/eventsIMG/blind-box-photo2.png",
            "/eventsIMG/blind-box-photo3.png",
        ],
    },
    {
        id: "find-biker-190626",
        title: "Find the Biker",
        date: "19 Iunie 2026",
        location: "Langa salonul de Tatuaje din Paleto (in spatele Showroom-ului auto)",
        description: "Serpents MC va invita la eveniment",
        poster: "/eventsIMG/find-biker-190626.png",
        gallery: [
            "/eventsIMG/find-biker-photo1.png",
            "/eventsIMG/find-biker-photo2.png",
            "/eventsIMG/find-biker-photo3.png",
        ],
    },
    {
        id: "find-chopper-030726",
        title: "Find the Chopper",
        date: "03 Iulie 2026",
        location: "Langa salonul de Tatuaje din Paleto (in spatele Showroom-ului auto)",
        description: "Serpents MC va invita la eveniment",
        poster: "/eventsIMG/find-chopper-030726.png",
        gallery: [
            "/eventsIMG/find-chopper-photo1.png",
            "/eventsIMG/find-chopper-photo2.png",
            "/eventsIMG/find-chopper-photo3.png",
        ],
    },
    {
        id: "find-biker-080726",
        title: "Find the Biker",
        date: "08 Iulie 2026",
        location: "Langa salonul de Tatuaje din Paleto (in spatele Showroom-ului auto)",
        description: "Serpents MC va invita la eveniment",
        poster: "/eventsIMG/find-biker-080726.png",
        gallery: [

        ],
    },
    {
        id: "blind-box-090726",
        title: "Blind Boxing Tournament",
        date: "09 Iulie 2026",
        location: "Langa salonul de Tatuaje din Paleto (in spatele Showroom-ului auto)",
        description: "Serpents MC va invita la un eveniment  de tipul \"Blind Boxing\". Daca sunteti gata sa va spargeti dintii cu sacul pe cap, premiul cel mare este al vostru!!!",
        poster: "/eventsIMG/blind-box-140626.png",
        gallery: [

        ],
    },
    {
        id: "ride-with-serpents-100726",
        title: "Ride with The Serpents",
        date: "10 Iulie 2026",
        location: "Salonul de Tatuaje din Paleto",
        description: "Serpents MC va invita la un eveniment de tipul \"Ride with the Serpents\". Daca aveti curiozitati despre cultura moto si v-ati intrebat mereu cat de misto ar fii sa mergeti intr-un ride cu motociclisti pe care ii vedeati in seriale sau chiar pe strazi atunci ati gasit locul pentru ca toata lumea este binevenita sa incerce macar odata aceasta experienta.",
        poster: "/eventsIMG/ride-with-serpents-100726.png",
        gallery: [
        ],
    },
    {
        id: "nigth-party-110726",
        title: "Night Party",
        date: "11 Iulie 2026",
        location: "Tequi-la-la",
        description: "Serpents MC va invita la un Night Party! Daca vrei sa te distrezi alaturi de noi in cel mai cunoscut club, ai gasit locul potrivit. Toata lumea este binevenita!",
        poster: "/eventsIMG/night-party-110726.png",
        gallery: [

        ],
    },
    {
        id: "nigth-party-120726",
        title: "Night Party",
        date: "12 Iulie 2026",
        location: "Tequi-la-la",
        description: "Serpents MC va invita la un Night Party! Daca vrei sa te distrezi alaturi de noi in cel mai cunoscut club, ai gasit locul potrivit. Toata lumea este binevenita!",
        poster: "/eventsIMG/night-party-120726.png",
        gallery: [

        ],
    },
    {
        id: "nigth-party-130726",
        title: "Night Party",
        date: "13 Iulie 2026",
        location: "Tequi-la-la",
        description: "Serpents MC va invita la un Night Party! Daca vrei sa te distrezi alaturi de noi in cel mai cunoscut club, ai gasit locul potrivit. Toata lumea este binevenita!",
        poster: "/eventsIMG/night-party-130726.png",
        gallery: [

        ],
    },
    {
        id: "meet-220726",
        title: "LOW & SLOW - OLD SCHOOL MEET",
        date: "22 Iulie 2026",
        location: "Parcarea din spatele clubului Tequila-la-la",
        description: "Asta nu e un event pentru toti. Daca vii doar sa faci poze si sa te dai mare, ramai acasa. Aici vin doar cei care inteleg ce inseamna cultura. Low & Slow nu e o moda, e un stil de viata.Scoatem anii '80 si '90 din nou pe strazi. Beat-uri de old school hip-hop, Lowridere lasate pe burta, Choppere cu caracter, bautura rece si oameni care stiu ce inseamna respectul. Fara copii, fara figuri, fara circ.",
        poster: "/eventsIMG/meet-220726.png",
        gallery: [

        ],
    },
    {
        id: "nigth-party-270726",
        title: "Night Party",
        date: "27 Iulie 2026",
        location: "Tequi-la-la",
        description: "Serpents MC va invita la un Night Party! Daca vrei sa te distrezi alaturi de noi in cel mai cunoscut club, ai gasit locul potrivit. Toata lumea este binevenita!",
        poster: "/eventsIMG/night-party-270726.png",
        gallery: [

        ],
    },
    {
        id: "serpents-choice-290726",
        title: "The Serpent's Choice - Where every tattoo tells a story",
        date: "29 Iulie 2026",
        location: "Serpents MC Tattoo Shop – Paleto Bay",
        description: "Nu toate tatuajele sunt făcute pentru estetică. Unele ascund trecutul, pierderi, victorii sau jurăminte. Serpents MC vă invită la un eveniment dedicat celor care cred că fiecare urmă de cerneală are o semnificație.",
        poster: "/eventsIMG/serpents-choice-290726.png",
        gallery: [

        ],
    },
    {
        id: "nigth-party-300726",
        title: "Night Party",
        date: "30 Iulie 2026",
        location: "Tequi-la-la",
        description: "Serpents MC va invita la un Night Party! Daca vrei sa te distrezi alaturi de noi in cel mai cunoscut club, ai gasit locul potrivit. Toata lumea este binevenita!",
        poster: "/eventsIMG/night-party-300726.png",
        gallery: [

        ],
    },
    {
        id: "simon-says-040826",
        title: "Simon Spune - Ai reflexe rapide? Demonstrează că poți rămâne concentrat până la final!",
        date: "04 August 2026",
        location: "Serpents MC Tattoo Shop • Paleto Bay",
        description: "Serpents MC vă așteaptă la Tattoo Shop din Paleto Bay pentru o seară plină de provocări, concentrare și distracție. Crezi că poți ajunge până la ultima rundă?",
        poster: "/eventsIMG/simon-says-040826.png",
        gallery: [

        ],
    },
    {
        id: "call_of_the_wild_240826",
        title: "SERPENTS MC – CALL OF THE WILD",
        date: "24 August 2026",
        location: "Serpents MC Gun Shop – Sandy Shores",
        description: "Serpents MC vă provoacă la un nou eveniment: CALL OF THE WILD – Concursul de Ținută de Vânător!",
        poster: "/eventsIMG/call_of_the_wild_240826.png",
        gallery: [
            "/eventsIMG/call_of_the_wild_photo1.png",
            "/eventsIMG/call_of_the_wild_photo2.png",
            "/eventsIMG/call_of_the_wild_photo3.png",
        ],
    },
    {
        id: "pool_biliard_281026",
        title: "SERPENTS MC – CAMPIONAT DE BILIARD",
        date: "28 Octombrie 2026",
        location: "Serpents MC Club Tequila (Los Santos, lângă Spital)",
        description: "Ai precizia necesară pentru a domina masa sub privirile Serpents MC?",
        poster: "/eventsIMG/pool_biliard_281026.png",
        gallery: [

        ],
        link: "https://discord.com/channels/376889785261883395/748567676468723742/1565029510359818292",
        linkLabel: "Vezi pe Discord!",
    },
    {
        id: "liars_bar_121126",
        title: "SERPENTS MC – Liar's Bar",
        date: "12 Noiembrie 2026",
        location: "Serpents MC Gun Shop – Sandy Shores",
        description: "Serpents MC va invita la eveniment.",
        poster: "/eventsIMG/liars_bar_121126.png",
        gallery: [

        ],
        link: "https://discord.com/channels/376889785261883395/748567676468723742/1570443953218654290",
        linkLabel: "Vezi pe Discord!",
    },
    {
        id: "moto_fight_131126",
        title: "SERPENTS MC – MOTO FIGHT",
        date: "13 Noiembrie 2026",
        location: "ROXWOOD STATE PARK",
        description: "Serpents MC convoacă toți pasionații de adrenalină și motorizate din tot orașul la cel mai brutal și spectaculos eveniment pe două roți din Los Santos! Toate motoarele se bat în același timp, la grămadă!",
        poster: "/eventsIMG/moto_fight_131126.png",
        gallery: [

        ],
        link: "https://discord.com/channels/376889785261883395/748567676468723742/1570788115642327050",
        linkLabel: "Vezi pe Discord!",
    },
    {
        id: "serpents_game_271126",
        title: "SERPENTS MC – THE SERPENT'S GAME",
        date: "27 Noiembrie 2026",
        location: "Serpents MC Club Tequila (Los Santos, lângă Spital)",
        description: "Crezi că ai atenția, inteligența și reflexele necesare pentru a învinge? SERPENTS MC vă invită la un eveniment competitiv în care memoria, logica și viteza de reacție vor face diferența!",
        poster: "/eventsIMG/serpents_game_271126.png",
        gallery: [

        ],
        link: "https://discord.com/channels/376889785261883395/748567676468723742/1575842683258273882",
        linkLabel: "Vezi pe Discord!",
    },
    {
        id: "find_biker_071226",
        title: "SERPENTS MC – FIND THE BIKER",
        date: "07 Decembrie 2026",
        location: "Serpents MC Gun Shop – Sandy Shores",
        description: " Ești gata să intri în joc și să-ți testezi spiritul de observație? Serpents MC vă invită la un eveniment în care trebuie să vă folosiți spiritul de observați și atenția pentru a caștiga! ",
        poster: "/eventsIMG/find_biker_071226.png",
        gallery: [

        ],
        link: "https://discord.com/channels/376889785261883395/748567676468723742/1579557215684272201",
        linkLabel: "Vezi pe Discord!",
    },
];

const cardFromApi = (e) => ({
    ...e,
    date: new Date(e.startsAt)
        .toLocaleDateString("ro-RO", { timeZone: TZ, day: "2-digit", month: "long", year: "numeric" })
        .replace(/\s(\p{Ll})/u, (_, c) => ` ${c.toUpperCase()}`),
    gallery: [],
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
                            {event.linkLabel ?? "Vezi detalii"} →
                        </a>
                    ) : (
                        <button
                            type="button"
                            className="event-link"
                            onClick={() => navigate(event.link)}
                        >
                            {event.linkLabel ?? "Vezi detalii"} →
                        </button>
                    )
                )}

                <div className="event-gallery">
                    {event.gallery.map((src, i) => (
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