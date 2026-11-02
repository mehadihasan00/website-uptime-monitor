# Alerts — Notes
Files: `lib/alerts/index.ts`, `telegram.ts`, `discord.ts`

## When is an alert sent?
Only on a real **state change** (see `STATE_MACHINE.md`):
- `went_down`  → 🔴 DOWN
- `recovered`  → 🟢 RECOVERED

## sendAlert(event)
```ts
type AlertEvent = {
  kind: "down" | "recovered";
  siteName: string; baseUrl: string; path: string;
  error?: string | null;
}
```
Builds a text message, then sends to **all configured channels at once** with
`Promise.allSettled`. One failing channel never breaks the check run or the other
channel — errors are only logged (`[alert]`).

Example text:
```
🔴 DOWN: My Site /api/health
https://example.com/api/health
Reason: Expected status 200, got 503
```

## Telegram
- Env: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
- Calls `https://api.telegram.org/bot<TOKEN>/sendMessage`, link previews disabled.
- Missing env vars → silently skipped.
- Setup: create a bot with @BotFather, send it a message, get your chat id.

## Discord
- Env: `DISCORD_WEBHOOK_URL`
- URL must start with `https://discord.com/api/webhooks/` (or `discordapp.com`),
  otherwise it throws — so the env var cannot be turned into a request to any URL.
- Sends an embed: red for down, green for recovered, with timestamp.
- `allowed_mentions: { parse: [] }` — text from a failing response can never ping
  `@everyone` or roles.
- Reason text is cut to 500 characters.

## Both channels
8-second timeout on every request.

## Good to know
Channels are configured through **environment variables**, so alerts go to one
shared Telegram chat / Discord channel, not per user. Per-user channels would need
a settings table.
