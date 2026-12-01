import { Link } from 'react-router-dom'

export function LandingPage() {
  return (
    <div className="landing">
      <section className="landing-hero" aria-label="Campaña COCOA USFQ">
        <img
          className="landing-hero__img"
          src="/home-hero.jpeg"
          alt="Set de producción audiovisual USFQ. Texto: We want more humans, more dragons."
          width={725}
          height={275}
          decoding="async"
          fetchPriority="high"
        />
        <div className="landing-hero__band">
          <div className="landing-hero__brand">
            <img
              className="landing-hero__mark"
              src="/logo-cocoa.svg"
              alt=""
              width={56}
              height={56}
            />
            <div>
              <p className="landing-hero__product">Bodega COCOA USFQ</p>
              <p className="landing-hero__line">
                Reserva el equipo audiovisual que necesitas.
              </p>
            </div>
          </div>
          <div className="landing-hero__actions">
            <Link to="/catalogo" className="btn btn--primary">
              Explorar equipos <span className="btn__mark" aria-hidden="true">→</span>
            </Link>
            <a href="#como-funciona" className="btn btn--secondary landing-hero__ghost">
              Cómo funciona <span className="btn__mark" aria-hidden="true">↓</span>
            </a>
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
          Ir al catálogo <span className="btn__mark" aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="landing-section landing-section--dark">
        <h2>Horario de bodega</h2>
        <p>
          Atención de lunes a viernes, 09:00 a 18:00. Retiro y devolución solo
          en ese horario.
        </p>
        <Link to="/kits" className="btn btn--secondary landing-section__outline">
          Ver kits <span className="btn__mark" aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  )
}
