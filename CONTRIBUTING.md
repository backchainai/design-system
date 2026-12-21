# Contributing

Changes go through a pull request. Run `npm test`, `npm run typecheck`, and `npm run build` before opening one; CI runs the same three.

Components never carry a literal color. When a component needs a new color role, add a semantic token to every theme in `tokens/themes/` and reference it as `var(--color-<name>)`.

## License of Contributions

This project is licensed under Apache License 2.0. By submitting a contribution, you agree that your contribution is licensed under the same terms.
