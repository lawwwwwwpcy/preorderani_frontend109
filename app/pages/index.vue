<script setup lang="ts">
import { useHarvestStore } from '~/stores/harvest.store'
import { PHOTOS } from '~/utils/photos'

definePageMeta({ layout: 'default' })
useHead({ title: 'PreOrderAni · Reserve fresh harvests from local farmers' })

const harvests = useHarvestStore()

const steps = [
  { icon: 'search', num: '01', title: 'Discover upcoming harvests', text: 'Browse produce in your area and see exactly when it will be ready.' },
  { icon: 'bag', num: '02', title: 'Reserve what you need', text: 'Choose your quantity and submit a reservation directly to the farmer.' },
  { icon: 'check', num: '03', title: 'Pick up fresh', text: 'When the harvest is ready, arrange pickup and meet your local grower.' },
]
</script>

<template>
  <div>
    <PublicNavbar />
    <main>
      <section class="hero">
        <div class="hero-copy">
          <span class="pill"><AppIcon name="leaf" :size="16" />Fresh from local farms</span>
          <div class="display">
            Reserve fresh harvests.<br />
            <em>Support local farmers.</em>
          </div>
          <p>Pre-order crops directly from smallholder farmers before harvest day. Better income for growers, fresher food for your family.</p>
          <div class="hero-actions">
            <AppButton icon="bag" @click="navigateTo('/marketplace')">Browse harvests</AppButton>
            <AppButton variant="secondary" icon="leaf" @click="navigateTo({ path: '/register', query: { role: 'farmer' } })">Start selling</AppButton>
          </div>
          <div class="trust-row">
            <div><strong>120+</strong><span>Local farmers</span></div>
            <div><strong>2,400+</strong><span>Happy consumers</span></div>
            <div><strong>18 tons</strong><span>Food reserved</span></div>
          </div>
        </div>
        <div class="hero-visual">
          <img :src="PHOTOS.hero" alt="A local fresh produce marketplace" width="1200" height="800" />
          <div class="floating-card floating-top">
            <span class="float-icon"><AppIcon name="leaf" /></span>
            <div><strong>Harvest secured</strong><span>10 kg tomatoes reserved</span></div>
          </div>
          <div class="floating-card floating-bottom">
            <div class="avatars"><span>A</span><span>M</span><span>R</span></div>
            <div><strong>Trusted locally</strong><span>4.9 average rating</span></div>
          </div>
        </div>
      </section>

      <section id="how" class="section how">
        <div class="section-heading">
          <span class="kicker">Simple and direct</span>
          <div class="section-title">From their farm to your table</div>
          <p>No middlemen. Just a transparent connection between the people who grow food and the people who enjoy it.</p>
        </div>
        <div class="steps">
          <div v-for="s in steps" :key="s.num" class="step-card">
            <div class="step-icon"><AppIcon :name="s.icon" :size="25" /></div>
            <span class="step-num">{{ s.num }}</span>
            <div class="step-title">{{ s.title }}</div>
            <p>{{ s.text }}</p>
          </div>
        </div>
      </section>

      <section class="section featured">
        <div class="section-row">
          <div>
            <span class="kicker">Ready to reserve</span>
            <div class="section-title">Upcoming near you</div>
          </div>
          <AppButton variant="ghost" icon="arrow" @click="navigateTo('/marketplace')">View all harvests</AppButton>
        </div>
        <div v-if="harvests.loadError" class="field-error" role="alert">
          <p>Harvest listings could not be loaded: {{ harvests.loadError }}</p>
          <AppButton :loading="harvests.loading" @click="harvests.load()">Retry</AppButton>
        </div>
        <div v-else-if="harvests.featured.length" class="card-grid">
          <HarvestCard v-for="h in harvests.featured" :key="h.id" :harvest="h" area="public" />
        </div>
        <AppEmptyState v-else title="No upcoming harvests yet" text="Check back soon as farmers post new harvests." />
      </section>

      <section id="about" class="benefit-band">
        <div>
          <span class="kicker light">A fairer food system</span>
          <div class="section-title">Good for farmers.<br />Better for everyone.</div>
        </div>
        <div class="benefit-grid">
          <div><AppIcon name="leaf" /><strong>Earn with confidence</strong><span>Know your demand before harvest and reduce waste.</span></div>
          <div><AppIcon name="users" /><strong>Build real connections</strong><span>Know who grows your food and support local livelihoods.</span></div>
          <div><AppIcon name="bag" /><strong>Enjoy peak freshness</strong><span>Reserve produce while it is still growing in the field.</span></div>
        </div>
      </section>
    </main>
    <PublicFooter />
  </div>
</template>
