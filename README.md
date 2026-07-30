# Urban Muaythai New Member Tracker

A branded team workspace for tracking trials, memberships, attendance, outreach, and the new-member pipeline.

## Deploy on Netlify

1. Upload the contents of this project to the root of your GitHub repository.
2. In Netlify, select **Add new project** → **Import an existing project**.
3. Choose GitHub and select `melgymintelligence/New-Member-Tracker`.
4. Netlify will detect Next.js and use `npm run build`.
5. In the Netlify project, open **Database** and create a Netlify Database if one was not provisioned automatically.
6. Deploy the site.

The app creates and seeds its `members` table the first time `/api/members` is requested. All team members using the deployed site share the same database.

## Local development

Install the Netlify CLI, then run:

```bash
npm install
netlify dev
```

Plain `npm run dev` can render the interface, but database-backed API routes require the Netlify development environment.
