import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	webServer: {
		// Runs the real Workers runtime. Secrets come from .dev.vars (gitignored).
		command: 'npm run build && wrangler dev --port 4173',
		port: 4173,
		reuseExistingServer: true
	},
	use: { baseURL: 'http://localhost:4173' },
	testDir: 'tests',
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'phone', use: { ...devices['Pixel 7'] } }
	]
});
