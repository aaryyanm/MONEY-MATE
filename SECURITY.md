# Security and privacy

MoneyMate is a virtual tracker, not a financial institution. Do not enter real credentials for banking services or sensitive personal information.

- Set a strong JWT secret, keep all environment files out of source control and use HTTPS in deployments.
- Keep dependencies updated and run a vulnerability audit once installed.
- Use database credentials with least privilege and restrict network access.
- Review the entire Git history and all assets for sensitive data before publication.
- Passwords are hashed with bcrypt. JWTs expire after 12 hours and are held in memory by the frontend.
- Account balances and emergency reasons are not included in the leaderboard response.
- Rate limits use an in-memory store; production multi-instance deployments require a shared store.
- This starter has not undergone a production security audit or live-database integration test.

Report vulnerabilities privately through an agreed maintainer contact. Do not disclose secrets in issues. A dedicated reporting address must be configured before launch.
