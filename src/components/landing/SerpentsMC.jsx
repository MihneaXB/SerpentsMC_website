// import { useCallback, useEffect, useRef, useState } from 'react'
// import {useNavigate} from 'react-router-dom'
// import './SerpentsMC.css'
//
// function SerpentsMC() {
//     const [open, setOpen] = useState(false)
//     const [mcHovered, setMcHovered] = useState(false)
//     const closeTimer = useRef(null)
//
//     const navigate = useNavigate()
//
//     const handleOpen = useCallback(() => {
//         if (closeTimer.current) {
//             clearTimeout(closeTimer.current)
//         }
//
//         setOpen(true)
//     }, [])
//
//     const handleLeaveRoot = useCallback(() => {
//         closeTimer.current = setTimeout(() => {
//             setOpen(false)
//         }, 260)
//     }, [])
//
//     const handleMcHover = () => {
//         setMcHovered(true)
//     }
//
//     const handleMcLeave = () => {
//         setMcHovered(false)
//     }
//
//     useEffect(() => {
//         return () => {
//             if (closeTimer.current) {
//                 clearTimeout(closeTimer.current)
//             }
//         }
//     }, [])
//
//     useEffect(() => {
//
//         const updateScrollLock = () => {
//             if (window.scrollY <= 5 && !open) {
//                 document.body.style.overflow = 'hidden'
//             } else {
//                 document.body.style.overflow = ''
//             }
//         }
//
//         const preventScroll = (event) => {
//             if (window.scrollY <= 5 && !open) {
//                 event.preventDefault()
//             }
//         }
//
//         updateScrollLock()
//
//         window.addEventListener('scroll', updateScrollLock)
//
//         window.addEventListener('wheel', preventScroll, {
//             passive: false
//         })
//
//         return () => {
//             document.body.style.overflow = ''
//
//             window.removeEventListener(
//                 'scroll',
//                 updateScrollLock
//             )
//
//             window.removeEventListener(
//                 'wheel',
//                 preventScroll
//             )
//         }
//
//     }, [open])
//
//     const handleScroll = (targetId) => {
//         const element = document.getElementById(targetId)
//
//         if (element) {
//             element.scrollIntoView({
//                 behavior: 'smooth',
//                 block: 'start',
//             })
//         }
//     }
//
//     return (
//         <div className={`app ${open ? 'open' : ''}`} onMouseLeave={handleLeaveRoot}>
//             {/* ==================== MAIN SPLIT ==================== */}
//
//             <main className="split">
//
//                 {/* ==================== MC PANEL ==================== */}
//
//                 <section className={`panel mc ${mcHovered ? 'mc-hovered' : ''}`} onMouseEnter={handleMcHover} onMouseLeave={handleMcLeave}>
//
//                     <div className="mc-video">
//                         {mcHovered && (<iframe width="560" height="315"
//                                                src="https://www.youtube.com/embed/ntapnq6dqNc?si=s-1uNYALaymzPPsP"
//                                                title="YouTube video player" frameBorder="0"
//                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
//                                                referrerPolicy="strict-origin-when-cross-origin"
//                                                allowFullScreen></iframe>)}
//                     </div>
//
//                     <div className="mc-video-overlay"></div>
//
//                     <div className="eyebrow">
//                         Frăție pe două roți
//                     </div>
//
//                     <h1 className="hero">
//                         SERPENTS
//                         <br/>
//
//                         <span className="accent">
//                         MC
//             </span>
//                     </h1>
//
//                     <p className="lede">
//                         Nu suntem un club de weekend. Vesta se câștigă,
//                         nu se cumpără. Drum, respect, loialitate — asta
//                         ține MC-ul unit.
//                     </p>
//
//                     <div className="stats">
//
//                         <div>
//                             <b>2</b>
//                             <span>chaptere</span>
//                         </div>
//
//                         <div>
//                             <b>1</b>
//                             <span>an pe asfalt</span>
//                         </div>
//
//                     </div>
//
//                     <nav className="mc-nav">
//
//                         <button onClick={() => handleScroll('mc-story')}>
//                             Povestea noastra
//                         </button>
//
//                         <button onClick={() => handleScroll('members')}>
//                             Membri
//                         </button>
//
//                     </nav>
//
//                 </section>
//
//                 {/* ==================== CENTER SEAM ==================== */}
//
//                 <div className="seam" onMouseEnter={handleOpen}>
//                     <div className="medallion">
//                         <img src="/Serpents_MC_logo.png" alt="Serpents MC logo" width="100%" />
//                     </div>
//                 </div>
//
//                 {/* ==================== BUSINESS PANEL ==================== */}
//
//                 <section className="panel biz">
//
//                     <div className="eyebrow">
//                         Sub aceeasi emblema
//                     </div>
//
//                     <h1 className="hero business-title">
//                         AFACERILE
//                         <br />
//                         CLUBULUI
//                     </h1>
//
//                     <p className="lede">
//                         Ce ține clubul pe picioare cât timp motoarele
//                         se odihnesc.
//                     </p>
//
//                     <div className="cards">
//
//                         {/* GUN SHOP */}
//
//                         <div className="card">
//
//                             <div className="glyph">
//                                 ✦
//                             </div>
//
//                             <div>
//
//                                 <h3>
//                                     Serpents Gun Shop
//                                 </h3>
//
//                                 <div className="meta">
//                                     Gun Shop · Luni–Duminica · 00:00-23:59
//                                 </div>
//
//                                 <p>
//                                     Arme de calitate, echipamente premium,
//                                     selecție de încredere, servicii profesionale.
//                                 </p>
//
//                                 <nav className="tattoo-nav">
//                                     <button className="link" onClick={() => navigate('/gun-shop')}>
//                                         Catalog →
//                                     </button>
//
//                                     <button className="link" onClick={() => navigate('/angajare')}>
//                                         Angajeaza-te →
//                                     </button>
//                                 </nav>
//
//                             </div>
//
//                         </div>
//
//                         {/* OTHER BUSINESS */}
//
//                         <div className="card">
//
//                             <div className="glyph">
//                                 ♪
//                             </div>
//
//                             <div>
//
//                                 <h3>
//                                     Tequi-la-la
//                                 </h3>
//
//                                 <div className="meta">
//                                     Nightclub · Vineri–Duminică · 22:00–05:00
//                                 </div>
//
//                                 <p>
//                                     Muzică live, bar, nopți care nu se termină
//                                     ușor. Locul unde clubul sărbătorește.
//                                 </p>
//
//                                 <button className="link" onClick={() => navigate('/inchiriaza')}>
//                                     Rezervă clubul pentru evenimentul tau →
//                                 </button>
//
//                             </div>
//
//                         </div>
//
//                     </div>
//
//                 </section>
//
//             </main>
//
//             <section id="members" className="info-section">
//                 <div className="info-content">
//                     <span className="eyebrow">Serpents MC</span>
//
//                     <h2>Membri</h2>
//
//                     <p>
//                         Clubul nostru este format din oameni uniți de aceeași
//                         pasiune și de aceleași principii.
//                     </p>
//
//                     <div className="members-grid">
//                         <div className="member-card">
//                             <div className="member-photo">
//                                 <img src="" alt="Oscar"/>
//                             </div>
//                             <h3>Oscar</h3>
//                             <div className="role">Secretary</div>
//                             <div className="contact">
//                                 <span>000-0092</span>
//                                 <span>vladonsky@fplayt.ro</span>
//                             </div>
//                         </div>
//
//                         <div className="member-card">
//                             <div className="member-photo">
//                                 <img src="" alt="Forna"/>
//                             </div>
//                             <h3>Forna</h3>
//                             <div className="role">Treasurer</div>
//                             <div className="contact">
//                                 <span>777-7531</span>
//                                 <span>forna777@fplayt.ro</span>
//                             </div>
//                         </div>
//
//                         <div className="member-card">
//                             <div className="member-photo">
//                                 <img src="" alt="Florin"/>
//                             </div>
//                             <h3>Florin</h3>
//                             <div className="role">Enforcer</div>
//                             <div className="contact">
//                                 <span>047-5677</span>
//                                 <span>fl0r1n_@fplayt.ro</span>
//                             </div>
//                         </div>
//
//                         <div className="member-card">
//                             <div className="member-photo">
//                                 <img src="" alt="Mino"/>
//                             </div>
//                             <h3>Mino</h3>
//                             <div className="role">Road Captain</div>
//                             <div className="contact">
//                                 <span>062-8469</span>
//                                 <span>mino_fpt@fplayt.ro</span>
//                             </div>
//                         </div>
//                     </div>
//
//                     <div className="events-cta">
//                         <span className="eyebrow">Arhivă</span>
//                         <h3>Evenimente trecute</h3>
//                         <p>
//                             Fiecare ride-out, petrecere sau strângere lasă urme. Aruncă
//                             un ochi peste tot ce a făcut clubul până acum.
//                         </p>
//                         <button className="btn" onClick={() => navigate('/events')}>
//                             Vezi evenimentele →
//                         </button>
//                     </div>
//                 </div>
//             </section>
//
//             <footer className="site-footer">
//                 <div className="footer-line"></div>
//
//                 <div className="footer-content">
//                     <div className="footer-brand">
//                         <span className="footer-mark">◆</span>
//                         <span>SERPENTS MC</span>
//                     </div>
//
//                     <div className="footer-credit">
//                         <span className="footer-label">WEBSITE BY</span>
//                         <span className="footer-author">MIHNEA GALUSCA</span>
//                     </div>
//
//                     <div className="footer-copy">
//                         © {new Date().getFullYear()} Serpents MC x Mino. Toate drepturile rezervate.
//                     </div>
//                 </div>
//             </footer>
//
//         </div>
//     )
// }
//
// export default SerpentsMC

