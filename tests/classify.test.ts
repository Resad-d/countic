import { describe, expect, it } from 'vitest'

import { classify } from '../src/lib/counters/classify.js'

const YT_ID = `UC${'x'.repeat(22)}`;

describe('classify youtube', () => {
  it('reads a handle from an at prefix', () => {
    expect(classify('youtube', '@xqc')).toEqual({ kind: 'youtube-handle', value: 'xqc' })
  })

  it('treats a bare plain name as a handle attempt', () => {
    expect(classify('youtube', 'PewDiePie')).toEqual({ kind: 'youtube-handle', value: 'PewDiePie' })
  })

  it('reads a channel id', () => {
    expect(classify('youtube', YT_ID)).toEqual({ kind: 'youtube-id', value: YT_ID })
  })

  it('treats a short uc prefix as a handle attempt', () => {
    expect(classify('youtube', 'UCxyz')).toEqual({ kind: 'youtube-handle', value: 'UCxyz' })
  })

  it('reads a handle from a url', () => {
    expect(classify('youtube', 'https://www.youtube.com/@handle')).toEqual({
      kind: 'youtube-handle',
      value: 'handle',
    })
  })

  it('reads a channel id from a url', () => {
    expect(classify('youtube', `https://www.youtube.com/channel/${YT_ID}`)).toEqual({
      kind: 'youtube-id',
      value: YT_ID,
    })
  })

  it('reads a legacy username from a url', () => {
    expect(classify('youtube', 'https://www.youtube.com/user/pewdiepie')).toEqual({
      kind: 'youtube-username',
      value: 'pewdiepie',
    })
  })

  it('accepts the music host', () => {
    expect(classify('youtube', 'https://m.youtube.com/@pewdiepie')).toEqual({
      kind: 'youtube-handle',
      value: 'pewdiepie',
    })
  })

  it('rejects a video url', () => {
    expect(classify('youtube', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull()
  })

  it('rejects a single segment path on the host', () => {
    expect(classify('youtube', 'youtube.com/abcdefghijk')).toBeNull()
  })

  it('rejects a non channel path', () => {
    expect(classify('youtube', 'https://www.youtube.com/videos')).toBeNull()
  })

  it('rejects a foreign host', () => {
    expect(classify('youtube', 'https://example.com/xqc')).toBeNull()
  })

  it('rejects a handle with invalid characters', () => {
    expect(classify('youtube', '@ab!')).toBeNull()
  })

  it('rejects empty and whitespace only input', () => {
    expect(classify('youtube', '')).toBeNull()
    expect(classify('youtube', '   ')).toBeNull()
  })
})

describe('classify twitch', () => {
  it('reads a bare login', () => {
    expect(classify('twitch', 'xqc')).toEqual({ kind: 'twitch-login', value: 'xqc' })
  })

  it('lowercases logins', () => {
    expect(classify('twitch', 'XQC')).toEqual({ kind: 'twitch-login', value: 'xqc' })
  })

  it('strips an at prefix', () => {
    expect(classify('twitch', '@xqc')).toEqual({ kind: 'twitch-login', value: 'xqc' })
  })

  it('reads a login from a url', () => {
    expect(classify('twitch', 'https://twitch.tv/xqc')).toEqual({ kind: 'twitch-login', value: 'xqc' })
  })

  it('rejects a non channel path', () => {
    expect(classify('twitch', 'https://www.twitch.tv/directory')).toBeNull()
  })

  it('rejects a foreign host', () => {
    expect(classify('twitch', 'https://example.com/xqc')).toBeNull()
  })

  it('rejects a too short login', () => {
    expect(classify('twitch', 'ab')).toBeNull()
  })
})

describe('classify kick', () => {
  it('reads a bare slug', () => {
    expect(classify('kick', 'xqc')).toEqual({ kind: 'kick-slug', value: 'xqc' })
  })

  it('strips an at prefix', () => {
    expect(classify('kick', '@xqc')).toEqual({ kind: 'kick-slug', value: 'xqc' })
  })

  it('lowercases slugs', () => {
    expect(classify('kick', 'XQC')).toEqual({ kind: 'kick-slug', value: 'xqc' })
  })

  it('reads a slug from a url', () => {
    expect(classify('kick', 'https://kick.com/xqc')).toEqual({ kind: 'kick-slug', value: 'xqc' })
  })

  it('reads a hyphenated slug', () => {
    expect(classify('kick', 'demo-channel')).toEqual({ kind: 'kick-slug', value: 'demo-channel' })
  })

  it('reads a hyphenated slug from a url', () => {
    expect(classify('kick', 'https://kick.com/demo-channel')).toEqual({ kind: 'kick-slug', value: 'demo-channel' })
  })

  it('lowercases a hyphenated slug', () => {
    expect(classify('kick', 'Demo-Channel')).toEqual({ kind: 'kick-slug', value: 'demo-channel' })
  })

  it('rejects a non channel path', () => {
    expect(classify('kick', 'https://kick.com/categories')).toBeNull()
  })

  it('rejects a foreign host', () => {
    expect(classify('kick', 'https://example.com/xqc')).toBeNull()
  })
})
