// A Figma development plugin. Each screen is a frame with editable text and controls.
const frames = {};
const links = [];
const green = '#23673d';
const dark = '#21352a';
const muted = '#56685b';
const mint = '#e4f1e5';
const paper = '#fafbf7';
const white = '#ffffff';
const regular = { family: 'Inter', style: 'Regular' };
const bold = { family: 'Inter', style: 'Bold' };
const week = 'November 16 – 22, 2026';

function paint(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [{ type: 'SOLID', color: { r: (n >> 16) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255 } }];
}

function box(parent, name, x, y, w, h, fill = white, radius = 0) {
  const frame = figma.createFrame();
  parent.appendChild(frame);
  frame.name = name;
  frame.x = x;
  frame.y = y;
  frame.resize(w, h);
  frame.fills = paint(fill);
  frame.cornerRadius = radius;
  return frame;
}

function text(parent, value, x, y, size = 16, color = dark, heavy = false) {
  const node = figma.createText();
  parent.appendChild(node);
  node.fontName = heavy ? bold : regular;
  node.fontSize = size;
  node.characters = value;
  node.fills = paint(color);
  node.x = x;
  node.y = y;
  return node;
}

function button(parent, label, x, y, w, target, primary = false) {
  const frame = box(parent, label, x, y, w, 40, primary ? green : mint, 9);
  const caption = text(frame, label, 0, 10, 15, primary ? white : green, true);
  caption.x = Math.round((w - caption.width) / 2);
  if (target) links.push([frame, target]);
  return frame;
}

function field(parent, name, value, x, y, w) {
  const control = box(parent, name, x, y, w, 59, white, 7);
  control.strokes = paint('#acb9ad');
  text(control, name, 12, 7, 12, muted, true);
  text(control, value, 12, 28, 16);
  return control;
}

function screen(key, title, navigation = true) {
  const index = Object.keys(frames).length;
  const frame = box(figma.currentPage, title, (index % 4) * 1200, Math.floor(index / 4) * 900, 1120, 820, paper);
  frames[key] = frame;
  const bar = box(frame, 'Navigation', 0, 0, 1120, 70, white);
  text(bar, 'MealMate', 36, 19, 26, green, true);
  if (navigation) {
    const items = [
      ['Home', 'home', 80], ['Explore', 'explore', 90], ['Meal Planner', 'planner', 132],
      ['Shopping List', 'shopping', 140], ['Create Recipe', 'create', 145], ['Profile', 'own', 85]
    ];
    let x = 194;
    for (const [label, target, width] of items) {
      button(bar, label, x, 15, width, target, target === key);
      x += width + 10;
    }
  }
  return frame;
}

function auth(register) {
  const frame = screen(register ? 'register' : 'login', register ? 'Register' : 'Login', false);
  const card = box(frame, 'Account form', 320, 115, 480, register ? 612 : 442, white, 16);
  text(card, register ? 'Create your account' : 'Sign in to your account', 34, 31, 29, dark, true);
  const fields = register
    ? [['Display name', 'Dana'], ['Email', 'dana@example.com'], ['Password', '••••••••'], ['Confirm password', '••••••••']]
    : [['Email', 'dana@example.com'], ['Password', '••••••••']];
  fields.forEach(([label, value], i) => field(card, label, value, 34, 99 + i * 72, 412));
  const y = 115 + fields.length * 72;
  button(card, register ? 'Register' : 'Login', 34, y, 412, 'home', true);
  button(card, register ? 'Return to login' : 'Register here', 34, y + 59, 412, register ? 'login' : 'register');
}

const dish = 'Lemon chickpea salad';
const ingredients = ['1 cup cooked chickpeas', '1 cucumber', '1 lemon'];
function dishCard(parent, y) {
  const card = box(parent, dish, 54, y, 450, 240, white, 14);
  const bar = box(card, 'Recipe summary', 0, 0, 450, 88, mint);
  text(bar, dish, 24, 16, 24, dark, true);
  text(bar, 'By Nour Hassan', 24, 54, 15, green);
  text(card, 'Chickpeas and cucumber with fresh lemon.', 24, 112, 16);
  text(card, '15 min     •     2 servings     •     Mediterranean', 24, 145, 15, muted);
  button(card, 'View recipe', 24, 184, 160, 'recipe', true);
}

