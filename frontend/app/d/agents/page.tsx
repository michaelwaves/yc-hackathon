import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { AgentsTable } from "@/components/tables/AgentsTable";
import { getAllAgents } from "@/lib/actions/agents";

export default async function AgentsPage() {
    const agents = await getAllAgents();

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Agents</h1>
                    <p className="text-gray-600 mt-2">
                        Manage your AI agents and their configurations
                    </p>
                </div>
                <Link href="/d/agents/new">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        New Agent
                    </Button>
                </Link>
            </div>

            <AgentsTable data={agents} />
        </div>
    );
}