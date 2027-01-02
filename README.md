# Team Store

A product dashboard for a team. You log in, search and filter products, and add, edit or delete them. What you can do depends on your role.

**Live demo:** https://syno-team-store.vercel.app

This is my solution for Task 2 (front end). The data comes from the [DummyJSON](https://dummyjson.com) API.

**Built with:** HTML, CSS, Tailwind CSS 4 and vanilla JavaScript (ES modules). GSAP does the animations. There is no framework and no bundler.

![Product dashboard in light mode](docs/screenshots/dashboard-light.png)

## Run it on your computer

You need Node.js 22 or newer.

```bash
git clone https://github.com/Hujefapawaskar/Syno.git
cd Syno
npm install
npm run dev
```

The site opens at http://localhost:3000. The page reloads when you change a file.

`npm run build` creates the small CSS file for production. Node is only used for Tailwind and the local web server. The browser loads the HTML and JavaScript files exactly as they are in the `public` folder.

## Test logins

| Role      | Username  | Password      |
| --------- | --------- | ------------- |
| Admin     | `emilys`  | `emilyspass`  |
| Moderator | `oliviaw` | `oliviawpass` |
| User      | `averyp`  | `averyppass`  |

The login page has a button for each of them. All other accounts from https://dummyjson.com/users work too.

## What each role can do

|                                  | User | Moderator | Admin |
| -------------------------------- | :--: | :-------: | :---: |
| View, search and filter products |  ✓   |     ✓     |   ✓   |
| Add and edit products            |      |     ✓     |   ✓   |
| Delete products                  |      |           |   ✓   |
| View the user list               |      |           |   ✓   |

These rules are written in one place: [`public/js/utils/permissions.js`](public/js/utils/permissions.js).

### Why the server must check the role too

The checks in this project only decide what you see on the screen. They make the interface clear, but they do not protect anything:

- **The code runs on the visitor's computer.** Anyone can open the browser tools, change the `can()` function so it always answers "yes", and every hidden button is back.
- **Nobody needs my page to call the API.** This command deletes a product without any login, and no line of my JavaScript runs:

  ```bash
  curl -X DELETE https://dummyjson.com/products/1
  ```

  DummyJSON allows this because it is a test API and saves nothing. A real shop would lose the product.

- **Hidden data must not be sent at all.** `https://dummyjson.com/users` gives everybody the passwords and bank details of all users. Not showing them on the page does not help.

So a real API has to check every single request: read the access token, verify its signature, look up the role of that user, and answer `403 Forbidden` when the role is not allowed. The front end should only be the friendly first step.

## Features

**Login and session**

- Form validation, a loading state, and the error message from the API
- Every request sends the access token as a `Bearer` header. The profile and the role come from `/auth/me`
- An expired token is refreshed and the request is sent again. If that fails too, you are logged out
- Without a valid token you always land on the login page
- Logging out clears everything the site stored in the browser, and also logs out other open tabs

**Products**

- Search while you type (debounced), category filter, sorting and pagination
- Table or cards. Phones always get cards
- Add and edit in a modal, delete after a confirmation
- Totals on top of the page: number of products, stock value, average rating and stock levels

**Interface**

- Loading, empty and error states, with a button to try again
- Dark mode that follows your system until you choose one yourself
- Works from 320 px phones to large screens, and with the keyboard only. The axe accessibility check finds no problems, in light and dark mode
- Animations are switched off for people who ask their system for less motion
- A 404 page that prints a receipt

## More screenshots

| Dark mode with cards | Login |
| --- | --- |
| ![Dark mode with product cards](docs/screenshots/dashboard-dark.png) | ![Login page](docs/screenshots/login.png) |
| **Edit a product** | **Confirm before deleting** |
| ![Form to edit a product](docs/screenshots/edit-product.png) | ![Question before deleting a product](docs/screenshots/delete.png) |
| **User list, only for admins** | **Products for the role "user": no buttons** |
| ![User list](docs/screenshots/users.png) | ![Products without add, edit and delete buttons](docs/screenshots/role-user.png) |

**Phone**

![Products, menu and form on a phone](docs/screenshots/mobile.png)

**Page not found**

![404 page with a printed receipt](docs/screenshots/404.png)

## Folder structure

```
public/                 everything the browser loads, this folder is deployed
  index.html            the dashboard with two screens: products and users
  login.html
  404.html
  assets/               font, icons, favicon
  js/
    config.js           settings: API address, page size, limits
    themeInit.js        sets dark mode before the page is painted
    pages/              one start file for each HTML page
    views/              the two dashboard screens
    components/         parts of a screen: list, form, dialogs, pagination
    services/           data: API calls, session, products, users
    utils/              small helpers: permissions, forms, formatting, animations
    vendor/             GSAP
styles/input.css        Tailwind setup, theme colours and custom CSS
bs-config.js            settings of the local web server
vercel.json             settings for the deployment
```

## How some parts work

- **One function for all API calls.** [`services/api.js`](public/js/services/api.js) adds the token, reads the JSON, refreshes an expired token and turns every problem into a normal error. When several requests fail at the same time, they share one refresh.
- **Changes stay visible, although the API saves nothing.** DummyJSON answers add, edit and delete as if they worked. [`services/localChanges.js`](public/js/services/localChanges.js) remembers those answers and puts them on top of every list, so a deleted product does not come back on the next search.
- **Search inside a category.** DummyJSON cannot do both at once. When both are used, the page loads all search results and filters the category itself.
- **Slow answers never win.** A new search cancels the previous request, so old results cannot replace newer ones.
- **Text from the API is always escaped.** A product called `<script>` is shown as text and never runs.

## Known gaps

- Added, edited and deleted products are back to normal after a browser refresh, because DummyJSON does not save them.
- The tokens are in `localStorage`. This is simple and survives a refresh, but a harmful script on the page could read them. With my own server I would use an `httpOnly` cookie.
- New products are always at the top of page 1, whatever the sort order is.
- If you change the category of a product, the filter still finds it under the old category, because the API does the filtering.
- After deleting, a page can show fewer than 12 products.
- There is no image upload. New products show an icon.
- The search and the page number are not in the address, so a refresh starts at page 1.
- There are no automated tests in this repository.

## Deployment

The site runs on Vercel and updates with every push to `main`. To deploy your own copy, import the repository there and press Deploy, there is nothing to fill in. `vercel.json` sets the build command, the output folder, clean addresses such as `/login`, and the security headers. Vercel shows `404.html` for unknown addresses by itself.

## Credits

Font: [Geist](https://github.com/vercel/geist-font) (SIL Open Font License). Icons: [Lucide](https://lucide.dev) (ISC). Animations: [GSAP](https://gsap.com).
