# MealMate

MealMate is an Angular university project for sharing recipes, planning meals and making a weekly shopping list. Angular Material supplies the form fields, dialogs, tabs, buttons and checkboxes. Firebase Authentication handles sign-in and Cloud Firestore stores the app's records.

## Run from VS Code

This project was built with Node 24. The Firestore emulator also needs Java 21 or newer. On this computer the startup script uses the newer JDK selected by `JAVA_HOME`.

Open this `meal-planner` folder in VS Code. Use the integrated terminal for these commands. In Windows PowerShell, use `npm.cmd` if Windows blocks `npm.ps1`.

1. Install the project dependencies on a fresh checkout with `npm ci`.
2. In one terminal run `npm run emulators` and wait for Firebase Authentication and Firestore to start.
3. In a second terminal run `npm run seed` to add the two example cooks and three recipes. You can run it again without duplicating the examples.
4. Run `npm start` in the second terminal. Open **http://localhost:4200**. Keep both servers running during the demo.

With the servers stopped, you can also press **F5** and choose **MealMate in Chrome**. The VS Code launch task starts Firebase, loads the examples and starts Angular. Use **Ctrl+C** in the Firebase terminal when you finish to export the local accounts and records to `.firebase-data` for the next run.

Use **maya@example.test** or **sam@example.test** with the password **MealMateDemo1** for the sample accounts. You can also register a new account. These accounts belong to the local demo project.

## Try the assignment features

| Page | What to try |
| --- | --- |
| Home | Browse recent recipes, like or save a card, or select Following to see recipes from cooks you follow. |
| Explore | Search for an ingredient such as cucumber. Combine it with a cuisine or cooking-time filter. |
| Recipe | Read the ingredients, instructions and nutrition. Post a comment, rate the recipe and edit your review. |
| Create recipe | Enter ingredients and steps, attach a small photo or use a photo URL, and publish. Open your recipe and select Edit recipe to change it later. |
| Profile | Visit a recipe author's profile to follow or unfollow them. Your own profile holds your posts, saved recipes, followers and following list. |
| Meal planner | Choose a week and add a recipe to breakfast, lunch, dinner or snack on any day. |
| Shopping list | From the planner, choose Generate Shopping List. Add the same chickpea bowl twice to see 500 g of chickpeas. Check off items by category or print the list. |

## Angular Material

MealMate uses Angular Material to keep controls consistent across pages. The recipe editor connects Material inputs and dropdowns to Angular reactive forms. When a field fails validation, `mat-error` shows feedback beside it. The recipe detail page uses `mat-checkbox` for the ingredient checklist and `MatSnackBar` to confirm actions such as saving a recipe.

## Unit testing

Run `npm test` (or `npm.cmd test` in Windows PowerShell) from the `meal-planner` folder. The tests use Node's built-in test runner (`node:test`) and strict assertions (`node:assert/strict`). They run without starting Angular or the Firebase emulators.

- [Recipe filter tests](tests/recipe-filter.test.mjs) check multi-ingredient searches, cuisine and cooking-time filters, and sorting by rating or likes.
- [Shopping list tests](tests/shopping-list.test.mjs) check repeated meals, empty plans and how ingredient quantities combine when units match.

## Project structure

- `src/app/pages` contains the seven main pages plus login and registration.
- `src/app/components` contains the navigation bar, recipe card, star rating and comment section.
- `src/app/services` contains injected Firebase, account, profile, recipe, meal-plan and shopping-list services.
- `src/app/directives` and `src/app/pipes` contain the hover highlight, relative-time and text-truncation examples used in the UI.
- `src/app/models` defines the shared types and shopping-list calculation.
- `firestore.rules` controls who can update a recipe, write a rating and read a personal meal plan.
- `prototype` contains the design deliverable and its import instructions.

## Firebase configuration

The default configuration points to local Firebase services so the project can be demonstrated without a cloud account or billing. A demo project uses the Firebase SDK and the Firebase Local Emulator Suite. [Firebase emulator documentation](https://firebase.google.com/docs/emulator-suite/connect_firestore)

To use your own cloud project, register a Firebase web app, enable Email/Password in Authentication and create a Firestore database. Copy the public web configuration into `src/environments/environment.ts`, set `useEmulators` to `false`, and publish the included rules to that database. The sample-data script always targets localhost. A hosted Angular build also needs a web server configured to serve `index.html` for application routes.

Run `npm run build` for the production bundle.
