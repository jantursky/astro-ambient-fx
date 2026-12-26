/** The system / light / dark control. The layout's inline script applies the choice before paint. */
const stored = () => {
  try {
    return localStorage.getItem('theme') ?? 'system'
  } catch {
    return 'system'
  }
}

function mark(theme: string) {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-set-theme]')) {
    button.setAttribute('aria-pressed', String(button.dataset.setTheme === theme))
  }
}

document.addEventListener('click', (event) => {
  const theme = (event.target as Element).closest<HTMLButtonElement>('[data-set-theme]')?.dataset.setTheme
  if (!theme) return
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Storage is blocked; the choice lasts until the page is left.
  }
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
  mark(theme)
})

document.addEventListener('astro:page-load', () => {
  mark(stored())
})
