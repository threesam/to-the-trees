import { test, expect } from '@playwright/test'

for (const width of [320, 375, 1280]) {
	test(`watch, trailer and support links at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 820 })
		const trackers: string[] = []
		const errors: string[] = []
		page.on('pageerror', (error) => errors.push(error.message))
		await page.route('**/*', (route) => {
			const url = new URL(route.request().url())
			if (/umami|analytics/.test(url.hostname)) trackers.push(url.hostname)
			if (url.hostname === '127.0.0.1' || url.hostname === 'cdn.sanity.io') return route.continue()
			return route.fulfill({
				body: url.hostname === 'player.vimeo.com' ? '<button>Play trailer</button>' : '',
				contentType:
					route.request().resourceType() === 'script' ? 'application/javascript' : 'text/html'
			})
		})
		await page.goto('/')
		await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
			'To The Trees'
		)
		await expect(page.locator('meta[name="description"]')).toHaveCount(1)
		const watch = page.locator('#hero a')
		await expect(watch).toHaveText('WATCH NOW')
		await expect(watch).toHaveAttribute('href', /^https:\/\/eleanorg\.gumroad\.com\//)
		await expect(watch).toHaveAttribute('data-umami-event', 'Watch now')
		await expect(watch).toHaveAttribute('data-umami-event-placement', 'hero')
		await page.keyboard.press('Tab')
		await expect(watch).toBeFocused()
		await expect(page.locator('#hero img')).toBeVisible()
		await expect(page.locator('#hero img')).toHaveAttribute('alt', '')
		await expect(page.locator('canvas')).toHaveCount(0)
		await expect(page.locator('script[src*="gumroad.com"]')).toHaveCount(0)
		const trailer = page.locator('iframe[title="To The Trees Trailer 1"]')
		await expect(trailer).toHaveAttribute('src', /^https:\/\/player\.vimeo\.com\/video\//)
		await page.keyboard.press('Tab')
		await expect(trailer.contentFrame().getByRole('button')).toBeFocused()
		await expect(trailer).toBeInViewport()
		await expect(page.locator('canvas')).toBeVisible()
		const sticky = page.getByRole('link', { name: 'watch now', exact: true })
		await expect(sticky).toBeVisible()
		await expect(sticky).toHaveAttribute('data-umami-event', 'Watch now')
		await expect(sticky).toHaveAttribute('data-umami-event-placement', 'sticky')
		await expect(page.getByRole('link', { name: 'support our work' })).toHaveAttribute(
			'data-umami-event',
			'Support on Patreon'
		)
		await expect(sticky).toHaveAttribute('href', (await watch.getAttribute('href'))!)
		await expect(page.getByRole('link', { name: 'support our work' })).toHaveAttribute(
			'href',
			'https://www.patreon.com/ActOut'
		)
		await page.getByAltText('to the trees poster').scrollIntoViewIfNeeded()
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
		expect(errors).toEqual([])
		expect(trackers).toEqual([])
	})
}

test('robots file is served directly and old paths still redirect home', async ({ request }) => {
	const robots = await request.get('/robots.txt', { maxRedirects: 0 })
	expect(robots.status()).toBe(200)
	expect(await robots.text()).toContain('User-agent: *')
	for (const path of ['/not-a-route', '/api/subscribe']) {
		const response = await request.get(path, { maxRedirects: 0 })
		expect(response.status()).toBe(303)
		expect(response.headers().location).toBe('/')
	}
})

test('tracking loads once on production and honors the test opt-out', async ({ page, baseURL }) => {
	const site = 'https://tothetreesfilm.com'
	const trackers: string[] = []
	await page.route('**/*', async (route) => {
		const url = new URL(route.request().url())
		if (url.origin === site) {
			// Use only the local build under the production hostname.
			const response = await route.fetch({ url: new URL(url.pathname + url.search, baseURL).href })
			return route.fulfill({ response })
		}
		if (url.hostname === 'analytics.sixtom.com') trackers.push(url.href)
		return route.fulfill({ body: '', contentType: 'application/javascript' })
	})
	const script = page.locator('script[data-website-id]')
	await page.goto(site)
	await expect(page.locator('#hero img')).toBeAttached()
	await expect(script).toHaveAttribute('data-website-id', '13534da6-ea4a-405e-8065-16c330439c7d')
	await expect(script).toHaveAttribute('data-do-not-track', 'true')
	await expect.poll(() => trackers).toEqual(['https://analytics.sixtom.com/script.js'])
	await page.goto(site + '/?test')
	await expect(page.locator('#hero img')).toBeAttached()
	await expect(script).toHaveCount(0)
	expect(trackers).toHaveLength(1)
	await page.unrouteAll({ behavior: 'wait' })
})
