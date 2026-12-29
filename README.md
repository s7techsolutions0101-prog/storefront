# Store: React frontend + Spring Boot + MySQL

## Run
1. cp .env.example .env and set DB passwords, JWT_SECRET, AWS_REGION, AWS_S3_BUCKET (private bucket), GOOGLE_CLIENT_ID, ADMIN_EMAILS.
2. Put the same Google client ID in frontend/public/content.json (auth.googleClientId).
3. docker compose up --build, then open http://localhost

Frontend development: keep the compose backend running, set FRONTEND_URL=http://localhost:5173, then in frontend: npm install && npm run dev

## AWS (one EC2 server)
- Ubuntu EC2 with Docker. Attach an IAM role allowing s3:PutObject and s3:GetObject on arn:aws:s3:::BUCKET/products/*, and set the metadata hop limit to 2.
- Open port 22 (your IP) and serve the site over HTTPS (for example an Application Load Balancer with a certificate, forwarding to port 80).
- Set FRONTEND_URL to the exact public https address, and add that address to the Google client's authorised origins.
- Back up the mysql-data volume.

## Good to know
- The database is seeded once from DataSeeder.java. After that, manage products in the admin screens; products and categories in content.json only supply fallback images.
- Payment is cash on delivery. Product gallery and specifications are not stored yet. No password reset.
