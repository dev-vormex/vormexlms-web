import { GoogleAuthCompleteClient } from "./google-auth-complete-client";

function getSafeNextPath(next: string | string[] | undefined) {
  if (typeof next !== "string" || !next.startsWith("/")) {
    return "/dashboard";
  }

  return next;
}

export default async function GoogleAuthCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;

  return (
    <GoogleAuthCompleteClient nextPath={getSafeNextPath(next)} />
  );
}
