# Student Life Ministry website

Static site for studentlifeministry.org, built to replace the Wix site and run on **Cloudflare Pages**.
Plain HTML/CSS/JS, no build step.

```
public/              ← the website (Cloudflare "build output directory")
  index.html         Home (About, Programs, Contact sections)
  giving.html        Give page with donate box
  thank-you.html     Shown after a donation
  privacy.html, terms.html, accessibility.html, 404.html
  css/styles.css     All styling (brand colors at the top)
  js/site.js         Menu, contact form, donate box  ← GIVEBUTTER_URL lives here
  img/               Optimized photos and logos
  _redirects         Old Wix URLs → new pages (301)
  _headers           Security + cache headers
functions/api/contact.js   Contact form → email (Cloudflare Pages Function + Resend)
```

## Deploy on Cloudflare Pages

**Option A: drag and drop (quickest, no contact form email)**
Cloudflare dashboard → Workers & Pages → Create → Pages → Upload assets → upload the `public` folder.
Note: drag-and-drop does not include `functions/`, so the contact form won't send. Use B or C for that.

**Option B: from GitHub (recommended)**
1. Put this folder in a GitHub repo.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
3. Framework preset: None. Build command: (leave empty). Build output directory: `public`.
4. Deploy. Every push to the main branch redeploys.

**Option C: command line**
`npx wrangler pages deploy public --project-name studentlifeministry` (run from this folder so `functions/` is included).

## Contact form setup (Resend)
1. Make a free account at resend.com and verify the domain studentlifeministry.org (adds DNS records; easy once DNS is on Cloudflare).
2. In the Pages project → Settings → Variables and Secrets, add:
   - `RESEND_API_KEY` (encrypted) – your Resend API key
   - `CONTACT_TO` – `info@studentlifeministry.org` (comma-separate for more)
   - `CONTACT_FROM` – `Student Life Ministry <website@studentlifeministry.org>`
3. Redeploy. Messages arrive by email with Reply-To set to the sender.

## Donations (Givebutter)
Paste the Givebutter campaign link into `GIVEBUTTER_URL` at the top of `public/js/site.js`.
The donate box sends people to that link with `?amount=…` (and `&frequency=monthly` for monthly gifts),
which Givebutter uses to pre-fill checkout. Until it's set, the button scrolls to the contact form.
If your Givebutter campaign lets you set a post-donation redirect, use `https://www.studentlifeministry.org/thank-you`.

## Moving the domain off Wix
1. Add the site to Cloudflare (Add a domain) and switch nameservers at your registrar
   (if the domain was bought through Wix, transfer it out or point nameservers from Wix's domain settings).
2. In the Pages project → Custom domains, add `studentlifeministry.org` and `www.studentlifeministry.org`.
3. **Email:** before switching nameservers, copy any existing MX/TXT records (e.g. Google Workspace) into Cloudflare DNS so info@ keeps working.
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
