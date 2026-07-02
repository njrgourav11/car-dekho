# DriveDecision — Premium Car Shortlist Advisor (Indian Market)

DriveDecision is a full-stack Next.js car research platform that helps car buyers go from **"I don't know what to buy"** to **"I'm confident about my shortlist."**

It is populated with actual Indian market CarDekho vehicles, safety ratings (Global NCAP), spec lists, and user sentiments, backed by MongoDB Atlas and a conversational Groq Llama-3.3 AI Advisor.

---

## 📖 Project Reflection

### 1. What Did You Build and Why?
Buyers looking for cars are hit with feature fatigue. Instead of forcing them to crawl standard databases, we built a guided conversion funnel:
- **Interactive Matchmaker Quiz**: Translates lifestyle requirements (e.g. daily commuting vs. off-road adventure, electric preference, priorities) into a weighted compatibility percentage score against the database.
- **Explore Index & Filters**: Lets buyers filter by fuel type, category, search tags (like "ADAS", "Sunroof", "Ventilated"), and price slider boundaries (₹5L - ₹50L).
- **Shortlist Comparison Matrix**: Displays side-by-side spec comparisons, NCAP stars, Expert score ratings, and owner Pros/Cons (sentiment summary).
- **Conversational AI Advisor**: An integrated chat widget with full dialogue thread memory, allowing buyers to ask follow-up questions (e.g., *"Compare Nexon and Creta"*, *"which has a bigger screen?"*, *"show me standard features for Thar"*).
- **Profile Authentication**: Users register/login to scope and persist their saved shortlists. Logout immediately clears local caches to ensure session security.

#### What We Deliberately Cut:
- **Third-Party OAuth (Auth0, NextAuth, Google Login)**: We cut these integrations to keep configuration overhead to zero. Setting up OAuth keys blocks direct local run-times. We replaced them with a lightweight custom credential system.
- **Heavy Client PDF Generators**: Exporting spec sheets as PDFs via client libraries (like `jspdf`) bloats bundle sizes and breaks easily. We replaced this with print-media optimized CSS and shared shortlist retrieval codes, allowing quick sharing via URL parameters.

---

### 2. What's Your Tech Stack and Why Did You Pick It?
- **Next.js 16 (App Router)**: Unified frontend-backend page routing, making it production-ready for immediate deployment on Vercel.
- **MongoDB Atlas & Mongoose**: Allows flexible document schemas for specs, variants, and reviews, allowing easy catalog expansion.
- **Groq AI (Llama 3.3 70B)**: Extremely fast inference speeds (300+ tokens/sec) and zero-cost API access keys, ensuring real-time answers.
- **Tailwind CSS v4 & Lucide Icons**: Provides responsive glassmorphism styles, hover micro-animations, and custom color tokens without JavaScript rendering overhead.
- **Native Node Cryptography (`crypto`)**: Used for password hashing (PBKDF2-SHA512) and JWT session generation. This removes heavy native C++ binary compiler requirements (like `bcrypt` or `node-gyp`), guaranteeing compilation succeeds under 2 minutes on any OS (including Windows).

---

### 3. What Did You Delegate to AI vs. Do Manually?
- **Delegated to AI**:
  - Drafting initial Tailwind glassmorphism CSS templates.
  - Seeding the 15-car database coordinates with detailed specifications.
  - Writing realistic owner reviews.
- **Done Manually**:
  - Designing cookie session middleware delivery.
  - Setting up Mongoose connection reuse caching.
  - Fixing JSX/TSX tag balancing and structural logical gates to satisfy compiling boundaries.
- **Where the AI Helped Most**: Compiling data structures and mapping specifications quickly, freeing up development time to structure secure auth routing.
- **Where the AI Got in the Way**: Generating deeply nested TSX ternary operations inside JSX loops which frequently confused the Next.js compiler, requiring manual refactoring to clean Logical `&&` operators.

---

### 4. If You Had Another 4 Hours, What Would You Add?
1. **CarDekho URL Importer**: Paste any CarDekho vehicle webpage URL. Our backend scrapes the specs, processes the metadata, and imports it directly as a candidate inside your shortlist matrix.
2. **Dealer Test Drive Booker**: Connect to local dealer APIs to allow buyers to book physical test drives for shortlisted vehicles directly from the comparison matrix screen.
3. **Interactive 3D Visualizer**: Integrate a WebGL/Three.js car model visualizer allowing buyers to toggle paint finishes and wheel styles on their shortlisted cars.

---

## 🛠️ Installation & Setup

1. **Clone & Install Dependencies**:
   ```bash
   cd cardekho
   pnpm install
   ```

2. **Set Environment Variables**:
   Create a `.env` file in the `cardekho` directory:
   ```env
   DATABASE_URL=mongodb+srv://njrgourav:tiger@car.c5124dt.mongodb.net/?appName=car
   GROQ_API_KEY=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
   JWT_SECRET=super-secret-key-12345
   ```

3. **Seed the MongoDB Database**:
   ```bash
   node seed.js
   ```

4. **Run Development Server**:
   ```bash
   pnpm dev
   ```
   Open `http://localhost:3000` inside your browser.
