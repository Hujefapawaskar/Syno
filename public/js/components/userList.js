import { escapeHtml } from '../utils/html.js';

// One user as a table row (tablet and desktop).
export function userRow(user) {
  return `
    <tr>
      <td class="w-full max-w-0">${userInfo(user)}</td>
      <td>${roleBadge(user.role)}</td>
      <td class="hidden whitespace-nowrap xl:table-cell">${escapeHtml(user.company?.title)}</td>
      <td class="text-muted whitespace-nowrap tabular-nums">${escapeHtml(user.phone)}</td>
    </tr>`;
}

// The same user as a card (phones).
export function userCard(user) {
  return `
    <li class="card flex items-center gap-3 p-3">
      <div class="min-w-0 flex-1">${userInfo(user)}</div>
      ${roleBadge(user.role)}
    </li>`;
}

function userInfo({ firstName, lastName, email, image }) {
  return `
    <div class="flex items-center gap-3">
      <img src="${escapeHtml(image)}" alt="" width="40" height="40" loading="lazy" class="bg-tile size-10 shrink-0 rounded-full" />
      <div class="min-w-0">
        <p class="truncate font-medium">${escapeHtml(`${firstName} ${lastName}`)}</p>
        <p class="text-muted truncate text-xs">${escapeHtml(email)}</p>
      </div>
    </div>`;
}

function roleBadge(role) {
  return `<span class="role role-${escapeHtml(role)}">${escapeHtml(role)}</span>`;
}

export const skeletonUserRow = `
  <tr>
    <td class="w-full max-w-0">
      <div class="flex items-center gap-3">
        <div class="skeleton size-10 rounded-full"></div>
        <div class="skeleton h-4 w-2/5"></div>
      </div>
    </td>
    <td colspan="3"><div class="skeleton h-4 w-72"></div></td>
  </tr>`;

export const skeletonUserCard = `
  <li class="card flex items-center gap-3 p-3">
    <div class="skeleton size-10 rounded-full"></div>
    <div class="skeleton h-4 w-1/2"></div>
  </li>`;
