import type { Session } from '@/auth/server';

export interface PageProps {
  user: Session['user'] | undefined
}

export interface AuthenticatedPageProps extends PageProps {
  user: NonNullable<PageProps['user']>
}
