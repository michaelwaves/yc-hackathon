import DatasetForm from "@/components/forms/DatasetForm";
import { getDatasetById } from "@/lib/actions/datasets";
import { notFound } from "next/navigation";

interface Props {
    params: Promise<{
        id: string;
    }>;
}

export default async function EditDatasetPage({ params }: Props) {
    const { id } = await params;
    const dataset = await getDatasetById(parseInt(id));

    if (!dataset) {
        notFound();
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <DatasetForm
                initialData={{
                    id: Number(dataset.id),
                    name: String(dataset.name),
                    description: String(dataset.description),
                    hf_id: String(dataset.hf_id),
                    epochs: String(dataset.epochs)
                }}
                isEdit={true}
            />
        </div>
    );
}