import { HomeDirectory } from "@/components/home/HomeDirectory";
import { getAllPresets } from "@/lib/presets";

export default function HomePage() {
  const allPresets = getAllPresets();

  return <HomeDirectory presets={allPresets} />;
}
