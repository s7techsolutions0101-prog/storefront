# Storefront (React, Tailwind, mock backend)

## Run
    npm install
    npm run dev

## Change content and images (no code)
- public/content.json: store name, contacts, currency, page text, categories, products.
- public/images/: upload your photo, then point image_url (or images.*) at it. The SVGs are placeholders.
- Each product needs a unique id and an existing category_id.
- Admin-screen edits are saved only in that browser and then override content.json there.

## Google login
Create an OAuth "Web application" client in Google Cloud, add your site and http://localhost:5173 as
authorised JavaScript origins, and put the client ID in auth.googleClientId. Emails in auth.adminEmails
get the admin area with Google sign-in (in npm run dev, email registration also works).

## Deploy on AWS
- Amplify Hosting: connect the repository (amplify.yml is included) and add a rewrite of all
  non-file paths to /index.html with status 200.
- S3 + CloudFront: npm run build, upload dist/ to a private bucket, serve through CloudFront, and set
  custom error responses 403 and 404 to /index.html (200). Invalidate after changing content.
- Container: docker build -t shop . then push to ECR and run on App Runner or ECS (port 80).

## Before taking real orders
The backend is a mock: orders, accounts and messages stay in each visitor's browser, so you will not
receive them. Admin checks and Google tokens are not verified by a server, and content.json is public.
Replace src/lib/api.js with calls to a real API.
