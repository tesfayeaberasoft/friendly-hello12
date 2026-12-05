# Historical data boundaries

- History parent routes render Outlet; index routes render the dashboard, so category pages cannot be hidden by their parent.
- Scope historical rows and aggregate ownership before filtering; missing or mismatched tenant ID/slug denies access to prevent cross-school totals.
- Keep canonical filter dates Gregorian while switching their visible controls between the shared Ethiopian picker and Gregorian input, avoiding year-offset approximations.
- Do not remap history links into student operational department tabs: student roles have no historical-data permission.