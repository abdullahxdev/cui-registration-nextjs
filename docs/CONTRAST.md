# Dark mode and contrast checks

Theme is handled by next-themes (`attribute="class"`, default `system`). Colours are CSS variables in `src/app/globals.css`, one set under `:root` and one under `.dark`. Components only use the tokens (`bg-background`, `text-muted-foreground`, …), so no component has its own dark-mode colours.

## Contrast ratios of the main colour pairs

Measured from the computed token values in the running app. WCAG AA needs 4.5:1 for normal text.

| Pair | Light | Dark |
|---|---|---|
| Body text on background | 19.80 | 18.97 |
| Muted text (hints, captions) on background | 6.58 | 8.92 |
| Primary button text | 17.18 | 14.23 |
| Error colour on background | 6.57 | 5.57 (field messages use a lighter red, so higher) |
| Badge: seats available | 8.49 | 10.01 |
| Badge: few seats left | 8.39 | 9.36 |
| Badge: full | 6.30 | 5.57 |

The default shadcn muted grey was too light for small hint text, so I darkened it in light mode and lightened it in dark mode. Warning and success badges got their own foreground tokens for the same reason.

## Automated checks

| Check | /courses light | /courses dark | /profile light | /profile dark |
|---|---|---|---|---|
| Lighthouse accessibility | 100 | 100 | 100 | 100 |
| axe-core violations | 0 | 0 | 0 | 0 |

axe was also run on `/courses?department=AI`, the empty state and the profile form with errors showing. Reports are in `../reports/`.

## How to repeat

```bash
npm run build && npm start -- -p 3001
npx lighthouse http://localhost:3001/profile --only-categories=accessibility --view
npx lighthouse http://localhost:3001/profile --only-categories=accessibility --chrome-flags="--force-dark-mode" --view
```
