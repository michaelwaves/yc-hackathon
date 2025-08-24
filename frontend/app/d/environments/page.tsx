import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { EnvironmentsTable } from "@/components/tables/EnvironmentsTable";
import { getAllEnvironments } from "@/lib/actions/environments";

export default async function EnvironmentsPage() {
    const environments = await getAllEnvironments();

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Environments</h1>
                    <p className="text-gray-600 mt-2">
                        Manage your Docker environments for agent evaluations
                    </p>
                </div>
                <Link href="/d/environments/new">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        New Environment
                    </Button>
                </Link>
            </div>

            <EnvironmentsTable data={environments} />
        </div>
    );
}