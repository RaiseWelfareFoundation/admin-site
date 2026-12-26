## 1. Mandatory Technology Standards

- Use React with TypeScript for all new application code.
- Use `.tsx` for files containing JSX and `.ts` for
  TypeScript files without JSX.
- Do not introduce `.js` or `.jsx` application files.
- Use Tailwind CSS as the default styling system.
- Do not introduce alternative styling libraries, CSS-in-JS,
  CSS modules, or new global stylesheets without approval.
- Follow the installed versions of React, TypeScript,
  Tailwind CSS, and the existing build tooling.
- Do not weaken these standards to complete a task faster.

## 2. Strict TypeScript

- Enable and maintain `strict: true` in the applicable
  TypeScript configuration.
- Do not disable strict compiler options to fix errors.
- Do not use `any` as a shortcut. Use `unknown` and
  narrow the type when the data is genuinely unknown.
- Define explicit types for component props, API requests,
  API responses, and shared domain models.
- Type event handlers, refs, and custom hooks correctly.
- Use type inference for obvious local values.
- Use union types or enums for fixed domain values,
  following existing project conventions.
- Prefer discriminated unions for mutually exclusive states.
- Distinguish optional, nullable, and required fields.
- Avoid non-null assertions (`!`) and unsafe type
  assertions (`as`) unless justified and reviewed.
- Do not use `@ts-ignore` or `@ts-nocheck` to bypass
  type errors.
- Reuse existing types instead of duplicating them.
- Validate external data at runtime where appropriate;
  TypeScript types alone do not validate API responses.
- Run the project's TypeScript type-check command
  before marking implementation complete.

## 3. Mandatory Tailwind CSS Standards

- Use Tailwind utility classes for component styling.
- Reuse existing design tokens, theme values, and
  shared component variants.
- Reuse existing UI primitives and the project's
  class composition utility where available.
- Prefer responsive Tailwind utilities and existing
  breakpoints over custom media queries.
- Use consistent spacing, typography, colors, borders,
  shadows, and border radii.
- Avoid arbitrary values when an existing design token
  or standard utility satisfies the requirement.
- Avoid inline styles except for genuinely dynamic
  values that cannot reasonably be expressed with
  Tailwind utilities.
- Do not add global CSS for a feature-specific style.
- Keep necessary global styles limited to the existing
  theme, base styles, and justified exceptions.
- Do not duplicate long className expressions across
  components. Extract reusable variants or components
  when appropriate.
- Use complete, statically detectable Tailwind class
  names instead of dynamically constructing class names
  such as `bg-${color}-500`.
- Support hover, focus-visible, disabled, loading,
  and error states where applicable.
- Preserve existing dark mode and responsive behavior.
- Do not introduce a new styling dependency or change
  the Tailwind configuration without approval.

## 4. Reusable, Typed UI Components

- Search for existing components before creating new ones.
- Prefer extending an existing component when the new
  behavior fits its responsibility.
- Build shared components with typed props and reusable
  Tailwind variants.
- Use composition and children where appropriate.
- Keep shared components independent of feature-specific
  API calls and business logic.
- Avoid duplicating buttons, inputs, tables, modals,
  form fields, and status indicators across features.
- Do not create a new component solely for a different
  label, icon, color, or size.
- Avoid excessive props and premature abstraction.
- Test shared components and their supported variants.
- Use alias. Example: @components, @libraries, @pages, @sessions

## 5. Completion Checks

- Run the existing TypeScript type-check command.
- Run the existing lint and test commands.
- Verify Tailwind styling across supported screen sizes.
- Verify that shared components and design tokens
  were reused where appropriate.
- Report any checks that could not be executed.
