
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";

export default function Home() {
  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">
            Welcome to <span className="text-accent">AlignArena</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Evaluate AI agents with confidence.
          </p>
        </div>
        <DashboardGrid />
      </div>
    </div>
  );
}
