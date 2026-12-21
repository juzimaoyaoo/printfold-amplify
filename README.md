# PrintFold
Plan a print run for rectangular cards. All dimensions are whole millimetres. Choose an order or edit the sheet, card, margin, gutter and copy count. Turn rotation off for stock with a fixed direction.

## Start
With Node 22.12 or later and npm, run `npm ci`, `npm test`, then `npm run dev`. To produce a static site run `npm run build` and serve the dist directory. No API key, server or user database is required. The included amplify.jsonc uses the AWS Amplify Gen 3 static Vite configuration.

## Check the example
For A3 paper and 148 by 105 mm cards, an 8 mm border and a 3 mm gutter leave room for three unturned cards, four turned cards or a pair of blocks holding five cards. For 500 units that is 167, 125 or 100 sheets respectively. Change the quantity to 503. Last sheet shows three active slots. The CSV describes each distinct sheet once and gives a repeat count, based on the top left edge in millimetres. Add the repeat count of every row to verify the order total.

## Scope
The algorithm searches grids and layouts with a single guillotine partition. It makes no claim about arbitrary packing. Enter bleed in the slot size. The visual proof does not represent device calibration, registration, spoilage or setup stock. No layout parameters leave the browser unless the user shares a link. The link uses a URL fragment.

Built with OpenAI Codex for the AWS Amplify Your Ideas Competition. Workplace Efficiency.

## Press checks

- Enter **1** copy. The preview lights one slot, the other four stay empty and the CSV has one data row.
- Enter **503**, choose **Best single grid** and **Last sheet**, then **Copy setup**. Opening that link restores the three remaining copies on sheet 126. The cut list has four rows repeated 125 times and three rows used once.
- At 135 × 180 mm sheet size, the example card only fits when turned. Original orientation reports that limit and blocks export.
- Run `npm test` for 1,200 geometry checks, 39 order and CSV comparisons and edge cases. Calculations assume specified stock sizes. Verify a physical sample before cutting.
