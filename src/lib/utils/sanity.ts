import { createClient } from '@sanity/client'
import { createImageUrlBuilder } from '@sanity/image-url'
import { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET } from '$app/env/public'

const client = createClient({
	projectId: PUBLIC_SANITY_PROJECT_ID,
	dataset: PUBLIC_SANITY_DATASET,
	apiVersion: '2021-10-21',
	useCdn: false
})

const builder = createImageUrlBuilder(client)

export const urlFor = (source: string) => {
	return builder.image(source)
}

export async function getFilm() {
	return client.fetch(`*[_type == 'film' && slug.current == 'to-the-trees'][0]{
    ...,
    image{
      asset->
    },
    laurels[]{
      ...,
      image{
        asset->
      }
    },
    seo{
      ...,
      image{
        asset->
      }
    }
  }`)
}
