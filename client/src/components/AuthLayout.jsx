export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-hero">
        <div className="brand big">
          <span className="brand-mark">▲</span> incident<span className="accent">desk</span>
        </div>
        <p className="hero-text">
          One console to log, assign and resolve every outage before your users notice.
        </p>
        <div className="hero-feed mono">
          <div><span className="dot dot-critical pulse" /> api-gateway · CRITICAL · open</div>
          <div><span className="dot dot-high" /> payments-db · HIGH · investigating</div>
          <div><span className="dot dot-low" /> docs-site · LOW · resolved</div>
        </div>
      </aside>
      <main className="auth-panel">
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
      </main>
    </div>
  );
}