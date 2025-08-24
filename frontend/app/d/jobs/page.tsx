import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { JobsTable } from "@/components/tables/JobsTable";
import { getAllJobs } from "@/lib/actions/jobs";
import { auth } from "@/auth";

export default async function JobsPage() {
    const jobs = await getAllJobs();
    const session = await auth()
    const USER_ID = session?.user?.id ?? "1"
    const VIEW_URL = process.env.VIEW_URL
    if (!VIEW_URL) { throw Error("Must set env var VIEW_URL") }
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Jobs</h1>
                    <p className="text-gray-600 mt-2">
                        Monitor your evaluation jobs and access their logs
                    </p>
                </div>
                <Link href="/d/jobs/new">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        New Eval Job
                    </Button>
                </Link>
            </div>

            <JobsTable data={jobs} VIEW_URL={VIEW_URL} USER_ID={USER_ID} />
        </div>
    );
}