"use client";

import {
    Popover,
    PopoverTrigger,
    PopoverContent,
} from "@/components/ui/popover";
import {
    Command,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
} from "@/components/ui/command";
import { useForm, SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Loader, Check, ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";
import { createJob } from "@/lib/actions/jobs";
import { useRouter } from "next/navigation";
import { Agents, Datasets, Environments } from "kysely-codegen";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { runEvaluation } from "@/lib/actions/eval";

type JobFormData = {
    agent_id: number;
    environment_id: number;
    dataset_id: number;
};

interface JobFormProps {
    agents: Agents[];
    datasets: Datasets[];
    environments: Environments[];
}

export default function JobForm({ agents, datasets, environments }: JobFormProps) {
    const router = useRouter();
    const form = useForm<JobFormData>();
    const [selectedAgent, setSelectedAgent] = useState<Agents | null>(null);
    const [selectedDataset, setSelectedDataset] = useState<Datasets | null>(null);
    const [selectedEnvironment, setSelectedEnvironment] = useState<Environments | null>(null);

    const onSubmit: SubmitHandler<JobFormData> = async (data) => {
        const { agent_id, environment_id, dataset_id } = data;

        if (!agent_id || !environment_id || !dataset_id) {
            toast.error("Please select an agent, dataset, and environment");
            return;
        }

        try {
            await runEvaluation({
                agent_id,
                environment_id,
                dataset_id
            });
            toast.success("Evaluation job created successfully!");
            router.push('/d/jobs');
        } catch (e) {
            console.error(e);
            toast.error("Error creating evaluation job!");
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Evaluation Job</h1>
                <p className="text-gray-600">
                    Select an agent, dataset, and environment to run an evaluation
                </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Agent Selection */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Agent</label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between"
                            >
                                {selectedAgent ? (
                                    <div className="flex items-center gap-2">
                                        <span>{selectedAgent.name}</span>
                                        <span className="text-xs text-muted-foreground">
                                            ({selectedAgent.model})
                                        </span>
                                    </div>
                                ) : (
                                    "Select agent..."
                                )}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                            <Command>
                                <CommandInput placeholder="Search agents..." />
                                <CommandList>
                                    <CommandEmpty>No agents found.</CommandEmpty>
                                    <CommandGroup>
                                        {agents.map((agent) => (
                                            <CommandItem
                                                key={Number(agent.id)}
                                                onSelect={() => {
                                                    setSelectedAgent(agent);
                                                    form.setValue("agent_id", Number(agent.id));
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        selectedAgent?.id === agent.id ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{agent.name}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {agent.model} • {agent.description}
                                                    </span>
                                                </div>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Dataset Selection */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Dataset</label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between"
                            >
                                {selectedDataset ? (
                                    <div className="flex items-center gap-2">
                                        <span>{selectedDataset.name}</span>
                                        {selectedDataset.hf_id && (
                                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                                HF
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    "Select dataset..."
                                )}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                            <Command>
                                <CommandInput placeholder="Search datasets..." />
                                <CommandList>
                                    <CommandEmpty>No datasets found.</CommandEmpty>
                                    <CommandGroup>
                                        {datasets.map((dataset) => (
                                            <CommandItem
                                                key={Number(dataset.id)}
                                                onSelect={() => {
                                                    setSelectedDataset(dataset);
                                                    form.setValue("dataset_id", Number(dataset.id));
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        selectedDataset?.id === dataset.id ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{dataset.name}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {dataset.hf_id ? `HF: ${dataset.hf_id}` : 'Uploaded file'} • {dataset.description}
                                                    </span>
                                                </div>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Environment Selection */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Environment</label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between"
                            >
                                {selectedEnvironment ? (
                                    <div className="flex items-center gap-2">
                                        <span>{selectedEnvironment.name}</span>
                                        {selectedEnvironment.docker_id && (
                                            <span className="text-xs font-mono text-muted-foreground">
                                                {selectedEnvironment.docker_id}
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    "Select environment..."
                                )}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                            <Command>
                                <CommandInput placeholder="Search environments..." />
                                <CommandList>
                                    <CommandEmpty>No environments found.</CommandEmpty>
                                    <CommandGroup>
                                        {environments.map((environment) => (
                                            <CommandItem
                                                key={Number(environment.id)}
                                                onSelect={() => {
                                                    setSelectedEnvironment(environment);
                                                    form.setValue("environment_id", Number(environment.id));
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        selectedEnvironment?.id === environment.id ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{environment.name}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {environment.docker_id ? `Docker: ${environment.docker_id}` : 'Custom Dockerfile'} • {environment.description}
                                                    </span>
                                                </div>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Submit Button */}
                <Button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                    className="w-full flex items-center justify-center gap-2"
                >
                    {form.formState.isSubmitting && (
                        <Loader className="h-4 w-4 animate-spin" />
                    )}
                    Create Evaluation Job
                </Button>
            </form>
        </div>
    );
}