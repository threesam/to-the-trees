<script lang="ts">
	import '../app.css'
	import type { Snippet } from 'svelte'
	import { onMount } from 'svelte'

	let { children }: { children: Snippet } = $props()

	onMount(() => {
		if (
			location.hostname !== 'tothetreesfilm.com' ||
			new URLSearchParams(location.search).has('test')
		)
			return
		const tracker = document.createElement('script')
		tracker.src = 'https://analytics.sixtom.com/script.js'
		tracker.dataset.websiteId = '13534da6-ea4a-405e-8065-16c330439c7d'
		tracker.dataset.doNotTrack = 'true'
		document.head.appendChild(tracker)
		return () => tracker.remove()
	})
</script>

{@render children()}
