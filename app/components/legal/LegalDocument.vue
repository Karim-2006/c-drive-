<script setup lang="ts">
import { computed } from 'vue'
import type { LegalSection } from '~/data/help'

const props = defineProps<{
  title: string
  updated: string
  intro: string
  sections: LegalSection[]
  otherTo: string
  otherLabel: string
}>()

function slug(heading: string): string {
  return heading.toLowerCase().replace(/^[0-9.]+\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
const anchors = computed(() => props.sections.map((section) => ({ id: slug(section.heading), heading: section.heading })))

</script>

<template>
  <div class="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
    <NuxtLink to="/" class="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink">
      <AppIcon name="arrow-left" :size="14" />
      Back to home
    </NuxtLink>

    <div class="mt-5 max-w-2xl">
      <p class="rc-label">Legal</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{{ title }}</h1>
      <p class="mt-2 text-xs text-subtle">Last updated {{ updated }} · Phase 01 preview document</p>
      <p class="mt-4 text-[14px] leading-relaxed text-muted">{{ intro }}</p>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside class="hidden lg:block">
        <div class="sticky top-24">
          <p class="rc-label mb-2">Contents</p>
          <ul class="space-y-1">
            <li v-for="section in anchors" :key="section.id">
              <a
                :href="`#${section.id}`"
                class="block rounded-lg px-2 py-1.5 text-[11px] leading-snug text-muted transition hover:bg-surface-2 hover:text-ink"
              >
                {{ section.heading }}
              </a>
            </li>
          </ul>
          <NuxtLink :to="otherTo" class="mt-4 inline-flex items-center gap-1 text-[11px] font-medium text-lime-text hover:underline">
            {{ otherLabel }}
            <AppIcon name="arrow-right" :size="12" />
          </NuxtLink>
        </div>
      </aside>

      <article class="space-y-6">
        <section v-for="(section, index) in sections" :id="anchors[index]?.id" :key="section.heading" class="scroll-mt-24">
          <h2 class="text-[15px] font-semibold text-ink">{{ section.heading }}</h2>
          <p v-for="paragraph in section.paragraphs" :key="paragraph" class="mt-2 text-[13px] leading-relaxed text-muted">
            {{ paragraph }}
          </p>
        </section>

        <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
          This document is a product preview and not a final legal agreement. Consult the operator before launch.
        </div>

        <div class="flex flex-wrap gap-2 border-t border-line pt-5">
          <AppButton variant="secondary" size="sm" to="/help" icon="life-buoy">Help centre</AppButton>
          <AppButton variant="ghost" size="sm" :to="otherTo" icon-right="arrow-right">{{ otherLabel }}</AppButton>
        </div>
      </article>
    </div>
  </div>
</template>
