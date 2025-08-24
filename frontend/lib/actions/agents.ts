"use server";

import { db } from "@/lib/database";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { Agents } from "kysely-codegen";

export async function getAllAgents(): Promise<Agents[]> {
    const userId = await requireAuth();

    const result = await db.any(`
        SELECT id, name, model, prompt, description, tools_list, created_at, created_by 
        FROM agents 
        WHERE created_by = $1
        ORDER BY created_at DESC
    `, [userId]);
    return result;
}

export async function getAgentById(id: number): Promise<Agents | null> {
    const userId = await requireAuth();

    const result = await db.oneOrNone(`
        SELECT id, name, model, prompt, description, tools_list, created_at, created_by 
        FROM agents 
        WHERE id = $1 AND created_by = $2
    `, [id, userId]);
    return result;
}

export async function createAgent(data: Agents): Promise<Agents> {
    const userId = await requireAuth();
    const { name, model, prompt, description, tools_list } = data;

    const result = await db.one(`
        INSERT INTO agents (name, model, prompt, description, tools_list, created_by) 
        VALUES ($1, $2, $3, $4, $5, $6) 
        RETURNING id, name, model, prompt, description, tools_list, created_at, created_by
    `, [name, model, prompt, description, tools_list, userId]);

    revalidatePath('/agents');
    return result;
}

export async function updateAgent(id: number, data: Agents): Promise<Agents> {
    const userId = await requireAuth();
    const { name, model, prompt, description, tools_list } = data;

    const result = await db.one(`
        UPDATE agents 
        SET name = $2, model = $3, prompt = $4, description = $5, tools_list = $6
        WHERE id = $1 AND created_by = $7
        RETURNING id, name, model, prompt, description, tools_list, created_at, created_by
    `, [id, name, model, prompt, description, tools_list, userId]);

    revalidatePath('/agents');
    return result;
}

export async function deleteAgent(id: number): Promise<void> {
    const userId = await requireAuth();

    await db.none('DELETE FROM agents WHERE id = $1 AND created_by = $2', [id, userId]);
    revalidatePath('/agents');
}