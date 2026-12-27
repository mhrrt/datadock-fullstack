# DataDock – Deployment Guide
## Moving Changes from Local Development to Live Production

This document explains how to deploy changes made locally to the live DataDock application using Git, Vercel, Render and Neon PostgreSQL.

The objective is to ensure that frontend changes, backend changes and database changes are correctly propagated to production.

---

## 1. Application Architecture

DataDock uses the following deployment architecture:

| Component | Technology | Hosting |
|---|---|---|
| Frontend | React + Vite + TypeScript | Vercel |
| Backend | Node.js + Express + Prisma | Render |
| Database | PostgreSQL | Neon |
| Source control | Git | GitHub / Bitbucket |

Application flow:

```text
User Browser
     |
     v
Vercel (React Frontend)
     |
     v
Render (Express Backend API)
     |
     v
Neon (PostgreSQL Database)
```

**Important:** Vercel and Render are two separate deployments. Deploying the frontend does not automatically deploy the backend, and vice versa.

---

## 2. Before Starting Deployment

Before pushing any changes, verify that the application works locally.

### Frontend

Open the frontend project folder and run:

```bash
npm install
npm run dev
```

Verify that the application opens successfully, usually at:

```text
http://localhost:5173
```

Run the production build:

```bash
npm run build
```

Resolve any TypeScript, compilation or build errors before proceeding.

### Backend

Open the backend project folder and run:

```bash
npm install
npm run dev
```

Verify that the backend starts successfully, usually on port 5000.

Test the required APIs using the browser, Postman or the frontend application.

**Important:** Ensure local testing is using the intended development database and not accidentally modifying production data.

---

## 3. Push Changes to Git

Frontend and backend may be maintained in separate folders within the same Git repository.

Open a terminal in the repository root.

### Step 1: Check the current branch

```bash
git branch
```

Check which branch contains your latest changes.

### Step 2: Check modified files

```bash
git status
```

### Step 3: Stage changes

```bash
git add .
```

### Step 4: Commit changes

```bash
git commit -m "Description of changes"
```

Example:

```bash
git commit -m "Add contact entry functionality"
```

### Step 5: Push changes

If working on a feature branch:

```bash
git push origin feature-branch-name
```

Replace `feature-branch-name` with the actual branch name.

If working directly on the main branch:

```bash
git push origin main
```

**Important:** Note the branch name and commit that contain the changes. Both Vercel and Render must deploy the intended code.

---

## 4. Deploy Frontend Using Vercel

Vercel hosts the DataDock React frontend.

### Step 1: Open Vercel

Visit:

https://vercel.com/dashboard

Select the DataDock frontend project.

### Step 2: Check the deployment branch

Navigate to:

**Project → Settings → Git**

Verify the Production Branch.

For example:

```text
main
```

If you are deploying changes from another branch, make sure you understand whether that branch is configured for production or only preview deployments.

### Step 3: Check environment variables

Navigate to:

**Project → Settings → Environment Variables**

Verify:

```env
VITE_API_URL=https://datadock-backend-3g73.onrender.com
```

This variable tells the frontend which backend API to call.

If this variable is changed, trigger a new deployment because Vite environment variables are incorporated during the build.

### Step 4: Deploy

Navigate to:

**Project → Deployments**

You can:

- Wait for automatic deployment after pushing to the configured branch.
- Redeploy the appropriate commit manually.

Verify that the deployment status is:

```text
Ready
```

### Step 5: Verify frontend

Open the live Vercel application.

Check that:
- Login works.
- API requests are going to the correct backend.
- No frontend compilation or runtime errors appear.

---

## 5. Deploy Backend Using Render

Render hosts the DataDock Node.js / Express backend.

This is a particularly important step because the backend can deploy from a different Git branch than the frontend.

### Step 1: Open Render

Visit:

https://dashboard.render.com/

Select:

```text
datadock-backend-3g73
```

### Step 2: Verify the connected Git branch

Navigate to:

**Service → Settings → Build & Deploy**

Find the connected branch.

For example:

```text
main
```

Make sure it matches the branch containing your latest backend changes.

**Important lesson from the December 2026 deployment issue:**

The backend was still deploying an older feature branch. The frontend was updated, but the latest backend changes were not deployed.

Changing the Render branch to the correct feature branch and deploying it resolved the issue.

Always verify the branch before triggering deployment.

### Step 3: Verify environment variables

Navigate to:

**Service → Environment**

Verify that the required environment variables are configured.

For example:

```env
DATABASE_URL=<NEON_DATABASE_CONNECTION_STRING>
```

Other required variables may include JWT secrets and application configuration.

Never replace production environment variables with local development values.

Do not expose database passwords or JWT secrets in Git commits or screenshots.

### Step 4: Deploy backend

Navigate to the deployment section.

Select:

**Manual Deploy → Deploy latest commit**

If automatic deployment is enabled, a push to the connected branch may trigger deployment automatically.

Wait until the deployment completes successfully.

### Step 5: Check backend logs

Navigate to:

**Service → Logs**

Verify that the backend starts successfully.

Expected application output may look like:

```text
Server running on 5000
```

Also check for:
- Database connection errors.
- Prisma errors.
- Missing environment variables.
- TypeScript/runtime errors.

### Step 6: Test backend API

Open:

```text
https://datadock-backend-3g73.onrender.com/api/records
```

Test the relevant API endpoints.

For example, to verify Contact records:

