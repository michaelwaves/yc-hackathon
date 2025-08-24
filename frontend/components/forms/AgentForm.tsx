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
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multiselect";
import { useForm, SubmitHandler } from "react-hook-form";
import Image from "next/image";
import openaiLogo from "@/public/openai.png";
import anthropicLogo from "@/public/anthropic.png";
import vllmLogo from "@/public/vllm.png"
import fireworksLogo from "@/public/fireworks.png"
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createAgent, updateAgent } from "@/lib/actions/agents";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Agents } from "kysely-codegen";


interface AgentFormProps {
    initialData?: {
        id?: number;
        name: string;
        model: string;
        description: string;
        prompt: string;
        tools_list: string[];
    };
    isEdit?: boolean;
}

const models = [
    "openai/gpt-5-2025-08-07",
    "openai/gpt-5-mini-2025-08-07",
    "openai/gpt-5-nano-2025-08-07",
    "openai/gpt-4o-mini",
    "openai/gpt-3.5-turbo",
    "anthropic/claude-sonnet-4-20250514",
    "anthropic/claude-3-7-sonnet-latest",
    "anthropic/claude-3-5-haiku-20241022",
    "fireworks/accounts/fireworks/models/gpt-oss-120b",
    "fireworks/accounts/fireworks/models/gpt-oss-20b",
    "fireworks/accounts/fireworks/models/Llama-3.3-70B-Instruct",
    "fireworks/accounts/fireworks/models/Qwen3-235B-A22B",
    "fireworks/accounts/fireworks/models/Kimi-K2-Instruct",
    "fireworks/accounts/fireworks/models/DeepSeek-R1"
];

const tools = ["bash_session", "python", "text_editor", "send_email", "yahoo_finance"];

function AgentForm({ initialData, isEdit = false }: AgentFormProps) {
    const router = useRouter();
    const form = useForm<Agents>({
        defaultValues: initialData ? {
            name: initialData.name,
            model: initialData.model,
            description: initialData.description,
            prompt: initialData.prompt,
            tools_list: initialData.tools_list || [],
        } : {
            name: "",
            model: "",
            description: "",
            prompt: "",
            tools_list: [],
        }
    });

    const selectedTools = form.watch("tools_list");
    const selectedModel = form.watch("model");

    const getLogo = (model: string) => {
        if (model.startsWith("openai")) return openaiLogo;
        if (model.startsWith("anthropic")) return anthropicLogo;
        if (model.startsWith("vllm")) return vllmLogo;
        if (model.startsWith("fireworks")) return fireworksLogo;
        return "logo";
    };

    const onSubmit: SubmitHandler<Agents> = async (data) => {
        const { name, model, prompt, description, tools_list } = data;

        try {
            if (isEdit && initialData?.id) {
                await updateAgent(initialData.id, {
                    name,
                    model,
                    prompt,
                    description,
                    tools_list
                } as Agents);
                toast.success("Agent updated successfully!");
            } else {
                await createAgent({
                    name,
                    model,
                    prompt,
                    description,
                    tools_list
                } as Agents);
                toast.success("Agent created successfully!");
            }

            router.push('/d/agents');
        } catch (e) {
            console.error(e);
            toast.error(`Error ${isEdit ? 'updating' : 'creating'} agent!`);
        }
    };

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 p-6 max-w-2xl mx-auto rounded-2xl shadow-md"
        >
            <h1 className="text-2xl font-semibold text-blue-500">
                {isEdit ? 'Edit Agent' : 'Create Agent'}
            </h1>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <Input
                    placeholder="Agent name"
                    {...form.register("name", { required: true })}
                    className="bg-white"
                />
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Model</label>
                <Popover>
                    <PopoverTrigger className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white hover:border-blue-500 transition text-left">
                        {selectedModel || "Select a model"}
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                        <Command>
                            <CommandInput placeholder="Search model..." />
                            <CommandList>
                                <CommandEmpty>No results found.</CommandEmpty>
                                <CommandGroup heading="Models">
                                    {models.map((model) => (
                                        <CommandItem
                                            key={model}
                                            onSelect={() => form.setValue("model", model)}
                                            className="flex items-center gap-2"
                                        >
                                            {getLogo(model) && (
                                                <Image
                                                    src={getLogo(model)}
                                                    alt="model logo"
                                                    width={18}
                                                    height={18}
                                                    className="inline-block"
                                                />
                                            )}
                                            {model}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
                {selectedModel && (
                    <div className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                        {getLogo(selectedModel) && (
                            <Image
                                src={getLogo(selectedModel)}
                                alt="selected logo"
                                width={20}
                                height={20}
                            />
                        )}
                        Selected: {selectedModel}
                    </div>
                )}
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">System Prompt</label>
                <Textarea
                    placeholder="Agent prompt"
                    {...form.register("prompt", { required: true })}
                    className="bg-white"
                />
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <Textarea
                    placeholder="Agent description"
                    {...form.register("description", { required: true })}
                    className="bg-white"
                />
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Tool List</label>
                <MultiSelect
                    options={tools}
                    selected={selectedTools ?? []}
                    onChange={(value) => form.setValue("tools_list", value)}
                    placeholder="Select tools"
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
                {isEdit ? 'Update Agent' : 'Create Agent'}
            </Button>
        </form>
    );
}

export default AgentForm;