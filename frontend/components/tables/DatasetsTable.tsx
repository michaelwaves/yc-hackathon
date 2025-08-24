"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Edit, Trash2, ExternalLink } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Datasets } from "kysely-codegen";
import { deleteDataset } from "@/lib/actions/datasets";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface DatasetsTableProps {
    data: Datasets[];
}

export function DatasetsTable({ data }: DatasetsTableProps) {
    const router = useRouter();

    const handleDelete = async (id: number) => {
        if (confirm("Are you sure you want to delete this dataset?")) {
            try {
                await deleteDataset(id);
                toast.success("Dataset deleted successfully");
                router.refresh();
            } catch (error) {
                toast.error("Failed to delete dataset");
            }
        }
    };

    const columns: ColumnDef<Datasets>[] = [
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
            accessorKey: "hf_id",
            header: "Source",
            cell: ({ row }) => {
                const hf_id = row.getValue("hf_id") as string;
                const dataset = row.original.dataset;

                if (hf_id) {
                    return (
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary">Hugging Face</Badge>
                            <a
                                href={`https://huggingface.co/datasets/${hf_id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800"
                            >
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        </div>
                    );
                } else if (dataset) {
                    return <Badge variant="outline">Uploaded File</Badge>;
                } else {
                    return <Badge variant="destructive">No Source</Badge>;
                }
            },
        },
        {
            accessorKey: "dataset",
            header: "Size",
            cell: ({ row }) => {
                const dataset = row.original.dataset;
                if (dataset && Array.isArray(dataset)) {
                    return `${dataset.length} items`;
                }
                return "Unknown";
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
                const dataset = row.original;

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
                                onClick={() => router.push(`/d/datasets/${dataset.id}/edit`)}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleDelete(Number(dataset.id))}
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