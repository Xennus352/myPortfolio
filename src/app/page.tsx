import MacBookShell from "@/components/macbook/MacBookShell";
import { getProfile, getRepos } from "@/lib/github";

export const revalidate = 300;

export default async function Home() {
  const [repos, profile] = await Promise.all([getRepos(), getProfile()]);

  return <MacBookShell repos={repos} profile={profile} />;
}
