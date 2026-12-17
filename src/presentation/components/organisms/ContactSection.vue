<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-vue-next';
import { usePortfolioStore } from '@/application/stores/usePortfolioStore';
import SunsetAmbientCanvas from '@/presentation/components/molecules/SunsetAmbientCanvas.vue';
import ThreeTopologyCanvas from '@/presentation/components/molecules/ThreeTopologyCanvas.vue';
import { Input } from '@/presentation/components/ui/input';
import { Textarea } from '@/presentation/components/ui/textarea';

gsap.registerPlugin(ScrollTrigger);

const CONTACT_EMAIL = 'jayaarfan92@gmail.com';

const portfolioStore = usePortfolioStore();
const sectionRef = ref<HTMLElement | null>(null);
const submitWrapRef = ref<HTMLElement | null>(null);
const copiedEmail = ref(false);
let copyTimer: number | null = null;
let ctx: gsap.Context | null = null;
let btnQuickX: gsap.QuickToFunc | null = null;
let btnQuickY: gsap.QuickToFunc | null = null;

const form = reactive({
  name: '',
  email: '',
  subject: '',
  body: '',
});

async function copyEmail(): Promise<void> {
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    copiedEmail.value = true;
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      copiedEmail.value = false;
    }, 2200);
  } catch {
    // Clipboard fallback: open mailto
    window.location.href = `mailto:${CONTACT_EMAIL}`;
  }
}

function handleBtnMouseMove(event: MouseEvent): void {
  if (!submitWrapRef.value || !btnQuickX || !btnQuickY) return;
  const rect = submitWrapRef.value.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  btnQuickX(dx * 0.22);
  btnQuickY(dy * 0.22);
}

function handleBtnMouseLeave(): void {
  btnQuickX?.(0);
  btnQuickY?.(0);
}

async function handleSubmit(): Promise<void> {
  const ok = await portfolioStore.submitContact({
    name: form.name,
    email: form.email,
    subject: form.subject || undefined,
    body: form.body,
  });

  if (ok) {
    form.name = '';
    form.email = '';
    form.subject = '';
    form.body = '';
  }
}

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.from('.contact-reveal', {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 82%',
        once: true,
      },
    });

    gsap.from('.contact-field', {
      y: 14,
      opacity: 0,
      duration: 0.5,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.contact-form',
        start: 'top 84%',
        once: true,
      },
    });

    if (submitWrapRef.value) {
      btnQuickX = gsap.quickTo(submitWrapRef.value, 'x', { duration: 0.4, ease: 'power3.out' });
      btnQuickY = gsap.quickTo(submitWrapRef.value, 'y', { duration: 0.4, ease: 'power3.out' });
    }
  }, sectionRef.value ?? undefined);
});

onUnmounted(() => {
  if (copyTimer) window.clearTimeout(copyTimer);
  ctx?.revert();
});
</script>

