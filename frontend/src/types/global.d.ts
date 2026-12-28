declare global {
  namespace NodeJS {
    interface ProcessEnv {
      // Environment variables for the frontend application
      BETTER_AUTH_URL: string
      BETTER_AUTH_SECRET: string
      DATABASE_URL: string
      NEXT_PUBLIC_COMPANY_NAME: string

      // Backend URL
      NEXT_PUBLIC_BACKEND_URL: string
      BACKEND_INTERNAL_URL: string
      INTERNAL_AUDIT_LOG_SECRET: string

      // Discord OAuth2
      DISCORD_CLIENT_ID: string
      DISCORD_CLIENT_SECRET: string
    }
  }
}

export {};