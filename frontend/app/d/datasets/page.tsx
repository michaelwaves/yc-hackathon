import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { DatasetsTable } from "@/components/tables/DatasetsTable";
import { getAllDatasets } from "@/lib/actions/datasets";

export default async function DatasetsPage() {
    const datasets = await getAllDatasets();

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Datasets</h1>
                    <p className="text-gray-600 mt-2">
                        Manage your evaluation datasets from Hugging Face or uploaded files
                    </p>
                </div>
                <Link href="/d/datasets/new">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        New Dataset
                    </Button>
                </Link>
            </div>

            <DatasetsTable data={datasets} />
        </div>
    );
}