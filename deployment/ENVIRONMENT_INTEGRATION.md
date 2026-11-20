# Environment integration

The environments use one source tree, one naming contract, and one promotion path:

```text
development -> staging / preproduction -> main / production
```

Integration means that the website, Android app, iOS app, CI checks, generated previews, and on-premises installer use the same environment names and release artifacts. Databases, credentials, salts, signing keys, and customer data remain isolated.

The website keeps [`public/`](../public/) as its canonical source. The build creates a complete generated bundle in [`development/preview/`](../development/preview/), [`preproduction/preview/`](../preproduction/preview/), and [`production/preview/`](../production/preview/). This prevents environment files from drifting while giving each environment a complete, inspectable file structure.

The contract is stored in [`environment-contract.json`](./environment-contract.json). Run the parity check with:

```sh
npm run env:integration:check
```

The full workflow runs this check through `npm test`. The same commit should be promoted from development to `staging` and then to `main`; on-premises installations use the selected environment and branch with a separate application directory, service, database, TLS material, and environment file.
