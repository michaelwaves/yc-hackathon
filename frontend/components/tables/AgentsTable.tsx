"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Edit, Trash2 } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Agents } from "kysely-codegen";
import { deleteAgent } from "@/lib/actions/agents";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface AgentsTableProps {
    data: Agents[];
}

export function AgentsTable({ data }: AgentsTableProps) {
    const router = useRouter();

    const handleDelete = async (id: number) => {
        if (confirm("Are you sure you want to delete this agent?")) {
            try {
                await deleteAgent(id);
                toast.success("Agent deleted successfully");
                router.refresh();
            } catch (error) {
                toast.error("Failed to delete agent");
            }
        }
    };

    const columns: ColumnDef<Agents>[] = [
        {
            accessorKey: "name",
            header: "Name",
        },
        {
            accessorKey: "model",
            header: "Model",
            cell: ({ row }) => {
                const model = row.getValue("model") as string;
                const provider = model.split("/")[0];
                const modelName = model.split("/")[1];

                return (
                    <div className="space-y-1">
                        <Badge variant="secondary">{provider}</Badge>
                        <div className="text-sm text-muted-foreground">{modelName}</div>
                    </div>
                );
            },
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
            accessorKey: "tools_list",
            header: "Tools",
            cell: ({ row }) => {
                const tools = row.getValue("tools_list") as string[];
                return (
                    <div className="flex flex-wrap gap-1">
                        {tools.slice(0, 2).map((tool) => (
                            <Badge key={tool} variant="outline">
                                {tool}
                            </Badge>
                        ))}
                        {tools.length > 2 && (
                            <Badge variant="outline">+{tools.length - 2} more</Badge>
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
                const agent = row.original;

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
                                onClick={() => router.push(`/d/agents/${agent.id}/edit`)}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleDelete(Number(agent.id))}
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