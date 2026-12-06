// Load before Playwright, whose debug logs can expose session cookies.
delete process.env.DEBUG;
