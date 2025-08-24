"use client"
// lib/dockerHub.ts
export async function dockerTagExists(imageTag: string): Promise<boolean> {
    try {
        console.log(imageTag)
        let namespace = "_";
        let repo = "";
        let tag = "latest";

        // Split tag part
        const tagSplit = imageTag.split(":");
        if (tagSplit.length === 2) {
            [imageTag, tag] = tagSplit;
        } else if (tagSplit.length > 2) {
            return false; // invalid format
        }

        // Split namespace/repo
        const parts = imageTag.split("/");
        if (parts.length === 2) {
            [namespace, repo] = parts;
        } else if (parts.length === 1) {
            repo = parts[0];
        } else {
            return false; // invalid format
        }
        const url = `https://hub.docker.com/r/${namespace}/${repo}`
        console.log(url)

        const res = await fetch(
            url
        );

        return res.status === 200;
    } catch (err) {
        console.error("Docker tag check failed", err);
        return false;
    }
}