# INTIMIDATOR MD v2.0.0

A black-and-red, mafia-inspired WhatsApp bot built on Baileys. The style is theatrical; permissions are enforced by the configured owner identity, not by who messages the bot first.

## Quick start

```bash
npm install
cp .env.example .env
```

Edit `.env` before starting:

- `OWNER_NUMBER` — **your own WhatsApp number**, country code included, digits only (for example, South African numbers start with `27`; do not include `+`).
- `DEV_NUMBER=27845933163` — developer contact shown by `.owner` / `.dev`.
- `BOT_NAME=INTIMIDATOR MD`
- `PREFIX=.`

If you deploy to a hosting panel, set the same values in the panel's environment variables. An explicitly configured `OWNER_NUMBER` overrides a stale `owner.json` on startup. Keep `.env`, `owner.json`, session files, and credentials private.

## Login

Run `npm start` and follow the pairing-code prompts, or provide your own session string using `SESSION_ID` or `session_id.txt`. Never share your session string: it grants access to the connected WhatsApp account.

## Commands

Send `.menu` or `.help` to display the styled command directory. Use `.owner` / `.dev` to receive the developer contact card.

## Owner security

The bot no longer promotes the first person who messages it to owner, and legacy “ultimate fix” logic no longer rewrites owner permissions at runtime. If no `OWNER_NUMBER` is configured and there is no `owner.json`, the WhatsApp account connected on first setup becomes the initial owner. To explicitly set yourself as owner, configure `OWNER_NUMBER` before starting.

## Deploying

A `render.yaml` is included. Set `OWNER_NUMBER` and `DEV_NUMBER` as private environment variables in your hosting dashboard before deploying.


## Developer controls

Set `DEV_NUMBER=27845933163` (digits only) to configure the developer superuser. The developer bypasses private/silent mode and owner-only command gates. The configured developer alone can change the bot display name, menu footer, and bot profile picture. Keep session strings and deployment environment variables private.


## Render: bot + pairing website in one service

Deploy this repository as a **Web Service** using the included `render.yaml`. The `npm start` command starts the bot and the pairing site together on Render's single `PORT`; the public website is served from `/`. Set `OWNER_NUMBER` to your own WhatsApp number and `SESSION_ID` to your private session string in Render's environment settings. `DEV_NUMBER` defaults to `27845933163`. Never publish or share your session string.

Developer-only commands: `.setbotname`, `.setfooter`, `.setpp` (alias for `.setppbot`). Other owner commands remain owner commands, and the configured developer can also use owner commands and bypass bot access modes.
# Intimidator
# Intimidator
