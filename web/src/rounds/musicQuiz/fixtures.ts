import type { MusicQuizView } from '@/generated/messages'

export const PLAYING: MusicQuizView = {
  phase: 'playing',
  roundId: '1a2b',
  songNumber: 2,
  songCount: 5,
  stage: 2,
  points: 30,
  firstSong: false,
  snippetUrl: '/music-snippets/abc',
  snippetSeconds: 5,
  answering: null,
  answeringTeam: null,
  lockedOut: ['Anna'],
  wrongAnswers: [{ player: 'Anna', team: 'RED', text: 'Thriller', stage: 1, points: 40 }],
  roundPoints: { RED: 40, BLUE: 0 },
  answers: 'TITLE',
  sound: 'EVERY_DEVICE',
  notice: null,
  reveal: null,
}

export const REVEALING: MusicQuizView = {
  ...PLAYING,
  phase: 'revealing',
  snippetUrl: null,
  lockedOut: [],
  wrongAnswers: [
    { player: 'Anna', team: 'RED', text: 'Bilie Jean', stage: 1, points: 40 },
    { player: 'Ben', team: 'BLUE', text: null, stage: 2, points: 30 },
  ],
  reveal: {
    title: 'Billie Jean',
    artist: 'Michael Jackson',
    year: 1982,
    coverUrl: '/music-covers/xyz',
    previewUrl: '/music-snippets/whole',
    deezerLink: 'https://www.deezer.com/track/1',
    confusions: ['Beat It'],
    winner: null,
    winnerTeam: null,
    points: 0,
    accepted: null,
  },
}
