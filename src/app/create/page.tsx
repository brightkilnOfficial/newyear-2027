import type { Metadata } from "next";
import BrightKilnCredit from "@/components/experience/BrightKilnCredit";
import StarField from "@/components/experience/StarField";
import SurpriseCreator from "@/components/surprise/SurpriseCreator";

export const metadata: Metadata = {
  title: "Create a Surprise | Happy New Year 2027",
  description:
    "Create a personalized New Year 2027 surprise with five photos and a note for someone special.",
};

export default function CreatePage() {
  return (
    <div className="relative isolate flex flex-1 flex-col">
      <StarField />
      <main className="relative z-10 flex flex-1 flex-col">
        <SurpriseCreator />
      </main>
      <footer className="relative z-10 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 text-center sm:px-8">
        <BrightKilnCredit />
      </footer>
    </div>
  );
}
