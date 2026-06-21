<script setup>
import { ref, inject, nextTick, watch, onMounted, onBeforeUnmount } from "vue";
import { useWindowSize, useElementBounding } from "@vueuse/core";

const props = defineProps({
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(["update:show"]);

const show = ref(false);
const selectRef = ref();
const dropdownRef = ref();
const position = ref({});
const dialogIgnore = inject("dialogIgnore", []);

const { width, height } = useWindowSize();
const {
  top,
  bottom,
  left,
  width: selectWidth,
} = useElementBounding(selectRef);

const updatePosition = () => {
  if (selectRef.value && dropdownRef.value) {
    const selectRect = selectRef.value.getBoundingClientRect();
    const dropdownRect = dropdownRef.value.getBoundingClientRect();
    const leftPos =
      selectRect.left + selectRect.width / 2 - dropdownRect.width / 2;
    position.value = {
      top: `${selectRect.bottom}${"px"}`,
      left: `${leftPos}${"px"}`,
    };
  }
};

const toggle = async (event) => {
  if (props.disabled) return;
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  show.value = !show.value;
  emit("update:show", show.value);
  if (show.value) {
    await nextTick();
    updatePosition();
  }
};

const open = async () => {
  if (props.disabled) return;
  show.value = true;
  emit("update:show", true);
  await nextTick();
  updatePosition();
};

const close = () => {
  show.value = false;
  emit("update:show", false);
};

defineExpose({ open, close, toggle });

const handleClickOutside = (event) => {
  if (
    event.target instanceof Node &&
    selectRef.value &&
    dropdownRef.value &&
    !selectRef.value.contains(event.target) &&
    !dropdownRef.value.contains(event.target)
  ) {
    close();
  }
};

const handleScroll = (event) => {
  if (
    event.target instanceof Node &&
    show.value &&
    !(dropdownRef.value && dropdownRef.value.contains(event.target))
  ) {
    close();
  }
};

onMounted(() => {
  document.addEventListener("mousedown", handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", handleClickOutside);
  document.removeEventListener("scroll", handleScroll, true);
  const el = dropdownRef.value;
  if (el) {
    const index = dialogIgnore.indexOf(el);
    if (index !== -1) dialogIgnore.splice(index, 1);
  }
});

watch([width, height, top, bottom, left, selectWidth], () => {
  if (show.value) updatePosition();
});

watch(show, (value) => {
  const el = dropdownRef.value;
  if (el) {
    if (value) {
      dialogIgnore.push(el);
      updatePosition();
      setTimeout(() => {
        document.addEventListener("scroll", handleScroll, true);
      }, 100);
    } else {
      const index = dialogIgnore.indexOf(el);
      if (index !== -1) dialogIgnore.splice(index, 1);
      document.removeEventListener("scroll", handleScroll, true);
    }
  }
});
</script>

<template>
  <div ref="selectRef" class="relative">
    <div
      @click="toggle"
      :class="{ 'cursor-pointer': !disabled }"
    >
      <slot
        name="trigger"
        :is-open="show"
        :open="open"
        :close="close"
        :toggle="toggle"
      >
        <div class="relative z-0 w-full pl-5 pt-3 pb-3">
          <div class="text-white">Abrir</div>
        </div>
      </slot>
    </div>
    <Transition name="fade-down" mode="out-in">
      <Teleport v-if="show" to="body">
        <div
          :style="position"
          ref="dropdownRef"
          class="absolute z-[9999]"
        >
          <slot
            name="content"
            :is-open="show"
            :open="open"
            :close="close"
            :toggle="toggle"
          >
            <div class="bg-from ring-1 p-2 ring-white/5 rounded">
              Conteúdo do Dropdown
            </div>
          </slot>
        </div>
      </Teleport>
    </Transition>
  </div>
</template>
