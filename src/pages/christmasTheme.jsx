import { useEffect, useRef, useState } from "react";
import "./christmasTheme.css";

const SNOW_KEY = "serpents-xmas-snow-v2";
const GREETING_KEY = "serpents-xmas-greeting";

function isSeason() {
    const override = new URLSearchParams(window.location.search).get("xmas");

    if (override === "1") {
        return true;
    }

    if (override === "0") {
        return false;
    }

    const now = new Date();

    return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
}


function Snow() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        let width = 0;
        let height = 0;
        let flakes = [];
        let frame = 0;

        const makeFlake = () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 0.8 + Math.random() * 2.4,
            speed: 0.35 + Math.random() * 0.9,
            angle: Math.random() * Math.PI * 2,
            sway: 0.2 + Math.random() * 0.7,
        });

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;

            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = Math.min(width < 700 ? 55 : 120, Math.floor((width * height) / 14000));

            flakes = Array.from({ length: count }, makeFlake);
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = "#ffffff";

            for (const flake of flakes) {
                flake.y += flake.speed;
                flake.angle += 0.01;
                flake.x += Math.sin(flake.angle) * flake.sway;

                if (flake.y > height + 4) {
                    flake.y = -4;
                    flake.x = Math.random() * width;
                }

                if (flake.x > width + 4) {
                    flake.x = -4;
                } else if (flake.x < -4) {
                    flake.x = width + 4;
                }

                ctx.globalAlpha = 0.35 + (flake.r / 3.2) * 0.5;
                ctx.beginPath();
                ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
                ctx.fill();
            }

            frame = requestAnimationFrame(draw);
        };

        const onVisibility = () => {
            cancelAnimationFrame(frame);

            if (!document.hidden) {
                frame = requestAnimationFrame(draw);
            }
        };

        resize();
        frame = requestAnimationFrame(draw);

        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, []);

    return <canvas ref={canvasRef} className="xmas-snow" aria-hidden="true" />;
}

export default function ChristmasTheme() {
    const [active] = useState(isSeason);

    const [snow, setSnow] = useState(() => {
        try {
            const saved = localStorage.getItem(SNOW_KEY);

            if (saved) {
                return saved === "on";
            }
        } catch {
        }

        return true;
    });

    const [greeting, setGreeting] = useState(() => {
        try {
            return sessionStorage.getItem(GREETING_KEY) !== "1";
        } catch {
            return true;
        }
    });

    useEffect(() => {
        if (!active) {
            return undefined;
        }

        document.documentElement.classList.add("xmas");

        return () => document.documentElement.classList.remove("xmas");
    }, [active]);

    const dismissGreeting = () => {
        setGreeting(false);

        try {
            sessionStorage.setItem(GREETING_KEY, "1");
        } catch {
        }
    };

    useEffect(() => {
        if (!active || !greeting) {
            return undefined;
        }

        const timer = setTimeout(dismissGreeting, 9000);

        return () => clearTimeout(timer);
    }, [active, greeting]);

    const toggleSnow = () => {
        const next = !snow;

        setSnow(next);

        try {
            localStorage.setItem(SNOW_KEY, next ? "on" : "off");
        } catch {
        }
    };

    if (!active) {
        return null;
    }

    return (
        <>
            {snow && <Snow />}

            <ul className="xmas-lights" aria-hidden="true">
                {Array.from({ length: 28 }, (_, i) => (
                    <li
                        key={i}
                        className={`bulb b${i % 4}`}
                        style={{ animationDelay: `${(i % 7) * 0.3}s` }}
                    />
                ))}
            </ul>

            <button type="button" className="xmas-toggle" aria-pressed={snow} onClick={toggleSnow}>
                {snow ? "Oprește zăpada" : "Pornește zăpada"}
            </button>

            {greeting && (
                <div className="xmas-greeting" role="status">
                    <span>✦ Sărbători fericite de la Serpents MC!</span>

                    <button type="button" onClick={dismissGreeting} aria-label="Închide mesajul">
                        ×
                    </button>
                </div>
            )}
        </>
    );
}
