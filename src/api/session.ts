import type { UsersClient } from './clients/users';
import type { Credentials } from './schemas/user';

const RENEW_BEFORE_EXPIRY_MS = 30_000;

interface CachedToken {
  value: string;
  expiresAt: number;
}

export class Session {
  private cached: CachedToken | undefined;

  constructor(
    private readonly users: UsersClient,
    readonly credentials: Credentials,
  ) {}

  readonly accessToken = async (): Promise<string> => {
    if (!this.cached || Date.now() >= this.cached.expiresAt - RENEW_BEFORE_EXPIRY_MS) {
      const token = await this.users.login(this.credentials).then((result) => result.ok());
      this.cached = {
        value: token.access_token,
        expiresAt: Date.now() + token.expires_in * 1000,
      };
    }
    return this.cached.value;
  };
}
