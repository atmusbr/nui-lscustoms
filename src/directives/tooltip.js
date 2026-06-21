import { nextTick } from "vue";

/** Cria o elemento flutuante do tooltip. */
function createTooltip(text) {
  const el = document.createElement("div");
  el.className =
    "fixed z-[9999] px-3 py-1 text-sm text-white bg-from/90 ring-1 ring-white/10 rounded-md whitespace-nowrap pointer-events-none opacity-0 transition-all duration-200";
  el.textContent = text;
  document.body.appendChild(el);
  return el;
}

/** Posiciona o tooltip conforme a `placement`, com clamp de 8px na viewport. */
function position(target, tooltip, placement = "top") {
  const t = target.getBoundingClientRect();
  const r = tooltip.getBoundingClientRect();

  let left = 0;
  let top = 0;

  switch (placement) {
    case "top":
      left = t.left + t.width / 2 - r.width / 2;
      top = t.top - r.height - 8;
      break;
    case "bottom":
      left = t.left + t.width / 2 - r.width / 2;
      top = t.bottom + 8;
      break;
    case "left":
      left = t.left - r.width - 8;
      top = t.top + t.height / 2 - r.height / 2;
      break;
    case "right":
      left = t.right + 8;
      top = t.top + t.height / 2 - r.height / 2;
      break;
  }

  if (left < 8) left = 8;
  if (left + r.width > window.innerWidth - 8)
    left = window.innerWidth - r.width - 8;
  if (top < 8) top = 8;
  if (top + r.height > window.innerHeight - 8)
    top = window.innerHeight - r.height - 8;

  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

async function show(el, options) {
  if (!el._tooltipInstance) return;
  const { tooltip } = el._tooltipInstance;
  tooltip.style.opacity = "1";
  await nextTick();
  position(el, tooltip, options.placement || "top");
}

function hide(el) {
  if (!el._tooltipInstance) return;
  const { tooltip, timeoutId } = el._tooltipInstance;
  if (timeoutId) {
    clearTimeout(timeoutId);
    el._tooltipInstance.timeoutId = null;
  }
  tooltip.style.opacity = "0";
}

/** Mouse ainda está sobre o alvo? (usado ao reposicionar no scroll). */
function isMouseOver(el) {
  if (!el._tooltipInstance) return false;
  const rect = el.getBoundingClientRect();
  const { mouseX, mouseY } = el._tooltipInstance;
  return (
    mouseX >= rect.left &&
    mouseX <= rect.right &&
    mouseY >= rect.top &&
    mouseY <= rect.bottom
  );
}

/**
 * Diretiva `v-tooltip`. Aceita string (texto) ou `{ text, delay, placement }`.
 */
export default {
  mounted(el, binding) {
    const options =
      typeof binding.value === "string"
        ? { text: binding.value, delay: 50, placement: "top" }
        : { delay: 50, placement: "top", ...binding.value };

    if (!options.text) return;

    const tooltip = createTooltip(options.text);

    const onEnter = () => {
      if (el._tooltipInstance?.timeoutId)
        clearTimeout(el._tooltipInstance.timeoutId);
      el._tooltipInstance.timeoutId = window.setTimeout(() => {
        show(el, options);
      }, options.delay);
    };
    const onMove = (event) => {
      if (el._tooltipInstance) {
        el._tooltipInstance.mouseX = event.clientX;
        el._tooltipInstance.mouseY = event.clientY;
      }
    };
    const onLeave = () => hide(el);
    const onScroll = () => {
      if (isMouseOver(el)) {
        if (
          el._tooltipInstance &&
          el._tooltipInstance.tooltip.style.opacity === "1"
        )
          position(el, el._tooltipInstance.tooltip, options.placement || "top");
      } else hide(el);
    };

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", onScroll, true);

    el._tooltipInstance = {
      tooltip,
      timeoutId: null,
      mouseX: 0,
      mouseY: 0,
      cleanup: () => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mousemove", onMove);
        el.removeEventListener("mouseleave", onLeave);
        window.removeEventListener("scroll", onScroll, true);
        if (tooltip.parentNode) document.body.removeChild(tooltip);
        if (el._tooltipInstance?.timeoutId)
          clearTimeout(el._tooltipInstance.timeoutId);
      },
    };
  },

  updated(el, binding) {
    if (!el._tooltipInstance) return;
    const options =
      typeof binding.value === "string"
        ? { text: binding.value }
        : { ...binding.value };
    el._tooltipInstance.tooltip.textContent = options.text;
  },

  unmounted(el) {
    if (el._tooltipInstance) {
      el._tooltipInstance.cleanup();
      delete el._tooltipInstance;
    }
  },
};
