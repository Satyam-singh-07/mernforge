# MernForge

**Generate. Build. Ship.**

MernForge is an open-source CLI for generating full-stack JavaScript applications using React, Express, Node.js, and eventually MongoDB.

Inspired by Laravel's developer experience, MernForge aims to reduce repetitive project setup and provide consistent development conventions.

## Current Features

- CLI-based project generation
- React + Vite frontend
- Express backend
- npm workspace configuration
- Input validation and overwrite protection
- Automated tests

## Development Setup

Requirements:

- Node.js 24+
- npm

Clone the repository and run:

```bash
npm install
npm test
```

Generate a project locally:

```bash
node packages/create-mernforge/bin/cli.js my-app
cd my-app
npm install
npm run dev
```

## Project Status

MernForge is in early development (v0.1.0).

MongoDB integration, authentication, and Laravel-inspired code generation are planned but not yet implemented.

The package has not yet been published to npm.

## Contributing

Contributions, issue reports, documentation improvements, and suggestions are welcome. See `CONTRIBUTING.md` for guidelines once available.

## License

MIT License.
