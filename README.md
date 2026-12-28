# Story Books

A blog you can write from a computer or phone. Built with Next.js, Neon and Netlify.

- `/` is the public blog.
- `/admin` is the private writing area: drafts, publishing, images and backup download.
- `/admin/settings` changes the blog's name, tagline, colours, bottom text and About page, without a deploy.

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

You need free accounts at [Neon](https://neon.com) (saves posts and photos) and [Netlify](https://www.netlify.com) (runs the website). Sign up to both with GitHub.

### 1. Neon

1. Create a project in the region **AWS US East (Ohio)**. Netlify's free plan runs the site there too.
2. Open **Object storage** and create a bucket named `blog`. Choose **Private**.
3. Click **Connect** and copy the connection string. It starts with `postgresql://`.
4. In **Connect**, open the **Storage** tab, choose **Parameters only**, reveal the credential and copy the four values.

### 2. Netlify

1. Add a new project, import it from GitHub and choose this repository. The build settings are already in `netlify.toml`.
2. Add these environment variables. If the first deploy runs before they are set, it fails; that is harmless.

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon connection string |
   | `STORAGE_ENDPOINT_URL_S3` | Neon's `AWS_ENDPOINT_URL_S3` |
   | `STORAGE_REGION` | Neon's `AWS_REGION` |
   | `STORAGE_ACCESS_KEY_ID` | Neon's `AWS_ACCESS_KEY_ID` |
   | `STORAGE_SECRET_ACCESS_KEY` | Neon's `AWS_SECRET_ACCESS_KEY` |
   | `OWNER_EMAIL` | The email you want to sign in with |
   | `OWNER_PASSWORD` | A new password, at least 12 characters |
   | `BETTER_AUTH_SECRET` | A different random text, at least 32 characters |

   Names start with `STORAGE_` because Netlify does not allow names starting with `AWS_`.
3. Deploy the project again, then open `/login` on your site.

After that, each push to `main` updates the live site. Pull requests are tested by GitHub but not deployed, because a preview would use your live posts. To undo a bad release, open an earlier deploy in Netlify and choose **Publish deploy**.

**Free plan limit:** Netlify gives 300 credits a month and each update of the live site uses 15. Visits use credits too. Writing posts does not redeploy the site. If credits run out, the site is paused until the next month.

**Forgotten password:** change `OWNER_PASSWORD` in Netlify and deploy again. This also signs out every device.

## Write from a phone

Open `/admin` on the live site and sign in.

- **Android (Chrome):** menu, then Add to Home screen.
- **iPhone (Safari):** Share, then Add to Home Screen.

## Backups

Every Sunday all posts are saved to `backups/` in the storage bucket. That copy is still inside Neon, so also use "Download a backup of all posts" in `/admin` now and then. Backups contain text and image links, not image files.
