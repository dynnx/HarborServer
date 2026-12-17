// For Docker: ends well when the server answers.
const port = process.env.HARBOR_PORT || 8787;
const answer = await fetch(`http://127.0.0.1:${port}/api/session`, { signal: AbortSignal.timeout(4000) }).catch(() => null);
process.exit(answer?.ok ? 0 : 1);
