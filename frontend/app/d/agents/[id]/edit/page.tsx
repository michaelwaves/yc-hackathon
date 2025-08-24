import AgentForm from "@/components/forms/AgentForm";
import { getAgentById } from "@/lib/actions/agents";
import { notFound } from "next/navigation";

interface Props {
    params: Promise<{
        id: string;
    }>;
}

export default async function EditAgentPage({ params }: Props) {
    const { id } = await params
    const agent = await getAgentById(parseInt(id));

    if (!agent) {
        notFound();
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <AgentForm
                initialData={{
                    id: Number(agent.id),
                    name: String(agent.name),
                    model: String(agent.model),
                    description: String(agent.description),
                    prompt: String(agent.prompt),
                    tools_list: agent.tools_list ?? []
                }}
                isEdit={true}
            />
        </div>
    );
}