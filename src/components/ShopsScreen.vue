<script setup>
/**
 * Tela "Mecânicas" do painel admin: lista + formulário com sub-abas
 * Configuração/Grupos/Usuários — mesmo padrão de crafting/ModesScreen.vue
 * (Grupos/Usuários). Uma Mecânica pode ter várias Baias (array de vec4), no
 * mesmo espírito de garages.Spawns: cada Baia é um ponto no mundo onde o
 * veículo é teleportado (com direção) pra sessão de customização abrir.
 */
import { computed, reactive, ref, watch } from "vue";
import Empty from "@components/Empty.vue";
import Input from "@components/Input.vue";
import SearchInput from "@components/SearchInput.vue";
import ActionButton from "@components/ActionButton.vue";
import Dialog from "@components/Dialog.vue";
import Check from "@icons/Check.vue";
import MapPin from "@icons/MapPin.vue";
import Money from "@icons/Money.vue";
import Plus from "@icons/Plus.vue";
import Trash from "@icons/Trash.vue";
import Wheels from "@icons/Wheels.vue";
import fetchNui from "@utils/fetchNui";
import { notify } from "@stores/notifications";
import { theme } from "@stores/theme";
import { admin, upsertShop, removeShopLocal, pushDialog, popDialog } from "@stores/admin";

const TABS = [
  { key: "shops", label: "Mecânicas", icon: MapPin },
  { key: "prices", label: "Preços", icon: Money },
];

const newForm = () => ({
  Id: null,
  Name: "",
  Logo: "lscustoms.webp",
  Coords: [],
  Groups: [],
  Passports: [],
});

const editing = ref(false);
const selectedId = ref();
const search = ref("");
const form = reactive(newForm());
const saving = ref(false);
const deleting = ref(false);
const showDelete = ref(false);
const formKey = ref(0);
const activeTab = ref("config");

const groupSearch = ref("");
const passportSearch = ref("");
const passport = ref("");
const showAddUser = ref(false);
const addingUser = ref(false);

const filteredShops = computed(() => {
  const q = search.value.toLowerCase().trim();
  return admin.shops.filter(
    (shop) => !q || shop.Name.toLowerCase().includes(q) || String(shop.Id).includes(q),
  );
});

const groupName = (group) => theme.value.groups?.[group]?.Name || group;
const allGroups = computed(() =>
  Object.keys(theme.value.groups || {}).sort((a, b) =>
    groupName(a).toLowerCase().localeCompare(groupName(b).toLowerCase()),
  ),
);
const filteredGroups = computed(() => {
  const q = groupSearch.value.toLowerCase().trim();
  return allGroups.value.filter(
    (group) =>
      !q || group.toLowerCase().includes(q) || groupName(group).toLowerCase().includes(q),
  );
});
const filteredPassports = computed(() => {
  const q = passportSearch.value.toLowerCase().trim();
  return form.Passports.filter(
    (user) =>
      !q || String(user.Passport).includes(q) || user.Name.toLowerCase().includes(q),
  );
});

const tabs = computed(() => [
  { key: "config", label: "Configuração" },
  { key: "users", label: "Usuários", count: form.Passports.length },
  { key: "groups", label: "Grupos", count: form.Groups.length },
]);

function setForm(value) {
  Object.assign(form, newForm(), value || {}, {
    Coords: [...(value?.Coords || [])].map((bay) => ({ ...bay })),
    Groups: [...(value?.Groups || [])],
    Passports: [...(value?.Passports || [])].map((user) => ({ ...user })),
  });
  selectedId.value = value?.Id ?? undefined;
  editing.value = true;
  activeTab.value = "config";
  formKey.value++;
}

function cancel() {
  Object.assign(form, newForm());
  selectedId.value = undefined;
  editing.value = false;
  activeTab.value = "config";
}

async function addBays() {
  // Sessão contínua no mundo (fantasma via vRP.ObjectControlling): fecha a NUI e
  // deixa o admin posicionar quantas baias quiser (mostrando as já existentes)
  // até finalizar/cancelar — só então a NUI reabre com o form atualizado.
  await fetchNui("SelectShopBays", JSON.parse(JSON.stringify(form)));
}

