import { useState } from 'react'
import { cloudSync, parseLink } from '../party/cloudSync'

// Siden åpnet med en lenke (plan B, ~/.claude/plans/rave-for-alle.md):
//   #koble=<låsnøkkel>.<invitasjon>   en ny enhet kobles til delingen (spør først; på Android også «Åpne i Rave-appen»)
//   #hemmelighet                      lager en hemmelighet til Deploy-skjemaet (RAVE_SYNC_SECRET), her i nettleseren
// Delen etter # fjernes fra adresselinja med en gang, så den ikke blir liggende i historikken eller deles videre.

type Landing = { kind: 'koble'; fragment: string } | { kind: 'hemmelighet'; secret: string } | null

function readHash(): Landing {
  const h = location.hash
  if (!h.startsWith('#koble=') && h !== '#hemmelighet') return null
  history.replaceState(null, '', location.pathname + location.search)
  if (h === '#hemmelighet') {
    const b = crypto.getRandomValues(new Uint8Array(32))
    let s = ''
    for (const x of b) s += String.fromCharCode(x)
    return { kind: 'hemmelighet', secret: btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  }
  // En ødelagt lenke (f.eks. «%» alene) skal gi «Lenken er ikke hel», ikke en hvit side.
  try { return { kind: 'koble', fragment: decodeURIComponent(h.slice('#koble='.length)) } } catch { return { kind: 'koble', fragment: '' } }
}

// Én gang når siden lastes (StrictMode kaller useState-startverdier to ganger, og andre gang er # allerede fjernet).
const initial = readHash()

const ANDROID_APP = 'no.espen.bilnett.aa'
const appLink = (fragment: string) =>
  `intent://koble?s=${encodeURIComponent(location.host)}&k=${encodeURIComponent(fragment)}#Intent;scheme=bilnett;package=${ANDROID_APP};end`

const MESSAGES = {
  ok: 'Koblet til.',
  brukt: 'Lenken er brukt eller utløpt. Lag en ny.',
  feil: 'Lenken hører ikke til denne Rave-siden.',
  nett: 'Fikk ikke kontakt. Prøv igjen.',
}

export function LinkLanding() {
  const [landing, setLanding] = useState<Landing>(initial)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<keyof typeof MESSAGES | null>(null)
  const [copied, setCopied] = useState(false)
  if (!landing) return null
  const close = () => setLanding(null)

  if (landing.kind === 'hemmelighet') return (
    <div className="scrim landing" onClick={close}>
      <div className="sheet" role="dialog" aria-label="Hemmelighet til Rave" onClick={e => e.stopPropagation()}>
        <div className="sheet-head"><h2>Hemmelighet</h2><button className="text-button" onClick={close}>Lukk</button></div>
        <section className="group">
          <div className="card">
            <div className="row"><code className="grow secret">{landing.secret}</code></div>
            <div className="divider" />
            <button className="row choice" onClick={() => { void navigator.clipboard.writeText(landing.secret); setCopied(true) }}>{copied ? 'Kopiert' : 'Kopier'}</button>
          </div>
          <p className="group-hint">Lim den inn som RAVE_SYNC_SECRET når du lager din egen Rave. Den ble laget her i nettleseren og er ikke sendt noe sted.</p>
        </section>
      </div>
    </div>
  )

  const valid = parseLink(landing.fragment) !== null
  const sharing = cloudSync.view().kind !== 'off'
  // Nettleseren som styrer delingen, byttes ikke herfra: da forsvant «Legg til enhet» og «Steng» for godt.
  const admin = cloudSync.isAdmin()
  const android = /Android/.test(navigator.userAgent)
  const join = async () => {
    setBusy(true)
    setResult(await cloudSync.join(landing.fragment))
    setBusy(false)
  }
  return (
    <div className="scrim landing" onClick={close}>
      <div className="sheet" role="dialog" aria-label="Koble til Rave" onClick={e => e.stopPropagation()}>
        <div className="sheet-head"><h2>Koble til Rave</h2><button className="text-button" onClick={close}>{result === 'ok' ? 'Ferdig' : 'Avbryt'}</button></div>
        <section className="group">
          {!valid ? <p className="group-hint">Lenken er ikke hel. Kopier hele lenken på nytt.</p>
            : admin ? <p className="group-hint">Denne nettleseren styrer delingen. Åpne lenken på enheten som skal kobles til.</p>
            : result ? <p className="group-hint">{MESSAGES[result]}</p>
            : (
              <div className="card">
                {android && <><a className="row choice" href={appLink(landing.fragment)}>Åpne i Rave-appen</a><div className="divider" /></>}
                <button className="row choice" disabled={busy} onClick={join}>
                  {sharing ? 'Bytt denne nettleseren til denne delingen' : 'Koble til denne nettleseren'}
                </button>
              </div>
            )}
        </section>
      </div>
    </div>
  )
}
