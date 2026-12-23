import { randomUUID } from 'node:crypto';
import { faker } from '@faker-js/faker';
import type { NewAddress, NewUser } from '../api/schemas/user';
import { withinLength } from './text';

export function uniqueEmail(): string {
  return `qa.${randomUUID()}@example.com`;
}

export function strongPassword(): string {
  return `${faker.internet.password({ length: 12, memorable: false })}Aa1!`;
}

export function buildAddress(overrides: Partial<NewAddress> = {}): NewAddress {
  return {
    street: withinLength(() => faker.location.street(), 70),
    house_number: withinLength(() => faker.location.buildingNumber(), 10),
    city: withinLength(() => faker.location.city(), 40),
    state: withinLength(() => faker.location.state(), 40),
    country: withinLength(() => faker.location.country(), 40),
    ...overrides,
  };
}

export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  return {
    first_name: withinLength(() => faker.person.firstName(), 40),
    last_name: withinLength(() => faker.person.lastName(), 20),
    dob: faker.date.birthdate({ mode: 'age', min: 19, max: 74 }).toISOString().slice(0, 10),
    phone: faker.string.numeric(10),
    email: uniqueEmail(),
    password: strongPassword(),
    address: buildAddress(),
    ...overrides,
  };
}
