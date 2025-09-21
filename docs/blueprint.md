# **App Name**: 21 Days Challenge Cam

## Core Features:

- Anonymous Authentication: Enable anonymous user authentication using Firebase Auth to allow participants to access the camera and submit photos without requiring a traditional account.
- Photo Capture: Enable users to capture photos using their device's camera within the app, including options to switch between front and rear cameras, set a timer (3/5/10s), toggle a grid overlay, and mirror the image.
- Image Overlay: Apply an overlay to each captured image with challenge-specific information such as 'Desafio 21 Dias,' the angle of the photo (Front, Side, Back), and the local date and time.
- Photo Storage and Submission: Store captured photos in Firebase Storage, organized by date and user ID, and record submission details (WhatsApp number, photo paths, timestamps, user agent, etc.) in Firestore.
- Admin Authentication and Dashboard: Implement Google Sign-In for administrators, restricting access to the admin dashboard to only authenticated users with the email address bypam@admin.com, and provide a table view of submissions with search and filtering options.
- Data Validation: Implement validation checks to verify the photos match user entered data (like the phone number) or the image format requested (e.g. gallery upload blocking) using the tool, further improving the integrity of results. This ensures adherence to challenge rules, helping in identifying and managing invalid results.

## Style Guidelines:

- Primary color: Deep purple (#6750A4) for a modern, trustworthy feel.
- Background color: Very light purple (#F2F0F9) for a clean and soft backdrop.
- Accent color: Blue violet (#843FAF) for highlights and interactive elements.
- Font: 'Inter', a grotesque-style sans-serif for a neutral and modern look suitable for both headlines and body text.
- Use clean, minimalist icons for camera controls and navigation.
- Mobile-first design with a clear, step-by-step layout for capturing and submitting photos.
- Subtle animations for camera transitions and submission confirmations to enhance user experience.