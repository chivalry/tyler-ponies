# Project Standards

## Code Style Requirements

### Line Length

- **Maximum 90 characters per line** for all files
- Applies to: TypeScript, JavaScript, JSON, Markdown, YAML, etc.
- Includes code blocks in Markdown files

### Linting

- **Zero linting errors** in all files
- Includes code files (TS/JS), Markdown, JSON, YAML
- All linting issues must be fixed before committing

## Required Configuration Files

### .editorconfig

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
max_line_length = 90

[*.{js,ts,tsx,jsx}]
indent_style = space
indent_size = 2

[*.{json,yml,yaml}]
indent_style = space
indent_size = 2

[*.md]
trim_trailing_whitespace = false
max_line_length = 90
```

### .prettierrc

```json
{
  "printWidth": 90,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "bracketSpacing": true,
  "arrowParens": "always",
  "proseWrap": "always",
  "endOfLine": "lf"
}
```

### .markdownlint.json

```json
{
  "default": true,
  "MD013": {
    "line_length": 90,
    "code_blocks": true,
    "tables": false
  },
  "MD033": false,
  "MD034": false,
  "MD041": false
}
```

### .vscode/settings.json

```json
{
  "editor.rulers": [90],
  "editor.wordWrap": "wordWrapColumn",
  "editor.wordWrapColumn": 90,
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.fixAll.markdownlint": "explicit"
  },
  "[markdown]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.formatOnSave": true
  },
  "[json]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[jsonc]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "prettier.requireConfig": true,
  "markdownlint.config": {
    "extends": ".markdownlint.json"
  }
}
```

### .vscode/extensions.json

```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "davidanson.vscode-markdownlint",
    "editorconfig.editorconfig",
    "dbaeumer.vscode-eslint"
  ]
}
```

## Required NPM Scripts

Add to root `package.json`:

```json
"scripts": {
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "lint:md": "markdownlint '**/*.md' --ignore node_modules"
}
```

## Required Dev Dependencies

Add to root `package.json`:

```json
"devDependencies": {
  "prettier": "^3.1.0",
  "markdownlint-cli": "^0.37.0"
}
```

## Usage

```bash
npm run format          # Auto-fix all formatting issues
npm run format:check    # Check formatting without fixing
npm run lint:md         # Check markdown linting
```

## Enforcement

- **Format on save** is enabled via VS Code settings
- All files automatically formatted when saved
- Pre-commit hooks optional but recommended
- CI/CD should run `npm run format:check` to verify

## Instructions for Copilot

When starting a new project, say:

> "Conform to the standards in standards.md. Create all required configuration files
> (.editorconfig, .prettierrc, .markdownlint.json, .vscode/settings.json,
> .vscode/extensions.json) and add the necessary scripts and dev dependencies to
> package.json."
