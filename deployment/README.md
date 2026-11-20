# Deployment files

This folder contains deployment documentation:

- [GitHub Actions and Render workflow](./DEPLOYMENT_WORKFLOW.md)
- [Render preproduction setup](./PREPRODUCTION_RENDER.md)
- [Development, preproduction, and production environment setup](./ENVIRONMENTS.md)
- [Environment details and validation reference](./ENVIRONMENT_DETAILS.md)
- [On-premises Debian/Ubuntu installer](./on-premises/README.md)

The deployment configuration files remain in their provider-discovered locations:

- [`render.yaml`](../render.yaml) stays in the repository root for the existing Render Blueprint configuration.
- [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) stays under `.github/workflows`, where GitHub Actions discovers workflows.

Keeping those entry points in place avoids requiring changes to the existing Render Blueprint path or GitHub Actions discovery.

The on-premises installer is intentionally separate from the Render workflow. It connects to a user-supplied remote server over SSH, installs the required packages, creates an environment-specific service, and performs a local health check on the target server.
