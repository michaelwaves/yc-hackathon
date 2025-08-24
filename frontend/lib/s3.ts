import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

if (!process.env.AWS_ACCESS_KEY_ID) {
  throw Error("Must set AWS_ACCESS_KEY_ID env variable")
}

if (!process.env.AWS_SECRET_ACCESS_KEY) {
  throw Error("Must set AWS_SECRET_ACCESS_KEY env variable")
}
const s3Client = new S3Client({
  region: process.env.AWS_DEFAULT_REGION || "us-west-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = "alignarena-logs";

export async function generatePresignedUrl(
  userId: number,
  jobId: number,
  expireInMinutes: number = 60
): Promise<string> {
  const key = `log-bundles/${userId}/${jobId}/index.html`;

  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  try {
    const presignedUrl = await getSignedUrl(s3Client, command, {
      expiresIn: expireInMinutes * 60, // Convert minutes to seconds
    });

    return presignedUrl;
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    throw new Error("Failed to generate presigned URL");
  }
}
