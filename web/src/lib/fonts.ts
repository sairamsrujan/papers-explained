import { Fraunces, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';

/**
 * Fonts are downloaded and self-hosted at BUILD time by next/font. The published
 * site makes no runtime request to any font CDN — no external network calls.
 *
 * Three roles, deliberately distinct letterform classes so a reader can tell
 * which register they are in without reading a word:
 *
 *   display — Fraunces. A serif, because these are papers; academic typesetting
 *             is serif. The optical-size and WONK axes give it real character
 *             without tipping into decoration. Never used inside a figure plate.
 *   body    — IBM Plex Sans at 19px / ~68ch. Plex was drawn for technical
 *             documentation, which is exactly this subject.
 *   mono    — IBM Plex Mono. Every number, tensor shape and dimension on this
 *             site is set in it, so `[batch, seq_len, d_model]` always reads as
 *             a shape and never as prose.
 */

export const display = Fraunces({
  subsets: ['latin'],
  axes: ['SOFT', 'WONK', 'opsz'],
  display: 'swap',
  variable: '--font-display',
});

export const body = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-body',
});

export const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-mono',
});

export const fontVariables = `${display.variable} ${body.variable} ${mono.variable}`;
