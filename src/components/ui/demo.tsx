"use client";

import { Gift } from "lucide-react";

import { AnimatedFeatureSpotlight3D } from "@/components/ui/animated-feature-spotlight3d";
import { AIChatInput } from "@/components/ui/ai-chat-input";

export default function FeatureSpotlightDemo() {
  return (
    <main className="min-h-screen flex items-center justify-center py-20 mx-8">
      <AnimatedFeatureSpotlight3D
        buttonText="Explore Gifts"
        description="Find the ideal gift for every occasion — birthdays, anniversaries, and celebrations. Thoughtfully curated to bring smiles, warmth, and unforgettable memories to your loved ones."
        heading={
          <>
            Make Every Moment <span className="text-primary">Memorable</span>
          </>
        }
        imageUrl="https://pub-940ccf6255b54fa799a9b01050e6c227.r2.dev/gift-3.png"
        preheaderIcon={<Gift className="w-4 h-4 text-primary" />}
        preheaderText="Perfect Surprises"
      />
    </main>
  );
}

export function Demo() {
  return <AIChatInput />;
}