```text
https://datadock-backend-3g73.onrender.com/api/records?mode=contact
```

Confirm that the response contains only records with:

```json
{
  "status": "CONTACT"
}
```

---

## 6. Database Changes Using Neon

Neon hosts the production PostgreSQL database.

Visit:

https://console.neon.tech/

Select the DataDock project.

### Step 1: Verify database and branch

Before executing SQL or applying schema changes, verify:
- Correct Neon project.
- Correct branch (usually production).
- Correct database name (for example, neondb).

Do not accidentally modify a development branch when intending to update production.

### Step 2: When only application code changes

If you have not changed the Prisma schema or database structure, no database schema deployment is normally required.

Deploy the frontend and/or backend as applicable.

### Step 3: When Prisma schema changes

If you add or modify database fields, models, relations or indexes:

1. Update `schema.prisma` locally.
2. Test the schema against your development database.
3. Review the changes and any potential data-loss warnings.
4. Back up important production data.
5. Apply the approved schema changes to the production Neon database.

This project currently uses Prisma's schema synchronization approach:

```bash
npx prisma db push
```

Run this command from the backend project folder with the intended production `DATABASE_URL` configured.

**Important precautions:**
- Do not run this command casually against production.
- Review any destructive-change warnings.
- Do not use `--accept-data-loss` as a shortcut.
- For significant production schema changes, plan a backup and a rollback strategy.
- Do not assume deploying backend code automatically updates the Neon schema.

### Step 4: Verify database changes

Use Neon SQL Editor to check the updated structure or data.

Example:

```sql
SELECT *
FROM "Customer"
LIMIT 10;
```

---

## 7. Recommended Deployment Sequence

For changes involving both frontend and backend, follow this order:

| Sequence | Action |
|---|---|
| 1 | Complete and test local frontend/backend changes |
| 2 | Apply and verify database changes if required |
| 3 | Commit and push code to Git |
| 4 | Verify the correct production branch in Render |
| 5 | Deploy backend on Render |
| 6 | Test backend APIs |
| 7 | Verify Vercel production branch and environment variables |
| 8 | Deploy frontend on Vercel |
| 9 | Test the complete application |

For frontend-only changes, backend deployment is not required.

For backend-only changes, frontend deployment is not required unless the frontend also changed.

---

## 8. Production Verification Checklist

After every deployment, verify the following.

### Git
- [ ] Changes committed successfully.
- [ ] Changes pushed to the intended branch.
- [ ] Correct commit is available in the remote repository.

### Vercel
- [ ] Correct frontend project selected.
- [ ] Correct production branch configured.
- [ ] Latest intended commit deployed.
- [ ] Deployment status is Ready.
- [ ] `VITE_API_URL` points to the production backend.

### Render
- [ ] Correct backend service selected.
- [ ] Correct Git branch configured.
- [ ] Latest intended commit deployed.
- [ ] Deployment completed successfully.
- [ ] Environment variables are correct.
- [ ] Logs show successful server startup.
- [ ] Backend APIs return expected responses.

### Neon
- [ ] Correct project and branch selected.
- [ ] Production database connection is working.
- [ ] Required schema changes applied, if any.
- [ ] Production data is intact.

### Application
- [ ] Login works.
- [ ] Customer listing works.
- [ ] Customer creation works.
- [ ] Customer update works.
- [ ] Contact listing shows only CONTACT records.
- [ ] Defaulter listing works.
- [ ] No unexpected browser console errors.

---

## 9. Common Deployment Problems and Solutions

| Problem | Possible reason | Solution |
|---|---|---|
| Latest frontend changes not visible | Vercel deployed an older commit or wrong branch | Check production branch and deployment commit |
| Latest backend changes not working | Render connected to an older feature branch | Update Render branch and deploy the correct commit |
| Frontend cannot connect to backend | Incorrect `VITE_API_URL` | Verify Vercel environment variable and redeploy |
| Database connection failure | Incorrect `DATABASE_URL` or Neon connectivity issue | Verify Render environment variable and Neon connection |
| New database field not available | Production schema not updated | Apply reviewed Prisma schema changes |
| Local works but live does not | Different environment variables, branches or databases | Compare local, Render and Neon configuration |
| API returns old results | Old backend deployment or wrong database | Verify Render logs, deployed commit and Neon database |
| Vercel build fails | TypeScript or dependency/build issue | Reproduce using `npm run build` locally |

---

## 10. Important Rules

1. Never assume that pushing code to Git means both Vercel and Render have deployed it.
2. Always verify the branch configured in Vercel and Render.
3. Verify the deployed commit, not just the deployment status.
4. Keep production and development database connection strings separate.
5. Never commit `.env` files or database credentials.
6. Do not make unreviewed schema changes directly to the production database.
7. Always test important APIs after backend deployment.
8. Check Render logs and Vercel deployment logs when something works locally but fails in production.
9. Take a database backup before risky production database changes.

---

## Quick Reference

| Service | Dashboard | What to verify |
|---|---|---|
| Git | GitHub / Bitbucket | Branch and latest commit |
| Vercel | https://vercel.com/dashboard | Frontend deployment and `VITE_API_URL` |
| Render | https://dashboard.render.com/ | Backend branch, deployment and logs |
| Neon | https://console.neon.tech/ | Production database and schema |

**Golden Rule:** Always verify the correct branch and latest commit on both Vercel and Render. A successful deployment does not necessarily mean the latest code has been deployed.