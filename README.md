# Havory

**What you have, made tasty.** Havory is a recipe-matching web app: pick the
ingredients in your kitchen, apply filters, and get recipes ranked by how many
of your ingredients they use.

Built for the Web Programming final project.

## Features
- Register, log in, and log out (passwords hashed with bcrypt, session-based login)
- All pages except login and register require login
- Create, read, update, and delete recipes (only the owner can edit or delete)
- Recipe matcher ranked by ingredient overlap, with cuisine, course, and cook-time filters
- Saved default filters for each user
- Favorites
- Add new ingredients to the master list

## Tech stack
Node.js, Express, MySQL, express-session, bcrypt, plain HTML/CSS/JavaScript

## Setup
1. Install Node.js and MySQL.
2. Create the database: run `schema.sql` in MySQL Workbench.
3. In the project folder, run `npm install`.
4. Copy `db.config.example.js` to `db.config.js` and enter your MySQL password.
5. Run `node server.js`.
6. Open http://localhost:3000 and register an account.

## Project structure
- `server.js`: routes and login protection
- `db.js` and `db.config.js`: MySQL connection
- `views/`: pages that require login
- `public/`: login and register pages and the stylesheet
- `schema.sql`: database tables and starting ingredients