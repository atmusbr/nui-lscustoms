import { createRouter, createWebHashHistory } from "vue-router";

import Home from "@views/Home.vue";
import Page from "@views/Page.vue";
import Respray from "@views/Respray.vue";
import ResprayCategory from "@views/ResprayCategory.vue";
import Wheels from "@views/Wheels.vue";
import WheelsCategory from "@views/WheelsCategory.vue";
import Xenons from "@views/Xenons.vue";
import Neons from "@views/Neons.vue";
import WindowTint from "@views/WindowTint.vue";
import VehicleExtras from "@views/VehicleExtras.vue";
import PlateHolder from "@views/PlateHolder.vue";
import Turbo from "@views/Turbo.vue";
import AirSuspension from "@views/AirSuspension.vue";
import ExhaustEffects from "@views/ExhaustEffects.vue";

const routes = [
  { path: "/Pops", name: "Pops", component: ExhaustEffects },
  { path: "/Wastegate", name: "Wastegate", component: ExhaustEffects },
  { path: "/Purge", name: "Purge", component: ExhaustEffects },
  { path: "/", name: "Home", component: Home },
  { path: "/Respray", name: "Respray", component: Respray },
  {
    path: "/Respray/:category(PrimaryColour|SecondaryColour|PearlescentColour|WheelColour|DashboardColour|InteriorColour)",
    name: "ResprayCategory",
    component: ResprayCategory,
  },
  { path: "/Wheels", name: "Wheels", component: Wheels },
  {
    path: "/Wheels/:category(CamberFront|CamberRear|OffsetFront|OffsetRear|TyreSmoke|CustomTyres|Bespokes|Highend|Lowrider|Muscle|Offroad|Originals|Sport|Streets|Super|Suv|Trackers|Tuner)",
    name: "WheelsCategory",
    component: WheelsCategory,
  },
  { path: "/Xenons", name: "Xenons", component: Xenons },
  { path: "/Neons", name: "Neons", component: Neons },
  { path: "/WindowTint", name: "WindowTint", component: WindowTint },
  { path: "/TrimA", name: "TrimA", component: Page },
  { path: "/TrimB", name: "TrimB", component: Page },
  { path: "/Livery", name: "Livery", component: Page },
  { path: "/Spoiler", name: "Spoiler", component: Page },
  { path: "/ShifterLeaver", name: "ShifterLeaver", component: Page },
  { path: "/Speaker", name: "Speaker", component: Page },
  { path: "/DoorSpeaker", name: "DoorSpeaker", component: Page },
  { path: "/Aerial", name: "Aerial", component: Page },
  { path: "/Seats", name: "Seats", component: Page },
  { path: "/EngineBlock", name: "EngineBlock", component: Page },
  { path: "/Horns", name: "Horns", component: Page },
  { path: "/Hood", name: "Hood", component: Page },
  { path: "/ArchCover", name: "ArchCover", component: Page },
  { path: "/Ornaments", name: "Ornaments", component: Page },
  { path: "/Exhaust", name: "Exhaust", component: Page },
  { path: "/VehicleExtras", name: "VehicleExtras", component: VehicleExtras },
  { path: "/AirFilter", name: "AirFilter", component: Page },
  { path: "/RollCage", name: "RollCage", component: Page },
  { path: "/Grille", name: "Grille", component: Page },
  { path: "/Hydraulic", name: "Hydraulic", component: Page },
  { path: "/PlateHolder", name: "PlateHolder", component: PlateHolder },
  { path: "/Window", name: "Window", component: Page },
  { path: "/Dial", name: "Dial", component: Page },
  { path: "/Dashboard", name: "Dashboard", component: Page },
  { path: "/FrontBumper", name: "FrontBumper", component: Page },
  { path: "/RearBumper", name: "RearBumper", component: Page },
  { path: "/RightFender", name: "RightFender", component: Page },
  { path: "/LeftFender", name: "LeftFender", component: Page },
  { path: "/Plaque", name: "Plaque", component: Page },
  { path: "/PlateVanity", name: "PlateVanity", component: Page },
  { path: "/Trunk", name: "Trunk", component: Page },
  { path: "/SideSkirt", name: "SideSkirt", component: Page },
  { path: "/Strut", name: "Strut", component: Page },
  { path: "/FuelTank", name: "FuelTank", component: Page },
  { path: "/Roof", name: "Roof", component: Page },
  { path: "/SuspensionUpgrade", name: "SuspensionUpgrade", component: Page },
  { path: "/AirSuspension", name: "AirSuspension", component: AirSuspension },
  {
    path: "/TransmissionUpgrade",
    name: "TransmissionUpgrade",
    component: Page,
  },
  { path: "/ShieldingUpgrade", name: "ShieldingUpgrade", component: Page },
  { path: "/Turbo", name: "Turbo", component: Turbo },
  { path: "/EngineUpgrade", name: "EngineUpgrade", component: Page },
  { path: "/BrakeUpgrade", name: "BrakeUpgrade", component: Page },
  { path: "/SteeringWheel", name: "SteeringWheel", component: Page },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
