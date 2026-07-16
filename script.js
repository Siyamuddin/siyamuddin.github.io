const navbar = document.getElementById('navbar')
const navToggle = document.getElementById('navToggle')
const navLinks = document.querySelector('.nav-links')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40)
}, { passive: true })

const handleNavToggle = () => {
  const isOpen = navLinks.classList.toggle('open')
  navToggle.setAttribute('aria-expanded', String(isOpen))
}

navToggle.addEventListener('click', handleNavToggle)

navToggle.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    handleNavToggle()
  }
})

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open')
    navToggle.setAttribute('aria-expanded', 'false')
  })
})

const sections = document.querySelectorAll('section[id]')
const navItems = document.querySelectorAll('.nav-links a')

window.addEventListener('scroll', () => {
  let current = ''
  sections.forEach((section) => {
    const top = section.offsetTop - 100
    if (window.scrollY >= top) {
      current = section.id
    }
  })
  navItems.forEach((item) => {
    item.classList.remove('active')
    if (item.getAttribute('href') === `#${current}`) {
      item.classList.add('active')
    }
  })
}, { passive: true })

const initProjectTilt = () => {
  if (prefersReducedMotion) return
  if (window.matchMedia('(pointer: coarse)').matches) return

  const cards = document.querySelectorAll('.project-card')

  cards.forEach((card) => {
    const handleMove = (event) => {
      const rect = card.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      const rotateY = (x - 0.5) * 10
      const rotateX = (0.5 - y) * 8
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`
    }

    const handleLeave = () => {
      card.style.transform = ''
    }

    card.addEventListener('pointermove', handleMove)
    card.addEventListener('pointerleave', handleLeave)
    card.addEventListener('blur', handleLeave)
    card.addEventListener('focus', () => {
      card.style.transform = 'perspective(900px) translateY(-4px)'
    })
  })
}

const initMotion = () => {
  if (typeof gsap === 'undefined') return

  if (prefersReducedMotion) {
    gsap.set([
      '.hero-greeting',
      '.hero-name',
      '.hero-subtitle',
      '.hero-desc',
      '.hero-cta',
      '.hero-links',
      '.scroll-indicator',
      '.skill-category',
      '.project-card',
      '.timeline-item',
      '.contact-item',
      '.stat',
      '.about-text p',
      '.terminal-card',
      '.cta-card',
      '.section-title',
    ], { clearProps: 'all', opacity: 1, y: 0 })
    return
  }

  gsap.registerPlugin(ScrollTrigger)

  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  heroTl
    .from('.hero-greeting', { y: 28, opacity: 0, duration: 0.55 })
    .from('.hero-name', { y: 36, opacity: 0, duration: 0.7 }, '-=0.3')
    .from('.hero-subtitle', { y: 24, opacity: 0, duration: 0.5 }, '-=0.35')
    .from('.hero-desc', { y: 20, opacity: 0, duration: 0.5 }, '-=0.3')
    .from('.hero-cta', { y: 18, opacity: 0, duration: 0.45 }, '-=0.25')
    .from('.hero-links', { y: 14, opacity: 0, duration: 0.4 }, '-=0.2')
    .from('.scroll-indicator', { opacity: 0, duration: 0.4 }, '-=0.1')

  gsap.utils.toArray('.section-title').forEach((title) => {
    gsap.from(title, {
      scrollTrigger: {
        trigger: title,
        start: 'top 85%',
        once: true,
      },
      y: 28,
      opacity: 0,
      duration: 0.55,
      ease: 'power2.out',
    })
  })

  gsap.from('.about-text p', {
    scrollTrigger: {
      trigger: '#about',
      start: 'top 75%',
      once: true,
    },
    y: 24,
    opacity: 0,
    duration: 0.5,
    stagger: 0.1,
    ease: 'power2.out',
  })

  gsap.from('.stat', {
    scrollTrigger: {
      trigger: '.about-stats',
      start: 'top 85%',
      once: true,
    },
    y: 18,
    opacity: 0,
    duration: 0.45,
    stagger: 0.08,
    ease: 'power2.out',
  })

  gsap.from('.terminal-card', {
    scrollTrigger: {
      trigger: '.terminal-card',
      start: 'top 85%',
      once: true,
    },
    y: 30,
    opacity: 0,
    duration: 0.65,
    ease: 'power2.out',
  })

  gsap.from('.skill-category', {
    scrollTrigger: {
      trigger: '#skills',
      start: 'top 75%',
      once: true,
    },
    y: 24,
    opacity: 0,
    duration: 0.45,
    stagger: 0.07,
    ease: 'power2.out',
  })

  gsap.from('.project-card', {
    scrollTrigger: {
      trigger: '#projects',
      start: 'top 75%',
      once: true,
    },
    y: 32,
    opacity: 0,
    duration: 0.55,
    stagger: 0.09,
    ease: 'power2.out',
  })

  gsap.from('.timeline-item', {
    scrollTrigger: {
      trigger: '#experience',
      start: 'top 75%',
      once: true,
    },
    x: -24,
    opacity: 0,
    duration: 0.55,
    stagger: 0.14,
    ease: 'power2.out',
  })

  gsap.from('.contact-item', {
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 75%',
      once: true,
    },
    y: 18,
    opacity: 0,
    duration: 0.4,
    stagger: 0.08,
    ease: 'power2.out',
  })

  gsap.from('.cta-card', {
    scrollTrigger: {
      trigger: '.cta-card',
      start: 'top 85%',
      once: true,
    },
    y: 28,
    opacity: 0,
    duration: 0.55,
    ease: 'power2.out',
  })
}

initMotion()
initProjectTilt()