import { useCallback, useEffect, useRef, useState } from 'react'
import {useNavigate} from 'react-router-dom'
import './SerpentsMC.css'

function SerpentsMC() {
    const [open, setOpen] = useState(false)
    const [mcHovered, setMcHovered] = useState(false)
    const [soundOn, setSoundOn] = useState(false)
    const closeTimer = useRef(null)
    const videoRef = useRef(null)
    const interacted = useRef(false)

    const navigate = useNavigate()

    const handleOpen = useCallback(() => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current)
        }

        setOpen(true)
    }, [])

    const handleLeaveRoot = useCallback(() => {
        closeTimer.current = setTimeout(() => {
            setOpen(false)
        }, 260)
    }, [])

    const handleMcHover = () => {
        setMcHovered(true)
    }

    const handleMcLeave = () => {
        setMcHovered(false)
        setSoundOn(false)
    }

    // ---------- VIDEO: pornește mut, sunetul se activează după interacțiune ----------

    // reține dacă vizitatorul a dat deja un click / a apăsat o tastă pe pagină
    useEffect(() => {
        const mark = () => {
            interacted.current = true
        }

        window.addEventListener('pointerdown', mark, { once: true })
        window.addEventListener('keydown', mark, { once: true })

        return () => {
            window.removeEventListener('pointerdown', mark)
            window.removeEventListener('keydown', mark)
        }
    }, [])

    // la hover pornește video-ul: cu sunet dacă vizitatorul a interacționat deja, altfel mut
    useEffect(() => {
        if (!mcHovered) {
            return
        }

        const video = videoRef.current

        if (!video) {
            return
        }

        video.currentTime = 0
        video.muted = !interacted.current

        video.play().then(() => {
            setSoundOn(!video.muted)
        }).catch(() => {
            // browserul a refuzat sunetul: pornim mut
            video.muted = true
            setSoundOn(false)
            video.play().catch(() => {})
        })
    }, [mcHovered])

    const toggleSound = () => {
        const video = videoRef.current

        if (!video) {
            return
        }

        video.muted = !video.muted
        setSoundOn(!video.muted)
    }

    useEffect(() => {
        return () => {
            if (closeTimer.current) {
                clearTimeout(closeTimer.current)
            }
        }
    }, [])

    useEffect(() => {

        const updateScrollLock = () => {
            if (window.scrollY <= 5 && !open) {
                document.body.style.overflow = 'hidden'
            } else {
                document.body.style.overflow = ''
            }
        }

        const preventScroll = (event) => {
            if (window.scrollY <= 5 && !open) {
                event.preventDefault()
            }
        }

        updateScrollLock()

        window.addEventListener('scroll', updateScrollLock)

        window.addEventListener('wheel', preventScroll, {
            passive: false
        })

        return () => {
            document.body.style.overflow = ''

            window.removeEventListener(
                'scroll',
                updateScrollLock
            )

            window.removeEventListener(
                'wheel',
                preventScroll
            )
        }

    }, [open])

    const handleScroll = (targetId) => {
        const element = document.getElementById(targetId)

        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
        }
    }

    return (
        <div className={`app ${open ? 'open' : ''}`} onMouseLeave={handleLeaveRoot}>
            {/* ==================== MAIN SPLIT ==================== */}

            <main className="split">

                {/* ==================== MC PANEL ==================== */}

                <section className={`panel mc ${mcHovered ? 'mc-hovered' : ''}`} onMouseEnter={handleMcHover} onMouseLeave={handleMcLeave}>

                    <div className="mc-video">
                        {mcHovered && (
                            <video
                                ref={videoRef}
                                src="/video_smalll.mp4"
                                loop
                                playsInline
                                preload="auto"
                            />
                        )}
                    </div>

                    <div className="mc-video-overlay"></div>

                    {mcHovered && (
                        <button
                            type="button"
                            className="btn ghost sound-btn"
                            style={{ position: 'absolute', right: 24, bottom: 24, zIndex: 5 }}
                            onClick={toggleSound}
                        >
                            {soundOn ? 'Oprește sunetul' : 'Pornește sunetul'}
                        </button>
                    )}

                    <div className="eyebrow">
                        Frăție pe două roți
                    </div>

                    <h1 className="hero">
                        SERPENTS
                        <br/>

                        <span className="accent">
                        MC
            </span>
                    </h1>

                    <p className="lede">
                        Nu suntem un club de weekend. Vesta se câștigă,
                        nu se cumpără. Drum, respect, loialitate — asta
                        ține MC-ul unit.
                    </p>

                    <div className="stats">

                        <div>
                            <b>2</b>
                            <span>chaptere</span>
                        </div>

                        <div>
                            <b>1</b>
                            <span>an pe asfalt</span>
                        </div>

                    </div>

                    <nav className="mc-nav">

                        <button onClick={() => handleScroll('mc-story')}>
                            Povestea noastra
                        </button>

                        <button onClick={() => handleScroll('members')}>
                            Membri
                        </button>

                    </nav>

                </section>

                {/* ==================== CENTER SEAM ==================== */}

                <div className="seam" onMouseEnter={handleOpen}>
                    <div className="medallion">
                        <img src="/Serpents_MC_logo.png" alt="Serpents MC logo" width="100%" />
                    </div>
                </div>

                {/* ==================== BUSINESS PANEL ==================== */}

                <section className="panel biz">

                    <div className="eyebrow">
                        Sub aceeasi emblema
                    </div>

                    <h1 className="hero business-title">
                        AFACERILE
                        <br />
                        CLUBULUI
                    </h1>

                    <p className="lede">
                        Ce ține clubul pe picioare cât timp motoarele
                        se odihnesc.
                    </p>

                    <div className="cards">

                        {/* GUN SHOP */}

                        <div className="card">

                            <div className="glyph">
                                ✦
                            </div>

                            <div>

                                <h3>
                                    Serpents Gun Shop
                                </h3>

                                <div className="meta">
                                    Gun Shop · Luni–Duminica · 00:00-23:59
                                </div>

                                <p>
                                    Arme de calitate, echipamente premium,
                                    selecție de încredere, servicii profesionale.
                                </p>

                                <nav className="tattoo-nav">
                                    <button className="link" onClick={() => navigate('/gun-shop')}>
                                        Catalog →
                                    </button>

                                    <button className="link" onClick={() => navigate('/angajare')}>
                                        Angajeaza-te →
                                    </button>
                                </nav>

                            </div>

                        </div>

                        {/* OTHER BUSINESS */}

                        <div className="card">

                            <div className="glyph">
                                ♪
                            </div>

                            <div>

                                <h3>
                                    Tequi-la-la
                                </h3>

                                <div className="meta">
                                    Nightclub · Vineri–Duminică · 22:00–05:00
                                </div>

                                <p>
                                    Muzică live, bar, nopți care nu se termină
                                    ușor. Locul unde clubul sărbătorește.
                                </p>

                                <button className="link" onClick={() => navigate('/inchiriaza')}>
                                    Rezervă clubul pentru evenimentul tau →
                                </button>

                            </div>

                        </div>

                    </div>

                </section>

            </main>

            <section id="members" className="info-section">
                <div className="info-content">
                    <span className="eyebrow">Serpents MC</span>

                    <h2>Membri</h2>

                    <p>
                        Clubul nostru este format din oameni uniți de aceeași
                        pasiune și de aceleași principii.
                    </p>

                    <div className="members-grid">
                        <div className="member-card">
                            <div className="member-photo">
                                <img src="" alt="Oscar"/>
                            </div>
                            <h3>Oscar</h3>
                            <div className="role">Secretary</div>
                            <div className="contact">
                                <span>000-0092</span>
                                <span>vladonsky@fplayt.ro</span>
                            </div>
                        </div>

                        <div className="member-card">
                            <div className="member-photo">
                                <img src="" alt="Forna"/>
                            </div>
                            <h3>Forna</h3>
                            <div className="role">Treasurer</div>
                            <div className="contact">
                                <span>777-7531</span>
                                <span>forna777@fplayt.ro</span>
                            </div>
                        </div>

                        <div className="member-card">
                            <div className="member-photo">
                                <img src="" alt="Florin"/>
                            </div>
                            <h3>Florin</h3>
                            <div className="role">Enforcer</div>
                            <div className="contact">
                                <span>047-5677</span>
                                <span>fl0r1n_@fplayt.ro</span>
                            </div>
                        </div>

                        <div className="member-card">
                            <div className="member-photo">
                                <img src="" alt="Mino"/>
                            </div>
                            <h3>Mino</h3>
                            <div className="role">Road Captain</div>
                            <div className="contact">
                                <span>062-8469</span>
                                <span>mino_fpt@fplayt.ro</span>
                            </div>
                        </div>
                    </div>

                    <div className="events-cta">
                        <span className="eyebrow">Arhivă</span>
                        <h3>Evenimente trecute</h3>
                        <p>
                            Fiecare ride-out, petrecere sau strângere lasă urme. Aruncă
                            un ochi peste tot ce a făcut clubul până acum.
                        </p>
                        <button className="btn" onClick={() => navigate('/events')}>
                            Vezi evenimentele →
                        </button>
                    </div>
                </div>
            </section>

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

        </div>
    )
}

export default SerpentsMC