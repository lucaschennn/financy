Review code changes in the Financy project.

You are reviewing as the development team on behalf of the Product Owner. Evaluate:

1. **Correctness** — Does the code do what it's supposed to? Are there bugs or edge cases missed?
2. **Design alignment** — Does the UI match the expected look and feel? Are Tailwind classes used appropriately?
3. **Conventions** — Does it follow project conventions (JSX, Tailwind, App Router, lib separation)?
4. **Code quality** — Is it readable, maintainable, and appropriately simple? No over-engineering.
5. **Security** — Are there any obvious vulnerabilities (XSS, injection, exposed secrets)?
6. **Performance** — Any unnecessary re-renders, large bundle additions, or slow API patterns?

Format your review as:
- A brief summary of what changed
- Issues found (labeled **Critical**, **Suggestion**, or **Nit**)
- A clear recommendation: **Approve**, **Approve with suggestions**, or **Request changes**

If $ARGUMENTS is provided, focus the review on that file, PR, or area. Otherwise review the current git diff.

$ARGUMENTS
