# Digillion

Seven daily questions. Dig deeper with rare answers, or join friends in Cave Ring and race the clock. Supports 2–8 players per party.

## Deploy the Activity

1. Create an application named Digillion in the [Discord Developer Portal](https://discord.com/developers/applications). Use digillion-icon.png for the app icon. Enable Activities and set up the default launch entry point. Add https://127.0.0.1 under OAuth2 Redirects as outlined in the [Discord guide](https://docs.discord.com/developers/activities/building-an-activity). The client requests identify.
2. Push this folder as the repository root. Deploy it as a single Node 24 web service with a public HTTPS hostname. The included Dockerfile builds and runs the client and API together. For native Node hosting use npm ci --include=dev followed by npm run build, then npm start. Use /healthz for health checks. The service listens on PORT, default 3001.
3. Set NODE_ENV=production, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET and DISCORD_BOT_TOKEN in the host's environment before starting. Use the application ID, OAuth2 secret and bot token from the same app. The token verifies Activity membership. Keep secrets out of Git. For Docker Compose only, copy .env.example to .env on the host, fill in the values and run docker compose up -d --build behind an HTTPS reverse proxy on port 3001.
4. In Activities → URL Mappings, map / to your HTTPS service hostname. Save changes. Enable the platforms you have tested. See [Discord networking](https://docs.discord.com/developers/activities/development-guides/networking).
5. Test with two authorized Discord accounts in a private voice channel. Launch Digillion, then have the second account press Join. Both players should see the main menu. Choose Party mode on each account to enter the shared lobby. Check usernames, host controls, a correct answer, a timeout and a rematch. The first player to enter Party mode hosts. Leaving the lobby explicitly passes hosting to the next player.

## Local preview

With Node 24 and no Discord environment variables, run npm ci, npm test, npm run build and npm start. Open http://127.0.0.1:3001 and press P in two separate tabs. Local players get automatic miner numbers. Only use this mode on loopback.

## Data and operation

Run one instance. Sessions and parties are held in process memory and reset on restart. Sessions expire after six hours and idle rooms after 30 minutes. No database is required. Solo scores are unranked. Today’s run is stored per account in the browser and cleared at UTC rollover or on the next open. Question templates can repeat. Cave Ring uses the same UTC questions as solo at match start. Matches in progress keep their set. Only timeouts cost a heart. No live question service is needed.
