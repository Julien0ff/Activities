// Presence PreMiD du site Seine Sud-Est.
// Le site publie son état dans <meta name="sse-presence" content="{...}">
// (voir src/utils/presence.js) : page, et en conduite ligne, destination, arrêt.
const presence = new Presence({ clientId: '1571350546177065050' })
const browsingTimestamp = Math.floor(Date.now() / 1000)
const LOGO = 'https://confluens.thefoxy.me/icons/icon-512.png'

interface SsePresenceState {
  page?: string
  pageLabel?: string
  driving?: boolean
  line?: string
  lineLogo?: string
  destination?: string
  inService?: boolean
  nextStop?: string
  departureTime?: string
}

function readState(): SsePresenceState {
  try {
    return JSON.parse(document.querySelector<HTMLMetaElement>('meta[name="sse-presence"]')?.content || '{}')
  }
  catch {
    return {}
  }
}

presence.on('UpdateData', async () => {
  const [showLine, showStop] = await Promise.all([
    presence.getSetting<boolean>('showLine'),
    presence.getSetting<boolean>('showStop'),
  ])
  const state = readState()
  const data: PresenceData = {
    largeImageKey: LOGO,
    startTimestamp: browsingTimestamp,
  }

  if (state.driving && showLine) {
    data.details = `Conduit la ligne ${state.line}`
    data.state = state.inService
      ? (showStop && state.nextStop
          ? `Prochain arrêt : ${state.nextStop}`
          : `Vers ${state.destination}`)
      : `Départ ${state.departureTime} vers ${state.destination}`
    if (state.lineLogo) {
      data.smallImageKey = state.lineLogo
      data.smallImageText = `Ligne ${state.line}`
    }
  }
  else {
    data.details = 'Sur Confluens'
    data.state = state.pageLabel || 'Accueil'
  }

  presence.setActivity(data)
})
