<script setup lang="ts">
import { privacySections } from '~/data/help'

definePageMeta({ layout: 'default' })
useHead({ title: 'Privacy policy' })
</script>

<template>
  <LegalDocument
    title="Privacy policy"
    updated="November 2026"
    intro="This policy explains what Rally Coach collects, how videos are processed and the controls available to you. In this preview, clips stay in your browser and nothing is uploaded."
    :sections="privacySections"
    other-to="/legal/terms"
    other-label="Terms of service"
  />
</template>
