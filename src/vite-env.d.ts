/// <reference types="vite/client" />

interface MalaDebugApi {
  getState: () => unknown
  start: (mode?: 'endless' | 'daily' | 'story') => void
  place: (flower: 'marigold' | 'jasmine' | 'rose' | 'leaf') => boolean
  snip: () => boolean
  failRound: () => void
  tickBy: (seconds: number) => unknown
  showEnd: (outcome: 'won' | 'lost' | 'best') => void
  needed: () => 'marigold' | 'jasmine' | 'rose' | 'leaf' | 'snip' | null
  startTutorial: () => void
  skipTutorial: () => void
}

interface Window {
  __mala?: MalaDebugApi
}
