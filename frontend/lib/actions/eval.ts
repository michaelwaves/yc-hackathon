"use server";

import { requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

const BACKEND_URL = process.env.EVAL_URL || "http://localhost:7573";

export async function runEvaluation(data: {
    agent_id: number;
    environment_id: number;
    dataset_id: number;
}
): Promise<any> {
    const userId = await requireAuth();

    const response = await fetch(`${BACKEND_URL}/schedule-eval`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            ...data, created_by: userId
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const d = await response.json();
    revalidatePath('/d/jobs');
    return d;
}
