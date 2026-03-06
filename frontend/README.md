# ArguNet - Frontend

This is the production-ready React (Vite) frontend for ArguNet.

## Features Implemented
- **User System (Context API):** Select an active user globally. Without a selected user, voting and creating debates/arguments is disabled. Warning banner shown across the app.
- **Debates (CRUD):** List all debates, create new debates, view details, close debates, vote For/Against on debates. Dynamic styling for Open/Closed status.
- **Arguments (CRUD):** View arguments for a specific debate, create arguments (For/Against), upvote/downvote arguments.
- **Analytics Dashboard:** Visualizing debate results, regional vote breakdown using Recharts, and leaderboards for users and top arguments.

## Tech Stack
- **Framework:** React 19 + Vite
- **Routing:** React Router DOM (v7)
- **Styling:** TailwindCSS + css-merge/clsx
- **Icons:** Lucide React
- **API Calls:** Axios setup with base URLs pointing to backend
- **Charts:** Recharts

## Setup Instructions

1. **Install Dependencies:**
   Ensure you are in the `frontend` directory, then run:
   ```bash
   npm install
   ```

2. **Configure Environment:**
   If your backend is running on a different port than `http://127.0.0.1:8000`, create a `.env` file in the `frontend` folder and set the variable:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   ```

3. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`.

Enjoy the modern UI and fully functional debate platform!
