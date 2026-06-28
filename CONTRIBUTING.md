# Contributing to ScreenerX

We welcome contributions to ScreenerX! To ensure a smooth process, please follow these guidelines:

## Getting Started

1. **Fork the Repository**: Create a personal copy of the repository on GitHub.
2. **Clone Locally**:
   ```bash
   git clone https://github.com/YOUR-USERNAME/screenerx.git
   cd screenerx
   ```
3. **Install Dependencies**: We use `pnpm` for package management:
   ```bash
   pnpm install
   ```
4. **Environment Configuration**: Copy the example configuration and configure your development database:
   ```bash
   cp .env.example .env.local
   ```
5. **Run Development Server**:
   ```bash
   pnpm dev
   ```

## Development Flow

1. **Create a Feature Branch**: Avoid working directly on `main`. Create descriptive branches:
   ```bash
   git checkout -b feature/your-awesome-feature
   ```
2. **Lint and Format**: Ensure your code meets quality standards:
   ```bash
   pnpm lint
   ```
3. **Verify Build**: Always run the compiler to ensure everything builds successfully:
   ```bash
   pnpm build
   ```

## Submitting Pull Requests

*   Write clear, descriptive commit messages.
*   Keep PRs focused on resolving a single issue or adding a single feature.
*   Ensure that any new environment variables or schema alterations are documented.
*   Submit the Pull Request against the `main` branch.

Thank you for helping to improve ScreenerX!
