<script setup lang="ts">
import { termsSections } from '~/data/help'

definePageMeta({ layout: 'default' })
useHead({ title: 'Terms of service' })
</script>

<template>
  <LegalDocument
    title="Terms of service"
    updated="November 2026"
    intro="These terms describe how Rally Coach is intended to be used. This Phase 01 preview is provided for interface evaluation and contains demonstration data only."
    :sections="termsSections"
    other-to="/legal/privacy"
    other-label="Privacy policy"
  />
</template>
