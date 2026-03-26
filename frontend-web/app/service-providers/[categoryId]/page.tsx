// app/service-providers/[categoryId]/page.tsx

import ProvidersClient from "./providers-client";

export default async function CategoryProvidersPage({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  // Await params because Next.js App Router sends it as a Promise
  const { categoryId } = await params;

  return <ProvidersClient categoryId={categoryId} />;
}
