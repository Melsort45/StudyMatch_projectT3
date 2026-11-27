Personal Log 01 - 1st Prototype Delivery
During this phase, I focused on building and refining the project's user interface, ensuring full responsiveness and visual consistency across all key pages. I updated the styling for our main sections including the Resource Center, Home, Login, and Sign-Up pages to establish high text contrast, resolve theme layout bugs, and maintain a polished color palette aligned with our design goals.
My teammates, Marianna and Ana Paola, performed exceptionally well throughout this project. They successfully resolved complex Git merge conflicts during our workflow, completed their designated tasks efficiently, and consistently contributed valuable ideas to refine our product strategy.

Personal Log 02 - 2nd Beta Delivery

During this second phase, I focused on building and integrating the core backend functionality using Node.js and Express to transition our project from a static prototype to a fully functional Beta version.
- Configured an Express backend architecture with environment variable management (`dotenv`), route handling, and cross-origin resource sharing (`CORS`).
- Implemented a secure backend proxy endpoint (`/api/youtube/search`) to consume YouTube's Data API v3 safely without exposing private credentials on the frontend client.
- Developed asynchronous JavaScript logic (`resources.js`) using `fetch` to handle user queries, render dynamic video card components, and display loading states or empty result messages.
- Set up custom authentication endpoints (`/api/login` and `/api/signup`) with proper HTTP status codes (`400 Bad Request`, `401 Unauthorized`) to handle input validation, missing credentials, and duplicate account errors.

Personal Log 03 - Backend Refactoring & Final Delivery Architecture

Following our Beta delivery feedback, I led a major architectural refactoring of our backend to eliminate hardcoded data, improve API modularity, and implement robust data persistence and error handling.

Technical Improvements & Architecture Overhaul:
 - **Modular MVC-Style API Structure:** Reorganized our monolithic `server.js` into dedicated `routes/`, `controllers/`, and `middlewares/` directories. This separation of concerns makes our endpoints (`/api/auth`, `/api/test`, and `/api/youtube`) significantly easier to maintain, scale, and debug.
 - **Local JSON Data Persistence:** Replaced volatile in-memory arrays and hardcoded frontend quiz banks with structured local JSON storage (`data/quizData.json`, `data/users.json`, and `data/results.json`). The backend now dynamically serves shuffled quiz questions via `GET /api/test/questions`, evaluates user submissions on the server side (`POST /api/test/submit`), and persists both registered accounts and assessment results to disk using Node's `fs` module.
 - **Centralized Error Handling & Input Validation:** Implemented a global error-handling middleware (`middlewares/errorHandler.js`) alongside strict server-side validations (checking email regex patterns, password length, duplicate accounts, and complete 15-question answer arrays) to return clean, standardized HTTP status codes (`400`, `401`, `404`, `409`, `500`).
 - **Code Documentation:** Added comprehensive JSDoc comments across all backend controllers, routes, middlewares, and frontend scripts to ensure clarity for future development and grading reviews.

Changes pt2 Personal Log 04 - connection with MongoDB Atlas cluster

I migrated the StudyMatch backend from local JSON storage to a cloud-based MongoDB Atlas cluster (StudyMatchCluster) by configuring config/db.js with Mongoose and designing three structured data models (User.js, QuizResult.js, and SavedResource.js). To secure user data and sessions, I implemented password hashing with bcryptjs and created a JWT authentication middleware (middlewares/authMiddleware.js) to protect private endpoints. I then expanded the application's controllers and routes (authController.js, testController.js, and the newly built resourceController.js) to support full RESTful CRUD operations across user profiles, quiz assessment history, and bookmarked YouTube study resources. Finally, I integrated all modules into server.js, verified endpoint security and database persistence locally via PowerShell requests, and configured the production environment variables (MONGO_URI and JWT_SECRET) in Render for cloud deployment.