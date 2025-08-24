import EnvironmentForm from "@/components/forms/EnvironmentForm";
import { getEnvironmentById } from "@/lib/actions/environments";
import { notFound } from "next/navigation";

interface Props {
    params: Promise<{
        id: string;
    }>;
}

export default async function EditEnvironmentPage({ params }: Props) {
    const { id } = await params;
    const environment = await getEnvironmentById(parseInt(id));

    if (!environment) {
        notFound();
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <EnvironmentForm
                initialData={{
                    id: Number(environment.id),
                    name: String(environment.name),
                    description: String(environment.description),
                    docker_id: String(environment.docker_id),
                    scorers_list: environment.scorers_list ?? []
                }}
                isEdit={true}
            />
        </div>
    );
}