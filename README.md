# StudyMatch_projectT3
Repository for the StudyMatch web application, to help students find their ideal study methods and provide recommendations.

## Run locally

Install the backend and frontend dependencies, then create `.env` in the repository root using `.env.example` as a template:

```powershell
npm.cmd install
npm.cmd --prefix frontend install
Copy-Item .env.example .env
```

Set `MONGO_URI`, `JWT_SECRET`, and `YOUTUBE_API_KEY` in `.env`. Do not commit `.env` or share its secret values.

In separate terminals, start the API and the Vite development server:

```powershell
npm.cmd run dev
npm.cmd run dev:client
```

Open `http://localhost:5173` in the browser (for example, `http://localhost:5173/signup`). Do not open the former `public/*.html` files with a `file://` URL. The frontend proxies `/api` requests to the Express server at `http://localhost:3000`.

To build and serve the React single-page application with Express:

```powershell
npm.cmd run build
npm.cmd start
```

React Router serves the home, test, study profiles, resources, sign-in, and registration pages from the same application.
