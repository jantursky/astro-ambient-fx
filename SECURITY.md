# Security

Please report vulnerabilities privately through GitHub security advisories, not in public issues.

## Things to know

- `ambient.config.ts` is your own code and is bundled into the client. Do not put secrets in it.
- `?fxdate=` is ignored unless `preview` is enabled, and only accepts a date.
