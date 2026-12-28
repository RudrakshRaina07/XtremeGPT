<div align="center">
  <img src="./Frontend/public/xtremeGptlogo.png" alt="XtremeGPT logo" width="88" />
  <h1>XtremeGPT</h1>
  <p>A full-stack AI chat app with personal conversation history, Markdown responses, and syntax-highlighted code.</p>
  <p><a href="https://xtreme-gpt.vercel.app/"><strong>Try the live demo</strong></a> · <a href="#run-locally">Run locally</a> · <a href="#api-reference">API reference</a></p>
</div>

## What you can do

- Create an account and sign in with a username or email.
- Ask questions and read formatted answers from OpenAI’s GPT-OSS 20B model through the Groq API.
- Start a conversation, reopen a saved thread from the sidebar, or delete it.
- Refresh the page and stay signed in while your access token is valid.

**How chat history works**  
MongoDB stores both sides of each conversation. You can reopen a thread and read earlier messages, but the model currently receives only your latest message. Include any relevant context in follow-up prompts.

## Architecture

```mermaid
flowchart LR
    A[React app on Vercel] -->|/api| B[Express API on Render]
    B -->|Users and threads| C[(MongoDB Atlas)]
    B -->|Latest prompt| D[Groq API]
    D -->|Model response| B
```

The React app uses Vite, Tailwind CSS, React Router, and Axios. Express verifies JWTs from HTTP-only cookies before handling chat requests. Each thread belongs to a user, and the server checks that ownership when listing, opening, updating, or deleting conversations.

The backend calls Groq, saves the prompt and reply together, and returns the reply to React. The browser never needs the Groq API key.

## Run locally

Use Node.js 22.12 or later in the 22.x release line, npm, a local MongoDB instance or [MongoDB Atlas](https://www.mongodb.com/atlas), and a [Groq API key](https://console.groq.com/keys).

### 1. Clone the repository

```bash
git clone https://github.com/RudrakshRaina07/XtremeGPT.git
cd XtremeGPT
```

### 2. Configure the backend

Create `Backend/.env` with the following values. Replace the three placeholders before starting the server.

```dotenv
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017
GROQ_API_KEY=<your-groq-api-key>
ACCESS_SECRET_TOKEN=<random-access-secret>
ACCESS_SECRET_EXPIRY=1d
REFRESH_SECRET_TOKEN=<random-refresh-secret>
REFRESH_SECRET_EXPIRY=10d
```

Run this command twice. Use one result for each JWT secret.

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

For Atlas, replace the local MongoDB URI with your cluster URI and allow your development IP in Atlas. Use a URI ending at the hostname, without a trailing slash, database name, or query string. The [database connector](Backend/src/db/index.js) appends `/XtremeGPT`.

Keep both `.env` files out of Git. Only the backend needs database credentials, JWT secrets, and the Groq key.

### 3. Configure the frontend

Create `Frontend/.env` with the local API address.

```dotenv
VITE_API_URL=http://localhost:3000/api
```

### 4. Start both services

Open two terminals at the repository root.

**Terminal 1 · Express**

```bash
cd Backend
npm install
npm start
```

For automatic restarts during development, use `npm run dev` instead of `npm start`.

**Terminal 2 · React**

```bash
cd Frontend
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173), register, sign in, and send a message. Refresh the page and reopen the thread to verify that the conversation was saved.

## API reference

All routes use the `/api` prefix. Protected routes require a valid access token. The frontend sends cookies through its [Axios instance](Frontend/src/utils/axiosInstance.jsx).

| Method | Path | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/user/register` | Create an account | Public |
| POST | `/user/login` | Sign in and set session cookies | Public |
| GET | `/user/current-user` | Get the signed-in user | Protected |
| POST | `/user/logout` | Sign out and clear cookies | Protected |
| POST | `/user/refresh-token` | Renew the access token | Refresh token |
| POST | `/user/change-password` | Change the password | Protected |
| PATCH | `/user/update-account` | Update account details | Protected |
| GET | `/thread` | List the user's threads, most recent first | Protected |
| GET | `/thread/:threadId` | Retrieve a thread's messages | Protected |
| POST | `/chat/:threadId` | Start a thread or add a message | Protected |
| DELETE | `/thread/:threadId` | Delete a thread | Protected |

### Send a message

Use a fresh UUID to start a conversation or an existing thread ID to append to one. The server takes the owner ID from the authenticated session.

```http
POST /api/chat/9a95a610-023c-4b86-b916-f84bb43f58ec
Content-Type: application/json

{
  "message": "Show me a JavaScript example of a closure."
}
```

The response contains a `reply` string. An example response is shown below.

```json
{
  "reply": "A closure lets a function access variables from its enclosing scope."
}
```

## Deployment

| Setting | Backend · Render | Frontend · Vercel |
| --- | --- | --- |
| Root directory | `Backend` | `Frontend` |
| Install dependencies | `npm install` | `npm install` |
| Start or build command | `npm start` | `npm run build` |
| Output | Web service | `dist` |

- **Render** — Set `NODE_ENV=production`, use the frontend origin for `CORS_ORIGIN`, and supply the database URI, Groq key, and production JWT settings. Allow the service's outbound IPs in Atlas.
- **Vercel** — Set `VITE_API_URL=/api`. The [rewrite configuration](Frontend/vercel.json) forwards API requests to Render and serves the React app for client-side routes.
- **Deploying a fork** — Change the API destination in `Frontend/vercel.json` to your own backend before deploying. The checked-in configuration points to the live XtremeGPT service.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `GET /api/user/current-user` returns 401 before login | This is expected when the browser has no active session. |
| Chat requests return 401 after login | Check whether the request carries the access cookie. In production, verify that requests go through `/api` on the frontend domain. |
| The backend cannot connect to Atlas | Check cluster status, the IP access list, and the URI format described above. |
| A follow-up question misses earlier context | Include the relevant details in your prompt. The model receives one message per request. |

## Author

Built by [Rudraksh Raina](https://github.com/RudrakshRaina07).