async function save() {
  if (!form.Name.trim()) {
    notify({ type: "vermelho", title: "Atenção", text: "Informe um nome para a mecânica." });
    activeTab.value = "config";
    return;
  }
  if (!form.Coords.length) {
    notify({ type: "vermelho", title: "Atenção", text: "Adicione ao menos uma baia no mapa." });
    activeTab.value = "config";
    return;
  }

  saving.value = true;
  try {
    const response = await fetchNui("SaveShop", JSON.parse(JSON.stringify(form)));
    if (!response?.Success) {
      notify({ type: "vermelho", title: "Atenção", text: response?.Message || "Não foi possível salvar." });
      return;
    }
    upsertShop(response.Shop);
    setForm(response.Shop);
    notify({ type: "verde", title: "Tudo certo", text: response.Message });
  } finally {
    saving.value = false;
  }
}

async function removeShop() {
  if (!form.Id) return;
  deleting.value = true;
  try {
    const ok = await fetchNui("DeleteShop", { Id: form.Id });
    if (!ok) {
      notify({ type: "vermelho", title: "Atenção", text: "Não foi possível excluir a mecânica." });
      return;
    }
    removeShopLocal(form.Id);
    showDelete.value = false;
    cancel();
    notify({ type: "verde", title: "Tudo certo", text: "Mecânica excluída." });
  } finally {
    deleting.value = false;
  }
}

async function goToShop() {
  if (!form.Id) return;
  const ok = await fetchNui("GoToShop", { Id: form.Id });
  if (!ok) notify({ type: "vermelho", title: "Atenção", text: "Não foi possível localizar a mecânica." });
}

function toggleGroup(group) {
  const index = form.Groups.indexOf(group);
  if (index >= 0) form.Groups.splice(index, 1);
  else form.Groups.push(group);
}

function openAddUser() {
  passport.value = "";
  showAddUser.value = true;
}

async function addUser() {
  if (addingUser.value) return;
  const id = Number.parseInt(passport.value);
  if (!id || id < 1) {
    notify({ type: "vermelho", title: "Atenção", text: "Digite um passaporte válido." });
    return;
  }
  if (form.Passports.some((user) => user.Passport === id)) {
    showAddUser.value = false;
    notify({ type: "amarelo", title: "Atenção", text: "Este usuário já foi adicionado." });
    return;
  }

  addingUser.value = true;
  try {
    const user = await fetchNui("PlayerName", { Passport: id });
    if (!user) {
      notify({
        type: "vermelho",
        title: "Atenção",
        text: "Nenhum usuário encontrado com esse passaporte.",
      });
      return;
    }
    form.Passports.push(user);
    showAddUser.value = false;
  } finally {
    addingUser.value = false;
  }
}

watch(showDelete, (value) => (value ? pushDialog() : popDialog()));
watch(showAddUser, (value) => (value ? pushDialog() : popDialog()));

watch(
  () => admin.pendingShopForm,
  (value) => {
    if (value) setForm(value);
  },
  { immediate: true },
);
</script>

