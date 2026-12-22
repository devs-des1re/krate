export default function Dashboard() {
  return (
    <section class="hero">
      <Head>
        <title>Dashboard - __PROJECT_DISPLAY_NAME__</title>
        <meta name="description" content="A page only signed-in users can open." />
      </Head>
      <h1 class="hero-title">Dashboard</h1>
      <p class="hero-subtitle">
        Only signed-in users can open this page. The rule is{" "}
        <code>protect</code> in <code>src/auth.ts</code>.
      </p>
      <div class="hero-actions">
        <a class="btn btn-secondary" href="/api/auth/signout">Sign out</a>
      </div>
    </section>
  );
}
