"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, ExternalLink, Trash2, Eye, FileText } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteJob, JobWithDetails } from "@/lib/actions/jobs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react"

interface JobsTableProps {
    data: JobWithDetails[];
    VIEW_URL: string;
    USER_ID: string;
}


const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
        case 'completed':
            return 'bg-green-100 text-green-800 border-green-200';
        case 'running':
            return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'failed':
            return 'bg-red-100 text-red-800 border-red-200';
        case 'scheduled':
            return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        default:
            return 'bg-gray-100 text-gray-800 border-gray-200';
    }
};

export function JobsTable({ data, VIEW_URL, USER_ID }: JobsTableProps) {
    const router = useRouter();

    const handleDelete = async (id: number) => {
        if (confirm("Are you sure you want to delete this job?")) {
            try {
                await deleteJob(id);
                toast.success("Job deleted successfully");
                router.refresh();
            } catch (error) {
                toast.error("Failed to delete job");
            }
        }
    };

    const launchViewServer = async (logId: string) => {
        const url = `${VIEW_URL}/view/${logId}/${USER_ID}`
        window.open(url, "_blank");
    }

    const columns: ColumnDef<JobWithDetails>[] = [
        {
            id: "view",
            header: "View",
            cell: ({ row }) => (
                <span
                    onClick={() => launchViewServer(String(row.original.id))}
                >
                    <Eye className="w-6 h-6 hover:cursor-pointer hover:text-blue-500 transition-colors" />
                </span>
            ),
        },
        {
            accessorKey: "id",
            header: "ID",
            cell: ({ row }) => {
                return <span className="font-mono text-sm">#{row.getValue("id")}</span>;
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                return (
                    <Badge className={getStatusColor(status)}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Badge>
                );
            },
        },
        {
            accessorKey: "agent_name",
            header: "Agent",
            cell: ({ row }) => {
                const job = row.original;
                const model = job.agent.model || "";
                const provider = model.split("/")[0];
                const modelName = model.split("/")[1];

                return (
                    <div className="space-y-1">
                        <div className="font-medium text-sm">
                            {job.agent.name || "Unknown Agent"}
                        </div>
                        {model && (
                            <div className="flex items-center gap-1">
                                <Badge variant="secondary" className="text-xs">{provider}</Badge>
                                <span className="text-xs text-muted-foreground">{modelName}</span>
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: "dataset_name",
            header: "Dataset",
            cell: ({ row }) => {
                const job = row.original;
                return (
                    <div className="space-y-1">
                        <div className="font-medium text-sm">
                            {job.dataset.name || "Unknown Dataset"}
                        </div>
                        {job.dataset.hf_id && (
                            <Badge variant="outline" className="text-xs">HF</Badge>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: "environment_name",
            header: "Environment",
            cell: ({ row }) => {
                const job = row.original;
                return (
                    <div className="space-y-1">
                        <div className="font-medium text-sm">
                            {job.environment.name || "Unknown Environment"}
                        </div>
                        {job.environment.docker_id && (
                            <div className="text-xs text-muted-foreground font-mono truncate max-w-24">
                                {job.environment.docker_id}
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: "created_at",
            header: "Created",
            cell: ({ row }) => {
                const date = new Date(row.getValue("created_at"));
                return (
                    <div className="space-y-1">
                        <div className="text-sm">{date.toLocaleDateString()}</div>
                        <div className="text-xs text-muted-foreground">
                            {date.toLocaleTimeString()}
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: "completed_at",
            header: "Duration",
            cell: ({ row }) => {
                const createdAt = new Date(row.getValue("created_at"));
                const completedAt = row.getValue("completed_at") as string | null;

                if (!completedAt) return <span className="text-muted-foreground">Running...</span>;

                const completed = new Date(completedAt);
                const durationMs = completed.getTime() - createdAt.getTime();
                const durationMinutes = Math.round(durationMs / 60000);

                return <span className="text-sm">{durationMinutes}m</span>;
            },
        },
        {
            id: "logs",
            header: "Logs",
            cell: ({ row }) => {
                const job = row.original;
                const hasLogs = job.log_path && (job.status === 'completed' || job.status === 'failed');

                if (!hasLogs) {
                    return <span className="text-muted-foreground text-sm">No logs</span>;
                }

                return (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => launchViewServer(String(job.id))}
                        className="h-8 px-2"
                    >
                        <FileText className="h-4 w-4 mr-1" />
                        View
                    </Button>
                );
            },
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const job = row.original;

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                                onClick={() => router.push(`/d/jobs/${job.id}`)}
                            >
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                            </DropdownMenuItem>
                            {job.log_path && (
                                <DropdownMenuItem
                                    onClick={() => launchViewServer(String(job.id))}
                                >
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Open Logs
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                                onClick={() => handleDelete(Number(job.id))}
                                className="text-destructive"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return <DataTable columns={columns} data={data} />;
}