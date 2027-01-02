# Contributing to Strawberry Flow

Bug reports and pull requests are welcome in English or Russian.

## Reproduce a problem

Use a fresh browser profile and fictional orders. Include the browser, device, app variant (main or lab), steps to reproduce, expected result and actual result. For a report discrepancy, list the opening cash, item prices, discount, payment split, expenses and delivery setting. A small example is easier to check than a full shift.

Do not upload real orders, backup files, addresses, phone numbers, staff details or credentials. Redact screenshots before sharing them.

## Test a change

1. Run the app locally using the [setup instructions](README.md#run-locally). Keep the main and lab variants separate.
2. For a calculation change, add a regression case to the matching test file. Check both the numeric result and its presentation in the Russian shift report.
3. Run `node report.test.cjs` and `node lab/report.test.cjs` from the repository root. Both suites use Node.js built-ins.
4. For interface changes, check a narrow phone layout, edit an order, reload the page and verify that the saved values persist. For storage changes, test export and restore with synthetic data in a separate profile.

Describe the problem, the change and the checks you ran in your pull request. Flag changes to backup compatibility, cash calculations or report formatting so reviewers can verify them directly.
