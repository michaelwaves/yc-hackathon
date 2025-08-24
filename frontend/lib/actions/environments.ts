"use server";

import { db } from "@/lib/database";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { Environments } from "kysely-codegen";

export async function getAllEnvironments(): Promise<Environments[]> {
    const userId = await requireAuth();

    const result = await db.any(`
        SELECT id, name, description, docker_id, dockerfile, scorers_list, created_at, created_by 
        FROM environments 
        WHERE created_by = $1
        ORDER BY created_at DESC
    `, [userId]);
    return result;
}

export async function getEnvironmentById(id: number): Promise<Environments | null> {
    const userId = await requireAuth();

    const result = await db.oneOrNone(`
        SELECT id, name, description, docker_id, dockerfile, scorers_list, created_at, created_by 
        FROM environments 
        WHERE id = $1 AND created_by = $2
    `, [id, userId]);
    return result;
}

export async function createEnvironment(formData: FormData): Promise<Environments> {
    const userId = await requireAuth();
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const docker_id = formData.get('docker_id') as string || null;
    const scorers_list = JSON.parse(formData.get('scorers_list') as string);
    const dockerfileFile = formData.get('dockerfile') as File;

    let dockerfileContent = null;

    if (dockerfileFile && dockerfileFile.size > 0) {
        dockerfileContent = await dockerfileFile.text();
    }

    const result = await db.one(`
        INSERT INTO environments (name, description, docker_id, dockerfile, scorers_list, created_by) 
        VALUES ($1, $2, $3, $4, $5, $6) 
        RETURNING id, name, description, docker_id, dockerfile, scorers_list, created_at, created_by
    `, [name, description, docker_id, dockerfileContent, scorers_list, userId]);

    revalidatePath('/environments');
    return result;
}

export async function updateEnvironment(formData: FormData): Promise<Environments> {
    const userId = await requireAuth();
    const id = parseInt(formData.get('id') as string);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const docker_id = formData.get('docker_id') as string || null;
    const scorers_list = JSON.parse(formData.get('scorers_list') as string);
    const dockerfileFile = formData.get('dockerfile') as File;

    let dockerfileContent = null;

    if (dockerfileFile && dockerfileFile.size > 0) {
        dockerfileContent = await dockerfileFile.text();
    }

    const result = await db.one(`
        UPDATE environments 
        SET name = $2, description = $3, docker_id = $4, dockerfile = COALESCE($5, dockerfile), scorers_list = $6
        WHERE id = $1 AND created_by = $7
        RETURNING id, name, description, docker_id, dockerfile, scorers_list, created_at, created_by
    `, [id, name, description, docker_id, dockerfileContent, scorers_list, userId]);

    revalidatePath('/environments');
    return result;
}

export async function deleteEnvironment(id: number): Promise<void> {
    const userId = await requireAuth();

    await db.none('DELETE FROM environments WHERE id = $1 AND created_by = $2', [id, userId]);
    revalidatePath('/environments');
}