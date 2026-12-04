import type { Screen } from "./state.ts"

export type TrackId = "main_menu" | "investigate" | "celebratory"

const TRACK_SRCS: Record<TrackId, string> = {
  main_menu: "/audio/main_menu.mp4",
  investigate: "/audio/investigate.mp4",
  celebratory: "/audio/celebratory_song.mp4",
}

const SCREEN_TRACK: Record<Screen, TrackId> = {
  boot: "main_menu",
  hq: "main_menu",
  department: "main_menu",
  investigation: "investigate",
  results: "celebratory",
  dossier: "celebratory",
  resources: "main_menu",
  daily: "main_menu",
}

class AudioManager {
  private currentTrack: TrackId | null = null
  private audio: HTMLAudioElement | null = null
  private muted = false
  private unlockBound = false

  get isMuted(): boolean {
    return this.muted
  }

  playForScreen(screen: Screen): void {
    const nextTrack = SCREEN_TRACK[screen]
    if (nextTrack === this.currentTrack && this.audio) return

    this.stopCurrent()
    this.currentTrack = nextTrack

    const audio = new Audio(TRACK_SRCS[nextTrack])
    audio.loop = true
    audio.muted = this.muted
    audio.volume = 0.35
    this.audio = audio

    this.tryPlay()
  }

  toggleMute(): boolean {
    this.muted = !this.muted
    if (this.audio) {
      this.audio.muted = this.muted
      if (!this.muted && this.audio.paused) {
        this.tryPlay()
      }
    }
    return this.muted
  }

  private stopCurrent(): void {
    if (!this.audio) return
    this.audio.pause()
    this.audio.currentTime = 0
    this.audio = null
  }

  private tryPlay(): void {
    if (!this.audio) return
    const promise = this.audio.play()
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        this.armUnlock()
      })
    }
  }

  private armUnlock(): void {
    if (this.unlockBound) return
    this.unlockBound = true

    const unlock = () => {
      this.unlockBound = false
      window.removeEventListener("pointerdown", unlock)
      window.removeEventListener("keydown", unlock)
      if (this.audio && this.audio.paused) {
        this.audio.play().catch(() => {})
      }
    }

    window.addEventListener("pointerdown", unlock, { once: true })
    window.addEventListener("keydown", unlock, { once: true })
  }
}

export const audioManager = new AudioManager()
