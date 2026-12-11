export async function fetchEvents() {
    const res = await fetch("/api/events");

    if (!res.ok) throw new Error("Nu am putut încărca evenimentele.");

    return res.json();
}