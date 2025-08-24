"use client";

import { Input } from "@/components/ui/input";
import { useForm, SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { createDataset, updateDataset } from "@/lib/actions/datasets";
import { useRouter } from "next/navigation";
import { Datasets } from "kysely-codegen";


interface DatasetFormProps {
    initialData?: {
        id?: number;
        name: string;
        description: string;
        hf_id?: string;
        epochs?: string;
    };
    isEdit?: boolean;
}

function DatasetForm({ initialData, isEdit = false }: DatasetFormProps) {
    const router = useRouter();
    const form = useForm<Datasets>({
        defaultValues: initialData ? {
            name: initialData.name,
            description: initialData.description,
            hf_id: initialData.hf_id || "",
            epochs: Number(initialData.epochs) || 1,
        } : {
            name: "",
            description: "",
            hf_id: "",
            epochs: 1,
        }
    });

    const onSubmit: SubmitHandler<Datasets> = async (data) => {
        const { name, description, hf_id, epochs } = data;
        console.log(data)
        //toast(JSON.stringify(data))
        if (!hf_id) {
            toast.error("Please provide a Hugging Face dataset ID");
            return;
        }

        try {
            const formData = new FormData();
            formData.append('name', name ?? '');
            formData.append('description', description ?? "");

            if (hf_id) {
                formData.append('hf_id', hf_id);
            }

            if (epochs) {
                formData.append('epochs', epochs.toString());
            }

            if (isEdit && initialData?.id) {
                formData.append('id', initialData.id.toString());
                await updateDataset(formData);
                toast.success("Dataset updated successfully!");
            } else {
                await createDataset(formData);
                toast.success("Dataset created successfully!");
            }

            router.push('/d/datasets');
        } catch (e) {
            console.error(e);
            toast.error(`Error ${isEdit ? 'updating' : 'creating'} dataset!`);
        }
    };

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 p-6 max-w-2xl mx-auto rounded-2xl shadow-md"
        >
            <h1 className="text-2xl font-semibold text-blue-500">
                {isEdit ? 'Edit Dataset' : 'Create Dataset'}
            </h1>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <Input
                    placeholder="Dataset name"
                    {...form.register("name", { required: true })}
                    className="bg-white"
                />
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <Textarea
                    placeholder="Dataset description"
                    {...form.register("description", { required: true })}
                    className="bg-white"
                />
            </div>

            <div className="space-y-4">
                <h2 className="text-lg font-medium text-gray-700">Dataset Source</h2>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                        Hugging Face Dataset ID
                        (must have columns "input" and "target") &nbsp;
                        <a href="https://huggingface.co/datasets/michaelwaves/mmlu-abstract_algebra-inspect"
                            target="_blank"
                            className="underline text-gray-500"
                        >Example</a>
                    </label>

                    <Input
                        placeholder="e.g., squad, imdb, glue/sst2"
                        {...form.register("hf_id")}
                        className="bg-white"
                    />
                </div>

                {/* <div className="text-center text-gray-500">OR</div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                        Upload Dataset File (Optional)
                    </label>
                    <p className="text-sm text-gray-500">
                        Accepted formats: JSON, JSONL, CSV
                    </p>
                    <Input
                        type="file"
                        accept=".json,.jsonl,.csv"
                        {...form.register("dataset")}
                        className="bg-white"
                    />
                </div> */}
            </div>

            <div className="space-y-4">
                <h2 className="text-lg font-medium text-gray-700">Settings</h2>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                        Epochs (number of times to run each sample)
                    </label>
                    <Input
                        placeholder="1,10,100"
                        {...form.register("epochs")}
                        className="bg-white"
                        type="number"
                    />
                </div>
            </div>

            <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full flex items-center justify-center gap-2"
            >
                {form.formState.isSubmitting && (
                    <Loader className="h-4 w-4 animate-spin" />
                )}
                {isEdit ? 'Update Dataset' : 'Create Dataset'}
            </Button>
        </form>
    );
}

export default DatasetForm;