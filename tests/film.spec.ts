import { test, expect } from '@playwright/test'

for (const width of [375, 1280]) {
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
				body: '',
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
		await expect(page.locator('canvas')).toBeAttached()
		const trailer = page.locator('iframe[title="To The Trees Trailer 1"]')
		await expect(trailer).toHaveAttribute('src', /^https:\/\/player\.vimeo\.com\/video\//)
		await trailer.scrollIntoViewIfNeeded()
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
