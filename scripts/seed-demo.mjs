// Classroom fixtures. The hosts and project ID are deliberately fixed to the local emulators.
import { readFileSync } from 'node:fs';
import { initializeApp, deleteApp } from 'firebase/app';
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  getDoc,
  setDoc,
  Timestamp,
  terminate,
} from 'firebase/firestore';

const app = initializeApp({
  projectId: 'demo-meal-planner',
  apiKey: 'local-demo-key',
  appId: '1:1234567890:web:demo',
});
const auth = getAuth(app);
const db = getFirestore(app);
const firebaseConfig = JSON.parse(readFileSync(new URL('../firebase.json', import.meta.url), 'utf8'));
const authPort = firebaseConfig.emulators?.auth?.port ?? 9099;
const firestorePort = firebaseConfig.emulators?.firestore?.port ?? 8088;
connectAuthEmulator(auth, `http://127.0.0.1:${authPort}`, { disableWarnings: true });
connectFirestoreEmulator(db, '127.0.0.1', firestorePort);
const password = 'MealMateDemo1';

const cooks = [
  {
    name: 'Maya Hassan',
    email: 'maya@example.test',
    bio: 'I cook with whatever is fresh at the market.',
  },
  {
    name: 'Sam Rivera',
    email: 'sam@example.test',
    bio: 'Sharing the weeknight recipes I come back to.',
  },
];
const recipes = [
  {
    id: 'chickpea-bowl',
    cook: 0,
    title: 'Mediterranean chickpea bowl',
    description:
      'Chickpeas, crisp cucumber and tomatoes tossed with lemon and olive oil. A quick lunch for two.',
    cuisine: 'Mediterranean',
    cookingTime: 20,
    servings: 2,
    imageUrl: '/images/chickpea-bowl.jpg',
    ingredients: [
      ['Chickpeas', 250, 'g', 'Pantry'],
      ['Cucumber', 1, 'pieces', 'Produce'],
      ['Tomatoes', 2, 'pieces', 'Produce'],
      ['Lemon', 1, 'pieces', 'Produce'],
      ['Feta', 30, 'g', 'Dairy'],
      ['Parsley', 5, 'g', 'Produce'],
      ['Olive oil', 1, 'tbsp', 'Pantry'],
    ],
    steps: [
      'Rinse and drain the cooked chickpeas. Dice the cucumber and tomatoes.',
      'Whisk lemon juice and olive oil together.',
      'Toss the vegetables and chickpeas with the dressing. Divide between two bowls, crumble the feta on top and finish with parsley.',
    ],
    nutritionalFacts: { calories: 295, protein: 12, carbs: 39, fat: 10 },
  },
  {
    id: 'tomato-pasta',
    cook: 1,
    title: 'Tomato basil pasta',
    description:
      'A simple tomato sauce with torn basil and olive oil, ready while the pasta cooks.',
    cuisine: 'Italian',
    cookingTime: 30,
    servings: 2,
    imageUrl: '/images/tomato-pasta.jpg',
    ingredients: [
      ['Pasta', 180, 'g', 'Pantry'],
      ['Tomatoes', 4, 'pieces', 'Produce'],
      ['Olive oil', 1, 'tbsp', 'Pantry'],
      ['Fresh basil', 5, 'g', 'Produce'],
    ],
    steps: [
      'Boil the pasta in salted water according to the packet.',
      'Chop the tomatoes. Simmer with the olive oil for 15 minutes.',
      'Drain the pasta, toss with the sauce and finish with torn basil.',
    ],
    nutritionalFacts: { calories: 425, protein: 13, carbs: 74, fat: 9 },
  },
  {
    id: 'berry-yogurt',
    cook: 0,
    title: 'Berry yogurt breakfast',
    description: 'Thick yogurt topped with berries, crunchy granola and a little honey.',
    cuisine: 'American',
    cookingTime: 5,
    servings: 1,
    imageUrl: '/images/berry-yogurt.jpg',
    ingredients: [
      ['Greek yogurt', 180, 'g', 'Dairy'],
      ['Mixed berries', 80, 'g', 'Produce'],
      ['Granola', 30, 'g', 'Pantry'],
      ['Honey', 1, 'tsp', 'Pantry'],
    ],
    steps: [
      'Spoon the yogurt into a breakfast bowl.',
      'Wash the berries and arrange on top.',
      'Scatter over the granola and drizzle with honey.',
    ],
    nutritionalFacts: { calories: 325, protein: 21, carbs: 42, fat: 9 },
  },
];

try {
  for (const [index, cook] of cooks.entries()) {
    let user;
    try {
      ({ user } = await createUserWithEmailAndPassword(auth, cook.email, password));
    } catch (error) {
      if (error.code !== 'auth/email-already-in-use') throw error;
      ({ user } = await signInWithEmailAndPassword(auth, cook.email, password));
    }
    const profile = doc(db, 'users', user.uid);
    if (!(await getDoc(profile)).exists()) {
      await updateProfile(user, { displayName: cook.name });
      await setDoc(profile, {
        uid: user.uid,
        displayName: cook.name,
        bio: cook.bio,
        photoURL: '',
        savedRecipes: [],
        following: [],
        followers: [],
        createdAt: Timestamp.now(),
      });
    }
    for (const { id, cook: author, ingredients, ...recipe } of recipes) {
      if (author !== index) continue;
      const ref = doc(db, 'recipes', id);
      if ((await getDoc(ref)).exists()) continue;
      await setDoc(ref, {
        ...recipe,
        ingredients: ingredients.map(([name, quantity, unit, category]) => ({
          name,
          quantity,
          unit,
          category,
        })),
        authorId: user.uid,
        authorName: cook.name,
        likes: [],
        comments: [],
        ratings: [],
        averageRating: 0,
        createdAt: Timestamp.now(),
      });
    }
  }
  console.log(
    'MealMate demo recipes are ready. Sign in as maya@example.test or sam@example.test with MealMateDemo1.',
  );
} finally {
  await terminate(db);
  await deleteApp(app);
}
