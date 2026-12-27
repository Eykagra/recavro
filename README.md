# Recavro

[Recavro](https://recavro.in) turns a project brief, expected traffic, region and budget into an AWS architecture plan. Explore the service diagram, review estimated monthly costs, ask follow-up questions and export the plan as Markdown. No account is required.

## Running locally

Use Node.js 24 or newer. Install dependencies, run the tests and build the frontend.

```sh
npm ci
npm test
npm run build
```

Set at least one provider key in the server environment and run `npm start`. To load keys from a local `.env` file, use `node --env-file=.env server.mjs` instead. Open [the local planner](http://127.0.0.1:3001). The tests use simulated provider responses and need no keys.

| Provider | Secret variable | Optional model variable | Default model |
| --- | --- | --- | --- |
| Mistral AI | MISTRAL_API_KEY | MISTRAL_MODEL | mistral-small-latest |
| OpenAI | OPENAI_API_KEY | OPENAI_MODEL | gpt-5.4-mini |
| Google Gemini | GEMINI_API_KEY | GEMINI_MODEL | gemini-3.8-flash |

The provider selector in Preferences defaults to the first configured provider in the table. The server sends each request directly to the selected provider via Chat Completions, using Google's compatibility endpoint for Gemini. There is no automatic provider fallback. Each plan retains its provider for follow-up chat and exports. Older plans default to Mistral. A configured key enables selection but does not guarantee API access or available balance.

Run `npm run dev` for frontend work. For generation and chat use the built site through Node. Keep keys out of Vite, source control and browser storage.

## Data and usage

- POST /api/plan sends the brief and planning preferences to the selected provider. POST /api/ask includes the current project, any active plan and up to seven conversation messages. Both accept a provider field of mistral, openai or gemini. GET /api/status lists configured provider IDs.
- The application does not save project text on the server. History holds up to 15 generated plans, including their briefs, in local storage under this origin. Each can be removed from History. Chat and deployment check marks are temporary.
- The server listens on loopback. When serving it through a reverse proxy, have the proxy set the rightmost forwarded client IP. Limits are 12 requests per client per 10 minutes, 35 per minute and 400 per 24 hours globally, and five concurrent requests. Counters reset at process restart. A malformed generated plan can incur one extra model call.
- Estimates are based on AI assumptions. They do not query the AWS billing API. No AWS resources are provisioned.
