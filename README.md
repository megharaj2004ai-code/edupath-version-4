<div align="center">

<img src="./public/logo.svg" alt="EDU-Path Pro Logo" width="600"/>

# 🎓 EDU-Path Pro

### *Your Complete Career & Education Guidance Platform*

[![Next.js](https://img.shields.io/badge/Next.js-16.1+-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-12.3+-orange?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0+-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**[🚀 Live Demo](#) • [📖 Documentation](#table-of-contents) • [🐛 Report Bug](#contributing) • [✨ Request Feature](#contributing)**

---

</div>

## 📋 Table of Contents

- [🌟 About The Project](#-about-the-project)
- [✨ Key Features](#-key-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [📸 Screenshots](#-screenshots)
- [🚀 Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Setup](#environment-setup)
- [💻 Usage](#-usage)
- [📁 Project Structure](#-project-structure)
- [🔐 Admin Access](#-admin-access)
- [🧪 Testing](#-testing)
- [🚢 Deployment](#-deployment)
- [🤝 Contributing](#-contributing)
- [🐛 Troubleshooting](#-troubleshooting)
- [📝 License](#-license)
- [👥 Contact](#-contact)

---

## 🌟 About The Project

**EDU-Path Pro** is a comprehensive, modern web application designed to empower students in their educational and career journey. Built with cutting-edge technologies, it provides personalized guidance through AI-powered recommendations, interactive assessments, and extensive educational resources.

### Why EDU-Path Pro?

- 🎯 **Personalized Career Guidance** - AI-driven recommendations based on aptitude and interests
- 🏫 **Comprehensive College Database** - Explore thousands of colleges with detailed information
- 💰 **Scholarship Opportunities** - Find and apply for scholarships that match your profile
- 📊 **Interactive Assessments** - Take aptitude quizzes to discover your strengths
- 🗺️ **Career Roadmaps** - Visual timelines showing course-to-career pathways
- 🔒 **Secure & Scalable** - Built on Firebase with enterprise-grade security

---

## ✨ Key Features

### 🔐 **Authentication & User Management**
- Email/Password authentication
- Google OAuth integration
- Secure user profile management
- Role-based access control (Student/Admin)

### 🧠 **AI-Powered Recommendations**
- Intelligent career path suggestions
- Course recommendations based on aptitude
- Personalized college matches
- Dynamic scholarship filtering

### 📝 **Interactive Aptitude Quiz**
- Multi-category assessment (Logical, Verbal, Numerical, Spatial)
- Real-time progress tracking
- Detailed results with visual charts
- Downloadable reports

### 🏛️ **College Directory**
- Comprehensive college database
- Advanced search and filtering
- Detailed college profiles with:
  - Courses offered
  - Admission requirements
  - Fee structure
  - Campus facilities
  - Student reviews

### 💸 **Scholarship Portal**
- Extensive scholarship listings
- Filter by eligibility, amount, and deadline
- Application tracking
- Deadline reminders

### 🗺️ **Career Roadmaps**
- Visual course-to-career timelines
- Skill requirements mapping
- Industry insights
- Job market trends

### 🎛️ **Admin Dashboard**
- Complete CRUD operations for:
  - Colleges
  - Courses
  - Scholarships
  - Users
- Analytics and reporting
- Content management system

### 🎨 **Modern UI/UX**
- Responsive design (Mobile, Tablet, Desktop)
- Dark/Light mode support
- Smooth animations with Framer Motion
- Accessible components (WCAG compliant)
- Interactive data visualizations

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework:** [Next.js 16.1+](https://nextjs.org/) (App Router)
- **Language:** [TypeScript 5.0+](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS 4.0](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Charts:** [Recharts](https://recharts.org/)

### **Backend & Services**
- **Authentication:** [Firebase Auth](https://firebase.google.com/products/auth)
- **Database:** [Cloud Firestore](https://firebase.google.com/products/firestore)
- **Hosting:** [Firebase Hosting](https://firebase.google.com/products/hosting)
- **Email:** [Nodemailer](https://nodemailer.com/)

### **Development Tools**
- **Package Manager:** npm
- **Linting:** ESLint
- **Type Checking:** TypeScript
- **Version Control:** Git

---

## 📸 Screenshots

> **Note:** Add screenshots of your application here. You can use the following template:

```markdown
### 🏠 Home Page
![Home Page](./docs/screenshots/home.png)

### 📊 Aptitude Quiz
![Quiz Interface](./docs/screenshots/quiz.png)

### 🏫 College Directory
![College Listing](./docs/screenshots/colleges.png)

### 💰 Scholarship Portal
![Scholarships](./docs/screenshots/scholarships.png)

### 🎛️ Admin Dashboard
![Admin Panel](./docs/screenshots/admin.png)
```

---

## 🚀 Getting Started

Follow these steps to get EDU-Path Pro running on your local machine.

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0 or higher)
  ```bash
  node --version  # Should be v18.0+
  ```

- **npm** (v9.0 or higher)
  ```bash
  npm --version  # Should be v9.0+
  ```

- **Git**
  ```bash
  git --version
  ```

- **Firebase CLI** (Optional, for deployment)
  ```bash
  npm install -g firebase-tools
  firebase login
  ```

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Megharaj170804/edupath-version-4.git
   cd edupath-version-4
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Verify installation**
   ```bash
   npm list --depth=0
   ```

### Environment Setup

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add Project" and follow the setup wizard
   - Enable the following services:
     - ✅ Authentication (Email/Password & Google)
     - ✅ Cloud Firestore
     - ✅ Hosting

2. **Get Firebase Configuration**
   - In Firebase Console, go to Project Settings
   - Scroll to "Your apps" section
   - Click the web icon (</>) to create a web app
   - Copy the configuration object

3. **Create Environment File**
   
   Create a `.env.local` file in the project root:
   ```bash
   # Copy the example file
   cp .env.local.example .env.local
   ```

   Add your Firebase configuration:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

   # Email Configuration (Optional)
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

4. **Configure Firestore Security Rules**
   
   Deploy the included Firestore rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

5. **Deploy Firestore Indexes**
   ```bash
   firebase deploy --only firestore:indexes
   ```

---

## 💻 Usage

### Development Server

Start the development server with hot-reload:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

Build the application for production:

```bash
npm run build
```

### Start Production Server

Run the production build locally:

```bash
npm run start
```

### Export Static Site

Generate a static export:

```bash
npm run export
```

---

## 📁 Project Structure

```
edupath-version-4/
├── 📂 public/                  # Static assets
│   ├── favicon.ico
│   └── dev.jpg
├── 📂 src/
│   ├── 📂 app/                 # Next.js App Router
│   │   ├── 📂 (auth)/          # Authentication routes
│   │   ├── 📂 (dashboard)/     # Dashboard routes
│   │   ├── 📂 admin/           # Admin panel
│   │   ├── 📂 api/             # API routes
│   │   ├── 📂 careers/         # Career exploration
│   │   ├── 📂 colleges/        # College directory
│   │   ├── 📂 contact/         # Contact page
│   │   ├── 📂 quiz/            # Aptitude quiz
│   │   ├── 📂 scholarships/    # Scholarship portal
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Home page
│   ├── 📂 components/          # Reusable components
│   │   ├── 📂 ui/              # shadcn/ui components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── ...
│   ├── 📂 contexts/            # React contexts
│   │   └── AuthContext.tsx
│   ├── 📂 hooks/               # Custom React hooks
│   ├── 📂 lib/                 # Utilities & configs
│   │   ├── firebase.ts         # Firebase initialization
│   │   ├── recommendations.ts  # AI recommendation engine
│   │   └── utils.ts
│   └── 📂 types/               # TypeScript types
├── 📂 scripts/                 # Utility scripts
│   ├── create-admin.js         # Create admin user
│   ├── fix-colleges-db.js      # Database utilities
│   └── ...
├── 📄 .env.local.example       # Environment template
├── 📄 firebase.json            # Firebase configuration
├── 📄 firestore.rules          # Firestore security rules
├── 📄 firestore.indexes.json   # Firestore indexes
├── 📄 next.config.ts           # Next.js configuration
├── 📄 tailwind.config.js       # Tailwind configuration
├── 📄 tsconfig.json            # TypeScript configuration
└── 📄 package.json             # Dependencies
```

---

## 🔐 Admin Access

### Creating an Admin User

**Option 1: Using the Script**

Run the admin creation script:

```bash
node create-admin.js
```

**Option 2: Manual Creation via Firebase Console**

1. Go to Firebase Console → Authentication
2. Add a new user with email/password
3. Copy the user's UID
4. Go to Firestore Database
5. Navigate to `users` collection
6. Find the user document and add:
   ```json
   {
     "role": "admin",
     "isAdmin": true
   }
   ```

### Demo Admin Credentials

> ⚠️ **Security Warning:** Change these credentials immediately in production!

```
Email: megharaj@example.com
Password: megharaj@123
```

### Admin Features

- ✅ Manage colleges (Create, Read, Update, Delete)
- ✅ Manage courses and programs
- ✅ Manage scholarship listings
- ✅ View user analytics
- ✅ Content moderation
- ✅ System configuration

---

## 🧪 Testing

### Run Linting

Check code quality and style:

```bash
npm run lint
```

### Fix Linting Issues

Automatically fix linting problems:

```bash
npm run lint -- --fix
```

### Type Checking

Verify TypeScript types:

```bash
npx tsc --noEmit
```

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Google OAuth authentication
- [ ] Quiz completion and results
- [ ] College search and filtering
- [ ] Scholarship browsing
- [ ] Admin CRUD operations
- [ ] Responsive design on mobile/tablet
- [ ] Email notifications

---

## 🚢 Deployment

### Deploy to Firebase Hosting

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase (if not done)**
   ```bash
   firebase init hosting
   ```

4. **Deploy**
   ```bash
   firebase deploy --only hosting
   ```

### Deploy to Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Add Environment Variables**
   - Go to Vercel Dashboard → Project Settings → Environment Variables
   - Add all variables from `.env.local`

### Deploy to Netlify

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy via Netlify CLI**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod
   ```

---

## 🤝 Contributing

We love contributions! Here's how you can help make EDU-Path Pro even better:

### How to Contribute

1. **Fork the Project**
   ```bash
   # Click the 'Fork' button on GitHub
   ```

2. **Clone Your Fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/edupath-version-4.git
   cd edupath-version-4
   ```

3. **Create a Feature Branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```

4. **Make Your Changes**
   - Write clean, documented code
   - Follow the existing code style
   - Add comments where necessary

5. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "Add: Amazing new feature"
   ```

   **Commit Message Guidelines:**
   - `Add:` New feature
   - `Fix:` Bug fix
   - `Update:` Update existing feature
   - `Refactor:` Code refactoring
   - `Docs:` Documentation changes
   - `Style:` Code style changes

6. **Push to Your Fork**
   ```bash
   git push origin feature/AmazingFeature
   ```

7. **Open a Pull Request**
   - Go to the original repository
   - Click "New Pull Request"
   - Select your feature branch
   - Add a clear description of your changes
   - Include screenshots for UI changes

### Contribution Guidelines

- ✅ Keep PRs small and focused on a single feature/fix
- ✅ Write clear, descriptive commit messages
- ✅ Add comments to complex code sections
- ✅ Update documentation if needed
- ✅ Test your changes thoroughly
- ✅ Follow the existing code style
- ✅ Include screenshots for UI changes
- ❌ Don't commit `.env.local` or sensitive data
- ❌ Don't include unrelated changes

### Code Style

- Use TypeScript for type safety
- Follow ESLint rules
- Use functional components with hooks
- Keep components small and reusable
- Use meaningful variable names

### Reporting Bugs

Found a bug? Please open an issue with:
- Clear bug description
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details (OS, browser, Node version)

### Feature Requests

Have an idea? Open an issue with:
- Clear feature description
- Use case and benefits
- Possible implementation approach

---

## 🐛 Troubleshooting

### Common Issues

#### 🔴 **Authentication Errors**

**Problem:** "Firebase: Error (auth/unauthorized-domain)"

**Solution:**
1. Go to Firebase Console → Authentication → Settings
2. Add your domain to "Authorized domains"
3. For local development, add `localhost`

---

#### 🔴 **Firestore Permission Denied**

**Problem:** "Missing or insufficient permissions"

**Solution:**
1. Check `firestore.rules` file
2. Ensure rules match your authentication setup
3. Redeploy rules: `firebase deploy --only firestore:rules`

---

#### 🔴 **Build Errors**

**Problem:** TypeScript or build errors

**Solution:**
```bash
# Clear cache and reinstall
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

---

#### 🔴 **Environment Variables Not Loading**

**Problem:** Firebase config undefined

**Solution:**
1. Ensure `.env.local` exists in project root
2. Restart development server
3. Verify variable names start with `NEXT_PUBLIC_`

---

#### 🔴 **Port Already in Use**

**Problem:** Port 3000 is already in use

**Solution:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Or use a different port
npm run dev -- -p 3001
```

---

### Getting Help

- 📖 Check the [documentation](#table-of-contents)
- 🐛 Search [existing issues](https://github.com/Megharaj170804/edupath-version-4/issues)
- 💬 Open a [new issue](https://github.com/Megharaj170804/edupath-version-4/issues/new)
- 📧 Contact the maintainers

---

## 📝 License

Distributed under the MIT License. See `LICENSE` file for more information.

---

## 👥 Contact

**Project Maintainer:** Megharaj

- GitHub: [@Megharaj170804](https://github.com/Megharaj170804)
- Email: megharaj@example.com
- Project Link: [https://github.com/Megharaj170804/edupath-version-4](https://github.com/Megharaj170804/edupath-version-4)

---

<div align="center">

### ⭐ Star this repository if you find it helpful!

**Made with ❤️ by the EDU-Path Team**

[⬆ Back to Top](#-edu-path-pro)

</div>

