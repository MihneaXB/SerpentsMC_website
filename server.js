import express from 'express'
import rateLimit from 'express-rate-limit'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { useEffect, useRef, useState } from 'react'

const MC_ID = 'ntapnq6dqNc'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

app.set('trust proxy', 1)
app.use(express.json({ limit: '10kb' }))
app.use('/api/comanda', rateLimit({ windowMs: 60 * 60 * 1000, max: 10 }))

const clip = (s, n) => String(s ?? '').slice(0, n)

app.post('/api/comanda', async (req, res) => {
    const { nume, telefon, iban, mesaj, total, produse } = req.body ?? {}

    if (!nume?.trim() || !telefon?.trim() || !Array.isArray(produse) || !produse.length) {
        return res.status(400).json({ error: 'Date lipsă' })
    }

    const listaProduse = produse
        .slice(0, 30)
        .map((p) => `• ${clip(p.produs, 80)}${p.marime ? ` (${clip(p.marime, 5)})` : ''} × ${Number(p.cantitate) || 1}`)
        .join('\n')

    const roleId = process.env.DISCORD_ROLE_ID

    try {
        const r = await fetch(process.env.DISCORD_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                allowed_mentions: { parse: [] },
                embeds: [{
                    title: 'Comandă nouă',
                    fields: [
                        { name: 'Nume', value: clip(nume, 100) },
                        { name: 'Telefon', value: clip(telefon, 30) },
                        { name: 'IBAN', value: iban },
                        { name: 'Produse', value: clip(listaProduse, 1000) },
                        { name: 'Total', value: `${Number(total) || 0} lei` },
                        { name: 'Mesaj', value: clip(mesaj, 500) || '-' },
                    ],
                    timestamp: new Date().toISOString(),
                }],
            }),
        })

        if (!r.ok) return res.status(502).json({ error: 'Discord a refuzat mesajul' })
        res.json({ ok: true })
    } catch {
        res.status(502).json({ error: 'Nu m-am putut conecta la Discord' })
    }
})

app.use(express.static(path.join(__dirname, 'dist')))
app.use((req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')))

app.listen(3001, '127.0.0.1', () => console.log('Server pe http://127.0.0.1:3001'))