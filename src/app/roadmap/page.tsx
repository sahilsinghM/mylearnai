import fs from "fs";
import path from "path";
import { connection } from "next/server";
import { getMasterRoadmap } from "@/lib/roadmap/masterRoadmap";
import { RoadmapViewer } from "@/components/roadmap/RoadmapViewer";

export const metadata = {
  title: "AI Engineering Roadmap — DeepPath",
  description: "The AI engineering roadmap, before it knows you. 33 nodes across 7 phases.",
};

export default async function RoadmapPage() {
  // Render per request: a paused/unreachable Supabase must not fail the whole build.
  await connection();
  const [data, svgString] = await Promise.all([
    getMasterRoadmap(),
    fs.promises.readFile(path.join(process.cwd(), "public", "roadmap.svg"), "utf8"),
  ]);

  return <RoadmapViewer data={data} svgString={svgString} />;
}
