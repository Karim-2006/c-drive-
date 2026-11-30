<script setup lang="ts">
import type { CoachMessage } from '~/types'
import { relativeTime } from '~/utils/format'

defineProps<{ message: CoachMessage }>()
</script>

<template>
  <div class="flex w-full gap-2.5" :class="message.role === 'user' ? 'flex-row-reverse' : ''">
    <span
      v-if="message.role === 'assistant'"
      class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-lime/30 bg-lime-soft text-lime-text"
    >
      <AppIcon name="sparkles" :size="15" />
    </span>
    <div class="min-w-0 max-w-[85%]">
      <div
        class="rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed"
        :class="
          message.role === 'user'
            ? 'rounded-br-md bg-lime text-[#0A0D0F]'
            : message.error
              ? 'rounded-bl-md border border-warning/25 bg-warning/10 text-ink'
              : 'rounded-bl-md border border-line bg-surface-2 text-ink'
        "
      >
        {{ message.content }}
      </div>
      <div class="mt-1 flex flex-wrap items-center gap-1.5 px-1">
        <span class="text-[10px] text-subtle">{{ relativeTime(message.createdAt) }}</span>
        <span
          v-if="message.isDemo"
          class="rounded-full border border-warning/25 bg-warning/10 px-1.5 py-0.5 text-[9px] font-medium text-warning"
        >
          Preview
        </span>
        <span v-if="message.role === 'assistant'" class="text-[10px] text-subtle">· not AI-generated</span>
      </div>
    </div>
  </div>
</template>
