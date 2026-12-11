<script setup lang="ts">
import type { PaymentMethodKind } from '~/types/payment'
/** Payment methods accepted by the backend (v-model). */
defineProps<{
  modelValue: PaymentMethodKind
  farmerName: string
  gcashNumber?: string
}>()
defineEmits<{ (e: 'update:modelValue', v: PaymentMethodKind): void }>()
</script>

<template>
  <div class="content-card">
    <div class="form-section-head">
      <span>1</span>
      <div>
        <div class="dash-title">Choose how to pay the full order total</div>
        <p>Pay the full amount directly to the farmer, then record the payment details here.</p>
      </div>
    </div>
    <div class="payment-options" role="radiogroup" aria-label="Payment method">
      <button type="button" role="radio" :aria-checked="modelValue === 'gcash'" :class="modelValue === 'gcash' ? 'active' : ''" @click="$emit('update:modelValue', 'gcash')">
        <span class="payment-logo gcash">G</span>
        <div>
          <strong>GCash</strong>
          <small>Send the full amount using your mobile wallet</small>
        </div>
        <span class="radio-dot" />
      </button>
      <button type="button" role="radio" :aria-checked="modelValue === 'cash'" :class="modelValue === 'cash' ? 'active' : ''" @click="$emit('update:modelValue', 'cash')">
        <span class="payment-logo"><AppIcon name="wallet" /></span>
        <div>
          <strong>Cash</strong>
          <small>Arrange full payment directly with the farmer</small>
        </div>
        <span class="radio-dot" />
      </button>
    </div>
    <div v-if="modelValue === 'gcash'" class="gcash-recipient">
      <span class="gcash-recipient-icon"><AppIcon name="wallet" /></span>
      <div class="gcash-recipient-content">
        <div class="gcash-recipient-heading">
          <div>
            <span>GCash recipient</span>
            <strong>{{ farmerName }}</strong>
          </div>
          <span class="gcash-recipient-tag">GCash</span>
        </div>
        <div v-if="gcashNumber" class="gcash-number">
          <span>GCash mobile number</span>
          <strong>{{ gcashNumber }}</strong>
        </div>
        <div v-else class="gcash-missing" role="status">
          <strong>GCash number unavailable</strong>
          <p>Choose Cash or ask the farmer to add a contact number.</p>
        </div>
      </div>
    </div>
    <div v-if="modelValue === 'gcash'" class="gcash-refund-notice" role="note">
      <strong>Important: GCash payments are non-refundable through PreOrderAni.</strong>
      <p>Once you send payment to the farmer, we cannot cancel it for a refund. Check the recipient and amount before paying.</p>
    </div>
  </div>
</template>
