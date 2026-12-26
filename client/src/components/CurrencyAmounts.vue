<template>
  <div class="amounts">
    <div v-for="side in sides" :key="side" class="block price" :class="side">
      <label :for="side">{{ getCurrencyName(currencies[side]) }}</label>
      <div class="amount">
        <label v-if="symbols[side]" :for="side" class="symbol" :class="{ long: symbols[side]!.length > 1 }" dir="auto" aria-hidden="true">{{ symbols[side] }}</label>
        <input
          :id="side"
          v-model="texts[side]"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          :placeholder="toInput(0, currencies[side])"
          @input="convertFrom(side)"
        >
      </div>
    </div>
    <button v-if="sides.length > 1" type="button" class="swap" :aria-label="t('swapCurrencies')" @click="isSwapped = !isSwapped">
      <IconSwap />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { convert, getCurrencyName, getSymbol, parseAmount, toInput } from '@/lib/convert';
import { t } from '@/lib/i18n';
import IconSwap from '@/components/icons/IconSwap.vue';

type Side = 'local' | 'home';

const props = defineProps<{ local: string; home: string; rate?: number }>();
/** The amount in the local currency, or null when it isn't a number */
const amount = defineModel<number | null>({ required: true });

const currencies = computed(() => ({ local: props.local, home: props.home }));
const symbols = computed(() => ({ local: getSymbol(props.local), home: getSymbol(props.home) }));
const texts = ref<Record<Side, string>>({ local: '', home: '' });
const typed = ref<Side>('local');
const isSwapped = ref(false);

// Without a rate there is nothing to convert to
const sides = computed<Side[]>(() => {
  if (!props.rate) return ['local'];
  return isSwapped.value ? ['home', 'local'] : ['local', 'home'];
});

const convertFrom = (side: Side) => {
  typed.value = side;
  const { rate } = props;
  const value = parseAmount(texts.value[side]);
  if (rate) {
    const other = side === 'local' ? 'home' : 'local';
    const currency = currencies.value[other];
    texts.value[other] =
      value == null ? '' : toInput(convert(value, side === 'local' ? rate : 1 / rate, currency), currency);
  }
  amount.value = parseAmount(texts.value.local);
};

if (amount.value != null) {
  texts.value.local = toInput(amount.value, props.local);
  convertFrom('local');
}

// The amount that was typed stays, and the other one follows a new rate
watch(() => props.rate, () => convertFrom(typed.value));
</script>

<style scoped>
@import '@/assets/styles/components/CurrencyAmounts.css';
</style>
