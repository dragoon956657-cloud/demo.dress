MAHA SHOP
Mobile-friendly fashion storefront with separate buyer/admin experiences, Firebase Authentication, Firestore, Storage, and Razorpay checkout.
Important before publishing
This is a source-code starter, not a live store until you configure Firebase, grant the admin role securely, deploy Cloud Functions, and add Razorpay credentials. Never publish service-account keys or Razorpay secret keys in browser JavaScript or GitHub.
1. Firebase setup
Create a Firebase project at https://console.firebase.google.com/.
Register a Web App and copy its config into js/firebase.js.
Enable Authentication > Email/Password.
Create Firestore Database and Storage.
Publish firestore.rules and storage.rules.
Add your Vercel domain to Firebase Authentication > Settings > Authorized domains.
2. Make your account the admin
Register your own account through the website.
In Firebase Console > Firestore > users, open the document whose ID is your Firebase Authentication UID.
Change its role field from buyer to admin manually.
Keep this admin email private. Do not provide admin role editing in the public website.
For a production store, use a trusted server/Cloud Function to manage admin role changes; do not allow users to promote themselves.
3. Razorpay online payments
Online payments require a Razorpay merchant account and its onboarding/verification. If you are under 18, ask a parent/guardian or an eligible adult business owner to handle merchant onboarding and payment account ownership.
Create/configure Razorpay account and obtain Test Mode API Key ID and Key Secret.
From the Firebase CLI, select this project and deploy functions:
cd functions
npm install
firebase functions:secrets:set RAZORPAY_KEY_ID
firebase functions:secrets:set RAZORPAY_KEY_SECRET
firebase deploy --only functions
Set the two secrets when prompted. Never paste the secret into js/ files.
Replace YOUR_PROJECT_ID in vercel.json with the Firebase project ID.
Update the allowed origin in functions/index.js to your actual Vercel domain (or set ALLOWED_ORIGIN appropriately).
The current frontend calls /api/create-order and /api/verify-payment. If using Firebase Functions directly, configure Vercel rewrites and test CORS.
Test with Razorpay Test Mode first. Switch to Live Mode only after the merchant account is approved and the entire flow is tested. Consider adding Razorpay webhooks for robust asynchronous payment confirmation.
4. Deploy frontend
Upload the project to a private GitHub repository, then import it into Vercel. Use the project root as the root directory. Add your Vercel domain to Firebase authorized domains.
5. Files
index.html: shop homepage
login.html, register.html: buyer authentication
admin.html: product and order management
profile.html: buyer profile and order history
cart.html, checkout.html: cart and payment
css/style.css: responsive styling
js/: Firebase and page logic
functions/: trusted Razorpay order creation and signature verification
firestore.rules, storage.rules: access control
Notes
Product prices are re-read from Firestore on the server before payment, not trusted from the browser cart.
Orders can only be written by Cloud Functions; buyer reads are limited to their own orders.
Admin status is stored in the Firestore user document and protected by Firestore/Storage rules. For higher-assurance production use, migrate admin authorization to Firebase custom claims.
The starter does not include shipping integrations, refunds, inventory reservation, tax invoices, or webhook reconciliation.