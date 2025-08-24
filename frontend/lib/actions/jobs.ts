"use server";

import { db } from "@/lib/database";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { generatePresignedUrl } from "@/lib/s3";
import { Jobs } from "kysely-codegen";
import { getAgentById } from "./agents";
import { getDatasetById } from "./datasets";
import { getEnvironmentById } from "./environments";

export interface JobWithDetails extends Jobs {
    agent?: any;
    dataset?: any;
    environment?: any;
}

export async function getAllJobs(): Promise<JobWithDetails[]> {
    const userId = await requireAuth();

    const jobs = await db.any(`
        SELECT id, status, agent_id, environment_id, dataset_id,
               created_at, completed_at, log_path, created_by
        FROM jobs 
        WHERE created_by = $1
        ORDER BY created_at DESC
    `, [userId]);

    const jobsWithDetails = await Promise.all(
        jobs.map(async (job: Jobs) => {
            const [agent, dataset, environment] = await Promise.all([
                getAgentById(Number(job.agent_id)),
                getDatasetById(Number(job.dataset_id)),
                getEnvironmentById(Number(job.environment_id))
            ]);

            let log_url: string | undefined;

            if (job.log_path && (job.status === 'completed' || job.status === 'failed')) {
                try {

                    log_url = await generatePresignedUrl(Number(userId), Number(job.id));
                } catch (error) {
                    console.error(`Failed to generate presigned URL for job ${job.id}:`, error);
                }
            }

            return {
                ...job,
                agent,
                dataset,
                environment,
                log_path: log_url ?? ""
            };
        })
    );

    return jobsWithDetails;
}

export async function getJobById(id: number): Promise<JobWithDetails | null> {
    const userId = await requireAuth();

    const job = await db.oneOrNone(`
        SELECT id, status, agent_id, environment_id, dataset_id,
               created_at, completed_at, log_path, created_by
        FROM jobs 
        WHERE id = $1 AND created_by = $2
    `, [id, userId]);

    if (!job) return null;

    const [agent, dataset, environment] = await Promise.all([
        getAgentById(Number(job.agent_id)),
        getDatasetById(Number(job.dataset_id)),
        getEnvironmentById(Number(job.environment_id))
    ]);

    let log_url: string | undefined;

    if (job.log_path && (job.status === 'completed' || job.status === 'failed')) {
        try {

            log_url = await generatePresignedUrl(Number(userId), Number(job.id));

        } catch (error) {
            console.error(`Failed to generate presigned URL for job ${id}:`, error);
        }
    }

    return {
        ...job,
        agent,
        dataset,
        environment,
        log_path: log_url
    };
}

export async function createJob(data: {
    agent_id: number;
    environment_id: number;
    dataset_id: number;
}): Promise<Jobs> {
    const userId = await requireAuth();
    const { agent_id, environment_id, dataset_id } = data;

    // Verify that the user owns the agent, environment, and dataset
    const [agent, environment, dataset] = await Promise.all([
        getAgentById(agent_id),
        getEnvironmentById(environment_id),
        getDatasetById(dataset_id)
    ]);

    if (!agent || !environment || !dataset) {
        throw new Error('Invalid agent, environment, or dataset selection');
    }

    const result = await db.one(`
        INSERT INTO jobs (status, agent_id, environment_id, dataset_id, created_by) 
        VALUES ('scheduled', $1, $2, $3, $4) 
        RETURNING id, status, agent_id, environment_id, dataset_id, 
                  created_at, completed_at, log_path, created_by
    `, [agent_id, environment_id, dataset_id, userId]);

    revalidatePath('/d/jobs');
    return result;
}


export async function deleteJob(id: number): Promise<void> {
    const userId = await requireAuth();

    await db.none('DELETE FROM jobs WHERE id = $1 AND created_by = $2', [id, userId]);
    revalidatePath('/d/jobs');
}

export async function getJobLogUrl(jobId: number): Promise<string | null> {
    const userId = await requireAuth();

    const job = await db.oneOrNone(`
        SELECT status, log_path FROM jobs 
        WHERE id = $1 AND created_by = $2
    `, [jobId, userId]);

    if (!job || !job.log_path || (job.status !== 'completed' && job.status !== 'failed')) {
        return null;
    }

    try {

        return await generatePresignedUrl(Number(userId), Number(jobId));

    } catch (error) {
        console.error(`Failed to generate presigned URL for job ${jobId}:`, error);
        return null;
    }
}