<<<<<<< HEAD
# PROJECTS
My personal projects
=======
# Amit Naganuri — 3D Developer Portfolio

Next.js (App Router) · TypeScript · Tailwind CSS 4 · Three.js / React Three Fiber / Drei · GSAP · Framer Motion.

You can **create, edit and delete content directly on the website** (projects, certificates, skills, achievements, education, About, learning topics, links, contact details, resume) — no code editing needed.

---

## 1. Run it on your laptop (VS Code)

1. Install **Node.js 20+** from nodejs.org.
2. Unzip the project, open the `amit-portfolio` folder in VS Code (File → Open Folder).
3. Open the terminal (Ctrl + `) and run:

```bash
npm install
npm run dev
```

4. Open **http://localhost:3000**.

Production mode (faster, what you would deploy): `npm run build` then `npm run start`.

> Stop the server with **Ctrl + C**. After changing `.env.local`, stop and start the server again.

---

## 2. Owner mode — the Create / Edit buttons

Visitors only see the portfolio. **You** unlock the editing buttons:

1. Click the **🔒 lock icon** at the top-right of the navbar (or "Owner login" in the footer).
2. Enter your passcode. The default is **`amit@2026`** — **change it** in the `.env.local` file (`ADMIN_PASSCODE=...`) and restart.
3. Every section now shows an **Owner** toolbar and small ✏️ edit buttons:

| Section | What you can do |
| --- | --- |
| About | Edit introduction, goals and quick facts |
| Education | Create / edit / delete entries |
| Skills | Create skill, create category, edit/delete skills |
| Projects | **Create project**, edit, delete (name, status, tech, features, GitHub/live links…) |
| Certificates | **Create certificate** — fill details, **upload PDF/image**, Submit → shows in the gallery |
| Achievements | Create / edit / delete |
| Coding Profiles | Edit GitHub / LinkedIn / LeetCode links |
| Learning | Create / edit / delete topics |
| Resume | Upload a new resume PDF (used by every Download/View Resume button) |
| Contact | Edit email and mobile number |

Click **Submit** and the change appears on the site immediately. Click the lock again to leave owner mode.

**Where is it saved?** Edits go to `content/store.json` and uploaded files to `uploads/` inside the project folder. Back these up (or commit them) to keep your content. Delete `content/store.json` to reset everything to the built-in defaults.

> ⚠️ Saving from the website needs a server with a **writable disk** — your laptop (`npm run dev` / `npm run start`) or a VPS. It does **not** persist on Vercel/Netlify (read-only, ephemeral disk). To host on Vercel, either edit the files in `src/data/` instead, or host on a VPS/Render/Railway with a persistent disk.

---

## 3. Contact form → your Gmail

The form sends a real email to **amitnaganuri458@gmail.com** (reply-to is the visitor's address). Gmail requires an **App Password**:

1. Go to your Google Account → **Security** and turn on **2-Step Verification**.
2. Open **https://myaccount.google.com/apppasswords**, create an app password (name it "Portfolio").
3. Copy the 16-character password into `.env.local`:

```
GMAIL_USER=amitnaganuri458@gmail.com
GMAIL_APP_PASSWORD=abcd efgh ijkl mnop
```

4. Restart the server and send a test message from the site.

Until the app password is set, the form never pretends to send: it opens the visitor's email app (`mailto:`) instead. The form also has spam protection (hidden honeypot field, limit of 5 messages per 10 minutes per visitor).

---

## 4. Coding profiles

- **GitHub:** latest public repos (live from GitHub) + a **contribution heatmap** for the last year.
- **LinkedIn:** profile card with your link.
- **LeetCode:** real **solved counts (Easy / Medium / Hard), acceptance rate, ranking, contest rating** and a **submission heatmap**, fetched by the server from LeetCode. If LeetCode or the network is unavailable, the card says so and keeps the **Visit LeetCode** button — numbers are never invented.

The profile URLs are in the "Edit profile links" button, or in `src/data/socialLinks.ts`.

---

## 5. Default content in code (optional)

Built-in defaults live in `src/data/` (`projects.ts`, `skills.ts`, `certificates.ts`, `achievements.ts`, `personal.ts`, `socialLinks.ts`, `learning.ts`). Anything you edit on the website overrides these.

Your resume ships at `public/resume/Amit_Naganuri_Resume.pdf`.

---

## 6. Deploy

- **Own computer / VPS (supports Create/Edit):** `npm install && npm run build && npm run start`. Put `.env.local` on the server with a **strong** `ADMIN_PASSCODE`; use HTTPS.
- **Vercel / Netlify:** works for viewing and the contact form (add the env variables in the dashboard), but website edits won't persist — edit `src/data/*` and redeploy.

Set `NEXT_PUBLIC_SITE_URL=https://your-domain.com` for correct link previews.

---

## 7. Security notes

- Create/Edit/Upload APIs require the owner passcode cookie (HTTP-only, SameSite=Strict). Wrong guesses are slowed down.
- All saved data is validated on the server; uploads are checked by file signature (PDF/PNG/JPG/WebP only, size-limited).
- Never commit `.env.local` (it is git-ignored).

## 8. Performance & accessibility

3D scenes are lazy-loaded, pause when off-screen, use a lighter version on mobile, respect `prefers-reduced-motion`, and fall back to a CSS gradient without WebGL. Skip link, keyboard-accessible modals with focus trap, visible focus rings.
>>>>>>> 861195b (Add new project)
