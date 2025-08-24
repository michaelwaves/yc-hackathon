import JobForm from "@/components/forms/JobForm";
import { getAllAgents } from "@/lib/actions/agents";
import { getAllDatasets } from "@/lib/actions/datasets";
import { getAllEnvironments } from "@/lib/actions/environments";

export default async function CreateEvaluationPage() {
    const [agents, datasets, environments] = await Promise.all([
        getAllAgents(),
        getAllDatasets(),
        getAllEnvironments()
    ]);

    // Check if user has required resources
    const hasRequiredResources = agents.length > 0 && datasets.length > 0 && environments.length > 0;

    if (!hasRequiredResources) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto text-center">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">Create Evaluation Job</h1>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                        <h2 className="text-lg font-medium text-yellow-800 mb-2">
                            Missing Required Resources
                        </h2>
                        <p className="text-yellow-700 mb-4">
                            To create an evaluation job, you need at least one agent, one dataset, and one environment.
                        </p>
                        <div className="space-y-2 text-sm text-yellow-600">
                            {agents.length === 0 && (
                                <p>• No agents found - <a href="/d/agents/new" className="text-blue-600 underline">Create an agent</a></p>
                            )}
                            {datasets.length === 0 && (
                                <p>• No datasets found - <a href="/d/datasets/new" className="text-blue-600 underline">Create a dataset</a></p>
                            )}
                            {environments.length === 0 && (
                                <p>• No environments found - <a href="/d/environments/new" className="text-blue-600 underline">Create an environment</a></p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <JobForm 
                agents={agents} 
                datasets={datasets} 
                environments={environments} 
            />
        </div>
    );
}