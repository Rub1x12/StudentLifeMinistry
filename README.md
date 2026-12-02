# Student Life Ministry website

Static site for studentlifeministry.org, built to replace the Wix site and run on **Cloudflare Workers** (static assets).
Plain HTML/CSS/JS, no build step.

```
public/              ← the website (served as static assets)
  index.html         Home (About, Programs, Contact sections)
  giving.html        Give page with donate box
  thank-you.html     Shown after a donation
  privacy.html, terms.html, accessibility.html, 404.html
  css/styles.css     All styling (brand colors at the top)
  js/site.js         Menu, contact form, donate box  ← GIVEBUTTER_URL lives here
  img/               Optimized photos and logos
  _redirects         Old Wix URLs → new pages (301)
  _headers           Security + cache headers
src/index.js         Worker entry: serves public/, routes POST /api/contact
src/contact.js       Contact form → email via Resend
wrangler.jsonc       Cloudflare config (Worker name, assets folder, contact form settings)
```

## Deploy on Cloudflare (Workers, connected to GitHub)
1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → pick `Rub1x12/StudentLifeMinistry`.
2. Project name: `studentlifeministry`. Build command: leave empty. Deploy command: `npx wrangler deploy`. Root directory: `/`.
3. Deploy. Every push to `main` redeploys automatically. The site appears at `studentlifeministry.<your-subdomain>.workers.dev`.

**If the project was created as a Pages project instead** (its settings mention "Pages Functions"):
Build command empty, build output directory `public`, root directory `/`. The contact form then runs from
`functions/api/contact.js` (same code). After adding or changing a secret on Pages, go to Deployments → Retry deployment,
because Pages only picks up secrets on the next deploy.

Command line alternative: `npm install` then `npx wrangler deploy`. Local preview: `npx wrangler dev`.

## Contact form setup (Resend)
1. The domain `studentlifeministry.org` is verified in Resend. Emails come from website@studentlifeministry.org to bob@; Reply goes to the sender.
2. Create a Resend API key (Sending access).
3. Cloudflare → Workers & Pages → studentlifeministry → Settings → Variables and Secrets → Add → type **Secret**,
   name `RESEND_API_KEY`, value = the key. Secrets survive redeploys.
4. `CONTACT_TO` and `CONTACT_FROM` are set in `wrangler.jsonc` under `"vars"` (edit there, not in the dashboard,
   because each deploy resets plain variables to what the file says).
Messages arrive by email with Reply-To set to the sender.

## Donations (Givebutter)
The Givebutter campaign link (https://givebutter.com/1S4d3R) is set in `GIVEBUTTER_URL` at the top of `public/js/site.js`.
The donate box sends people to that link with `?amount=…` (and `&frequency=monthly` for monthly gifts),
which Givebutter uses to pre-fill checkout. Until it's set, the button scrolls to the contact form.
If your Givebutter campaign lets you set a post-donation redirect, use `https://www.studentlifeministry.org/thank-you`.

## Moving the domain off Wix
1. Add the site to Cloudflare (Add a domain) and switch nameservers at your registrar
   (if the domain was bought through Wix, transfer it out or point nameservers from Wix's domain settings).
2. In the Worker → Settings → Domains & Routes → Add → Custom domain, add `studentlifeministry.org` and `www.studentlifeministry.org`.
3. **Email:** before switching nameservers, copy any existing MX/TXT records (e.g. Google Workspace) into Cloudflare DNS so bob@ keeps working.
4. Keep the Wix site live until the new one is confirmed working, then downgrade the Wix plan.

## Content changes from the Wix version
- Copy is the same as the Wix site, with fixes: "250$" → "$250", stray "sy." removed, meta description no longer says "All over the world".
- Giving FAQ: removed the "automatic deposits" question (admin info, not for donors); now states 501(c)(3) / tax-deductible.
- Added a $1,000 option to the donate box (6 buttons fill the grid evenly). Remove in giving.html if unwanted.
- Events pages dropped: the 3 events were Wix sample events (Oct 15, 2025, registration closed). Old URLs redirect home.
- Privacy and Terms are new short drafts (the Wix ones were unedited templates) and are marked "Draft for review".
- Thank-you page "Stay Connected" checkboxes (not wired to anything) became an email link.
- Nav now links to real sections, and "Give" was added to the nav.
- Added an "On Campus" photo section on Home using newer event photos (Paso Robles assembly, book giveaway, speaker).

## Editing
All links are relative, so you can open `public/index.html` straight from a folder to preview.
(The contact form only works once deployed, since it runs on Cloudflare.)
