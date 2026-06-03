import { Link } from "react-router-dom"
import "../styles/Landing.css"

const features = [
  { icon: "🥾", title: "Trilhos & rotas", text: "Descobre percursos pedestres, de bicicleta e passeios urbanos." },
  { icon: "📍", title: "Detalhes completos", text: "Distância, duração, dificuldade e localização de cada percurso." },
  { icon: "⭐", title: "Favoritos", text: "Guarda os percursos que queres fazer e nunca os percas de vista." },
  { icon: "💬", title: "Avaliações", text: "Lê e partilha comentários e classificações da comunidade." },
]

export default function Landing() {
  return (
    <div className="landing-page">
      {/* NAVBAR */}
      <nav className="landing-nav">
        <Link to="/" className="landing-logo"><span>Rota</span>Local</Link>
        <div className="landing-nav-links">
          <Link to="/login" className="landing-nav-link">Entrar</Link>
          <Link to="/register" className="landing-nav-cta">Começar grátis</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="landing-hero">
        <div className="landing-hero-blob" />
        <div className="landing-hero-left">
          <span className="landing-tag">🧭 Roteiros e percursos partilhados</span>
          <h1 className="landing-hero-title">
            Explora percursos<br />
            partilhados pela<br /><em>comunidade</em>
          </h1>
          <p className="landing-hero-sub">
            Descobre trilhos, rotas de bicicleta e passeios urbanos. Publica os teus próprios percursos e avalia os dos outros — tudo num só lugar.
          </p>
          <div className="landing-hero-btns">
            <Link to="/register" className="landing-btn-primary">Criar conta grátis</Link>
            <Link to="/login" className="landing-btn-secondary">Já tenho conta</Link>
          </div>
        </div>

        <div className="landing-hero-right">
          <div className="landing-pet-card-wrap">
            <div className="landing-pet-badge">⭐ 4.8 · 32 avaliações</div>
            <div className="landing-pet-card">
              <div className="landing-pet-emoji">🏔️</div>
              <div className="landing-pet-name">Trilho da Serra de Sintra</div>
              <div className="landing-pet-breed">Trilho pedestre · Moderado</div>
              <div className="landing-pet-stats">
                <div className="landing-pet-stat"><span>Distância</span><strong>8.5 km</strong></div>
                <div className="landing-pet-stat"><span>Duração</span><strong>150 min</strong></div>
                <div className="landing-pet-stat"><span>Localização</span><strong>Sintra</strong></div>
                <div className="landing-pet-stat"><span>Acesso</span><strong>Grátis</strong></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="landing-features">
        <h2 className="landing-feat-title">Tudo o que precisas para <span>explorar</span></h2>
        <p className="landing-feat-sub">Funcionalidades pensadas para quem adora aventuras ao ar livre</p>
        <div className="landing-feat-grid">
          {features.map(f => (
            <div key={f.title} className="landing-feat-card">
              <div className="landing-feat-icon">{f.icon}</div>
              <h3 className="landing-feat-card-title">{f.title}</h3>
              <p className="landing-feat-card-text">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="landing-cta">
        <h2 className="landing-cta-title">Pronto para a<br />próxima <span>aventura?</span></h2>
        <p className="landing-cta-sub">Junta-te à comunidade RotaLocal e começa a explorar.</p>
        <Link to="/register" className="landing-btn-primary">Criar conta grátis →</Link>
      </section>
    </div>
  )
}
