<script lang="ts">
	import { PortableText } from '@portabletext/svelte'
	import type { ComponentProps } from 'svelte'

	let { blocks }: { blocks: ComponentProps<typeof PortableText>['value'] } = $props()
</script>

<section class="portable-text mx-auto mb-32 max-w-4xl">
	<PortableText value={blocks} />
</section>
