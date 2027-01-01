import { getCurrentUser } from '../services/auth.js';

// What each role may do. This is the only place where the rules are written.
// It only controls the screen. A real API must check the same rules itself.
const PERMISSIONS = {
  user: ['product:view'],
  moderator: ['product:view', 'product:add', 'product:edit'],
  admin: ['product:view', 'product:add', 'product:edit', 'product:delete', 'user:view'],
};

// can('product:delete') -> true or false for the person who is logged in.
// An unknown role gets no permissions at all.
export function can(action) {
  const role = getCurrentUser()?.role;
  return PERMISSIONS[role]?.includes(action) ?? false;
}

// Removes every element with data-permission="..." that this role may not use.
export function removeForbiddenElements() {
  document.querySelectorAll('[data-permission]').forEach((element) => {
    if (!can(element.dataset.permission)) element.remove();
  });
}