<template>
  <div class="size-full flex items-stretch gap-10">
    <div class="w-80 min-w-80 flex flex-col gap-4">
      <div class="flex items-center gap-3">
        <div
          :class="[
            'size-11 min-w-11 rounded-lg flex items-center justify-center ring-1',
            theme.grayscale
              ? 'bg-white/10 text-white ring-white/20'
              : 'bg-main/10 text-main ring-main/20',
          ]"
        >
          <Wheels class="size-5" />
        </div>
        <div>
          <h1 class="text-lg font-bold leading-4">LS CUSTOMS</h1>
          <span class="text-xs text-white/40 font-bold leading-4">
            PAINEL ADMINISTRATIVO
          </span>
        </div>
      </div>

      <SearchInput v-model="search" placeholder="Buscar..." />
      <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide">
        <Empty
          v-if="filteredShops.length === 0"
          text="Nenhuma mecânica encontrada. Crie uma nova."
        />
        <div v-else class="space-y-2">
          <button
            v-for="shop in filteredShops"
            :key="shop.Id"
            type="button"
            :class="[
              'w-full flex items-center gap-2 py-3 px-4 rounded-md text-left ring-1 transition',
              selectedId === shop.Id
                ? theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText'
                : 'bg-white/5 ring-white/10 hover:bg-white/10',
            ]"
            :disabled="selectedId === shop.Id"
            @click="setForm(shop)"
          >
            <span class="min-w-0 flex flex-col gap-0.5">
              <p class="truncate">{{ shop.Name }}</p>
              <p class="text-xs opacity-50">
                #{{ String(shop.Id).padStart(3, "0") }} · {{ shop.Coords.length }}
                {{ shop.Coords.length === 1 ? "baia" : "baias" }}
              </p>
            </span>
          </button>
        </div>
      </div>
      <button
        type="button"
        :class="[
          'w-full rounded-md flex items-center justify-center gap-2 transition-colors text-sm font-bold p-3',
          theme.grayscale
            ? 'bg-white text-from hover:bg-neutral-300'
            : 'bg-main text-mainText hover:bg-mainHover',
        ]"
        @click="setForm()"
      >
        <Plus class="size-4 min-w-4" />
        <span>Adicionar</span>
      </button>
    </div>

    <section class="flex-1 flex flex-col gap-4 overflow-hidden">
      <div class="flex items-start justify-between gap-4 shrink-0">
        <div v-if="editing" class="space-y-1 min-w-0">
          <span
            :class="[
              'text-xs uppercase tracking-widest font-bold',
              theme.grayscale ? 'text-white/40' : 'text-main',
            ]"
          >
            {{ form.Id ? `MECÂNICA #${String(form.Id).padStart(3, "0")}` : "NOVA MECÂNICA" }}
          </span>
          <h2 class="text-2xl font-semibold">
            {{ form.Id ? form.Name || "Editar mecânica" : "Criar mecânica" }}
          </h2>
          <p class="text-white/40 text-sm">
            Defina o nome, a baia no mapa e quem poderá acessar esta mecânica.
          </p>
        </div>
        <div v-else />

        <nav class="flex items-center gap-2 shrink-0">
          <button
            v-for="tab in TABS"
            :key="tab.key"
            type="button"
            :class="[
              'flex items-center gap-2 py-2.5 px-4 rounded-md text-sm font-bold transition-colors',
              admin.screen === tab.key
                ? theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText'
                : 'text-white/50 bg-white/5 hover:bg-white/10 hover:text-white',
            ]"
            @click="admin.screen = tab.key"
          >
            <component :is="tab.icon" class="size-4 min-w-4" />
            <span>{{ tab.label }}</span>
          </button>
        </nav>
      </div>

      <Transition name="fade-fast" mode="out-in">
        <div
          v-if="editing"
          :key="formKey"
          class="flex-1 flex flex-col gap-4 overflow-hidden"
        >
          <nav class="flex-none flex gap-6 border-b border-white/5">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              type="button"
              :class="[
                'relative flex items-center gap-2 py-3 text-sm font-bold transition-colors',
                activeTab === tab.key ? 'text-white' : 'text-white/40 hover:text-white/70',
              ]"
              @click="activeTab = tab.key"
            >
              {{ tab.label }}
              <b
                v-if="tab.count !== undefined"
                class="min-w-5 px-1.5 py-0.5 rounded-full bg-white/5 text-xs text-white/50"
              >
                {{ tab.count }}
              </b>
              <span
                v-if="activeTab === tab.key"
                :class="[
                  'absolute left-0 right-0 -bottom-px h-0.5',
                  theme.grayscale ? 'bg-white' : 'bg-main',
                ]"
              />
            </button>
          </nav>

          <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide">
            <div v-if="activeTab === 'config'" class="space-y-6">
              <Input v-model="form.Name" label="Nome" :max="80" />
              <Input v-model="form.Logo" label="Logo (arquivo em web/images/)" :max="120" />

              <div class="flex items-center justify-between gap-4 border-b border-white/10 pb-2">
                <p class="text-lg font-semibold text-white/50">Baias</p>
                <button
                  type="button"
                  :class="[
                    'py-2 px-4 rounded-md flex items-center gap-2 text-sm font-bold ring-1 transition-colors',
                    theme.grayscale
                      ? 'text-white bg-white/10 ring-white/20 hover:bg-white hover:text-from'
                      : 'text-main bg-main/10 ring-main/20 hover:bg-main hover:text-mainText',
                  ]"
                  @click="addBays"
                >
                  <MapPin class="size-4 min-w-4" />
                  <span>{{ form.Coords.length ? "Reposicionar/adicionar baias" : "Posicionar baias" }}</span>
                </button>
              </div>

              <div v-if="form.Coords.length" class="grid grid-cols-3 gap-2">
                <div
                  v-for="(bay, index) in form.Coords"
                  :key="`${bay.x}-${bay.y}-${index}`"
                  class="flex items-center gap-2 py-3 px-5 rounded-md ring-1 ring-white/5 bg-white/5"
                >
                  <span
                    :class="[
                      'size-6 min-w-6 rounded flex items-center justify-center text-xs font-extrabold',
                      theme.grayscale ? 'text-white bg-white/10' : 'text-main bg-main/10',
                    ]"
                  >
                    {{ index + 1 }}
                  </span>
                  <div class="min-w-0">
                    <p class="text-sm font-semibold">Baia {{ index + 1 }}</p>
                    <p class="text-xs text-white/40 truncate">
                      {{ Number(bay.x).toFixed(2) }}, {{ Number(bay.y).toFixed(2) }},
                      {{ Number(bay.z).toFixed(2) }}, {{ Number(bay.Heading).toFixed(2) }}
                    </p>
                  </div>
                  <ActionButton
                    type="destroy"
                    class="ml-auto"
                    @click="form.Coords.splice(index, 1)"
                  />
                </div>
              </div>
              <Empty v-else text="Nenhuma baia posicionada ainda." />
            </div>

            <div v-else-if="activeTab === 'groups'" class="space-y-5">
              <SearchInput v-model="groupSearch" placeholder="Buscar grupo..." />
              <div class="grid grid-cols-3 gap-2">
                <div
                  v-for="group in filteredGroups"
                  :key="group"
                  :class="[
                    'flex items-center gap-2.5 py-3 px-5 rounded-md ring-1 cursor-pointer transition-colors',
                    form.Groups.includes(group)
                      ? theme.grayscale
                        ? 'ring-white/25 bg-white/10'
                        : 'ring-main/25 bg-main/5'
                      : 'ring-white/5 bg-white/5 hover:bg-white/10',
                  ]"
                  @click="toggleGroup(group)"
                >
                  <span
                    :class="[
                      'size-7 min-w-7 rounded flex items-center justify-center text-xs font-extrabold',
                      form.Groups.includes(group)
                        ? theme.grayscale
                          ? 'text-white bg-white/10'
                          : 'text-main bg-main/10'
                        : 'text-white/50 bg-white/5',
                    ]"
                  >
                    {{
                      groupName(group)
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase()
                    }}
                  </span>
                  <span class="min-w-0 flex flex-col gap-0.5">
                    <strong class="text-sm truncate block">{{ groupName(group) }}</strong>
                    <small class="text-xs text-white/40 truncate block">{{ group }}</small>
                  </span>
                  <div
                    :class="[
                      'ml-auto size-5 min-w-5 flex items-center justify-center ring-1 rounded-md transition',
                      form.Groups.includes(group)
                        ? theme.grayscale
                          ? 'bg-white text-from'
                          : 'bg-main text-mainText'
                        : 'ring-white/10 bg-white/5',
                    ]"
                  >
                    <Check
                      :class="[
                        'size-3.5 transition-opacity',
                        { 'opacity-0': !form.Groups.includes(group) },
                      ]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="stagger flex flex-col gap-5 size-full">
              <div class="w-full flex items-center gap-2">
                <div class="flex-1">
                  <SearchInput
                    v-model="passportSearch"
                    placeholder="Buscar por nome ou passaporte..."
                  />
                </div>
                <ActionButton
                  type="primary"
                  size="md"
                  :icon="Plus"
                  tooltip="Adicionar usuário"
                  @click="openAddUser"
                />
              </div>
              <div v-if="filteredPassports.length" class="flex-1 grid grid-cols-3 auto-rows-min gap-2">
                <div
                  v-for="user in filteredPassports"
                  :key="user.Passport"
                  class="flex items-center gap-2 py-3 px-5 rounded-md ring-1 ring-white/5 bg-white/5"
                >
                  <span
                    :class="[
                      'size-6 min-w-6 rounded flex items-center justify-center text-xs font-extrabold',
                      theme.grayscale ? 'text-white bg-white/10' : 'text-main bg-main/10',
                    ]"
                  >
                    #
                  </span>
                  <div class="min-w-0">
                    <p class="text-sm font-semibold truncate">{{ user.Name }}</p>
                    <p class="text-xs text-white/40 truncate">{{ user.Passport }}</p>
                  </div>
                  <ActionButton
                    type="destroy"
                    tooltip="Remover acesso"
                    class="ml-auto"
                    @click="
                      form.Passports = form.Passports.filter(
                        (item) => item.Passport !== user.Passport,
                      )
                    "
                  />
                </div>
              </div>
              <Empty
                v-else
                class="flex-1"
                :text="
                  form.Passports.length
                    ? 'Nenhum usuário encontrado na busca.'
                    : 'O acesso ainda pode ser concedido por grupo ou serviço.'
                "
              />
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 shrink-0">
            <div class="flex items-center gap-2">
              <button
                v-if="form.Id"
                type="button"
                class="py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold text-red-500 bg-red-500/10 ring-1 ring-red-500/20 hover:bg-red-500 hover:text-white transition-colors"
                @click="showDelete = true"
              >
                <Trash class="size-4 min-w-4" />
                <span>Excluir</span>
              </button>
              <button
                v-if="form.Id"
                type="button"
                :class="[
                  'py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold ring-1 transition-colors',
                  theme.grayscale
                    ? 'text-white bg-white/10 ring-white/20 hover:bg-white hover:text-from'
                    : 'text-main bg-main/10 ring-main/20 hover:bg-main hover:text-mainText',
                ]"
                @click="goToShop"
              >
                <MapPin class="size-4 min-w-4" />
                <span>Ir até o local</span>
              </button>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold ring-1 transition-colors text-white/50 bg-white/5 ring-white/10 hover:bg-white/10 hover:text-white/75"
                @click="cancel"
              >
                Cancelar
              </button>
              <button
                type="button"
                :class="[
                  'py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold transition disabled:opacity-50',
                  theme.grayscale
                    ? 'bg-white text-from hover:bg-neutral-300'
                    : 'bg-main text-mainText hover:bg-mainHover',
                ]"
                :disabled="saving"
                @click="save"
              >
                {{ saving ? "Salvando" : "Salvar" }}
              </button>
            </div>
          </div>
        </div>

        <div v-else class="flex-1">
          <Empty text="Selecione uma mecânica na lista para editar ou crie uma nova.">
            <button
              :class="[
                'rounded-md flex items-center justify-center gap-2 transition-colors text-sm font-bold py-2 px-4',
                theme.grayscale
                  ? 'bg-white text-from hover:bg-neutral-300'
                  : 'bg-main text-mainText hover:bg-mainHover',
              ]"
              @click="setForm()"
            >
              <Plus class="size-4 min-w-4" />
              <span>Adicionar</span>
            </button>
          </Empty>
        </div>
      </Transition>
    </section>

    <Dialog
      :show="showDelete"
      title="Excluir mecânica"
      :icon="Trash"
      confirm-text="Excluir"
      :loading="deleting"
      @close="showDelete = false"
      @confirm="removeShop"
    >
      <p class="text-sm text-white/60 text-center">
        Excluir a mecânica #{{ String(form.Id).padStart(3, "0") }}? Ela deixará de existir
        imediatamente para todos os jogadores. Essa ação não pode ser desfeita.
      </p>
    </Dialog>

    <Dialog
      :show="showAddUser"
      title="Adicionar usuário"
      :icon="Plus"
      confirm-text="Adicionar"
      :loading="addingUser"
      @close="showAddUser = false"
      @confirm="addUser"
    >
      <div class="space-y-3">
        <p class="text-sm text-white/60 text-center">
          Digite o passaporte do usuário que terá acesso individual a esta mecânica.
        </p>
        <Input v-model="passport" label="Passaporte (ID)" number @keydown.enter.prevent="addUser" />
      </div>
    </Dialog>
  </div>
</template>
