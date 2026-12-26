(() => {
  let controller
  const seenKey = 'seventh-knot:intro-seen'

  function initHomeSequence() {
    controller?.abort()
    const sequence = document.getElementById('home-sequence')
    if (!sequence) return
    controller = new AbortController()
    const { signal } = controller
    const skip = sequence.querySelector('.home-sequence__skip')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let loadingTimer, revealTimer

    function cancelTimers() {
      clearTimeout(loadingTimer)
      clearTimeout(revealTimer)
    }

    function reveal(instant = false) {
      cancelTimers()
      const moveFocus = document.activeElement === skip
      skip.hidden = true
      sequence.classList.remove('home-sequence--loading')
      sequence.classList.toggle('home-sequence--instant', instant)
      sequence.classList.add('home-sequence--profile')
      if (moveFocus) sequence.querySelector('#home-profile').focus({ preventScroll: true })
      try { sessionStorage.setItem(seenKey, '1') } catch { /* Storage is optional. */ }
    }

    sequence.querySelector('.home-profile__down')?.addEventListener('click', event => {
      const articles = document.getElementById('recent-posts')
      if (!articles) return
      event.preventDefault()
      articles.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' })
    }, { signal })

    let seen = false
    try { seen = sessionStorage.getItem(seenKey) === '1' } catch { /* Private browsing */ }
    if (seen || motion.matches || location.hash || sequence.classList.contains('home-sequence--profile')) {
      return reveal(true)
    }
    skip.hidden = false
    skip.addEventListener('click', () => reveal(true), { signal })
    signal.addEventListener('abort', cancelTimers, { once: true })
    loadingTimer = setTimeout(() => sequence.classList.add('home-sequence--loading'), 2200)
    revealTimer = setTimeout(reveal, 4000)
  }

  document.addEventListener('DOMContentLoaded', initHomeSequence)
  document.addEventListener('pjax:success', initHomeSequence)
})()
