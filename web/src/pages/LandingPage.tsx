import { Link } from 'react-router-dom'

function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  })
  if (!(el instanceof HTMLElement)) return
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1
  el.focus({ preventScroll: true })
}

export function LandingPage() {
  return (
    <div className="landing">
      <section className="landing-hero" aria-label="Campaña COCOA USFQ">
        <div className="landing-hero__frame">
          <picture>
            <source
              media="(max-width: 900px)"
              srcSet="/home-hero-960.jpg"
            />
            <source type="image/webp" srcSet="/home-hero.webp" />
            <img
              className="landing-hero__img"
              src="/home-hero-1600.jpg"
              srcSet="/home-hero-960.jpg 960w, /home-hero-1600.jpg 1600w"
              sizes="100vw"
              alt="Set de filmación COCOA USFQ: equipo y estudiante en producción."
              width={3200}
              height={2134}
              decoding="async"
              fetchPriority="high"
            />
          </picture>

          <div className="landing-hero__stage">
            <img
              className="landing-hero__usfq"
              src="/usfq-logo-white.webp"
              srcSet="/usfq-logo-white.png 420w, /usfq-logo-white.webp 1042w"
              sizes="(max-width: 720px) 120px, 200px"
              alt="USFQ"
              width={208}
              height={84}
              decoding="async"
            />

            <p className="landing-hero__claim">
              <span>We</span>
              <span>want</span>
              <span>more</span>
              <span>humans,</span>
              <span>more</span>
              <span className="landing-hero__claim-dragons">Dragons.</span>
            </p>
          </div>
        </div>

        <div className="landing-hero__band">
          <div className="landing-hero__brand">
            <h1 className="landing-hero__product">Bodega COCOA USFQ</h1>
            <p className="landing-hero__line">
              Reserva el equipo audiovisual que necesitas.
            </p>
          </div>
          <div className="landing-hero__actions">
            <Link to="/catalogo" className="btn btn--primary">
              Explorar equipos{' '}
              <span className="btn__mark" aria-hidden="true">
                →
              </span>
            </Link>
            <button
              type="button"
              className="btn landing-hero__ghost"
              onClick={() => scrollToSection('como-funciona')}
            >
              Cómo funciona{' '}
              <span className="btn__mark" aria-hidden="true">
                ↓
              </span>
            </button>
          </div>
        </div>
      </section>

      <section className="landing-section" id="como-funciona">
        <h2>Reserva. Crea. Explora.</h2>
        <p>
          Catálogo de la bodega COCOA: elige equipos o kits, arma tu carrito y
          envía la solicitud. La aprobación la hace el equipo de la bodega.
        </p>
        <Link to="/catalogo" className="btn btn--primary">
          Ir al catálogo{' '}
          <span className="btn__mark" aria-hidden="true">
            →
          </span>
        </Link>
      </section>

      <section className="landing-place" aria-labelledby="ubicacion-title">
        <div className="landing-place__copy">
          <h2 id="ubicacion-title">Edificio Miguel de Santiago</h2>
          <p>
            La Bodega COCOA está en el campus USFQ Cumbayá, en el edificio Miguel
            de Santiago. Ahí retiras y devuelves el equipo.
          </p>
        </div>
        <picture className="landing-place__media">
          <source
            media="(max-width: 900px)"
            srcSet="/campus-miguel-960.jpg"
          />
          <img
            className="landing-place__img"
            src="/campus-miguel-1600.jpg"
            srcSet="/campus-miguel-960.jpg 960w, /campus-miguel-1600.jpg 1600w"
            sizes="100vw"
            alt="Edificio Miguel de Santiago en el campus USFQ Cumbayá, sede de la Bodega COCOA."
            width={3200}
            height={2396}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </section>

      <section className="landing-section landing-section--dark">
        <div className="landing-section__inner">
          <h2>Horario de bodega</h2>
          <p>
            Atención de lunes a viernes, 09:00 a 18:00. Retiro y devolución solo
            en ese horario.
          </p>
          <Link to="/kits" className="btn landing-section__outline">
            Ver kits{' '}
            <span className="btn__mark" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>
    </div>
  )
}
