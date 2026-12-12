import { HeroSection } from "@/features/home/components/HeroSection";
import { PickedForYou } from "@/features/home/components/PickedForYou";

export function HomePage() {
  return (
    <>
      <HeroSection />
      <div className="pb-24 pt-36">
        <PickedForYou />
      </div>
    </>
  );
}
