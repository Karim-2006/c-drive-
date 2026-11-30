<script setup lang="ts">
import { ref } from 'vue'
import { bottomNav } from '~/config/navigation'

const route = useRoute()
const showMore = ref(false)

const isActive = (to: string, exact?: boolean) =>
  exact ? route.path === to : route.path === to || route.path.startsWith(`${to}/`)

const centerItem = bottomNav.find((item) => item.to === '/analyze')
const sideItems = bottomNav.filter((item) => item.to !== '/analyze')
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-navy/95 backdrop-blur-xl lg:hidden"
    aria-label="Primary"
  >
    <div class="safe-bottom">
      <ul class="mx-auto flex max-w-lg items-stretch justify-between px-2">
        <li v-for="item in sideItems.slice(0, 2)" :key="item.to" class="flex-1">
          <NuxtLink
            :to="item.to"
            class="flex flex-col items-center gap-1 rounded-xl py-2.5 text-[10px] font-medium transition"
            :class="isActive(item.to, item.exact) ? 'text-lime-text' : 'text-subtle'"
            :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
          >
            <span class="relative grid h-7 w-9 place-items-center">
              <AppIcon :name="item.icon" :size="20" />
              <span v-if="isActive(item.to, item.exact)" class="absolute -bottom-0.5 h-1 w-1 rounded-full bg-lime" />
            </span>
            {{ item.label }}
          </NuxtLink>
        </li>

        <li class="flex flex-1 justify-center">
          <NuxtLink
            v-if="centerItem"
            :to="centerItem.to"
            class="-mt-5 flex w-full max-w-[76px] flex-col items-center gap-1"
            :aria-label="centerItem.label"
            :aria-current="isActive(centerItem.to) ? 'page' : undefined"
          >
            <span
              class="relative grid h-14 w-14 place-items-center rounded-full bg-lime text-[#0A0D0F] shadow-[0_10px_30px_-8px_rgba(212,255,84,0.55)] transition active:scale-95"
              :class="isActive(centerItem.to) ? 'ring-4 ring-lime/20' : ''"
            >
              <span class="absolute inset-0 rounded-full border border-lime/40 animate-pulse-ring" aria-hidden="true" />
              <AppIcon :name="centerItem.icon" :size="24" :stroke-width="2.2" />
            </span>
            <span class="text-[10px] font-semibold text-lime-text">{{ centerItem.label }}</span>
          </NuxtLink>
        </li>

        <li v-for="item in sideItems.slice(2)" :key="item.to" class="flex-1">
          <NuxtLink
            :to="item.to"
            class="flex flex-col items-center gap-1 rounded-xl py-2.5 text-[10px] font-medium transition"
            :class="isActive(item.to, item.exact) ? 'text-lime-text' : 'text-subtle'"
            :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
          >
            <span class="relative grid h-7 w-9 place-items-center">
              <AppIcon :name="item.icon" :size="20" />
              <span v-if="isActive(item.to, item.exact)" class="absolute -bottom-0.5 h-1 w-1 rounded-full bg-lime" />
            </span>
            {{ item.label }}
          </NuxtLink>
        </li>

        <li class="flex-1">
          <button
            type="button"
            class="flex w-full flex-col items-center gap-1 rounded-xl py-2.5 text-[10px] font-medium text-subtle transition hover:text-ink"
            aria-label="More destinations"
            :aria-expanded="showMore"
            @click="showMore = true"
          >
            <span class="grid h-7 w-9 place-items-center">
              <AppIcon name="more" :size="20" />
            </span>
            More
          </button>
        </li>
      </ul>
    </div>

    <MobileMoreSheet v-model:open="showMore" />
  </nav>
</template>
