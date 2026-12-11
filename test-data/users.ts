/**
 * users.ts
 * --------
 * Test data lives here, NOT inside the tests.
 * To test with another user, change the data here and the tests stay the same.
 */
import { config } from '../config/config';

/** A user who CAN log in (comes from config, so it can be changed in one place). */
export const validUser = {
  username: config.username,
  password: config.password,
};

/** Logins that must FAIL with the message "Invalid credentials". */
export const invalidUsers = [
  { description: 'wrong password (admin / admin)', username: 'admin', password: 'admin' },
  { description: 'unknown username', username: 'notARealUser', password: 'admin123' },
  { description: 'wrong password for Admin', username: 'Admin', password: 'wrongPassword' },
];

/** The links we expect in the left side menu after login. */
export const expectedMenuItems = ['Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info', 'Dashboard'];
