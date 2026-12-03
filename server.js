const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(session({
  secret: 'k7Qz9mXv2LpR4tYw8nBc3JdF6hGs1AeU5oVx',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' }
}));
app.use((req, res, next) => {
  if (!req.path.endsWith('.css') && !req.path.endsWith('.js')) {
    res.set('Cache-Control', 'no-store');
  }
  next();
});
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

// Login gate: use this on every protected route
function requireLogin(req, res, next) {
  if (req.session.userId) return next();
  if (req.originalUrl.startsWith('/api')) {
    return res.status(401).json({ error: 'Not logged in' });
  }
  res.redirect('/login.html');
}

// Register
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  const hash = await bcrypt.hash(password, 10);
  db.query(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    [username, hash],
    (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ error: 'Username already taken' });
        }
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true });
    }
  );
});

// Login
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (rows.length === 0) return res.status(401).json({ error: 'Wrong username or password' });
    const ok = await bcrypt.compare(password, rows[0].password_hash);
    if (!ok) return res.status(401).json({ error: 'Wrong username or password' });
    req.session.userId = rows[0].id;
    req.session.username = rows[0].username;
    res.json({ success: true });
  });
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login.html'));
});

// Who is logged in (used by pages to show the name)
app.get('/api/me', requireLogin, (req, res) => {
  res.json({ username: req.session.username });
});

// Protected page
app.get('/recipes', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'recipes.html'));
});

// Home: send people to the right place
app.get('/', (req, res) => {
  if (req.session.userId) return res.redirect('/recipes');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Page: add-recipe form
app.get('/recipes/new', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'add-recipe.html'));
});

// API: list all ingredients for the picker
app.get('/api/ingredients', requireLogin, (req, res) => {
  db.query('SELECT id, name FROM ingredients ORDER BY name', (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

// API: create a recipe with its ingredients
app.post('/api/recipes', requireLogin, (req, res) => {
  const { title, cuisine, course, cook_time, instructions, ingredients } = req.body;
  const isPublic = req.body.is_public ? 1 : 0;
  if (!title || !ingredients || ingredients.length === 0) {
    return res.status(400).json({ error: 'Title and at least one ingredient are required' });
  }
  db.query(
    'INSERT INTO recipes (user_id, title, cuisine, course, cook_time, instructions, is_public) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.session.userId, title, cuisine, course, cook_time || null, instructions, isPublic],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Could not save recipe' });
      const recipeId = result.insertId;
      const rows = ingredients.map(i => [recipeId, i.id, i.quantity || null]);
      db.query(
        'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity) VALUES ?',
        [rows],
        (err2) => {
          if (err2) return res.status(500).json({ error: 'Could not save ingredients' });
          res.json({ success: true, id: recipeId });
        }
      );
    }
  );
});

// Page: recipe detail
app.get('/recipes/:id', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'recipe.html'));
});

// API: list all recipes
app.get('/api/recipes', requireLogin, (req, res) => {
  db.query(
     `SELECT r.id, r.title, r.cuisine, r.course, r.cook_time, r.is_public, u.username,(SELECT COUNT(*) FROM likes l WHERE l.recipe_id = r.id) AS likes
     FROM recipes r JOIN users u ON u.id = r.user_id
     WHERE r.is_public = 1 OR r.user_id = ?
     ORDER BY r.id DESC`,
    [req.session.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(rows);
    }
  );
});

// API: one recipe with its ingredients
app.get('/api/recipes/:id', requireLogin, (req, res) => {
  db.query(
    `SELECT r.*, u.username FROM recipes r
     JOIN users u ON u.id = r.user_id WHERE r.id = ?`,
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (rows.length === 0) return res.status(404).json({ error: 'Recipe not found' });
      const recipe = rows[0];
      if (!recipe.is_public && recipe.user_id !== req.session.userId) {
        return res.status(404).json({ error: 'Recipe not found' });
      }
      db.query(
        `SELECT i.id, i.name, ri.quantity FROM recipe_ingredients ri
         JOIN ingredients i ON i.id = ri.ingredient_id
         WHERE ri.recipe_id = ?`,
        [req.params.id],
        (err2, ings) => {
          if (err2) return res.status(500).json({ error: 'Database error' });
          recipe.ingredients = ings;
          recipe.isOwner = recipe.user_id === req.session.userId;
          res.json(recipe);
        }
      );
    }
  );
});

