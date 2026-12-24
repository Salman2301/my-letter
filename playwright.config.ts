import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'npm run build && E2E_BYPASS_RATE_LIMIT=1 npm run preview -- --port 4173',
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
