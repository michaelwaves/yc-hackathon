"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { deleteEnvironment } from "@/lib/actions/environments";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Environments } from "kysely-codegen";

interface EnvironmentsTableProps {
    data: Environments[];
}

export function EnvironmentsTable({ data }: EnvironmentsTableProps) {
    const router = useRouter();

    const handleDelete = async (id: number) => {
        if (confirm("Are you sure you want to delete this environment?")) {
            try {
                await deleteEnvironment(id);
                toast.success("Environment deleted successfully");
                router.refresh();
            } catch (error) {
                toast.error("Failed to delete environment");
            }
        }
    };

    const columns: ColumnDef<Environments>[] = [
        {
            accessorKey: "name",
            header: "Name",
        },
        {
            accessorKey: "description",
            header: "Description",
            cell: ({ row }) => {
                const description = row.getValue("description") as string;
                return (
                    <div className="max-w-xs truncate" title={description}>
                        {description}
                    </div>
                );
            },
        },
        {
            accessorKey: "docker_id",
            header: "Docker Config",
            cell: ({ row }) => {
                const docker_id = row.getValue("docker_id") as string;
                const dockerfile = row.original.dockerfile;

                if (docker_id) {
                    return (
                        <div className="space-y-1">
                            <Badge variant="secondary">Image</Badge>
                            <div className="text-sm text-muted-foreground font-mono">
                                {docker_id}
                            </div>
                        </div>
                    );
                } else if (dockerfile) {
                    return <Badge variant="outline">Custom Dockerfile</Badge>;
                } else {
                    return <Badge variant="destructive">No Config</Badge>;
                }
            },
        },
        {
            accessorKey: "scorers_list",
            header: "Scorers",
            cell: ({ row }) => {
                const scorers = row.getValue("scorers_list") as string[];
                if (!scorers || scorers.length === 0) {
                    return <span className="text-muted-foreground">None</span>;
                }
                return (
                    <div className="flex flex-wrap gap-1">
                        {scorers.slice(0, 2).map((scorer) => (
                            <Badge key={scorer} variant="outline">
                                {scorer}
                            </Badge>
                        ))}
                        {scorers.length > 2 && (
                            <Badge variant="outline">+{scorers.length - 2} more</Badge>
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
                return date.toLocaleDateString();
            },
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const environment = row.original;

                return (
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/d/environments/${environment.id}/edit`)}
                        >
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(Number(environment.id))}
                            className="text-destructive hover:text-destructive"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                );
            },
        },
    ];

    return <DataTable columns={columns} data={data} />;
}