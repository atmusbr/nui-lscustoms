import { markRaw } from "vue";

import Tyre from "@icons/Tyre.vue";
import Lowrider from "@icons/Lowrider.vue";
import Muscle from "@icons/Muscle.vue";
import Offroad from "@icons/Offroad.vue";
import Sport from "@icons/Sport.vue";
import Suv from "@icons/Suv.vue";
import Tuner from "@icons/Tuner.vue";

/**
 * Categorias de rodas do GTA. `CustomTyres` (adesivo de pneu) e `TyreSmoke`
 * (fumaça) são especiais; as demais são os modKits de roda por classe.
 */
export default {
  CamberFront: { id: -3, name: "Cambagem", icon: markRaw(Tyre) },
  CamberRear: { id: -4, name: "Cambagem traseira", icon: markRaw(Tyre) },
  OffsetFront: { id: -5, name: "Offset", icon: markRaw(Tyre) },
  OffsetRear: { id: -6, name: "Offset traseiro", icon: markRaw(Tyre) },
  CustomTyres: { id: -1, name: "Adesivo", icon: markRaw(Tyre) },
  TyreSmoke: { id: 20, name: "Fumaça", icon: markRaw(Tyre) },
  Bespokes: { id: 9, name: "Bespokes", icon: markRaw(Tyre) },
  Highend: { id: 7, name: "Highend", icon: markRaw(Tyre) },
  Lowrider: { id: 2, name: "Lowrider", icon: markRaw(Lowrider) },
  Muscle: { id: 1, name: "Muscle", icon: markRaw(Muscle) },
  Offroad: { id: 4, name: "Offroad", icon: markRaw(Offroad) },
  Originals: { id: 8, name: "Originals", icon: markRaw(Tyre) },
  Sport: { id: 0, name: "Sport", icon: markRaw(Sport) },
  Streets: { id: 11, name: "Streets", icon: markRaw(Tyre) },
  Super: { id: 6, name: "Super", icon: markRaw(Tyre) },
  Suv: { id: 3, name: "SUV", icon: markRaw(Suv) },
  Trackers: { id: 12, name: "Trackers", icon: markRaw(Tyre) },
  Tuner: { id: 5, name: "Tuner", icon: markRaw(Tuner) },
};