function feed() {
  const home = screen('home', 'Recipe feed');
  text(home, 'Recipe Feed', 54, 116, 34, dark, true);
  dishCard(home, 182);
  const explore = screen('explore', 'Explore recipes');
  text(explore, 'Explore recipes', 54, 116, 34, dark, true);
  field(explore, 'Search by name or ingredient', 'chickpea', 54, 177, 600);
  field(explore, 'Cuisine', 'Mediterranean', 54, 253, 283);
  field(explore, 'Cooking time', 'Under 30 minutes', 354, 253, 300);
  dishCard(explore, 350);
}

function details(saved) {
  const frame = screen(saved ? 'saved' : 'recipe', saved ? 'Recipe saved' : 'Recipe detail');
  text(frame, dish, 54, 106, 36, dark, true);
  button(frame, 'By Nour Hassan', 54, 169, 172, 'profile');
  button(frame, saved ? 'Saved ✓' : 'Save recipe', 242, 169, 150, saved ? 'recipe' : 'saved', saved);
  text(frame, '15 min     •     2 servings     •     Mediterranean', 54, 240, 17, muted);
  const info = box(frame, 'Recipe instructions', 54, 289, 660, 452, white, 14);
  text(info, 'Ingredients', 24, 23, 23, dark, true);
  ingredients.forEach((line, i) => text(info, line, 24, 73 + i * 33));
  text(info, 'Cooking steps', 24, 202, 23, dark, true);
  text(info, '1. Rinse the chickpeas. Dice the cucumber.', 24, 250);
  text(info, '2. Toss together with lemon juice and serve.', 24, 288);
  text(info, 'Nutrition per serving', 24, 347, 20, dark, true);
  text(info, '165 kcal     •     8 g protein     •     28 g carbs     •     2 g fat', 24, 393, 15, muted);
  const social = box(frame, 'Community', 742, 289, 324, 452, white, 14);
  text(social, 'Ratings & reviews', 23, 23, 22, dark, true);
  text(social, '★★★★☆    4 out of 5', 23, 78, 17, green, true);
  text(social, '“Easy to pack for lunch.”', 23, 124);
  text(social, 'Comments', 23, 224, 22, dark, true);
  text(social, 'Mina', 23, 278, 16, muted, true);
  text(social, 'I added fresh mint.', 23, 312);
}

function profile(own, following) {
  const frame = screen(own ? 'own' : following ? 'following' : 'profile', own ? 'My profile' : following ? 'Following Nour' : 'Author profile');
  text(frame, own ? 'Dana' : 'Nour Hassan', 54, 117, 34, dark, true);
  text(frame, own ? 'My recipes and saved meals' : 'Home cook sharing quick lunches.', 54, 180, 18, muted);
  if (!own) button(frame, following ? 'Unfollow' : 'Follow', 860, 125, 185, following ? 'profile' : 'following', !following);
  text(frame, own ? 'Saved recipes' : 'Posted recipes', 54, 275, 23, dark, true);
  if (!own) text(frame, following ? '1 follower' : '0 followers', 54, 221, 16, green);
  dishCard(frame, 330);
}

function post() {
  const frame = screen('create', 'Create recipe');
  text(frame, 'Create new recipe', 54, 112, 32, dark, true);
  field(frame, 'Recipe title', dish, 54, 174, 500);
  field(frame, 'Description', 'Chickpeas and cucumber with fresh lemon.', 54, 247, 500);
  field(frame, 'Photo URL', 'https://example.com/salad.jpg', 54, 320, 500);
  field(frame, 'Cooking time', '15 minutes', 54, 393, 237);
  field(frame, 'Servings', '2', 308, 393, 246);
  field(frame, 'Cuisine', 'Mediterranean', 54, 466, 500);
  field(frame, 'Ingredients', ingredients.join(', '), 580, 174, 485);
  field(frame, 'Step 1', 'Rinse chickpeas and dice the cucumber.', 580, 247, 485);
  field(frame, 'Step 2', 'Toss with lemon juice.', 580, 320, 485);
  field(frame, 'Nutritional facts', '165 kcal, 8 g protein, 28 g carbs, 2 g fat', 580, 393, 485);
  button(frame, 'Create Recipe', 54, 587, 196, 'home', true);
}

