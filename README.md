# AgriMitra - Smart Farming Companion

![AgriMitra Banner](public/og-image.png)

## 🌾 Overview

**AgriMitra** is a comprehensive digital platform designed to empower Indian farmers with data-driven insights, real-time market intelligence, and AI-powered advisory services. By bridging the gap between traditional farming and modern technology, AgriMitra aims to increase crop yields, optimize resource usage, and maximize farmer profitability.

The application features a modern, user-friendly interface that separates public informational content from a secure, feature-rich dashboard for registered farmers.

## 🚀 Key Features

### 🌤️ Weather Advisory & Forecast
- **Real-time Weather:** Accurate current conditions based on location.
- **5-Day Forecast:** Detailed predictions to help plan farming activities.
- **Actionable Insights:** Weather-based recommendations for irrigation and crop protection.

### 📈 Market Intelligence (Mandi Prices)
- **Live Prices:** Real-time commodity prices from local Mandis.
- **Trend Analysis:** Visual price trends to help farmers decide the best time to sell.
- **State-wise Data:** Comprehensive coverage across major agricultural states.

### 🌱 Smart Crop Management
- **AI Recommendations:** Personalized crop suggestions based on soil type, season, and region.
- **Lifecycle Tracking:** Tools to manage crops from sowing to harvest.
- **Growth Monitoring:** Insights into optimal growth stages.

### 🐛 AI Pest & Disease Detection
- **Image Diagnosis:** Upload photos of affected crops for instant analysis.
- **Early Warning:** AI-driven identification of pests and diseases.
- **Remedial Measures:** Suggested treatments and preventive care.

### 🏛️ Government Schemes
- **Scheme Directory:** Centralized database of central and state agricultural schemes.
- **Eligibility Checker:** Easy verification of subsidy qualification.
- **Direct Support:** Info on financial aid, insurance, and welfare programs.

### 🚜 Farm Equipment
- **Modern Machinery:** Catalog of latest farm equipment and tools.
- **Usage Guides:** Best practices for mechanization and efficiency.

## 🛠️ Technology Stack

AgriMitra is built with a modern, high-performance tech stack ensuring scalability and a premium user experience.

| Layer | Technologies |
|-------|--------------|
| **Frontend** | [React 18](https://react.dev/), [Vite](https://vitejs.dev/), [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) |
| **State Management** | [TanStack Query](https://tanstack.com/query) (Server State), React Context (Global State) |
| **Backend / Auth** | [Supabase](https://supabase.com/) (Auth, Database, Edge Functions) |
| **Visualization** | [Recharts](https://recharts.org/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Routing** | [React Router DOM](https://reactrouter.com/) |

## 📂 Project Architecture

The project follows a clean, modular structure distinguishing between public and authenticated experiences.

```
src/
├── components/
│   ├── dashboard/       # Feature-specific widgets (Weather, Market, etc.)
│   ├── layout/          # Layout wrappers (AppLayout, PublicLayout, Sidebar)
│   └── ui/              # Reusable UI components (Buttons, Cards, Inputs)
├── contexts/            # Global contexts (Language, Notification)
├── hooks/               # Custom React hooks (use-toast, use-mobile)
├── integrations/        # Third-party integrations (Supabase)
├── pages/               # Route components
│   ├── Auth.tsx         # Login/Signup Page
│   ├── Dashboard.tsx    # Main User Hub
│   ├── Index.tsx        # Landing Page
│   └── [Features].tsx   # Individual Feature Pages (Weather, Market, etc.)
├── App.tsx              # Main Router Configuration with Protected Routes
└── main.tsx             # Application Entry Point
```

## 🏁 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/agrimitra.git
    cd agrimitra
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory and add your Supabase credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Start Development Server**
    ```bash
    npm run dev
    ```
    The app will be identifying at `http://localhost:8080`.

## 📦 Building for Production

To create a production-ready build:

```bash
npm run build
```
The output files will be generated in the `dist/` directory.

## 🤝 Contributing

Capabilities to contribute are welcome! Please follow these steps:
1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
*Empowering Indian Agriculture for a Better Tomorrow.*
