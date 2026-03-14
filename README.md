# Eid Salami App 🌙

This is an Ultra-Level UI Eid Salami management application built with React, Tailwind CSS, and Firebase.

## 🚀 Quick Start

### 1. Prerequisites
- Install [Node.js](https://nodejs.org/) (v18 or higher recommended).

### 2. Installation
1. Download the code as a ZIP from the AI Studio Build settings menu (**Settings > Export to ZIP**).
2. Extract the ZIP file to a folder on your computer.
3. Open your terminal/command prompt in that folder.
4. Run the following command to install dependencies:
   ```bash
   npm install
   ```

### 3. Running the App
Run the development server:
```bash
npm run dev
```
The app will be available at `http://localhost:3000` (or the port shown in your terminal).

## 🔧 Firebase Configuration

The app is already configured with a Firebase project. However, if you host it on a new domain (like GitHub Pages, Vercel, or Netlify), you must:

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project.
3. Go to **Authentication > Settings > Authorized Domains**.
4. Add your new domain (e.g., `your-username.github.io` or `localhost`).

## 🛠️ Features
- **Ultra-Level UI:** Premium Glassmorphism design with advanced animations.
- **Real-time Updates:** Salami submissions appear instantly on the wall.
- **Admin Dashboard:** Approve, reject, or delete submissions.
- **Secure:** Firebase Security Rules protect your data.

## 📁 Project Structure
- `src/App.tsx`: Main application logic.
- `src/components/`: Reusable UI components.
- `src/firebase.ts`: Firebase initialization.
- `firestore.rules`: Security rules for your database.

---
Designed with ❤️ for Eid.
