import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Mail, Menu, MoveRight, Phone, ScanLine, ShieldCheck, X } from 'lucide-react'

const base = import.meta.env.BASE_URL
const media = `${base}assets/site-media/`
const brand = `${base}assets/brand/`
const heroVideo = `${media}8e6bef4a-6094-42ab-a269-c84d250e4294_zahn-2_1920x1080.mp4`
const heroPoster = `${media}8b33d640-ae47-416f-96ef-061525851f9d_scanner-3.webp`
const processVideo = `${media}a1a7f1e0-b167-4e57-9067-810e62c0d692_x_zahnprothesen-dr-b-digitec__1920x1080.mp4`

const workflow = [
  { number: '01', title: 'Scannen', phase: 'Praxis', description: 'Intraoralscan in Ihrer Praxis.', image: 'be294bd1-dfab-4946-851a-b4503db482a6_01_scannen.webp' },
  { number: '02', title: 'Übertragen', phase: 'Transfer', description: 'Gesicherter Datentransfer.', image: 'e4ea6c1e-2013-44c2-acda-77658dfb87b5_02_uebertragen.webp' },
  { number: '03', title: 'Prüfen', phase: 'Prüfung', description: 'Scandaten-Prüfung in Deutschland.', image: '3db5b88e-d20d-48da-b2bf-8d76d2c9ecb8_03_pruefen.webp' },
  { number: '04', title: 'Konstruieren', phase: 'Planung', description: 'Digitale CAD-Konstruktion.', image: '20ada479-e91f-4a06-ac9a-99f66a35ed2c_04_konstruieren.webp' },
  { number: '05', title: 'Fertigen', phase: 'Fertigung', description: 'Hightech-Fertigung in Shenzhen.', image: '113073f9-c6ce-4d19-8f69-48024e26823b_05_fertigen.webp' },
  { number: '06', title: 'Kontrollieren', phase: 'Kontrolle', description: 'Qualitätskontrolle vor Versand.', image: 'b0a270f1-3eaa-474f-923c-3dd2d3fde82c_06_kontrollieren.webp' },
  { number: '07', title: 'Liefern', phase: 'Rückweg', description: 'Expressversand zurück in die Praxis.', image: 'b1fd27e6-82b2-4d16-b000-4976fbc28e81_07_liefern.webp' },
]

const services = [
  ['Zirkonkronen', 'Monolithisch oder verblendet.', 'c676d913-5dce-424d-8f9a-78d3330a4d4b_monolitische-zirkonkrone.webp'],
  ['Zirkonbrücken', 'Ästhetik für geeignete Indikationen.', '454870b7-4e92-4e9a-819b-5d58f05a63f4_verblendete-zirkonbr-ck.webp'],
  ['VMK / NEM', 'Klassische Versorgungen, digital geplant.', 'b2e7951f-037d-4437-9f0d-1353a97b93de_vmk-nem-kronen.webp'],
  ['Kombinierter Zahnersatz', 'Teleskop- und Doppelkronen.', '94b2d3cd-0cba-43c9-8bd0-13f15dd1a73c_teleskop.webp'],
  ['Schnarcherschienen', 'Für einen gesunden Schlaf.', 'a2974da9-7d66-489e-86de-cc8a86609960_dr-b-digitec_schnarchschiene.webp'],
  ['Einstieg & Schulung', 'Scanner, Workflow und Begleitung der ersten Fälle.', '8b33d640-ae47-416f-96ef-061525851f9d_scanner-3.webp'],
]

const faqs = [
  ['Für welche Praxen eignet sich der digitale Weg?', 'Für Praxen, die bereits digital arbeiten oder den Einstieg vorbereiten. Auch ohne eigenen Scanner besprechen wir den realistischen nächsten Schritt.'],
  ['Kann mein vorhandener Scanner genutzt werden?', 'In der Regel ja. Wir prüfen Dateiformate, Plattformzugang und Exportmöglichkeiten für die konkrete Praxis.'],
  ['Wie lange dauert die Lieferung?', 'Standardarbeiten erreichen die Praxis in der Regel innerhalb von 5 bis 10 Arbeitstagen. Komplexere Versorgungen benötigen fallabhängig länger.'],
  ['Wo wird gefertigt?', 'Die Fertigung erfolgt in Shenzhen. Die Scandaten werden in Deutschland geprüft und die Versorgung vor dem Versand kontrolliert.'],
  ['Kann ich mit einem einzelnen Fall starten?', 'Ja. Ein erster Testfall ist der einfachste Weg, den digitalen Workflow gemeinsam zu bewerten.'],
]