// Page: edit form
app.get('/recipes/:id/edit', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'edit-recipe.html'));
});

// API: update a recipe (owner only)
app.put('/api/recipes/:id', requireLogin, (req, res) => {
  const { title, cuisine, course, cook_time, instructions, ingredients } = req.body;
  const isPublic = req.body.is_public ? 1 : 0;
  if (!title || !ingredients || ingredients.length === 0) {
    return res.status(400).json({ error: 'Title and at least one ingredient are required' });
  }
  db.query(
    `UPDATE recipes SET title = ?, cuisine = ?, course = ?, cook_time = ?, instructions = ?, is_public = ?
     WHERE id = ? AND user_id = ?`,
    [title, cuisine, course, cook_time || null, instructions, isPublic, req.params.id, req.session.userId],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Could not update recipe' });
      }
      if (result.affectedRows === 0) {
        return res.status(403).json({ error: 'You can only edit your own recipes' });
      }
      db.query('DELETE FROM recipe_ingredients WHERE recipe_id = ?', [req.params.id], (err2) => {
        if (err2) return res.status(500).json({ error: 'Could not update ingredients' });
        const rows = ingredients.map(i => [req.params.id, i.id, i.quantity || null]);
        db.query(
          'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity) VALUES ?',
          [rows],
          (err3) => {
            if (err3) return res.status(500).json({ error: 'Could not update ingredients' });
            res.json({ success: true });
          }
        );
      });
    }
  );
});

// API: delete a recipe (owner only)
app.delete('/api/recipes/:id', requireLogin, (req, res) => {
  db.query(
    'DELETE FROM recipes WHERE id = ? AND user_id = ?',
    [req.params.id, req.session.userId],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Could not delete recipe' });
      if (result.affectedRows === 0) {
        return res.status(403).json({ error: 'You can only delete your own recipes' });
      }
      res.json({ success: true });
    }
  );
});

// Page: matcher
app.get('/match', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'match.html'));
});

// API: rank recipes by how many selected ingredients they use
app.get('/api/match', requireLogin, (req, res) => {
  const ids = (req.query.ids || '')
    .split(',')
    .map(Number)
    .filter(n => Number.isInteger(n) && n > 0);
  if (ids.length === 0) {
    return res.status(400).json({ error: 'Pick at least one ingredient' });
  }

  const where = ['(r.is_public = 1 OR r.user_id = ?)'];
  const filterParams = [req.session.userId];
  if (req.query.cuisine) { where.push('r.cuisine = ?'); filterParams.push(req.query.cuisine); }
  if (req.query.course)  { where.push('r.course = ?');  filterParams.push(req.query.course); }
  if (req.query.max_time) { where.push('r.cook_time <= ?'); filterParams.push(Number(req.query.max_time)); }

  // Dietary filters: hide recipes containing any flagged ingredient
  const avoidMap = { nuts: 'has_nuts', dairy: 'has_dairy', gluten: 'has_gluten', vegetarian: 'is_meat' };
  (req.query.avoid || '').split(',').forEach(key => {
    const col = avoidMap[key];
    if (col) {
      where.push(`NOT EXISTS (
        SELECT 1 FROM recipe_ingredients x
        JOIN ingredients xi ON xi.id = x.ingredient_id
        WHERE x.recipe_id = r.id AND xi.${col} = 1)`);
    }
  });
  const sql = `
    SELECT r.id, r.title, r.cuisine, r.course, r.cook_time,
           SUM(ri.ingredient_id IN (?)) AS matched,
           COUNT(*) AS total,
           GROUP_CONCAT(CASE WHEN ri.ingredient_id NOT IN (?) THEN i.name END SEPARATOR ', ') AS missing_names
    FROM recipes r
    JOIN recipe_ingredients ri ON ri.recipe_id = r.id
    JOIN ingredients i ON i.id = ri.ingredient_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    GROUP BY r.id
    HAVING matched > 0
    ORDER BY matched DESC, (total - matched) ASC, r.cook_time ASC`;

  db.query(sql, [ids, ids, ...filterParams], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

// API: add a new ingredient to the master list (or return the existing one)
app.post('/api/ingredients', requireLogin, (req, res) => {
  const name = (req.body.name || '').trim().toLowerCase();
  if (!name || name.length > 80) {
    return res.status(400).json({ error: 'Enter an ingredient name (up to 80 characters)' });
  }
  db.query(
    'INSERT INTO ingredients (name) VALUES (?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
    [name],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Could not add ingredient' });
      res.json({ id: result.insertId, name });
    }
  );
});

// Page: my favorites
app.get('/favorites', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'favorites.html'));
});

