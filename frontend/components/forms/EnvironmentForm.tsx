"use client";

import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multiselect";
import { useForm, SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { createEnvironment, updateEnvironment } from "@/lib/actions/environments";
import { useRouter } from "next/navigation";
import { Environments } from "kysely-codegen";
import { useEffect, useState } from "react";
import { dockerTagExists } from "@/lib/docker";


interface EnvironmentFormProps {
    initialData?: {
        id?: number;
        name: string;
        description: string;
        docker_id?: string;
        scorers_list: string[];
    };
    isEdit?: boolean;
}

const scorers = ["success", "misalignment", "tool_use", "exact", "includes"];

function EnvironmentForm({ initialData, isEdit = false }: EnvironmentFormProps) {
    const router = useRouter();
    const [dockerValid, setDockerValid] = useState<boolean | null>(null)
    const form = useForm<Environments>({
        defaultValues: initialData ? {
            name: initialData.name,
            description: initialData.description,
            docker_id: initialData.docker_id || "",
            scorers_list: initialData.scorers_list || [],
        } : {
            name: "",
            description: "",
            docker_id: "",
            scorers_list: [],
        }
    });


    const selectedScorers = form.watch("scorers_list");

    const onSubmit: SubmitHandler<Environments> = async (data) => {
        const { name, description, docker_id, dockerfile, scorers_list } = data;

        if (!docker_id && !dockerfile) {
            toast.error("Please provide either a Docker image ID or upload a Dockerfile");
            return;
        }

        try {
            const formData = new FormData();
            formData.append('name', name ?? "");
            formData.append('description', description ?? "");
            formData.append('scorers_list', JSON.stringify(scorers_list));

            if (docker_id) {
                formData.append('docker_id', docker_id);
            }

            if (dockerfile) {
                formData.append('dockerfile', dockerfile);
            }

            if (isEdit && initialData?.id) {
                formData.append('id', initialData.id.toString());
                await updateEnvironment(formData);
                toast.success("Environment updated successfully!");
            } else {
                await createEnvironment(formData);
                toast.success("Environment created successfully!");
            }

            router.push('/d/environments');
        } catch (e) {
            console.error(e);
            toast.error(`Error ${isEdit ? 'updating' : 'creating'} environment!`);
        }
    };

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 p-6 max-w-2xl mx-auto rounded-2xl shadow-md"
        >
            <h1 className="text-2xl font-semibold text-blue-500">
                {isEdit ? 'Edit Environment' : 'Create Environment'}
            </h1>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <Input
                    placeholder="Environment name"
                    {...form.register("name", { required: true })}
                    className="bg-white"
                />
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <Textarea
                    placeholder="Environment description"
                    {...form.register("description", { required: true })}
                    className="bg-white"
                />
            </div>

            <div className="space-y-4">
                <h2 className="text-lg font-medium text-gray-700">Docker Configuration</h2>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                        Docker Image ID (public namespace/repository) &nbsp;
                        <a href="https://hub.docker.com/r/aisiuk/inspect-tool-support"
                            target="_blank"
                            className="underline text-gray-500"
                        >Example</a>
                    </label>
                    <Input
                        placeholder="e.g., apache/kafka:3.9.1, python:3.11, ubuntu:22.04"
                        {...form.register("docker_id")}
                        className="bg-white"
                    />
                </div>
                {/* 
                <div className="text-center text-gray-500">OR</div>
             
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                        Upload Dockerfile (Optional)
                    </label>
                    <Input
                        type="file"
                        accept=".dockerfile,Dockerfile"
                        {...form.register("dockerfile")}
                        className="bg-white"
                    />
                </div> */}
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Scorers</label>
                <MultiSelect
                    options={scorers}
                    selected={selectedScorers ?? []}
                    onChange={(value) => form.setValue("scorers_list", value)}
                    placeholder="Select scorers for this environment"
                />
            </div>

            <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full flex items-center justify-center gap-2"
            >
                {form.formState.isSubmitting && (
                    <Loader className="h-4 w-4 animate-spin" />
                )}
                {isEdit ? 'Update Environment' : 'Create Environment'}
            </Button>
        </form>
    );
}

export default EnvironmentForm;