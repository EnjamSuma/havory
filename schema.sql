CREATE DATABASE IF NOT EXISTS havory;
USE havory;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE recipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  cuisine VARCHAR(50),
  course VARCHAR(30),
  cook_time INT,
  instructions TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE ingredients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
  has_nuts TINYINT(1) NOT NULL DEFAULT 0,
  has_dairy TINYINT(1) NOT NULL DEFAULT 0,
  has_gluten TINYINT(1) NOT NULL DEFAULT 0,
  is_meat TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE recipe_ingredients (
  recipe_id INT NOT NULL,
  ingredient_id INT NOT NULL,
  quantity VARCHAR(50),
  PRIMARY KEY (recipe_id, ingredient_id),
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);

CREATE TABLE favorites (
  user_id INT NOT NULL,
  recipe_id INT NOT NULL,
  PRIMARY KEY (user_id, recipe_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

CREATE TABLE user_defaults (
  user_id INT PRIMARY KEY,
  cuisine VARCHAR(50),
  course VARCHAR(30),
  max_time INT,
  avoid VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO ingredients (name) VALUES
('tomato'), ('onion'), ('garlic'), ('rice'), ('egg'), ('chicken'), ('pasta'), ('cheese'),
('potato'), ('butter'), ('milk'), ('flour'), ('salt'), ('black pepper'),
('olive oil'), ('lentils'), ('turmeric'), ('cumin'), ('ginger'), ('spinach'),
('beans'), ('tortilla'), ('lime'), ('coriander'), ('green chili'), ('yogurt');

  is_public TINYINT(1) NOT NULL DEFAULT 1,

CREATE TABLE likes (
  user_id INT NOT NULL,
  recipe_id INT NOT NULL,
  PRIMARY KEY (user_id, recipe_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);