import type { Handle } from '@sveltejs/kit/hooks'

export const handle: Handle = ({ event, resolve }) => {
	if (event.url.pathname !== '/') {
		return new Response('Redirect', { status: 303, headers: { Location: '/' } })
	}
	return resolve(event)
}
