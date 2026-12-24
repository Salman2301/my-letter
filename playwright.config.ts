import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL;

export default defineConfig({
	webServer: baseURL
		? undefined
		: {
				// Runs the real Workers runtime. Secrets come from .dev.vars (gitignored).
				command: 'npm run build && wrangler dev --port 4173',
				port: 4173,
				reuseExistingServer: true
			},
	use: { baseURL: baseURL ?? 'http://localhost:4173' },
	testDir: 'tests',
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'phone', use: { ...devices['Pixel 7'] } }
	]
});
