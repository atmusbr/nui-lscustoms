<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";
import PageTitle from "@components/PageTitle.vue";
import Item from "@components/Item.vue";

const props = defineProps({
  route: {},
  page: {},
  list: {},
});

const router = useRouter();
const settings = useSettingsStore();
const part = catalog[props.page];
const customs = settings.customs[props.page];

onMounted(() => {
  customs || router.push({ name: "Home" });
});
</script>

<template>
  <div class="flex flex-col items-stretch gap-5 h-full">
    <PageTitle :heading="part.name" />
    <div
      class="stagger flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-3 auto-rows-min gap-3.5"
    >
      <router-link
        v-for="(item, category) in list"
        :to="{ name: route, params: { category } }"
        :key="category"
        class="rounded-md"
      >
        <Item :icon="item.icon" :description="item.name" />
      </router-link>
    </div>
  </div>
</template>
