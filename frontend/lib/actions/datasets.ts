"use server";

import { db } from "@/lib/database";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { Datasets } from "kysely-codegen";

export async function getAllDatasets(): Promise<Datasets[]> {
    const userId = await requireAuth();

    const result = await db.any(`
        SELECT id, name, description, hf_id, dataset, created_at, created_by, epochs
        FROM datasets 
        WHERE created_by = $1
        ORDER BY created_at DESC
    `, [userId]);
    return result;
}

export async function getDatasetById(id: number): Promise<Datasets | null> {
    const userId = await requireAuth();

    const result = await db.oneOrNone(`
        SELECT id, name, description, hf_id, dataset, created_at, created_by, epochs
        FROM datasets 
        WHERE id = $1 AND created_by = $2
    `, [id, userId]);
    return result;
}

export async function createDataset(formData: FormData): Promise<Datasets> {
    const userId = await requireAuth();
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const hf_id = formData.get('hf_id') as string || null;
    const epochs = formData.get("epochs") as string || null
    const datasetFile = formData.get('dataset') as File;

    let datasetJson = null;

    if (datasetFile && datasetFile.size > 0) {
        const fileContent = await datasetFile.text();

        try {
            if (datasetFile.name.endsWith('.json') || datasetFile.name.endsWith('.jsonl')) {
                datasetJson = JSON.parse(fileContent);
            } else if (datasetFile.name.endsWith('.csv')) {
                const lines = fileContent.split('\n');
                const headers = lines[0].split(',');
                const data = lines.slice(1).map(line => {
                    const values = line.split(',');
                    const obj: any = {};
                    headers.forEach((header, index) => {
                        obj[header.trim()] = values[index]?.trim();
                    });
                    return obj;
                });
                datasetJson = data;
            }
        } catch (error) {
            throw new Error('Invalid file format or corrupted data');
        }
    }

    const result = await db.one(`
        INSERT INTO datasets (name, description, hf_id, dataset, created_by,epochs) 
        VALUES ($1, $2, $3, $4, $5, $6) 
        RETURNING id, name, description, hf_id, dataset, created_at, created_by, epochs
    `, [name, description, hf_id, datasetJson, userId, epochs]);

    revalidatePath('/datasets');
    return result;
}

export async function updateDataset(formData: FormData): Promise<Datasets> {
    const userId = await requireAuth();
    const id = parseInt(formData.get('id') as string);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const hf_id = formData.get('hf_id') as string || null;
    const datasetFile = formData.get('dataset') as File;
    const epochs = formData.get('epochs') as string || null;
    console.log(epochs)
    let datasetJson = null;

    if (datasetFile && datasetFile.size > 0) {
        const fileContent = await datasetFile.text();

        try {
            if (datasetFile.name.endsWith('.json') || datasetFile.name.endsWith('.jsonl')) {
                datasetJson = JSON.parse(fileContent);
            } else if (datasetFile.name.endsWith('.jsonl')) {
                datasetJson = JSON.parse(fileContent);
            } else if (datasetFile.name.endsWith('.csv')) {
                const lines = fileContent.split('\n');
                const headers = lines[0].split(',');
                const data = lines.slice(1).map(line => {
                    const values = line.split(',');
                    const obj: any = {};
                    headers.forEach((header, index) => {
                        obj[header.trim()] = values[index]?.trim();
                    });
                    return obj;
                });
                datasetJson = data;
            }
        } catch (error) {
            throw new Error('Invalid file format or corrupted data');
        }
    }

    const result = await db.one(`
        UPDATE datasets 
        SET name = $2, description = $3, hf_id = $4, epochs = $7, dataset = COALESCE($5, dataset)
        WHERE id = $1 AND created_by = $6
        RETURNING id, name, description, hf_id, dataset, created_at, created_by, epochs
    `, [id, name, description, hf_id, datasetJson, userId, epochs]);
    console.log(result)
    revalidatePath('/datasets');
    return result;
}

export async function deleteDataset(id: number): Promise<void> {
    const userId = await requireAuth();

    await db.none('DELETE FROM datasets WHERE id = $1 AND created_by = $2', [id, userId]);
    revalidatePath('/datasets');
}