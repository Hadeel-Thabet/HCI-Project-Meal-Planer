# MealMate Figma prototype

The prototype uses native, editable Figma frames, text, and click interactions. It covers both account pages and all seven application pages. Prefilled sample data lets a reviewer walk through the flows without entering account details.

## Open the exported prototype

Import `MealMate.fig` into Figma Design. Open the MealMate prototype page, select Login, and choose **Present**. The exported file was decoded and checked for all 16 reachable screens and 109 click interactions.

## Regenerate from the editable plugin source

1. Open an empty page in a Figma Design file in the desktop app.
2. Choose **Plugins → Development → Import plugin from manifest** and select the `manifest.json` in this folder.
3. Run **Plugins → Development → MealMate prototype**. Choose **Present** to begin at Login.
4. To keep a submission copy, choose **File → Save local copy** after generating the frames.

## Walkthrough

- Choose **Login → Explore → View recipe → By Nour Hassan → Follow**. Select **Unfollow** to reverse the follow.
- Open **Meal Planner**, choose **+ Add meal** for Monday lunch, select **Lemon chickpea salad**, then choose **Generate Shopping List**. Click the chickpeas to check or uncheck them.
- Open **Create Recipe** to review the fields for a post. Choose **Create Recipe** to return to the feed. On the recipe detail, use **Save recipe** to preview the saved state.

Each frame represents one example state. The Angular app handles typing, persistent social interactions, and scheduling across multiple weeks.