<template>
  <section
    id="contact"
    ref="sectionRef"
    class="relative isolate flex min-h-[min(calc(100vh-7.5rem),760px)] scroll-mt-14 flex-col justify-center py-20 sm:py-28"
  >
    <!-- Full-Bleed Sunset Canvas Background -->
    <div class="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-screen -translate-x-1/2 overflow-hidden">
      <SunsetAmbientCanvas />
    </div>

    <div class="relative z-10 grid items-center gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
      <!-- Left: Editorial Intro, Availability, Quick Copy & Seamless 3D Mesh -->
      <div class="contact-reveal flex min-w-0 flex-col justify-between space-y-7">
        <div class="space-y-4">
          <div class="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono text-[11px] text-amber-700 dark:border-amber-400/30 dark:text-amber-200">
            <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500 dark:bg-amber-400" />
            <span>Available for Fullstack &amp; DevOps</span>
          </div>

          <h2 class="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Let&rsquo;s build something resilient.
          </h2>

          <p class="max-w-md text-sm leading-relaxed text-muted-foreground">
            Interested in discussing a Fullstack or DevOps role, system architecture, or project collaboration? Feel free to reach out using this form.
          </p>
        </div>

        <!-- Quick Copy Email & Social Links -->
        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-lg border border-border bg-card/85 px-3.5 py-2 font-mono text-xs text-foreground shadow-sm transition-all hover:border-amber-500/40 hover:bg-card"
            @click="copyEmail"
          >
            <Mail class="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
            <span>{{ CONTACT_EMAIL }}</span>
            <Check v-if="copiedEmail" class="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
            <Copy v-else class="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          <a
            href="https://github.com/ArfanDwiSukmajaya"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 rounded-lg border border-border bg-card/75 px-3 py-2 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:border-amber-500/40 hover:text-foreground"
          >
            <span>GitHub</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </a>

          <a
            href="https://www.linkedin.com/in/arfandwisukmajaya/"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 rounded-lg border border-border bg-card/75 px-3 py-2 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:border-amber-500/40 hover:text-foreground"
          >
            <span>LinkedIn</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </a>
        </div>

        <!-- Seamless 3D WebGL Mesh (No rigid outer box) -->
        <div class="hidden pt-1 sm:block">
          <ThreeTopologyCanvas />
        </div>
      </div>

      <!-- Right: Bento Dispatch Form -->
      <form
        class="contact-reveal contact-form relative w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card/95 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur dark:shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:p-8"
        @submit.prevent="handleSubmit"
      >
        <!-- Subtle Top Ambient Glow -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
          aria-hidden="true"
        />

        <!-- Form Header -->
        <div class="mb-6 flex items-center justify-between border-b border-border pb-4">
          <div class="flex items-center gap-2">
            <Mail class="h-4 w-4 text-amber-500 dark:text-amber-400" />
            <span class="text-sm font-semibold text-foreground">Send a Message</span>
          </div>
          <span class="rounded-full border border-border bg-secondary/70 px-2.5 py-0.5 text-[11px] text-muted-foreground">
            Direct Inquiry
          </span>
        </div>

        <div class="space-y-4">
          <div class="contact-field grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label for="contact-name" class="text-xs font-medium text-foreground/85">Name *</label>
              <Input
                id="contact-name"
                v-model="form.name"
                placeholder="Your name"
                class="border-input bg-background/80 transition-colors focus-visible:border-amber-500/70 focus-visible:ring-amber-500/20"
                required
              />
              <p
                v-if="portfolioStore.contactFieldErrors.name?.[0]"
                class="text-xs text-rose-500 dark:text-rose-400"
              >
                {{ portfolioStore.contactFieldErrors.name[0] }}
              </p>
            </div>

            <div class="space-y-1.5">
              <label for="contact-email" class="text-xs font-medium text-foreground/85">Email *</label>
              <Input
                id="contact-email"
                v-model="form.email"
                type="email"
                placeholder="you@company.com"
                class="border-input bg-background/80 transition-colors focus-visible:border-amber-500/70 focus-visible:ring-amber-500/20"
                required
              />
              <p
                v-if="portfolioStore.contactFieldErrors.email?.[0]"
                class="text-xs text-rose-500 dark:text-rose-400"
              >
                {{ portfolioStore.contactFieldErrors.email[0] }}
              </p>
            </div>
          </div>

          <div class="contact-field space-y-1.5">
            <label for="contact-subject" class="text-xs font-medium text-foreground/85">Subject</label>
            <Input
              id="contact-subject"
              v-model="form.subject"
              placeholder="Project collaboration / Role inquiry"
              class="border-input bg-background/80 transition-colors focus-visible:border-amber-500/70 focus-visible:ring-amber-500/20"
            />
          </div>

          <div class="contact-field space-y-1.5">
            <label for="contact-body" class="text-xs font-medium text-foreground/85">Message *</label>
            <Textarea
              id="contact-body"
              v-model="form.body"
              placeholder="Tell me about your project or opportunity (min. 10 characters)..."
              class="min-h-[120px] border-input bg-background/80 transition-colors focus-visible:border-amber-500/70 focus-visible:ring-amber-500/20"
              required
            />
            <p
              v-if="portfolioStore.contactFieldErrors.body?.[0]"
              class="text-xs text-rose-500 dark:text-rose-400"
            >
              {{ portfolioStore.contactFieldErrors.body[0] }}
            </p>
          </div>

          <!-- Confirmation Feedback -->
          <div
            v-if="portfolioStore.contactSuccess"
            class="flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200"
          >
            <Check class="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
            <span>{{ portfolioStore.contactSuccess }}</span>
          </div>

          <p
            v-if="portfolioStore.contactError"
            class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300"
          >
            {{ portfolioStore.contactError }}
          </p>

          <!-- Submit Button -->
          <div class="flex items-center justify-between pt-2">
            <span class="hidden text-xs text-muted-foreground sm:inline">
              Usually responds within 24 hours
            </span>

            <div
              ref="submitWrapRef"
              class="contact-field inline-block will-change-transform"
              @mousemove="handleBtnMouseMove"
              @mouseleave="handleBtnMouseLeave"
            >
              <button
                type="submit"
                :disabled="portfolioStore.isSubmittingContact"
                class="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send class="h-3.5 w-3.5" />
                <span>
                  {{ portfolioStore.isSubmittingContact ? 'Sending...' : 'Send Message' }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  </section>
</template>
