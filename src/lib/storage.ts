import { GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const client = new S3Client({ forcePathStyle: true });
const Bucket = process.env.STORAGE_BUCKET;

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
