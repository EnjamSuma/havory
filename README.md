# Havory

**What you have, made tasty.**

Havory is a recipe-matching web app. Users pick the ingredients they have on hand, apply filters (cuisine, course, cook time, dietary needs), and get recipes ranked by how many of their ingredients each recipe uses, with the missing ingredients listed.

Built for the Web Programming final project.

Author: Suma Enjam

Demo video: submitted on the course page together with this GitHub link.

## Pages

**Open to everyone:** welcome page (`/`), login, register

**Login required:** recipe list, recipe detail, add recipe, edit recipe, ingredient matcher, favorites

That is nine pages in total, six of them available only to logged-in users.

## Features

**Accounts and security**
- Register, log in, and log out (a Logout link is on every logged-in page)
- The logged-in user's name is shown in the navigation bar on every page
- The login lasts until the user logs out or closes the browser (session cookie with no expiry)
- Passwords are hashed with bcrypt, and login is session-based
- Every page except the welcome, login, and register pages requires login, and visitors who are not logged in are redirected to the login page
- The server also refuses create, update, and delete requests from users who are not logged in
- All database queries use parameterized statements

**Recipes (create, read, update, delete)**
- Create a recipe with title, cuisine, course, cook time, ingredients with amounts, and instructions
- Browse all recipes and open a detail page for any recipe
- Edit and delete your own recipes (enforced on the server, not just hidden in the page)
- Mark a recipe public or private (private recipes are visible only to their owner)

**Recipe matcher**
- Select the ingredients you have, with a search box to find them quickly
- Recipes are ranked by ingredient overlap and show "You have X of Y" and the missing items
- Filters: cuisine, course, and maximum cook time
- Dietary filters: hide recipes that contain nuts, dairy, gluten, or meat
- Save your filters as your default, and they are applied automatically next time
- Recipe pages show which ingredients you have and which you still need

**Community features**
- Favorites: save recipes and revisit them on the My favorites page
- Likes: like recipes and see how many likes each one has
- Add new ingredients to the shared ingredient list

**Design**
- Welcome page for visitors
- Light and dark theme toggle on every page (remembered between visits)

## Tech stack

- Node.js and Express
- MySQL (mysql2)
- express-session and bcrypt
- Plain HTML, CSS, and JavaScript (no framework)

## Setup

1. Install [Node.js](https://nodejs.org) and MySQL.
2. In MySQL Workbench, open `schema.sql` and run the whole file (click in the editor so that nothing is highlighted, then use the first lightning-bolt button). This creates the `havory` database, all tables, and a starting ingredient list.
3. In the project folder, install dependencies:
   ```
   npm install
   ```
4. Copy `db.config.example.js` to a new file named `db.config.js` and enter your MySQL username and password.
5. Start the server:
   ```
   node server.js
   ```
6. Open http://localhost:3000, register an account, and log in.

## Trying it out

1. While logged out, open `/recipes/new` or `/recipes` and confirm you are sent to the login page.
2. Register and log in. Your username appears in the navigation bar.
3. Add a recipe, open it, edit it, and delete it.
4. Open **Find recipes**, tick some ingredients, choose filters, and view the ranked results.
5. Log in as a second user to confirm that private recipes are hidden and that other users' recipes cannot be edited or deleted.
6. Click **Logout** to end the session.

## Project structure

```
havory/
  server.js               routes, login protection, matcher query
  db.js                   MySQL connection
  db.config.example.js    template for database credentials
  db.config.js            your own credentials (not uploaded to GitHub)
  schema.sql              database tables and starting data
  public/                 pages open to everyone
    index.html            welcome page
    login.html
    register.html
    style.css
    theme.js              light/dark theme toggle and username display
  views/                  pages that require login
    recipes.html          recipe list
    recipe.html           recipe detail
    add-recipe.html       create form
    edit-recipe.html      update form
    match.html            ingredient matcher
    favorites.html        saved recipes
```

## Database tables

| Table | Purpose |
|---|---|
| `users` | Accounts (username and password hash) |
| `recipes` | Recipes, with owner and public/private flag |
| `ingredients` | Shared ingredient list, with dietary flags (nuts, dairy, gluten, meat) |
| `recipe_ingredients` | Which ingredients each recipe uses, and the amounts |
| `favorites` | Each user's saved recipes |
| `likes` | Which users liked which recipes |
| `user_defaults` | Each user's saved default filters |

## Known limitations

- Dietary filters are a **preference filter, not an allergy-safety guarantee**. They rely on the dietary tags on each ingredient, and ingredients added by users start without tags. People with serious allergies should always check the full ingredient list.
- Ingredient names are matched exactly, so spelling variants (for example "chilli" and "chili") count as different ingredients.
- The server runs locally over HTTP. The session secret is written in `server.js`, and it should be moved to an environment variable before any real deployment.

## Possible future work

- Auto-generated grocery list of missing ingredients for selected recipes
- Moderation of user-submitted ingredients
- Admin role for managing recipes and ingredients
- CSRF protection, login rate limiting, and automated tests