# Story Books

A blog you can write from a computer or phone. Built with Next.js, Neon and Vercel.

- `/` is the public blog.
- `/admin` is the private writing area: drafts, publishing, images and backup download.
- Change the blog's name and description in `src/site.ts`.

## Run it locally

Needs Node 24 and Docker.

```sh
cp .env.example .env.local
docker compose up -d
npm install
npm run migrate
npm run dev
```

Open http://localhost:3000/login and use the owner email and password from `.env.local`.

## Put it online

1. In Vercel, import this GitHub repository. The first deployment fails until the next steps are done.
2. In the Vercel project, add a Neon database from the Marketplace.
   - Choose the Singapore region. It supports image storage and matches the region in `vercel.json`.
   - Keep password credentials. Do not choose OIDC tokens.
   - Turn on database branches for Preview, so previews never touch live posts.
3. With the [Neon CLI](https://neon.com/docs/cli), link this folder to the project and run `neon buckets create blog`.
4. Follow [Add Object Storage variables](https://neon.com/docs/guides/vercel-manual#add-object-storage-variables) to add the four `AWS_*` variables.
5. Add these variables in Vercel for Production and Preview:

   | Name | Value |
   | --- | --- |
   | `STORAGE_BUCKET` | `blog` |
   | `OWNER_EMAIL` | Your sign-in email |
   | `OWNER_PASSWORD` | At least 12 characters |
   | `BETTER_AUTH_SECRET` | Output of `openssl rand -base64 32` |
   | `CRON_SECRET` | Output of `openssl rand -hex 32` |

   With a custom domain, also set `BETTER_AUTH_URL` to `https://your-domain` for Production only.
6. Redeploy.

After that, each push to `main` updates the live site, and each pull request gets a preview. To undo a bad release, use Instant Rollback in Vercel.

**Forgotten password:** change `OWNER_PASSWORD` in Vercel and redeploy. This also signs out every device.

## Write from a phone

Open `/admin` on the live site and sign in.

- **Android (Chrome):** menu, then Add to Home screen.
- **iPhone (Safari):** Share, then Add to Home Screen.

## Backups

Every Sunday all posts are saved to `backups/` in the storage bucket. That copy is still inside Neon, so also use "Download a backup of all posts" in `/admin` now and then. Backups contain text and image links, not image files.