const news = [
  ['18.07.2026', 'Bronze beim Dental Marketing Award 2026', 'Dr. B.-Digitec gewinnt Bronze für die Kampagne „Digitale Zahntechnik neu gedacht“.', '5ba1a993-59ca-4e4a-9d8c-a8bd141cafba_dm-award_motiv2026_630x340px_blau.webp'],
  ['02.07.2026', 'Warum ich als Zahnarzt meinen Körper ernst nehme', 'Dr. Markus Beckers über Präzision, Konzentration und körperliche Ausdauer im Praxisalltag.', '9dbea71f-c183-4ec7-905e-bbbae552928b_zahnarzt_haltung.webp'],
  ['24.06.2026', 'Troubleshooting bei Dentalscannern', 'Ein praxisnaher Workshop für bessere Scanprozesse ist für Herbst 2026 angekündigt.', '7f440e17-9304-45dc-b1ef-bdba6705a192_beckern-fragen.webp'],
]

function Button({ href, children, variant = 'primary', onClick }: { href?: string; children: ReactNode; variant?: 'primary' | 'light' | 'ghost'; onClick?: () => void }) {
  const className = `button button--${variant}`
  return href ? <a className={className} href={href} onClick={onClick}>{children}<ArrowUpRight size={16} strokeWidth={2.4} /></a> : <button className={className} onClick={onClick}>{children}<ArrowUpRight size={16} strokeWidth={2.4} /></button>
}

