import { rememberedMusicMuted, rememberMusicMuted } from './musicMuted'
import { renderTitleTheme, THEME_SAMPLE_RATE } from './titleTheme'

/** A third of the volume of the show sounds in SoundBoard. */
const VOLUME = 0.1
const MUTE_SECONDS = 0.1
const FADE_TO_JOIN_SECONDS = 1
const FADE_TO_GAME_SECONDS = 2

/** Where the player is: the start page with the library, on the way into a room, or in one. */
export type MusicPlace = 'start' | 'join' | 'lobby' | 'game' | 'watch'

/** Undefined where no title music plays, so that there is nothing to switch either. */
export type MusicChoice = 'on' | 'muted' | undefined

// What browsers accept as an action of the user. A finger counts only once it is lifted.
const USER_ACTIONS = ['mousedown', 'pointerup', 'touchend', 'keydown'] as const

let theme: ReturnType<typeof renderTitleTheme> | undefined

/**
 * The title music (issue 33). It belongs to no page, so it runs on without a break from the start
 * page into the lobby of a room opened there. Browsers allow sound only after an action of the user;
 * before it, nothing here touches the audio of the browser.
 */
export class TitleMusic {
  private place?: MusicPlace
  private choice: MusicChoice
  private opensRoom = false
  private playing?: { context: AudioContext; volume: GainNode }
  private readonly listeners = new Set<() => void>()

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  currentChoice = () => this.choice

  /** Listens for the first action of the user until the returned function ends the music for good. */
  open = () => {
    for (const action of USER_ACTIONS) {
      document.addEventListener(action, this.onUserAction, true)
    }
    document.addEventListener('visibilitychange', this.onVisibilityChange)
    return () => {
      for (const action of USER_ACTIONS) {
        document.removeEventListener(action, this.onUserAction, true)
      }
      document.removeEventListener('visibilitychange', this.onVisibilityChange)
      this.end(0)
      this.place = undefined
    }
  }

  /** Only who opens a room hears the music in its lobby, so that phones at one table do not mix. */
  openingRoom = () => {
    this.opensRoom = true
  }

  enter(place: MusicPlace) {
    if (place === this.place || !('AudioContext' in window)) {
      return
    }
    const cameBack = this.place !== undefined
    const keepsPlaying = this.place === 'start' && place === 'lobby' && this.opensRoom
    this.place = place
    this.opensRoom = false
    if (keepsPlaying) {
      return
    }
    if (place === 'start') {
      this.choose(rememberedMusicMuted() ? 'muted' : 'on')
      if (cameBack) {
        this.play()
      }
      return
    }
    this.end(place === 'game' ? FADE_TO_GAME_SECONDS : place === 'join' ? FADE_TO_JOIN_SECONDS : 0)
    this.choose(undefined)
  }

  toggle = () => {
    const muted = this.choice === 'on'
    rememberMusicMuted(muted)
    this.choose(muted ? 'muted' : 'on')
    if (muted) {
      this.end(MUTE_SECONDS)
    } else {
      this.play()
    }
  }

  private choose(choice: MusicChoice) {
    this.choice = choice
    for (const listener of this.listeners) {
      listener()
    }
  }

  private readonly onUserAction = (event: Event) => {
    // The switch decides itself: muting before the first note must not let one slip out.
    const onSwitch = event.target instanceof Element && event.target.closest('[data-music-switch]')
    if (!onSwitch) {
      this.play()
    }
  }

  private readonly onVisibilityChange = () => {
    if (document.hidden) {
      void this.playing?.context.suspend()
    } else {
      void this.playing?.context.resume()
    }
  }

  /** Starts the music, or wakes it where the browser had not allowed it yet. */
  private play() {
    if (this.choice !== 'on' || document.hidden || !mayPlay()) {
      return
    }
    if (this.playing) {
      if (this.playing.context.state !== 'running') {
        void this.playing.context.resume()
      }
      return
    }
    try {
      this.playing = startTheme()
    } catch {
      // A browser that cannot open its audio: the page works on without music.
      this.choose(undefined)
    }
  }

  private end(seconds: number) {
    if (!this.playing) {
      return
    }
    const { context, volume } = this.playing
    this.playing = undefined
    if (seconds === 0) {
      void context.close()
      return
    }
    volume.gain.setValueAtTime(VOLUME, context.currentTime)
    volume.gain.linearRampToValueAtTime(0, context.currentTime + seconds)
    window.setTimeout(() => void context.close(), seconds * 1000)
  }
}

// Not every browser tells; one that does not is asked by trying.
function mayPlay() {
  const activation = navigator.userActivation as UserActivation | undefined
  return activation?.hasBeenActive ?? true
}

// The context opens at once, within the action of the user; the notes follow when they are computed.
function startTheme() {
  const context = new AudioContext()
  const volume = context.createGain()
  volume.gain.value = VOLUME
  volume.connect(context.destination)
  theme ??= renderTitleTheme()
  void theme.then((samples) => {
    if (context.state === 'closed') {
      return
    }
    const buffer = context.createBuffer(1, samples.length, THEME_SAMPLE_RATE)
    buffer.copyToChannel(samples, 0)
    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.connect(volume)
    source.start()
  })
  return { context, volume }
}
