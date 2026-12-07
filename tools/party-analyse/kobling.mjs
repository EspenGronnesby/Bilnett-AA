// Kobler Espens enheter til sangkart-delingen. Hemmelighetene ligger bare i macOS nøkkelring (tjeneste «rave-sangkart»),
// en liste over enhetene (uten koder) i Bilnett-AA-assets/party-analyse/sky-enheter.json.
//
//   node tools/party-analyse/kobling.mjs start          lager signeringshemmelighet, låsnøkkel og Mac-ens koder (én gang)
//   node tools/party-analyse/kobling.mjs server         legger signeringshemmeligheten i Vercel (Production), så utrulling
//   node tools/party-analyse/kobling.mjs ny <navn>      ny enhet (nettleser på Mac/Windows): skriver koden som limes inn i Rave
//   node tools/party-analyse/kobling.mjs telefon        ny kode rett inn i appen på telefonen (kabel, adb)
//   node tools/party-analyse/kobling.mjs liste          enhetene
//   node tools/party-analyse/kobling.mjs steng <id>     stenger en enhet med en gang (mistet/lekket)
//   node tools/party-analyse/kobling.mjs aapne <id>
//   node tools/party-analyse/kobling.mjs slett --ja     sletter notatboka i skyen (enhetene beholder sine)
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { adminCode, api, keychainGet, keychainSet, makeCode, newId, newSecret } from './sky.mjs'

const DATA = join(homedir(), 'Vibe-kode/Projects/Bilnett-AA-assets/party-analyse')
const LIST = join(DATA, 'sky-enheter.json')
const ADB = '/opt/homebrew/bin/adb'
const PKG = 'no.espen.bilnett.aa'
const [cmd, arg] = process.argv.slice(2)

const devices = () => (existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) : [])
const remember = (id, name) => writeFileSync(LIST, JSON.stringify([...devices().filter(d => d.id !== id), { id, navn: name, laget: new Date().toISOString().slice(0, 10) }], null, 2))
function secrets() {
  const secret = keychainGet('signering'), key = keychainGet('nokkel')
  if (!secret || !key) { console.error('Ikke startet. Kjør: node tools/party-analyse/kobling.mjs start'); process.exit(1) }
  return { secret, key }
}
function newDevice(name, reuse = false) {
  const { secret, key } = secrets()
  // Telefonen kobles til på nytt (ny installasjon): samme id og kode, så det ikke ligger gamle koder åpne.
  const id = (reuse && devices().find(d => d.navn === name)?.id) || newId(name)
  remember(id, name)
  return { id, code: makeCode(secret, key, id) }
}
async function admin(method, query = '') {
  const code = adminCode()
  if (!code) { console.error('Mangler administratorkoden. Kjør start.'); process.exit(1) }
  const r = await api(method, code, { query })
  if (r.status !== 200) { console.error(`Serveren svarte ${r.status} ${r.json?.error ?? ''}`); process.exit(1) }
  return r.json
}

switch (cmd) {
  case 'start': {
    if (keychainGet('signering')) { console.log('Allerede startet. (Ny start ville gjort alle koder ugyldige.)'); break }
    const secret = newSecret(), key = newSecret()
    keychainSet('signering', secret); keychainSet('nokkel', key)
    keychainSet('admin', makeCode(secret, key, 'mac-admin', 'a'))
    const mac = newId('mac'); keychainSet('mac', makeCode(secret, key, mac)); remember(mac, 'Mac (sync.py)')
    console.log(`Startet. Mac-en er ${mac}. Neste: node tools/party-analyse/kobling.mjs server`)
    break
  }
  case 'server': {
    const { secret } = secrets()
    // Verdien går rett fra nøkkelringen til Vercel via stdin, aldri på skjermen.
    const r = spawnSync('vercel', ['env', 'add', 'RAVE_SYNC_SECRET', 'production', '--scope', 'essi1403-3137-d742ef8d', '--force'],
      { input: secret, cwd: join(import.meta.dirname, '../..'), stdio: ['pipe', 'inherit', 'inherit'] })
    console.log(r.status === 0 ? 'Lagt inn. Gjelder fra neste utrulling av nettsiden.' : 'Feilet.')
    break
  }
  case 'ny': {
    if (!arg) { console.error('Skriv et navn, f.eks.: ny windows'); process.exit(1) }
    const d = newDevice(arg)
    console.log(`\n${d.code}\n\nLim koden inn i Rave → Innstillinger → Deling på enheten (${d.id}).`)
    console.log('Flytt den med passordbehandler eller Notater, ikke e-post eller chat.')
    break
  }
  case 'telefon': {
    const d = newDevice('telefon', true)
    // Rett inn i appens egen mappe utenfor Googles skykopi (no_backup), via stdin.
    const r = spawnSync(ADB, ['shell', `run-as ${PKG} sh -c 'mkdir -p no_backup && umask 077 && cat > no_backup/rave-sync.tmp && chmod 600 no_backup/rave-sync.tmp && mv no_backup/rave-sync.tmp no_backup/rave-sync.txt'`],
      { input: d.code })
    console.log(r.status === 0 ? `Telefonen er koblet til (${d.id}). Den deler neste gang Rave åpnes.` : `Feilet: ${r.stderr}`)
    break
  }
  case 'liste': {
    const closed = (await admin('POST', '?op=liste')).closed ?? []
    for (const d of devices()) console.log(`${d.id.padEnd(26)} ${d.navn.padEnd(16)} ${d.laget}${closed.includes(d.id) ? '  STENGT' : ''}`)
    break
  }
  case 'steng': case 'aapne': {
    if (!arg) { console.error('Hvilken? Se: liste'); process.exit(1) }
    const r = await admin('POST', `?op=${cmd}&id=${encodeURIComponent(arg)}`)
    console.log(`${cmd === 'steng' ? 'Stengt' : 'Åpnet'}. Stengte nå: ${r.closed.join(', ') || 'ingen'}`)
    break
  }
  case 'slett': {
    if (arg !== '--ja') { console.error('Sletter notatboka i skyen. Enhetene beholder sine. Skriv: slett --ja'); process.exit(1) }
    await admin('DELETE')
    console.log('Slettet. Enhetene sender sin bok på nytt neste gang.')
    break
  }
  default:
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//   ')).join('\n'))
}
