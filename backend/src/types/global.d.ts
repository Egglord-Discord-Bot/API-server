import type { FullSession } from './accessors/Session';

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      DATABASE_URL: string;
      FRONTEND_URL: string;
      PORT: string;
      BETTER_AUTH_SECRET: string;
      NEXT_PUBLIC_COMPANY_NAME: string;
      DEBUG: string;
      REDDIT_ID: string;
      REDDIT_SECRET: string;
      DISCORD_TOKEN: string;
      TWITCH_ID: string;
      TWITCH_SECRET: string;
      WEATHER_TOKEN: string;
      R6_EMAI: string;
      R6_PASSWORD: string;
      STEAM_TOKEN: string;
      FORTNITE_TOKEN: string;
      RIOT_TOKEN: string;
      GENIUS_API_SECRET: string;
    }
  }

  namespace Express {
    interface Request {
      session: FullSession | null
    }
  }
}

export {};