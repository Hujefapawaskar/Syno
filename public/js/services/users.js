import { PAGE_SIZE } from '../config.js';
import { apiRequest } from './api.js';

// Without "select" the API also sends passwords and bank details of every user.
const FIELDS = 'firstName,lastName,email,image,role,phone,company';

// One page of users: { users, total, pageCount }.
export async function getUsers({ page, search }, signal) {
  const query = new URLSearchParams({
    limit: PAGE_SIZE,
    skip: (page - 1) * PAGE_SIZE,
    select: FIELDS,
  });
  if (search) query.set('q', search);

  const { users, total } = await apiRequest(`/users${search ? '/search' : ''}?${query}`, { signal });
  return { users, total, pageCount: Math.ceil(total / PAGE_SIZE) };
}
