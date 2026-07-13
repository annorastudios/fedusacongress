# FEDUSA Netlify Event System

A Netlify-compatible event registration, badge printing, spreadsheet export and QR check-in system.

## Features

- Affiliate and primary representative registration
- Multiple delegates per submission
- Delegate photo upload
- Shirt / jacket size selection per delegate
- Unique delegate badge QR code
- Additional unique voting QR code when Voting Member = Yes
- Persistent storage with Netlify Blobs
- Admin delegate list
- Printable delegate badges
- QR-based check-in
- Excel export with delegate photos and both QR codes embedded

## Deploy to Netlify

### Recommended: Git deployment

1. Extract this package.
2. Upload the extracted files to a GitHub, GitLab or Bitbucket repository.
3. In Netlify, select **Add new project** and import the repository.
4. Netlify reads `netlify.toml` automatically.
5. Add this environment variable in Netlify:
   - `ADMIN_PIN` = a strong private PIN
6. Deploy.

### Netlify CLI

```bash
npm install
npx netlify login
npx netlify init
npx netlify deploy --build --prod
```

## Important

Do not upload the old PHP package to Netlify. Netlify does not run PHP. This package uses Netlify Functions and Netlify Blobs.

## Pages

- `/` — public registration form
- `/admin.html` — administration and spreadsheet export
- `/badges.html` — printable badge sheets
- `/checkin.html` — QR check-in page

## Admin access

Enter the same PIN stored in the `ADMIN_PIN` environment variable.

## Local testing

```bash
npm install
npx netlify dev
```

## Data storage

Registration records, headshots and generated QR PNG files are stored in site-wide Netlify Blobs stores and persist between deploys.

- Delegate and voting QR codes display the delegate name when scanned.

## Hero image

Replace the included `hero-placeholder.svg` file with your own conference hero image using the same filename, or update the `.hero-image` background path in the stylesheet. Recommended size: 1800 × 720 px, landscape. Keep important faces and text away from the far-left area because the heading overlays that side.
