# Havory

**What you have, made tasty.**

Havory is a recipe-matching web app. Users pick the ingredients they have on hand, apply filters (cuisine, course, cook time, dietary needs), and get recipes ranked by how many of their ingredients each recipe uses, with the missing ingredients listed.

Built for the Web Programming final project.

Author: Suma Enjam

## Features

**Accounts and security**
- Register, log in, and log out (a Logout link is on every logged-in page)
- Passwords are hashed with bcrypt, and login is session-based
- Every page except login and register requires login, and unauthenticated visitors are redirected to the login page
- All database queries use parameterized statements

**Recipes (create, read, update, delete)**
- Create a recipe with title, cuisine, course, cook time, ingredients with amounts, and instructions
- Browse all recipes and open a detail page for any recipe
- Edit and delete your own recipes (enforced on the server, not just hidden in the page)
- Mark a recipe public or private (private recipes are visible only to their owner)

**Recipe matcher**
- Select the ingredients you have, with a search box to find them quickly
- Recipes are ranked by ingredient overlap and show "You have X of Y" and the missing items
- Filters: cuisine, course (appetizer, main course, dessert), and maximum cook time
- Dietary filters: hide recipes that contain nuts, dairy, gluten, or meat
- Save your filters as your default, and they are applied automatically next time
- Recipe pages show which ingredients you have and which you still need

**Community features**
- Favorites: save recipes and revisit them on the My favorites page
- Add new ingredients to the shared ingredient list
- Likes: like recipes and see how many likes each one has

## Design

- Welcome page for visitors, and a light/dark theme toggle on every page (remembered between visits)

## Tech stack

- Node.js and Express
- MySQL (mysql2)
- express-session and bcrypt
- Plain HTML, CSS, and JavaScript (no framework)

## Setup

1. Install [Node.js](https://nodejs.org) and MySQL.
2. In MySQL Workbench, open and run `schema.sql`. This creates the `havory` database, all tables, and a starting ingredient list.
3. In the project folder, install dependencies:
   ```
   npm install
   ```
4. Copy `db.config.example.js` to a new file named `db.config.js` and enter your MySQL username and password.
5. Start the server:
   ```
   node server.js
   ```
6. Open http://localhost:3000 and register an account.

## Project structure

```
havory/
  server.js               routes, login protection, matcher query
  db.js                   MySQL connection
  db.config.example.js    template for database credentials
  schema.sql              database tables and starting data
  public/                 pages open to everyone
    login.html
    register.html
    style.css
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
| `user_defaults` | Each user's saved default filters |
| `likes` | Which users liked which recipes |

## Known limitations

- Dietary filters are a **preference filter, not an allergy-safety guarantee**. They rely on the dietary tags on each ingredient, and ingredients added by users start without tags. People with serious allergies should always check the full ingredient list.
- Ingredient names are matched exactly, so spelling variants (for example "chilli" and "chili") count as different ingredients.
- The server runs locally, and the session secret in `server.js` should be changed before any real deployment.

## Possible future work

- Likes on recipes
- Auto-generated grocery list of missing ingredients for selected recipes
- Moderation of user-submitted ingredients