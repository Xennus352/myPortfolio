import MacBookShell from "@/components/macbook/MacBookShell";
import { getProfile, getRepos } from "@/lib/github";

export const revalidate = 300;

export default async function Home() {
  const [repos, profile] = await Promise.all([getRepos(), getProfile()]);

  return (
    <>
      <section className="sr-only" aria-label="Soe Moe Kyaw Portfolio Summary">
        <h1>Soe Moe Kyaw (soemoekyaw) — Creative Full-Stack &amp; 3D Web Developer</h1>
        <p>
          Official portfolio of Soe Moe Kyaw (soemoekyaw, Xennus, SMK), Fourth Year
          Computer Science developer at University of Computer Studies, Taungoo (UCSTGO-3587),
          Myanmar. UNITECH Hackathon 2026 Champion building Next.js, React, TypeScript,
          Three.js, GSAP, Supabase, and React Native applications.
        </p>
        <h2>Awards &amp; Recognition</h2>
        <ul>
          <li>UNITECH Hackathon 2026 Champion — UCSTGO Science Fair 2026</li>
          <li>The Best Project Award — EDU Connect Web Application</li>
          <li>Technological Innovation Award — Face Recognition Surveillance &amp; Log System AI</li>
          <li>People Choice Award — X-Vision AI Application &amp; Waste to Wealth</li>
          <li>Certificate of Appreciation — Livestock Census System (Web &amp; Mobile)</li>
          <li>2nd Prize (Senior Level) — IT Business Plan Competition (2024–2025)</li>
        </ul>
        <h2>Featured Repositories</h2>
        <ul>
          {repos.slice(0, 10).map((repo) => (
            <li key={repo.id}>
              <a href={repo.html_url}>{repo.name}</a>
              {repo.description ? ` — ${repo.description}` : ""}
            </li>
          ))}
        </ul>
        <p>
          Contact: <a href="mailto:xennus.dev@gmail.com">xennus.dev@gmail.com</a> |{" "}
          <a href="https://github.com/Xennus352">GitHub (@Xennus352)</a>
        </p>
      </section>

      <MacBookShell repos={repos} profile={profile} />
    </>
  );
}
