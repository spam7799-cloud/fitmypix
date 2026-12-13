import { FeaturedCards } from "@/components/home/FeaturedCards";
import { PresetDirectory } from "@/components/home/PresetDirectory";
import messages from "@/data/messages.ko.json";
import { getAllPresets, getFeaturedPresets } from "@/lib/presets";

export default function HomePage() {
  const featuredPresets = getFeaturedPresets();
  const allPresets = getAllPresets();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="mb-10 text-center sm:mb-12 sm:text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {messages.home.heroTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {messages.home.heroSubtitle}
        </p>
      </section>

      <FeaturedCards presets={featuredPresets} />
      <PresetDirectory presets={allPresets} />
    </main>
  );
}
