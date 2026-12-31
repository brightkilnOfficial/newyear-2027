import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import StarField from "@/components/experience/StarField";
import SurpriseViewer from "@/components/surprise/SurpriseViewer";
import { getActiveSurprise, isValidSurpriseId } from "@/lib/supabase/viewer";

// Personalized, request-time data gates the whole page (including 404).
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Your New Year 2027 Surprise",
    robots: { index: false, follow: false },
  };
}

export default async function SurprisePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  if (!isValidSurpriseId(id)) notFound();

  const surprise = await getActiveSurprise(id);
  if (!surprise) notFound();

  return (
    <div className="relative isolate flex flex-1 flex-col">
      <StarField />
      <main className="flex flex-1 flex-col">
        <SurpriseViewer surprise={surprise} />
      </main>
    </div>
  );
}
