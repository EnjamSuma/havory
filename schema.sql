CREATE DATABASE IF NOT EXISTS havory;
USE havory;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS recipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  cuisine VARCHAR(50),
  course VARCHAR(30),
  cook_time INT,
  instructions TEXT,
  is_public TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ingredients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  has_nuts TINYINT(1) NOT NULL DEFAULT 0,
  has_dairy TINYINT(1) NOT NULL DEFAULT 0,
  has_gluten TINYINT(1) NOT NULL DEFAULT 0,
  is_meat TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  recipe_id INT NOT NULL,
  ingredient_id INT NOT NULL,
  quantity VARCHAR(50),
  PRIMARY KEY (recipe_id, ingredient_id),
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id INT NOT NULL,
  recipe_id INT NOT NULL,
  PRIMARY KEY (user_id, recipe_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes (
  user_id INT NOT NULL,
  recipe_id INT NOT NULL,
  PRIMARY KEY (user_id, recipe_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_defaults (
  user_id INT PRIMARY KEY,
  cuisine VARCHAR(50),
  course VARCHAR(30),
  max_time INT,
  avoid VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT IGNORE INTO ingredients (name, has_nuts, has_dairy, has_gluten, is_meat) VALUES
('tomato',0,0,0,0), ('onion',0,0,0,0), ('garlic',0,0,0,0), ('rice',0,0,0,0),
('egg',0,0,0,0), ('chicken',0,0,0,1), ('pasta',0,0,1,0), ('cheese',0,1,0,0),
('potato',0,0,0,0), ('butter',0,1,0,0), ('milk',0,1,0,0), ('flour',0,0,1,0),
('salt',0,0,0,0), ('black pepper',0,0,0,0), ('olive oil',0,0,0,0), ('lentils',0,0,0,0),
('turmeric',0,0,0,0), ('cumin',0,0,0,0), ('ginger',0,0,0,0), ('spinach',0,0,0,0),
('beans',0,0,0,0), ('tortilla',0,0,1,0), ('lime',0,0,0,0), ('coriander',0,0,0,0),
('green chili',0,0,0,0), ('yogurt',0,1,0,0), ('paneer',0,1,0,0),
('almond',1,0,0,0), ('cashew',1,0,0,0), ('peanut',1,0,0,0), ('walnut',1,0,0,0),
('beef',0,0,0,1), ('lamb',0,0,0,1), ('fish',0,0,0,1), ('shrimp',0,0,0,1);