// API: list my favorite recipes
app.get('/api/favorites', requireLogin, (req, res) => {
  db.query(
    `SELECT r.id, r.title, r.cuisine, r.course, r.cook_time, u.username
     FROM favorites f
     JOIN recipes r ON r.id = f.recipe_id
     JOIN users u ON u.id = r.user_id
     WHERE f.user_id = ? AND (r.is_public = 1 OR r.user_id = ?)
     ORDER BY r.title`,
    [req.session.userId, req.session.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(rows);
    }
  );
});

// API: is this recipe one of my favorites?
app.get('/api/recipes/:id/favorite', requireLogin, (req, res) => {
  db.query(
    'SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?',
    [req.session.userId, req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ favorited: rows.length > 0 });
    }
  );
});

// API: add to favorites
app.post('/api/recipes/:id/favorite', requireLogin, (req, res) => {
  db.query(
    'INSERT IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)',
    [req.session.userId, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Could not save favorite' });
      res.json({ success: true });
    }
  );
});

// API: remove from favorites
app.delete('/api/recipes/:id/favorite', requireLogin, (req, res) => {
  db.query(
    'DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?',
    [req.session.userId, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Could not remove favorite' });
      res.json({ success: true });
    }
  );
});

// API: get my saved default filters
app.get('/api/defaults', requireLogin, (req, res) => {
  db.query(
    'SELECT cuisine, course, max_time, avoid FROM user_defaults WHERE user_id = ?',
    [req.session.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(rows[0] || { cuisine: null, course: null, max_time: null, avoid: '' });
    }
  );
});

// API: save my default filters (creates or replaces)
app.put('/api/defaults', requireLogin, (req, res) => {
  const cuisine = req.body.cuisine || null;
  const course = req.body.course || null;
  const maxTime = Number(req.body.max_time) > 0 ? Number(req.body.max_time) : null;
  const allowed = ['nuts', 'dairy', 'gluten', 'vegetarian'];
  const avoid = (req.body.avoid || '').split(',').filter(k => allowed.includes(k)).join(',');
  db.query(
    `INSERT INTO user_defaults (user_id, cuisine, course, max_time, avoid) VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE cuisine = VALUES(cuisine), course = VALUES(course),
                             max_time = VALUES(max_time), avoid = VALUES(avoid)`,
    [req.session.userId, cuisine, course, maxTime, avoid],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Could not save defaults' });
      }
      res.json({ success: true });
    }
  );
});

// API: like count for a recipe, and whether I liked it
app.get('/api/recipes/:id/likes', requireLogin, (req, res) => {
  db.query(
    `SELECT COUNT(*) AS count, SUM(user_id = ?) AS mine
     FROM likes WHERE recipe_id = ?`,
    [req.session.userId, req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ count: Number(rows[0].count), liked: Number(rows[0].mine) > 0 });
    }
  );
});

// API: like a recipe (only recipes I'm allowed to see)
app.post('/api/recipes/:id/like', requireLogin, (req, res) => {
  db.query(
    `INSERT IGNORE INTO likes (user_id, recipe_id)
     SELECT ?, r.id FROM recipes r
     WHERE r.id = ? AND (r.is_public = 1 OR r.user_id = ?)`,
    [req.session.userId, req.params.id, req.session.userId],
    (err) => {
      if (err) return res.status(500).json({ error: 'Could not like recipe' });
      res.json({ success: true });
    }
  );
});

// API: remove my like
app.delete('/api/recipes/:id/like', requireLogin, (req, res) => {
  db.query(
    'DELETE FROM likes WHERE user_id = ? AND recipe_id = ?',
    [req.session.userId, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Could not remove like' });
      res.json({ success: true });
    }
  );
});

app.listen(3000, () => console.log('Havory running at http://localhost:3000'));