function Kicker({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <div className={`kicker ${light ? 'kicker--light' : ''}`}><span className="kicker__dot" />{children}</div>
}

function ProcessSection() {
  const reduceMotion = useReducedMotion()
  return <section className="section process" id="workflow">
    <div className="page-container">
      <div className="section-heading section-heading--split" data-reveal>
        <div>
          <Kicker>Workflow</Kicker>
          <h2>Der Fertigungsprozess.<br /><span>Sieben Stationen.</span></h2>
        </div>
        <div className="section-heading__aside">
          <p>Jede Versorgung durchläuft denselben geprüften Ablauf: vom Intraoralscan in Ihrer Praxis bis zur Expresslieferung.</p>
          <a className="text-link" href="#praxis-check">Workflow besprechen <ArrowRight size={18} /></a>
        </div>
      </div>
      <ol className="process-track">
        {workflow.map((step, index) => <motion.li className="process-step" key={step.number} initial={reduceMotion ? false : { opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: .5, delay: index * .06, ease: [.22, 1, .36, 1] }}>
          <div className="process-step__media"><img src={`${media}${step.image}`} alt={`${step.title}: ${step.description}`} loading={index < 3 ? 'eager' : 'lazy'} /><span className="process-step__badge">{step.number}</span></div>
          <em>{step.phase}</em>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </motion.li>)}
      </ol>
      <div className="process-meta" data-reveal>
        <div><span>Prüfung</span><strong>Deutschland</strong></div>
        <div><span>Fertigung</span><strong>Shenzhen</strong></div>
        <div><span>Endkontrolle</span><strong>Vor Versand</strong></div>
        <div><span>Standardlieferzeit</span><strong>5–10 Arbeitstage</strong></div>
      </div>
    </div>
  </section>
}

export default function AppV2() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showSticky, setShowSticky] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 32)
      const form = document.getElementById('praxis-check')
      const formTop = form ? form.offsetTop : Number.POSITIVE_INFINITY
      const formBottom = form ? formTop + form.offsetHeight : 0
      const insideForm = y + window.innerHeight * .65 > formTop && y < formBottom - 80
      setShowSticky(y > window.innerHeight * .78 && y < document.documentElement.scrollHeight - window.innerHeight - 260 && !insideForm)
    }
    const onReveal = () => document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight * .88) el.classList.add('is-visible') })
    onScroll(); onReveal()
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('scroll', onReveal, { passive: true }); window.addEventListener('resize', onReveal)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('scroll', onReveal); window.removeEventListener('resize', onReveal) }
  }, [])

  useEffect(() => { document.body.classList.toggle('menu-open', menuOpen); return () => document.body.classList.remove('menu-open') }, [menuOpen])
  const closeMenu = () => setMenuOpen(false)
  const submitPracticeCheck = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setFormError('')
    const form = event.currentTarget
    const data = new FormData(form)
    const payload = {
      name: String(data.get('name') || ''),
      practice: String(data.get('practice') || ''),
      email: String(data.get('email') || ''),
      message: String(data.get('topic') || ''),
      consent: data.get('consent') === 'on',
      website: '',
    }

    try {
      const response = await fetch(`${base}api/praxis-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(result.error || 'Bitte versuchen Sie es noch einmal.')
      setSubmitted(true)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Bitte versuchen Sie es noch einmal.')
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="site-shell">
    <a className="skip-link" href="#main">Zum Inhalt springen</a>
    <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''} ${menuOpen ? 'site-header--menu' : ''}`}>
      <div className="header-inner">
        <a className="brand" href="#top" onClick={closeMenu} aria-label="Dr. B.-Digitec Startseite"><img className="brand__dark" src={`${brand}logo.svg`} alt="Dr. B.-Digitec" /><img className="brand__light" src={`${brand}logo-white.svg`} alt="Dr. B.-Digitec" /></a>
        <nav className="desktop-nav" aria-label="Hauptnavigation"><a href="#workflow">Workflow</a><a href="#leistungen">Leistungen</a><a href="#ueber-uns">Über uns</a><a href="#wissen">Wissen</a></nav>
        <div className="header-actions"><a className="header-phone" href="tel:+4922129242380"><Phone size={15} />+49 221 292 423 80</a><Button href="#praxis-check" variant={scrolled ? 'primary' : 'light'}>Praxis-Check</Button><button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? 'Navigation schließen' : 'Navigation öffnen'} onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div>
      </div>
      <div className={`mobile-menu ${menuOpen ? 'mobile-menu--open' : ''}`} aria-hidden={!menuOpen}><div className="mobile-menu__links">{['workflow', 'leistungen', 'ueber-uns', 'wissen', 'praxis-check'].map((link, index) => { const labels = ['Workflow', 'Leistungen', 'Über uns', 'Wissen', 'Praxis-Check starten']; return <a href={`#${link}`} key={link} onClick={closeMenu}><span>0{index + 1}</span>{labels[index]}<ArrowUpRight size={20} /></a> })}</div><div className="mobile-menu__contact"><a href="tel:+4922129242380"><Phone size={16} /> +49 221 292 423 80</a><a href="mailto:info@dr-b-digitec.com"><Mail size={16} /> info@dr-b-digitec.com</a></div></div>
    </header>

    <main id="main">
      <section className="hero" id="top"><video className="hero__video" autoPlay muted loop playsInline preload="auto" poster={heroPoster} onCanPlay={(event) => event.currentTarget.play().catch(() => undefined)} aria-label="Digitale Zahntechnik und Zahnersatz im Prozess"><source src={heroVideo} type="video/mp4" /></video><div className="hero__scrim" /><div className="hero__grid" /><div className="hero__content page-container"><div className="hero__copy" data-reveal><Kicker light>Digitale Zahntechnik für Praxen</Kicker><h1>Zahnersatz.<br /><em>Vollständig digital organisiert.</em></h1><p>Vom Intraoralscan in Ihrer Praxis bis zur geprüften Fertigung und Expresslieferung.</p><div className="hero__actions"><Button href="#praxis-check" variant="light">Praxis-Check starten</Button><a className="text-link text-link--light" href="#workflow">Workflow ansehen <ArrowRight size={18} /></a></div></div><div className="hero__proof" data-reveal><div className="hero__proof-note"><ShieldCheck size={17} /> Scandaten-Prüfung und Endkontrolle in Deutschland</div><div className="hero__metrics"><div><strong>5–10</strong><span>Tage<br />Standardlieferzeit</span></div><div><strong>40–70%</strong><span>Einsparpotenzial<br />bei geeigneten Versorgungen</span></div><div><strong>100%</strong><span>digitaler<br />Workflow</span></div></div></div></div><a className="hero__scroll" href="#workflow"><span>Scrollen</span><MoveRight size={16} /></a></section>

      <section className="signal-strip" aria-label="Leistungsversprechen"><div className="signal-strip__inner page-container"><span>PRAXEN, DIE DIGITAL WEITERDENKEN</span><div className="signal-strip__words"><span>Scan</span><i>·</i><span>Prüfung</span><i>·</i><span>Konstruktion</span><i>·</i><span>Fertigung</span><i>·</i><span>Kontrolle</span><i>·</i><span>Express</span></div></div></section>

      <ProcessSection />

      <section className="section blue-section" id="digitaler-weg"><div className="page-container blue-section__grid"><div className="blue-section__copy" data-reveal><Kicker light>In Zukunft digital</Kicker><h2>Digital organisiert.<br /><span>Wirtschaftlich messbar.</span></h2><p>Viele Praxen scannen bereits digital. Wir organisieren den Weg danach: Datenprüfung, Kostenvoranschlag, Fertigung, Qualitätskontrolle und Rückversand.</p><div className="check-list"><span><Check size={15} /> Offene Scanner-Systeme</span><span><Check size={15} /> Prüfung in Deutschland</span><span><Check size={15} /> Persönliche Praxisbetreuung</span></div><Button href="#praxis-check" variant="light">Wirtschaftlichkeit prüfen</Button></div><div className="blue-section__visual" data-reveal><div className="video-frame"><video autoPlay muted loop playsInline preload="metadata" poster={`${media}7a560dcb-3307-40c1-a02f-991c6477ba0d_dr-b-digitec_-implantat.webp`}><source src={processVideo} type="video/mp4" /></video><div className="video-frame__label"><span className="live-dot" /> Digitale Fertigung</div></div><div className="floating-note"><ScanLine size={18} /><span><strong>Scan-Upload</strong><small>gesichert &amp; nachvollziehbar</small></span></div></div></div></section>

      <section className="section services-section" id="leistungen"><div className="page-container"><div className="section-heading" data-reveal><Kicker>Leistungen</Kicker><h2>Zahnersatz für<br /><span>moderne Praxen.</span></h2><p>Digitale Versorgungen, die sich in Ihren Praxisalltag einfügen.</p></div><div className="services-grid" data-reveal>{services.map(([title, description, image], index) => <article className={`service-card service-card--${index + 1}`} key={title}><div className="service-card__media"><img src={`${media}${image}`} alt={title} loading="lazy" /></div><div className="service-card__content"><span className="service-card__number">0{index + 1}</span><h3>{title}</h3><p>{description}</p><ArrowUpRight size={18} /></div></article>)}</div></div></section>

      <section className="section quality-section" id="qualitaet"><div className="page-container quality-section__grid"><div className="quality-section__visual" data-reveal><img src={`${media}7a560dcb-3307-40c1-a02f-991c6477ba0d_dr-b-digitec_-implantat.webp`} alt="3D-Modell eines Zahnersatzes für den digitalen Fertigungsprozess." loading="lazy" /><div className="quality-section__badge"><span>01</span><strong>Erst prüfen.<br />Dann fertigen.</strong></div></div><div className="quality-section__copy" data-reveal><Kicker>Qualität &amp; Verantwortung</Kicker><h2>Technologie.<br /><span>Mit deutscher Kontrolle.</span></h2><p>Eingehende Scandaten werden in Deutschland geprüft, bevor der Fall in die Fertigung geht. Das schafft Klarheit, reduziert unnötige Rückfragen und macht den Ablauf nachvollziehbar.</p><p>Gegründet von Zahnarzt Dr. Markus Beckers, verbindet Dr. B.-Digitec digitale Innovationskraft mit persönlicher Praxisbetreuung.</p><a className="text-link" href="#dr-beckers">Mehr über Dr. B.-Digitec <ArrowRight size={18} /></a></div></div></section>

      <section className="section founder-section" id="dr-beckers"><div className="page-container founder-section__grid"><div className="founder-section__image" data-reveal><img src={`${media}7f894014-0cea-427c-b571-efab3987424a_dr-markus-beckers_2.webp`} alt="Dr. Markus Beckers im Gespräch über digitalen Intraoralscan." loading="lazy" /><div className="founder-section__caption"><strong>Dr. Markus Beckers</strong><span>Founder &amp; CEO</span></div></div><div className="founder-section__copy" data-reveal><Kicker>Der Gründer</Kicker><h2>Digitale Zahntechnik.<br /><span>Aus Sicht der Praxis.</span></h2><p>Dr. Markus Beckers hat Dr. B.-Digitec gegründet, um Zahnarztpraxen einen klaren, digitalen Weg zu geben: mit direkter Betreuung, nachvollziehbaren Abläufen und Qualitätskontrolle in Deutschland.</p><p>So verbindet das Unternehmen wissenschaftliche Erfahrung mit digitaler Innovationskraft. Das Ergebnis: effiziente Abläufe, präzise Arbeiten und zufriedene Patientinnen und Patienten.</p><div className="founder-section__signature"><span>Dr. Markus Beckers</span><small>Zahnarzt · Founder &amp; CEO</small></div><a className="text-link" href="#praxis-check">Mit Dr. Beckers starten <ArrowRight size={18} /></a></div></div></section>

      <section className="section about-section" id="ueber-uns"><div className="page-container about-section__grid"><div className="about-section__intro" data-reveal><Kicker>Über uns</Kicker><h2>Ein Partner,<br /><span>der mitdenkt.</span></h2><p>Persönlich erreichbar. Digital organisiert. Mit Sitz in Köln.</p><a className="text-link" href="#praxis-check">Kennenlernen <ArrowRight size={18} /></a></div><div className="about-section__facts" data-reveal><div><strong>01</strong><span>Praxis-<br />betreuung</span></div><div><strong>DE</strong><span>Prüfung &amp;<br />Endkontrolle</span></div><div><strong>24/7</strong><span>Digitale<br />Datenwege</span></div></div><div className="about-section__marquee"><span>Für Praxen, die digital weiterdenken.</span><span>Für Praxen, die digital weiterdenken.</span></div></div></section>

      <section className="section check-section" id="praxis-check"><div className="page-container check-section__grid"><div className="check-section__copy" data-reveal><Kicker light>Praxis-Check</Kicker><h2>Passt der digitale Weg<br /><span>zu Ihrer Praxis?</span></h2><p>Wir klären Scannerstatus, geeignete Versorgungen, Fallzahlen und die nächsten Schritte. Ein kurzes, persönliches Gespräch.</p><div className="check-section__contact"><a href="tel:+4922129242380"><Phone size={16} /> +49 221 292 423 80</a><a href="mailto:info@dr-b-digitec.com"><Mail size={16} /> info@dr-b-digitec.com</a></div></div><form className="check-form" data-reveal onSubmit={submitPracticeCheck}>{!submitted ? <><div className="check-form__top"><span>01 / 03</span><strong>Erste Einschätzung anfragen</strong></div><label>Ihr Name<input required name="name" placeholder="Vor- und Nachname" /></label><label>Praxis / Unternehmen<input required name="practice" placeholder="Name Ihrer Praxis" /></label><label>E-Mail<input required type="email" name="email" placeholder="name@praxis.de" /></label><label>Worum geht es?<select name="topic" defaultValue=""><option value="" disabled>Bitte auswählen</option><option>Digitaler Workflow</option><option>Versorgung anfragen</option><option>Scanner &amp; Einstieg</option><option>Anderes Anliegen</option></select></label><label className="check-form__consent"><input required name="consent" type="checkbox" /> <span>Ich stimme der Verarbeitung meiner Angaben zur Kontaktaufnahme zu.</span></label>{formError && <p className="form-error" role="alert">{formError}</p>}<button className="button button--primary button--full" type="submit" disabled={submitting}>{submitting ? 'Wird geprüft …' : 'Praxis-Check anfragen'} <ArrowUpRight size={16} /></button><small>Keine Falldaten über dieses Formular senden.</small></> : <div className="form-success"><div className="form-success__icon"><Check size={28} /></div><Kicker light>Anfrage erhalten</Kicker><h3>Danke. Wir melden uns persönlich.</h3><p>Für Falldaten nutzen Sie bitte den gesicherten Übertragungsweg.</p><a className="text-link text-link--light" href="mailto:info@dr-b-digitec.com">E-Mail schreiben <ArrowRight size={18} /></a></div>}</form></div></section>

      <section className="section news-section" id="wissen"><div className="page-container"><div className="section-heading section-heading--news" data-reveal><div><Kicker>Aktuelles</Kicker><h2>Fachbeiträge für<br /><span>digitale Praxen.</span></h2></div><a className="text-link" href="https://dr-b-digitec.com/wissen" target="_blank" rel="noreferrer">Alle Beiträge <ArrowRight size={18} /></a></div><div className="news-grid" data-reveal>{news.map(([date, title, excerpt, image]) => <article className="news-card" key={title}><div className="news-card__image"><img src={`${media}${image}`} alt={title} loading="lazy" /></div><div className="news-card__body"><span>{date}</span><h3>{title}</h3><p>{excerpt}</p><a href="https://dr-b-digitec.com/wissen" target="_blank" rel="noreferrer">Weiterlesen <ArrowUpRight size={16} /></a></div></article>)}</div></div></section>

      <section className="section faq-section" id="faq"><div className="page-container faq-section__grid"><div data-reveal><Kicker>FAQ</Kicker><h2>Die wichtigsten<br /><span>Fragen.</span></h2><p>Was Sie vor dem ersten Fall wissen möchten.</p></div><div className="faq-list" data-reveal>{faqs.map(([question, answer], index) => <div className={`faq-item ${openFaq === index ? 'faq-item--open' : ''}`} key={question}><button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}><span>{question}</span><ChevronDown size={20} /></button><div className="faq-item__answer"><p>{answer}</p></div></div>)}</div></div></section>
    </main>

    <footer className="site-footer"><div className="page-container"><div className="footer-top"><img src={`${brand}logo-white.svg`} alt="Dr. B.-Digitec" /><div className="footer-top__claim"><Kicker light>Dr. B.-Digitec</Kicker><p>Zahnersatz.<br /><em>Vollständig digital organisiert.</em></p></div><Button href="#praxis-check" variant="light">Praxis-Check starten</Button></div><div className="footer-grid"><div><span className="footer-label">Kontakt</span><address>Max-Planck-Straße 10<br />50858 Köln<br />Deutschland</address><a href="tel:+4922129242380">+49 221 292 423 80</a><a href="mailto:info@dr-b-digitec.com">info@dr-b-digitec.com</a></div><div><span className="footer-label">Navigation</span><a href="#workflow">Workflow</a><a href="#leistungen">Leistungen</a><a href="#ueber-uns">Über uns</a><a href="#wissen">Wissen</a></div><div><span className="footer-label">Online</span><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={14} /></a><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14} /></a><a href="https://www.facebook.com/" target="_blank" rel="noreferrer">Facebook <ArrowUpRight size={14} /></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Dr. B.-Digitec</span><span>Scan · Prüfung · Konstruktion · Fertigung · Kontrolle · Express</span><div><a href="https://dr-b-digitec.com/impressum" target="_blank" rel="noreferrer">Impressum</a><a href="https://dr-b-digitec.com/datenschutz" target="_blank" rel="noreferrer">Datenschutz</a></div></div></div></footer>

    <div className={`sticky-cta ${showSticky ? 'sticky-cta--visible' : ''}`} aria-hidden={!showSticky}><div className="sticky-cta__label"><span className="live-dot" /><span><strong>Passt der digitale Weg?</strong><small>Praxis-Check in 3 Minuten</small></span></div><a className="button button--primary" href="#praxis-check">Jetzt starten <ArrowUpRight size={16} /></a></div>
  </div>
}
