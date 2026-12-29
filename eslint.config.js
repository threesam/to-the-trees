import globals from 'globals'
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import { defineConfig } from 'eslint/config'
import svelte from 'eslint-plugin-svelte'
import ts from 'typescript-eslint'

export default defineConfig(
	{
		ignores: [
			'.svelte-kit/**',
			'build/**',
			'.netlify/**',
			'test-results/**',
			'playwright-report/**'
		]
	},
	js.configs.recommended,
	ts.configs.recommended,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		// All dynamic links in these templates are external CMS URLs.
		files: [
			'src/routes/+page.svelte',
			'src/lib/components/Carousel.svelte',
			'src/lib/components/SocialLinks.svelte'
		],
		rules: { 'svelte/no-navigation-without-resolve': 'off' }
	},
	{
		files: ['**/*.svelte'],
		languageOptions: { globals: globals.browser, parserOptions: { parser: ts.parser } }
	}
)
