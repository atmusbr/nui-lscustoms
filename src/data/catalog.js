import { markRaw } from "vue";

import TrimA from "@icons/TrimA.vue";
import TrimB from "@icons/TrimB.vue";
import Livery from "@icons/Livery.vue";
import Spoiler from "@icons/Spoiler.vue";
import ShifterLeaver from "@icons/ShifterLeaver.vue";
import Speaker from "@icons/Speaker.vue";
import DoorSpeaker from "@icons/DoorSpeaker.vue";
import Aerial from "@icons/Aerial.vue";
import Seats from "@icons/Seats.vue";
import EngineBlock from "@icons/EngineBlock.vue";
import Horns from "@icons/Horns.vue";
import Hood from "@icons/Hood.vue";
import ArchCover from "@icons/ArchCover.vue";
import Plaque from "@icons/Plaque.vue";
import Ornaments from "@icons/Ornaments.vue";
import Exhaust from "@icons/Exhaust.vue";
import VehicleExtras from "@icons/VehicleExtras.vue";
import AirFilter from "@icons/AirFilter.vue";
import RollCage from "@icons/RollCage.vue";
import Grille from "@icons/Grille.vue";
import Hydraulic from "@icons/Hydraulic.vue";
import Window from "@icons/Window.vue";
import Dial from "@icons/Dial.vue";
import Neons from "@icons/Neons.vue";
import Dashboard from "@icons/Dashboard.vue";
import FrontBumper from "@icons/FrontBumper.vue";
import RearBumper from "@icons/RearBumper.vue";
import RightFender from "@icons/RightFender.vue";
import LeftFender from "@icons/LeftFender.vue";
import WindowTint from "@icons/WindowTint.vue";
import Respray from "@icons/Respray.vue";
import PlateHolder from "@icons/PlateHolder.vue";
import PlateVanity from "@icons/PlateVanity.vue";
import Trunk from "@icons/Trunk.vue";
import Wheels from "@icons/Wheels.vue";
import SideSkirt from "@icons/SideSkirt.vue";
import Strut from "@icons/Strut.vue";
import FuelTank from "@icons/FuelTank.vue";
import Roof from "@icons/Roof.vue";
import Turbo from "@icons/Turbo.vue";
import SuspensionUpgrade from "@icons/SuspensionUpgrade.vue";
import AirSuspension from "@icons/AirSuspension.vue";
import TransmissionUpgrade from "@icons/TransmissionUpgrade.vue";
import ShieldingUpgrade from "@icons/ShieldingUpgrade.vue";
import EngineUpgrade from "@icons/EngineUpgrade.vue";
import BrakeUpgrade from "@icons/BrakeUpgrade.vue";
import SteeringWheel from "@icons/SteeringWheel.vue";
import Xenons from "@icons/Xenons.vue";
import Pops from "@icons/Pops.vue";
import Wastegate from "@icons/Wastegate.vue";
import Purge from "@icons/Purge.vue";

/**
 * Catálogo de peças/categorias do LS Customs. A ordem das chaves define a ordem
 * de exibição no Home. `id` é o modKit do GTA (-1/-2/-3 são especiais:
 * Respray/WindowTint/Neons). `route` casa com o nome da rota.
 */
