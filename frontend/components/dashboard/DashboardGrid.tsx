import { DashboardCard } from "./DashboardCard";
import { Bot, Database, Container, Play } from "lucide-react";

const preparationItems = [
  {
    title: "Agents",
    description: "Create and configure AI agents with specific models, prompts, and capabilities for your evaluations.",
    href: "/d/agents",
    icon: <Bot className="w-6 h-6" />,
    type: "preparation" as const,
  },
  {
    title: "Datasets",
    description: "Import Hugging Face datasets with input and target columns",
    href: "/d/datasets",
    icon: <Database className="w-6 h-6" />,
    type: "preparation" as const,
  },
  {
    title: "Environments",
    description: "Set up secure Docker environments with scoring functions",
    href: "/d/environments",
    icon: <Container className="w-6 h-6" />,
    type: "preparation" as const,
  },
];

const evaluationItem = {
  title: "Evaluation Jobs",
  description: "Combine agents, datasets, and environments to run comprehensive AI evaluations. Requires one of each component above.",
  href: "/d/jobs",
  icon: <Play className="w-6 h-6" />,
  type: "evaluation" as const,
};

export function DashboardGrid() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-slate-700 mb-4 font-heading">
          Setup Components <span className="text-sm font-normal text-slate-500">(any order)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {preparationItems.map((item) => (
            <DashboardCard key={item.href} {...item} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-700 mb-4 font-heading">
          Run Evaluations
        </h2>
        <div className="max-w-md">
          <DashboardCard {...evaluationItem} />
        </div>
      </div>
    </div>
  );
}