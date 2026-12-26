<h1 align="center">
  <br>
  Egglord API Server
  <br>
</h1>

<h3 align="center">The API platform and web dashboard that power Egglord.</h3>

<div align="center">

[![Discord](https://img.shields.io/discord/658113349384667198.svg?label=&logo=discord&logoColor=ffffff&color=7389D8&labelColor=6A7EC2)](https://discord.gg/8g6zUQu)

</div>

<p align="center">
  <a href="#about">About</a>
  •
  <a href="#features">Features</a>
  •
  <a href="#license">License</a>
</p>

## About

Egglord API Server is a two-part platform consisting of a TypeScript API backend and a Next.js web dashboard.

The backend provides authenticated REST endpoints, rate limiting, API usage tracking, real-time Socket.IO communication, image generation, social and game integrations, and NSFW detection. The frontend provides the documentation, account settings, notifications, Discord authentication, API key management, and administrator tools.

If you like this repository, feel free to leave a star ⭐ to help support Egglord.

## Features

<table align="center">
  <tr>
    <td>
      <h3  align="center" valign="middle">Games</h3>
      <ul>
        <li>Fortnite player statistics</li>
        <li>Minecraft server status</li>
        <li>Rainbow Six Siege statistics</li>
        <li>League of Legends statistics</li>
      </ul>
    </td>
    <td>
      <h3  align="center" valign="middle">Images &amp; Media</h3>
      <ul>
        <li>Image effects and meme templates</li>
        <li>QR code generation</li>
        <li>URL and multipart image uploads</li>
        <li>NSFW classification and image feeds</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td>
      <h3  align="center" valign="middle">Information &amp; Social</h3>
      <ul>
        <li>Weather, places, and translation</li>
        <li>Lyrics, radio, npm, and definitions</li>
        <li>Discord, GitHub, and Reddit</li>
        <li>Steam and Twitch</li>
      </ul>
    </td>
    <td>
      <h3  align="center" valign="middle">Administration</h3>
      <ul>
        <li>User, session, and API key management</li>
        <li>Endpoint and request history</li>
        <li>Audit logs and system tools</li>
        <li>Real-time notifications and Reddit OAuth</li>
      </ul>
    </td>
  </tr>
</table>

## Technology

- **Backend:** Node.js, Express 5, TypeScript, Prisma 7, MySQL, Socket.IO
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Authentication:** Better Auth with Discord OAuth
- **Database:** MySQL with Prisma migrations

## Other Projects

- [Egglord Bot](https://github.com/Spiderjockey02/Discord-Bot) - The main Discord bot
- [Auto Poster](https://github.com/Egglord-Discord-Bot/auto-poster-and-notifications) - Social media posting and notifications

## License

Released under the [Apache License 2.0](https://github.com/Egglord-Discord-Bot/API-server/blob/master/docs/LICENSE).