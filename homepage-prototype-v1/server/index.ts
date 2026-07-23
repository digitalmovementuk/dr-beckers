import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import compression from 'compression'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import nodemailer from 'nodemailer'
import { z } from 'zod'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const port = Number(process.env.PORT || 4274)

app.disable('x-powered-by')
app.use(helmet({ contentSecurityPolicy: false }))
app.use(compression())
app.use(express.json({ limit: '32kb' }))

const requestSchema = z.object({
  name: z.string().trim().min(2).max(80),
  practice: z.string().trim().max(120).optional().default(''),
  email: z.email().max(160),
  phone: z.string().trim().max(40).optional().default(''),
  scanner: z.string().trim().max(80).optional().default(''),
  volume: z.string().trim().max(40).optional().default(''),
  message: z.string().trim().max(1200).optional().default(''),
  consent: z.literal(true),
  website: z.string().max(0).optional().default(''),
})

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Zu viele Anfragen. Bitte versuchen Sie es in 15 Minuten erneut.' },
})

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'dr-b-digitec-homepage' })
})

app.post('/api/praxis-check', enquiryLimiter, async (request, response) => {
  const parsed = requestSchema.safeParse(request.body)

  if (!parsed.success) {
    response.status(400).json({ error: 'Bitte prüfen Sie die markierten Angaben.' })
    return
  }

  if (parsed.data.website) {
    response.status(202).json({ ok: true })
    return
  }

  const smtpReady = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS,
  )

  if (!smtpReady) {
    response.status(202).json({
      ok: true,
      mode: 'preview',
      message: 'Anfrage geprüft. Im Vorschaumodus wurde keine E-Mail versendet.',
    })
    return
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: process.env.CONTACT_TO || 'info@dr-b-digitec.com',
      replyTo: parsed.data.email,
      subject: `Praxis-Check: ${parsed.data.practice || parsed.data.name}`,
      text: [
        `Name: ${parsed.data.name}`,
        `Praxis: ${parsed.data.practice || '—'}`,
        `E-Mail: ${parsed.data.email}`,
        `Telefon: ${parsed.data.phone || '—'}`,
        `Scanner: ${parsed.data.scanner || '—'}`,
        `Fälle/Monat: ${parsed.data.volume || '—'}`,
        '',
        parsed.data.message || 'Keine zusätzliche Nachricht.',
      ].join('\n'),
    })

    response.status(201).json({ ok: true })
  } catch (error) {
    console.error('Praxis-Check mail failed:', error)
    response.status(503).json({
      error: 'Die Anfrage konnte gerade nicht gesendet werden. Bitte rufen Sie uns an oder schreiben Sie eine E-Mail.',
    })
  }
})

const distPath = path.resolve(__dirname, '../dist')
app.use(express.static(distPath, { maxAge: '1y', immutable: true }))
app.get('*path', (_request, response) => {
  response.sendFile(path.join(distPath, 'index.html'))
})

app.listen(port, '127.0.0.1', () => {
  console.log(`Dr. B.-DIGITEC API ready on http://127.0.0.1:${port}`)
})
