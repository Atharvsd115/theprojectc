import Link from "next/link";

export default function Home() {
  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      gap: '2rem'
    }}>
      <h1 style={{ fontSize: '3rem', fontWeight: 600, letterSpacing: '-0.03em' }}>
        The Project C
      </h1>
      <p style={{ color: 'var(--text-muted)' }}>
        Collaboration Redefined.
      </p>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <Link
          href="/login"
          style={{
            padding: '12px 24px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            transition: 'all 0.2s',
            cursor: 'pointer'
          }}
        >
          Login
        </Link>
        <Link
          href="/signup"
          style={{
            padding: '12px 24px',
            background: 'var(--primary)',
            color: 'white',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 0 20px var(--primary-glow)',
            fontWeight: 500,
            cursor: 'pointer'
          }}
        >
          Get Started
        </Link>
      </div>
    </main>
  );
}