function planner(planned) {
  const frame = screen(planned ? 'planned' : 'planner', planned ? 'Meal added' : 'Weekly meal planner');
  text(frame, 'Meal Planner', 54, 107, 32, dark, true);
  text(frame, week, 54, 160, 18, muted);
  const table = box(frame, 'Weekly meals', 54, 214, 1012, 448, white, 12);
  ['Day', 'Breakfast', 'Lunch', 'Dinner', 'Snack'].forEach((label, i) => text(table, label, 18 + i * 202, 17, 16, green, true));
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  days.forEach((day, i) => {
    const y = 65 + i * 53;
    text(table, day, 18, y + 10, 16, dark, true);
    for (let j = 1; j <= 4; j++) {
      const x = 18 + j * 202;
      if (i === 0 && j === 2) button(table, planned ? dish : '+ Add meal', x, y, 180, planned ? 'recipe' : 'picker', !planned);
      else text(table, '—', x + 8, y + 10, 15, muted);
    }
  });
  button(frame, 'Generate Shopping List', 54, 705, 240, planned ? 'shopping' : 'empty', true);
}

function selectMeal() {
  const frame = screen('picker', 'Select a meal');
  const dialog = box(frame, 'Add meal', 266, 175, 588, 370, white, 18);
  text(dialog, 'Add meal · Monday lunch', 28, 32, 28, dark, true);
  field(dialog, 'Search recipes', 'chickpea', 28, 104, 532);
  button(dialog, dish, 28, 193, 532, 'planned', true);
  button(dialog, 'Cancel', 420, 290, 140, 'planner');
}

function list(checked) {
  const frame = screen(checked ? 'checked' : 'shopping', checked ? 'Shopping item checked' : 'Shopping list');
  text(frame, 'Shopping List', 54, 107, 32, dark, true);
  text(frame, week, 54, 164, 18, muted);
  text(frame, checked ? '3 items · 1 checked' : '3 items · 0 checked', 54, 222, 16, green, true);
  const card = box(frame, 'Shopping categories', 54, 274, 790, 360, white, 14);
  text(card, 'Pantry', 24, 23, 23, dark, true);
  button(card, checked ? '☑   1 cup cooked chickpeas' : '☐   1 cup cooked chickpeas', 24, 76, 275, checked ? 'shopping' : 'checked', checked);
  text(card, 'Produce', 24, 162, 23, dark, true);
  text(card, '☐   1 cucumber', 24, 218);
  text(card, '☐   1 lemon', 24, 270);
}

async function build() {
  await Promise.all([figma.loadFontAsync(regular), figma.loadFontAsync(bold)]);
  const page = figma.currentPage;
  if (page.children.length > 0) {
    figma.closePlugin('Open an empty page before generating the prototype.');
    return;
  }
  page.name = 'MealMate prototype';
  auth(false);
  auth(true);
  feed();
  details(false);
  details(true);
  profile(false, false);
  profile(false, true);
  profile(true, false);
  post();
  planner(false);
  selectMeal();
  planner(true);
  list(false);
  list(true);
  const empty = screen('empty', 'Empty shopping list');
  text(empty, 'No meals planned for this week', 54, 144, 32, dark, true);
  button(empty, 'Go to Meal Planner', 54, 220, 220, 'planner', true);
  for (const [control, target] of links) {
    await control.setReactionsAsync([{
      trigger: { type: 'ON_CLICK' },
      actions: [{ type: 'NODE', destinationId: frames[target].id, navigation: 'NAVIGATE', transition: null }]
    }]);
  }
  page.flowStartingPoints = [{ nodeId: frames.login.id, name: 'Plan a meal with MealMate' }];
  page.selection = [frames.login];
  figma.viewport.scrollAndZoomIntoView([frames.login]);
  figma.closePlugin('MealMate is ready. Select Present to try the prototype.');
}

build().catch(error => figma.closePlugin('Prototype generation failed: ' + error.message));
