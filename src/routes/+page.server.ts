import { getFilm } from '#lib/utils/sanity.js'
import { error } from '@sveltejs/kit'

export async function load() {
	const film = await getFilm()

	if (film) {
		return {
			body: {
				film
			}
		}
	}

	error(404)
}
