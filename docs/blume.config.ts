import { readFileSync } from 'node:fs'

import { defineConfig } from 'blume'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }

export default defineConfig({
  title: 'astro-ambient-fx',
  description: 'Seasonal canvas effects for Astro that switch on by date.',
  logo: { image: { light: '/logo.svg', dark: '/icon-dark.svg', alt: '' } },
  github: { owner: 'jantursky', repo: 'astro-ambient-fx', dir: 'docs' },
  content: { root: 'docs' },
  // Ownership proof for Google Search Console and Bing Webmaster Tools.
  seo: {
    metatags: {
      'google-site-verification': 'P34Boxaj5G7j78bWflx1tyoRBMkodNqIJ6tMtGDKHLE',
      'msvalidate.01': 'AF160BCB80265378A629E6DDC77BF40C',
    },
  },
  // Colours and type from design/tokens.css.
  theme: {
    accent: '#8a53ff',
    background: { light: '#ffe9ce', dark: '#17121f' },
    mode: 'system',
    fonts: {
      display: { name: 'Fredoka', weights: [600, 700] },
      body: { name: 'Fredoka', weights: [400, 600] },
    },
  },
  variables: { version: pkg.version },
})
