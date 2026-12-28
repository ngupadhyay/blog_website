import { GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Netlify reserves the standard AWS_* names, so these are passed explicitly.
const client = new S3Client({
  forcePathStyle: true,
  endpoint: process.env.STORAGE_ENDPOINT_URL_S3,
  region: process.env.STORAGE_REGION,
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY ?? "",
  },
});
const Bucket = "blog";

export async function putObject(Key: string, Body: Uint8Array | string, ContentType: string) {
  await client.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
}

export async function getObject(Key: string) {
  try {
    const object = await client.send(new GetObjectCommand({ Bucket, Key }));
    return object.Body ? { body: object.Body.transformToWebStream(), type: object.ContentType } : null;
  } catch (error) {
    if (error instanceof NoSuchKey) return null;
    throw error;
  }
}
