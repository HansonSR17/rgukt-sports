# Deploying Sports Project (Single Service)

You can deploy both the Frontend and Backend as a **single Web Service** on Render.

## Prerequisites
1.  Ensure your project is pushed to a GitHub repository.
2.  Your project must have the `package.json` in the **root** folder (which we just created).

---

## Deploy Instructions

1.  **Log in to Render** and click **New +** -> **Web Service**.
2.  Connect your GitHub repository.
3.  **Configuration:**
    *   **Name:** `sports-app`
    *   **Root Directory:** `.` (Leave explicitly empty or dot, do NOT select backend).
    *   **Runtime:** `Node`
    *   **Build Command:** `npm run build`
    *   **Start Command:** `npm start`
    *   **Plan:** Free (or as desired).

4.  **Environment Variables:**
    Add the following keys in the "Environment Variables" section:
    *   `MONGO_URI`: Your MongoDB connection string.
    *   `JWT_SECRET`: Your secret key.
    *   `PORT`: `4000` (Optional, but good to specify).
    *   `NODE_ENV`: `production`

5.  **Important Note for Frontend API Calls:**
    Since the frontend and backend are now on the *same domain*, your frontend API calls (which we changed to `import.meta.env.VITE_API_URL`) should work automatically if you set the env var properly, OR they can fallback to relative paths if configured.
    
    *Recommendation:* In Render, add:
    *   `VITE_API_URL`: `https://your-app-name.onrender.com` (Your Render app URL).
    *   Actually, since it's the same origin, you might not even need the full URL if you updated the code to handle relative paths, but setting the full URL is safer with the current code changes.

6.  Click **Create Web Service**.

## How it Works
*   The `npm run build` command installs dependencies for both folders and builds the React app into `frontend/dist`.
*   The `npm start` command starts the Backend.
*   The Backend is configured to serve the `frontend/dist` files for any request that isn't an API call.
