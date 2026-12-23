import { z } from 'zod';
import { ApiClient } from '../client';
import { messageSchema } from '../schemas/common';
import {
  registeredUserSchema,
  tokenSchema,
  userSchema,
  type Credentials,
  type NewUser,
} from '../schemas/user';

export class UsersClient extends ApiClient {
  login(credentials: Credentials) {
    return this.send('POST', '/users/login', { schema: tokenSchema, data: credentials });
  }

  register(user: NewUser) {
    return this.send('POST', '/users/register', { schema: registeredUserSchema, data: user });
  }

  me() {
    return this.send('GET', '/users/me', { schema: userSchema });
  }

  logout() {
    return this.send('GET', '/users/logout', { schema: messageSchema });
  }

  delete(id: string) {
    return this.send('DELETE', `/users/${id}`, { schema: z.unknown() });
  }
}
