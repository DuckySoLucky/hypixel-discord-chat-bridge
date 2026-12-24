<div align="center">

<img width="100%" src="docs/assets/banner.svg" alt="Hypixel Discord Chat Bridge">

A two-way chat bridge between [Hypixel](https://hypixel.net/) guild chat and a [Discord](https://discord.com/) channel.

[![CI](https://github.com/DuckySoLucky/hypixel-discord-chat-bridge/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/DuckySoLucky/hypixel-discord-chat-bridge/actions/workflows/ci-cd.yml)
[![Node.js](https://img.shields.io/badge/node-24%20%7C%2026-f2a71b?style=flat&logo=nodedotjs&logoColor=white)](docs/Installation.md)
[![discord.js](https://img.shields.io/badge/discord.js-v14-5865f2?style=flat&logo=discord&logoColor=white)](https://discord.js.org)
[![License](https://img.shields.io/badge/license-MIT-5865f2?style=flat)](LICENSE)

[Installation](docs/Installation.md) | [Configuration](docs/Configuration.md) | [Commands](docs/Commands.md) | [FAQ](docs/FrequentlyAskedQuestions.md) |
[Extending](docs/ExtendingTheBridge.md) | [Contributing](docs/CONTRIBUTING.md)

</div>

<!-- prettier-ignore -->
> [!WARNING]
> This software allows access to Hypixel using Mineflayer, a non-standard Minecraft client. Using this application carries the risk of your Minecraft account
> being banned from Hypixel. Therefore, use it at your own discretion. I hold no responsibility for any bans resulting from its usage.

## How it works

The application utilizes [discord.js v14](https://github.com/discordjs/discord.js) for communicating with Discord, and
[mineflayer](https://github.com/PrismarineJS/mineflayer) for communicating with Hypixel. A Minecraft account sits in your guild and passes messages on in both directions.

```mermaid
flowchart LR
    subgraph Hypixel
        guild[Guild chat]
        officer[Officer chat]
    end
    subgraph Bridge
        mineflayer <--> discordjs[discord.js]
    end
    subgraph Discord
        guildChannel[Guild channel]
        officerChannel[Officer channel]
        logging[Logging channel]
    end
    guild <--> mineflayer
    officer <--> mineflayer
    discordjs <--> guildChannel
    discordjs <--> officerChannel
    discordjs --> logging
```

## Features

- Guild and officer chat, each with its own Discord channel
- Messages sent by the bot, by webhook or rendered like Minecraft chat
- SkyBlock, Bed Wars, Duels and other stats from guild chat, for example `!networth` or `!bedwars`
- Guild management from Discord: `/invite`, `/kick`, `/mute`, `/promote`, `/set-rank`
- Account linking with `/verify` and roles that update themselves
- Guild requirements, inactivity notices, a blacklist and a word filter
- Alerts for Hypixel news, status updates and new SkyBlock versions
- Plugins with your own commands, buttons and scripts

All commands with their aliases and permissions are in the [command list](docs/Commands.md).

## Quick start

You need [Node.js](https://nodejs.org/en/download) v24.22.1+ or v26.12.1+, [pnpm](https://pnpm.io/installation) and [a Minecraft account](https://minecraft.net).

```bash
git clone https://github.com/DuckySoLucky/hypixel-discord-chat-bridge.git
cd hypixel-discord-chat-bridge
pnpm install --frozen-lockfile
pnpm generate:config
pnpm start
```

`pnpm generate:config` asks for your settings and writes `config.json`. There is also a Docker image, `ghcr.io/duckysolucky/hypixel-discord-chat-bridge`. Both ways are
explained step by step in the [installation guide](docs/Installation.md), and signing in the Minecraft account in the
[FAQ](docs/FrequentlyAskedQuestions.md#how-do-i-add-a-minecraft-account).

## Credits

- [discord.js](https://discord.js.org)
- [mineflayer](https://prismarinejs.github.io/mineflayer)
- [Hypixel API](http://api.hypixel.net)
- [Hypixel API Reborn](https://github.com/Hypixel-API-Reborn/hypixel-api-reborn)
- [Mowojang API](https://mowojang.racon.rip)
- [DawJaw](https://dawjaw.net)
- [Soopy](https://soopy.dev)

If you found this project helpful or interesting, please consider giving it a star. It helps other developers find the project and shows your appreciation for the work
that went into it. Thank you!