export default {
  Pops: { id: -10, name: "Pops e antilag", route: "Pops", icon: markRaw(Pops) },
  Wastegate: { id: -11, name: "Wastegate", route: "Wastegate", icon: markRaw(Wastegate) },
  Purge: { id: -12, name: "Purgador", route: "Purge", icon: markRaw(Purge) },
  TrimA: { id: 27, name: "Acabamento A", route: "TrimA", icon: markRaw(TrimA) },
  TrimB: { id: 44, name: "Acabamento B", route: "TrimB", icon: markRaw(TrimB) },
  Livery: { id: 48, name: "Adesivo", route: "Livery", icon: markRaw(Livery) },
  Spoiler: {
    id: 0,
    name: "Aerofólio",
    route: "Spoiler",
    icon: markRaw(Spoiler),
  },
  ShifterLeaver: {
    id: 34,
    name: "Alavanca de Câmbio",
    route: "ShifterLeaver",
    icon: markRaw(ShifterLeaver),
  },
  Speaker: {
    id: 36,
    name: "Alto-falante",
    route: "Speaker",
    icon: markRaw(Speaker),
  },
  DoorSpeaker: {
    id: 31,
    name: "Alto-falante da Porta",
    route: "DoorSpeaker",
    icon: markRaw(DoorSpeaker),
  },
  Aerial: { id: 43, name: "Antena", route: "Aerial", icon: markRaw(Aerial) },
  Seats: { id: 32, name: "Bancos", route: "Seats", icon: markRaw(Seats) },
  EngineBlock: {
    id: 39,
    name: "Bloco do Motor",
    route: "EngineBlock",
    icon: markRaw(EngineBlock),
  },
  Horns: { id: 14, name: "Buzina", route: "Horns", icon: markRaw(Horns) },
  Hood: { id: 7, name: "Capô", route: "Hood", icon: markRaw(Hood) },
  ArchCover: {
    id: 42,
    name: "Cobertura do Farol",
    route: "ArchCover",
    icon: markRaw(ArchCover),
  },
  Plaque: {
    id: 35,
    name: "Decoração Traseira",
    route: "Plaque",
    icon: markRaw(Plaque),
  },
  Ornaments: {
    id: 28,
    name: "Enfeites",
    route: "Ornaments",
    icon: markRaw(Ornaments),
  },
  Exhaust: {
    id: 4,
    name: "Escapamento",
    route: "Exhaust",
    icon: markRaw(Exhaust),
  },
  VehicleExtras: {
    id: 99,
    name: "Extras do Veículo",
    route: "VehicleExtras",
    icon: markRaw(VehicleExtras),
  },
  AirFilter: {
    id: 40,
    name: "Filtro de Ar",
    route: "AirFilter",
    icon: markRaw(AirFilter),
  },
  RollCage: {
    id: 5,
    name: "Gaiola de Proteção",
    route: "RollCage",
    icon: markRaw(RollCage),
  },
  Grille: { id: 6, name: "Grade", route: "Grille", icon: markRaw(Grille) },
  Hydraulic: {
    id: 38,
    name: "Hidráulico",
    route: "Hydraulic",
    icon: markRaw(Hydraulic),
  },
  Window: { id: 46, name: "Janela", route: "Window", icon: markRaw(Window) },
  Dial: { id: 30, name: "Mostrador", route: "Dial", icon: markRaw(Dial) },
  Neons: { id: -3, name: "Neons", route: "Neons", icon: markRaw(Neons) },
  Dashboard: {
    id: 29,
    name: "Painel",
    route: "Dashboard",
    icon: markRaw(Dashboard),
  },
  FrontBumper: {
    id: 1,
    name: "Para-choque Dianteiro",
    route: "FrontBumper",
    icon: markRaw(FrontBumper),
  },
  RearBumper: {
    id: 2,
    name: "Para-choque Traseiro",
    route: "RearBumper",
    icon: markRaw(RearBumper),
  },
  RightFender: {
    id: 9,
    name: "Para-lama Direito",
    route: "RightFender",
    icon: markRaw(RightFender),
  },
  LeftFender: {
    id: 8,
    name: "Para-lama Esquerdo",
    route: "LeftFender",
    icon: markRaw(LeftFender),
  },
  WindowTint: {
    id: -2,
    name: "Película de Janela",
    route: "WindowTint",
    icon: markRaw(WindowTint),
  },
  Respray: {
    id: -1,
    name: "Pintura",
    route: "Respray",
    icon: markRaw(Respray),
  },
  PlateHolder: {
    id: 25,
    name: "Placa",
    route: "PlateHolder",
    icon: markRaw(PlateHolder),
  },
  PlateVanity: {
    id: 26,
    name: "Placa Decorativa",
    route: "PlateVanity",
    icon: markRaw(PlateVanity),
  },
  Trunk: { id: 37, name: "Porta-malas", route: "Trunk", icon: markRaw(Trunk) },
  Wheels: { id: 23, name: "Rodas", route: "Wheels", icon: markRaw(Wheels) },
  SideSkirt: {
    id: 3,
    name: "Saia Lateral",
    route: "SideSkirt",
    icon: markRaw(SideSkirt),
  },
  Strut: { id: 41, name: "Suporte", route: "Strut", icon: markRaw(Strut) },
  FuelTank: {
    id: 45,
    name: "Tanque de Combustível",
    route: "FuelTank",
    icon: markRaw(FuelTank),
  },
  Roof: { id: 10, name: "Teto", route: "Roof", icon: markRaw(Roof) },
  Turbo: { id: 18, name: "Turbo", route: "Turbo", icon: markRaw(Turbo) },
  SuspensionUpgrade: {
    id: 15,
    name: "Upgrade da Suspensão",
    route: "SuspensionUpgrade",
    icon: markRaw(SuspensionUpgrade),
  },
  AirSuspension: {
    id: -4,
    name: "Suspensão a ar",
    route: "AirSuspension",
    icon: markRaw(AirSuspension),
  },
  TransmissionUpgrade: {
    id: 13,
    name: "Upgrade da Transmissão",
    route: "TransmissionUpgrade",
    icon: markRaw(TransmissionUpgrade),
  },
  ShieldingUpgrade: {
    id: 16,
    name: "Upgrade de Blindagem",
    route: "ShieldingUpgrade",
    icon: markRaw(ShieldingUpgrade),
  },
  EngineUpgrade: {
    id: 11,
    name: "Upgrade do Motor",
    route: "EngineUpgrade",
    icon: markRaw(EngineUpgrade),
  },
  BrakeUpgrade: {
    id: 12,
    name: "Upgrade dos Freios",
    route: "BrakeUpgrade",
    icon: markRaw(BrakeUpgrade),
  },
  SteeringWheel: {
    id: 33,
    name: "Volante",
    route: "SteeringWheel",
    icon: markRaw(SteeringWheel),
  },
  Xenons: { id: 22, name: "Xenons", route: "Xenons", icon: markRaw(Xenons) },
};
