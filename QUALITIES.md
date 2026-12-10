# Qualities of a well-defined system

You now know what a well-defined design system gives you. This lesson is about how to build one that works for agents as well as for people.

We’ll look at a fictional design system called . Loth is the ideal design system: not over-engineered, but engineered enough to do its job. We’ll go through all of its qualities and why they work.

The lesson has four parts, and each one covers a quality: one source of truth, components with taste, verifiable styles, and a validator. Think of them as a pyramid. You can’t skip Part 1, because you need it as the foundation to build Part 2.

## Part 1: One source of truth

Loth defines every token in one file, `DESIGN.md`. For each token, the file explains what it’s for, when to use it, and when to avoid it. This is important: we can’t just list the tokens. We need to give as much context as possible, so the right choice becomes the easy choice for your agents.

### The anatomy of DESIGN.md

The file follows Google’s open [DESIGN.md format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md) and has two halves.

The top half uses YAML to list all the primitives, colors, radii, spacing, type, shadows, and motion. The bottom half is prose, split into sections like Colors and Typography. Every token gets its own bullet there, saying what it’s for, where to use it, and when to avoid it. This way, a token becomes more than just a value.

To see why this makes sense, imagine your agent is building a new screen. It’s looking for a gray text color for a 3-line description. Without the `Avoid` line, it would happily go for `content-tertiary`. But because we say explicitly when to avoid that token, the agent doesn’t use it.

We explain not only when to avoid it, but also *why*, so the agent knows where to look for the right color. We say that `content-tertiary` is too bright, so the agent probably needs to go up and use the `content-secondary` token. That’s what makes this approach so powerful.

### Two layers of tokens

In this setup, tokens come in two layers:

- *Primitives* are the raw values with no meaning: `sand.1000` is `#82827c`.
- *Semantic tokens* are roles: `content-tertiary` points to `sand.1000` in light mode and `ink.1000` in dark mode.

Both layers help agents and people, because they leave less room for error. You and your agent are less likely to use `content-tertiary` for a heading than to use an arbitrary hex value like `#432154`. The token tells you its purpose. The hex value has no meaning.

And when semantic tokens handle theming, you don’t have to add Tailwind’s `dark:` modifier manually everywhere.

This is nothing new. This approach has worked for years, and what works well for people will likely work well for agents too.

## Part 2: Components with taste

Each component in Loth has a metadata file next to it. The file says when to use the component, when not to, and what limits it has. It’s where your design thinking lives, written down in detail so your agents can inherit it.

Here’s what this file looks like for a button:

And here’s what each field is for:

- `whenNotToUse` explains all the cases where this component shouldn’t be used, and why. It’s the most important field, because it narrows down the use cases.
- `limits` turns rules into numbers, like label length, children, or how many per view.
- `aliases` are other names for this component. People might search for “CTA” instead of “button”.
- `replaces` lists the raw HTML elements this component should replace.
- `example` is one correct usage.

Because everything about a component is written down, your agent can read it and refer to it, and you can also test against these rules. For example, you could have a `pnpm ds:check` script that checks whether every button follows them.

## Part 3: Verifiable styles

Besides defining all the rules, we also have to be strict about which styles can be adjusted.

Take a button that allows margin and width, but controls its own padding. You can enforce that with types, by limiting its `style` prop to `Pick"
  flag="padding: 16"
  tool="TypeScript"
  message={`TS2353: Object literal may only specify known properties, and 'padding' does not exist in type 'Pick'
  flag='"p-4"'
  tool="@shadcn/lint"
  message={`"p-4" is not allowed on '
  flag='variant="primary"'
  tool="ds:validate"
  message={`limit-per-view: more than 1 primary <Button> in this view.
Two dark pills compete and the reader can't tell which one moves them forward.
Use Button variant="secondary".`}
/>

### Where it runs

Loth’s linter runs the validator in two places:

- **After every edit your agent makes**, so the agent gets the errors and can fix them straight away.
- **In CI on every pull request**, in case the linter missed a mistake while you or your agent were editing files.

## Keep it simple

That’s what a good design system for agents and people is made of: one source of truth, components with taste, verifiable styles, and a validator.

It’s nothing crazy, if I’m honest, but it does the job. After all, the goal isn’t to build the perfect system for building the product. It’s to build a great product.

A sophisticated system with 20 steps might sound impressive when you tell your friends about it, but in my experience, simplicity always works best.

I remember obsessing over my VS Code setup back in the day, the best way to take notes, and the best way to structure your calendar. I wanted to be productive. But over time, I understood that obsessing over the tools isn’t really that productive.

The same applies here, and to AI more broadly. You don’t want to be the person who runs 20 agents in parallel, only to end up building a to-do app.

You just need to do a few things well, and a design system that’s well-defined, but not bloated, can help you get there!
