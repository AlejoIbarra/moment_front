<template>
  <div class="min-h-screen bg-[#fafafa] p-4 md:p-8">
    <div class="max-w-7xl mx-auto space-y-8">
      
      <!-- HEADER -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-[#3ef4a1] rounded-xl flex items-center justify-center shadow-md">
            <Icon name="lucide:shield-alert" class="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">Panel de Control - Super Admin</h1>
            <p class="text-xs text-gray-500 font-medium">Gestiona saldos, audita transacciones y monitorea usuarios</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div class="text-right">
            <p class="text-sm font-bold text-gray-800">{{ authStore.user?.username }}</p>
            <p class="text-[10px] text-purple-600 font-bold uppercase tracking-wider">Super Administrador</p>
          </div>
          <button @click="handleLogout" class="flex items-center justify-center p-2.5 rounded-xl border border-red-100 bg-red-50 text-red-500 hover:bg-red-100 transition-all">
            <Icon name="lucide:log-out" class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- METRICS CARD ROW -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <!-- Metric 1: Total Users -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Usuarios Registrados</p>
            <h3 class="text-3xl font-black text-gray-800 mt-2">{{ totalUsers }}</h3>
          </div>
          <div class="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
            <Icon name="lucide:users" class="w-6 h-6" />
          </div>
        </div>

        <!-- Metric 2: Total Wallet Balances -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Saldo Total en Plataforma</p>
            <h3 class="text-3xl font-black text-gray-800 mt-2">${{ formatCurrency(totalBalance) }}</h3>
          </div>
          <div class="w-12 h-12 bg-green-50 text-green-500 rounded-xl flex items-center justify-center">
            <Icon name="lucide:wallet" class="w-6 h-6" />
          </div>
        </div>

        <!-- Metric 3: Platform Net Earnings -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Ganancias de Plataforma</p>
            <h3 class="text-3xl font-black text-gray-800 mt-2">${{ formatCurrency(platformEarnings.totalEarnings || 0) }}</h3>
          </div>
          <div class="w-12 h-12 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center">
            <Icon name="lucide:trending-up" class="w-6 h-6" />
          </div>
        </div>

        <!-- Metric 4: Photographer Total Assets -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Mayor Balance Individual</p>
            <h3 class="text-lg font-black text-purple-700 truncate mt-3">{{ topUser?.username || 'N/A' }}</h3>
            <p class="text-xs font-bold text-gray-500">${{ formatCurrency(topUser?.balance || 0) }}</p>
          </div>
          <div class="w-12 h-12 bg-yellow-50 text-yellow-500 rounded-xl flex items-center justify-center">
            <Icon name="lucide:trophy" class="w-6 h-6" />
          </div>
        </div>
      </div>

      <!-- Admin Tab Navigation -->
      <div class="flex overflow-x-auto no-scrollbar justify-start gap-1.5 md:gap-4 border-b border-gray-200 bg-white border border-[#dbdbdb] rounded-2xl p-2 shadow-sm scroll-smooth">
        <button @click="adminTab = 'users'" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'users' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:users" class="w-4 h-4" />
          Directorio
        </button>
        <button @click="adminTab = 'purchases'" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'purchases' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:shopping-bag" class="w-4 h-4" />
          Trazabilidad de Compras
          <span v-if="purchases.length > 0" class="ml-1 px-2 py-0.2 rounded-full text-[10px] bg-purple-200 text-purple-900 font-extrabold">{{ purchases.length }}</span>
        </button>
        <button @click="adminTab = 'abandoned_carts'; loadAbandonedCarts()" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'abandoned_carts' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:shopping-cart" class="w-4 h-4" />
          Carritos Abandonados
          <span v-if="abandonedCarts.length > 0" class="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-900 font-extrabold animate-pulse">
            {{ abandonedCarts.length }}
          </span>
        </button>
        <button @click="adminTab = 'earnings'" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'earnings' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:trending-up" class="w-4 h-4" />
          Ingresos Plataforma
        </button>
        <button @click="adminTab = 'giftcards'" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'giftcards' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:gift" class="w-4 h-4" />
          Tarjetas Regalo
        </button>
        <button @click="adminTab = 'audit'" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'audit' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:file-text" class="w-4 h-4" />
          Auditoría de Fondos
        </button>
        <button @click="adminTab = 'reports'" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'reports' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:shield-alert" class="w-4 h-4" />
          Denuncias / Retiro Fotos
          <span v-if="pendingReportsCount > 0" class="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-red-100 text-red-700 font-extrabold animate-pulse">
            {{ pendingReportsCount }}
          </span>
        </button>
        <button @click="adminTab = 'pqr'; loadPqrs()" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'pqr' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:file-check-2" class="w-4 h-4" />
          PQR & Radicados
          <span v-if="pendingPqrsCount > 0" class="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-extrabold">
            {{ pendingPqrsCount }}
          </span>
        </button>
        <button @click="adminTab = 'analytics'; loadAnalytics()" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'analytics' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <Icon name="lucide:bar-chart-3" class="w-4 h-4" />
          Analítica Avanzada
        </button>
        <button @click="adminTab = 'activity'; loadActivityMonitor()" :class="['flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shrink-0 whitespace-nowrap',
          adminTab === 'activity' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50']">
          <span class="relative flex h-2.5 w-2.5">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2.5 w-2.5" :class="adminTab === 'activity' ? 'bg-white' : 'bg-emerald-500'"></span>
          </span>
          En Línea & Logs
          <span v-if="onlineUsersCount > 0" class="ml-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold"
                :class="adminTab === 'activity' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'">
            {{ onlineUsersCount }}
          </span>
        </button>
      </div>

      <!-- Admin Tabs with Error Boundary -->
      <NuxtErrorBoundary>
        <template #error="{ error, clearError }">
          <div class="p-8 bg-white border border-red-200 rounded-2xl text-center space-y-4 my-6 shadow-sm">
            <div class="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
              <Icon name="lucide:alert-triangle" class="w-6 h-6" />
            </div>
            <div>
              <h3 class="text-base font-extrabold text-gray-900">Ocurrió un problema al cargar esta pestaña</h3>
              <p class="text-xs text-gray-500 mt-1 max-w-md mx-auto">{{ error?.message || 'Error inesperado al renderizar la pestaña.' }}</p>
            </div>
            <div class="flex items-center justify-center gap-3">
              <button 
                @click="clearError(); adminTab = 'users'" 
                class="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95"
              >
                Volver al Directorio
              </button>
            </div>
          </div>
        </template>

        <!-- TAB: USERS DIRECTORY -->
      <div v-if="adminTab === 'users'" class="space-y-8 animate-fade-in">
        <!-- GLOBAL PLATFORM SETTINGS -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:percent" class="w-5 h-5" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-gray-800">Comisión Global de la Plataforma</h2>
              <p class="text-xs text-gray-500">Porcentaje que la plataforma retendrá de cada venta de forma predeterminada para todos los fotógrafos.</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="relative max-w-[120px]">
              <input 
                v-model="globalFeeValue" 
                type="number" 
                step="0.01" 
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2 px-3 text-sm font-bold outline-none focus:border-purple-500 transition-all text-right pr-7" 
              />
              <span class="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-sm">%</span>
            </div>
            <button 
              @click="saveGlobalFee" 
              class="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95"
              :disabled="savingGlobalFee"
            >
              {{ savingGlobalFee ? 'Guardando...' : 'Guardar Comisión' }}
            </button>
          </div>
        </div>

        <!-- USERS MANAGEMENT TABLE -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm flex flex-col overflow-hidden">
          <div class="p-6 border-b border-[#dbdbdb] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-50/50">
            <div>
              <h2 class="text-lg font-extrabold text-gray-800">Directorio y Gestión de Saldos</h2>
              <p class="text-xs text-gray-500">Busca usuarios y modifica sus fondos directamente</p>
            </div>
            
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <!-- Search -->
              <div class="relative min-w-[250px]">
                <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                  v-model="searchQuery" 
                  type="text" 
                  placeholder="Buscar usuario o correo..." 
                  class="w-full bg-white border border-[#dbdbdb] rounded-xl py-2 pl-9 pr-4 text-xs outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                />
              </div>

              <!-- Filter Role -->
              <select 
                v-model="roleFilter" 
                class="bg-white border border-[#dbdbdb] rounded-xl py-2 px-3 text-xs outline-none focus:border-purple-500 transition-all font-semibold text-gray-600"
              >
                <option value="ALL">Todos los Roles</option>
                <option value="PHOTOGRAPHER">Fotógrafos</option>
                <option value="CUSTOMER">Clientes</option>
                <option value="ADMIN">Administradores</option>
              </select>
            </div>
          </div>

          <!-- Table Content -->
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#dbdbdb] bg-gray-50 text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  <th class="py-4 px-6">Usuario</th>
                  <th class="py-4 px-6">Rol</th>
                  <th class="py-4 px-6">Plan PRO</th>
                  <th class="py-4 px-6">Fecha Registro</th>
                  <th class="py-4 px-6">Saldo Actual</th>
                  <th class="py-4 px-6">Comisión Plataforma</th>
                  <th class="py-4 px-6 text-right">Acción</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#dbdbdb]">
                <tr v-for="u in paginatedUsers" :key="u.id" class="hover:bg-gray-50/55 transition-all text-sm">
                  <td class="py-4 px-6">
                    <div class="flex items-center gap-3">
                      <div class="relative w-9 h-9 rounded-full overflow-hidden bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xs uppercase shadow-inner border border-purple-200 shrink-0">
                        <img v-if="u.profilePhotoUrl" :src="u.profilePhotoUrl" :alt="u.username" class="w-full h-full object-cover" />
                        <span v-else>{{ (u.username || 'US').substring(0, 2) }}</span>
                      </div>
                      <div class="min-w-0">
                        <div class="flex items-center gap-2">
                          <p class="font-bold text-gray-800 truncate">
                            {{ (u.firstName || u.lastName) ? `${u.firstName || ''} ${u.lastName || ''}`.trim() : u.username }}
                          </p>
                          <span v-if="u.country" class="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-mono font-semibold" :title="`País: ${u.country}`">
                            {{ getCountryFlag(u.country) }}
                          </span>
                        </div>
                        <div class="flex items-center gap-1.5 text-[11px] text-gray-400">
                          <span class="font-medium text-purple-600">@{{ u.username }}</span>
                          <span>•</span>
                          <span class="truncate max-w-[140px] sm:max-w-none">{{ u.email }}</span>
                          <span v-if="u.phone" class="hidden md:inline">• {{ u.phone }}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="py-4 px-6">
                    <span 
                      class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase"
                      :class="getRoleClass(u.role)"
                    >
                      {{ u.role }}
                    </span>
                  </td>
                  <td class="py-4 px-6">
                    <div v-if="u.role === 'PHOTOGRAPHER'" class="space-y-1">
                      <span 
                        v-if="u.photographerPlan === 'PREMIUM'" 
                        class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-50 text-amber-900 border border-amber-300"
                        title="Plan Premium Activo"
                      >
                        <Icon name="lucide:crown" class="w-3 h-3 text-amber-500 fill-amber-500" />
                        Plan Premium
                      </span>
                      <span 
                        v-else-if="u.photographerPlan === 'BASIC'" 
                        class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-50 text-indigo-900 border border-indigo-300"
                        title="Plan Básico Activo"
                      >
                        <Icon name="lucide:zap" class="w-3 h-3 text-indigo-600" />
                        Plan Básico
                      </span>
                      <span 
                        v-else 
                        class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200"
                      >
                        Plan Free
                      </span>
                      <p v-if="u.subscriptionEndDate && u.photographerPlan !== 'FREE'" class="text-[10px] text-gray-400">
                        Vence: {{ formatDate(u.subscriptionEndDate) }}
                      </p>
                    </div>
                    <span v-else class="text-gray-400 text-xs">-</span>
                  </td>
                  <td class="py-4 px-6">
                    <div class="space-y-0.5">
                      <p class="text-xs font-bold text-gray-800">{{ formatDate(u.createdAt) }}</p>
                      <p v-if="u.createdAt && formatRelativeTime(u.createdAt)" class="text-[10px] text-purple-600 font-semibold">{{ formatRelativeTime(u.createdAt) }}</p>
                    </div>
                  </td>
                  <td class="py-4 px-6 font-extrabold text-gray-900">
                    ${{ formatCurrency(u.balance) }}
                  </td>
                  <td class="py-4 px-6 text-xs text-gray-600">
                    <span v-if="u.role === 'PHOTOGRAPHER'" class="flex items-center gap-2">
                      <span class="font-bold text-indigo-600">{{ u.customPlatformFeePercentage != null ? `${u.customPlatformFeePercentage}%` : 'Por Defecto' }}</span>
                      <button @click="openCustomFeeModal(u)" class="p-1 rounded bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-all" title="Editar comisión">
                        <Icon name="lucide:pencil" class="w-3.5 h-3.5" />
                      </button>
                    </span>
                    <span v-else class="text-gray-400 font-medium">-</span>
                  </td>
                  <td class="py-4 px-6 text-right">
                    <div class="flex items-center justify-end gap-2 flex-wrap">
                      <button 
                        v-if="u.role === 'PHOTOGRAPHER'"
                        @click="openAssignPlanModal(u)" 
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 font-bold text-xs transition-all active:scale-[0.97] shadow-xs cursor-pointer"
                        title="Asignar o Modificar Plan PRO del Fotógrafo"
                      >
                        <Icon name="lucide:crown" class="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        Plan PRO
                      </button>
                      <button 
                        @click="openEditUserModal(u)" 
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-700 bg-white hover:bg-gray-100 hover:border-gray-300 font-bold text-xs transition-all active:scale-[0.97] shadow-sm cursor-pointer"
                        title="Editar datos del usuario"
                      >
                        <Icon name="lucide:user-cog" class="w-3.5 h-3.5 text-gray-500" />
                        Editar
                      </button>
                      <button 
                        @click="openAdjustmentModal(u)" 
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 text-purple-600 bg-purple-50 hover:bg-purple-100 font-bold text-xs transition-all active:scale-[0.97] cursor-pointer"
                        title="Ajustar saldo"
                      >
                        <Icon name="lucide:plus-circle" class="w-3.5 h-3.5" />
                        Ajustar Saldo
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredUsers.length === 0">
                  <td colspan="7" class="py-12 text-center text-gray-400 font-medium">
                    <Icon name="lucide:user-x" class="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    No se encontraron usuarios
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination Toolbar -->
          <div v-if="filteredUsers.length > 0" class="p-4 border-t border-[#dbdbdb] bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div class="flex items-center gap-2 text-gray-500 font-medium">
              <span>Mostrando</span>
              <span class="font-bold text-gray-800">{{ (usersPage - 1) * usersPerPage + 1 }}</span>
              <span>a</span>
              <span class="font-bold text-gray-800">{{ Math.min(usersPage * usersPerPage, filteredUsers.length) }}</span>
              <span>de</span>
              <span class="font-bold text-gray-800">{{ filteredUsers.length }}</span>
              <span>usuarios</span>
            </div>

            <div class="flex items-center gap-3">
              <!-- Per Page Selector -->
              <div class="flex items-center gap-1.5 text-gray-500">
                <span class="text-[11px] font-semibold">Por pág:</span>
                <select 
                  v-model.number="usersPerPage" 
                  class="bg-white border border-[#dbdbdb] rounded-lg px-2 py-1 text-xs font-bold text-gray-700 outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option :value="10">10</option>
                  <option :value="15">15</option>
                  <option :value="25">25</option>
                  <option :value="50">50</option>
                  <option :value="100">100</option>
                </select>
              </div>

              <!-- Page Navigation Buttons -->
              <div v-if="totalUsersPages > 1" class="flex items-center gap-1">
                <button 
                  @click="usersPage = Math.max(1, usersPage - 1)" 
                  :disabled="usersPage === 1"
                  class="px-2.5 py-1.5 rounded-lg border border-[#dbdbdb] bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all"
                  title="Página anterior"
                >
                  <Icon name="lucide:chevron-left" class="w-4 h-4" />
                </button>
                
                <span class="px-3 py-1 font-bold text-gray-800 text-xs">
                  {{ usersPage }} / {{ totalUsersPages }}
                </span>

                <button 
                  @click="usersPage = Math.min(totalUsersPages, usersPage + 1)" 
                  :disabled="usersPage === totalUsersPages"
                  class="px-2.5 py-1.5 rounded-lg border border-[#dbdbdb] bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all"
                  title="Página siguiente"
                >
                  <Icon name="lucide:chevron-right" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB: PURCHASES TRACEABILITY (QUIÉN COMPRÓ QUÉ FOTOS Y A QUIÉN) -->
      <div v-if="adminTab === 'purchases'" class="space-y-6 animate-fade-in">
        
        <!-- Filters & Search Toolbar -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm space-y-4">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 class="text-lg font-extrabold text-gray-800 flex items-center gap-2">
                <Icon name="lucide:search-check" class="w-5 h-5 text-purple-600" />
                Trazabilidad Completa de Compras
              </h2>
              <p class="text-xs text-gray-500">Audita exactamente quién compró cada foto, a qué fotógrafo pertenecía, y el desglose financiero exacto</p>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <button 
                @click="syncAllPendingMercadoPago" 
                class="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/80 rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50"
                :disabled="syncingMercadoPago || loadingPurchases"
                title="Consulta automáticamente en Mercado Pago el estado de todas las órdenes pendientes y las actualiza"
              >
                <Icon name="lucide:refresh-cw" :class="['w-4 h-4', syncingMercadoPago ? 'animate-spin' : '']" />
                <span>{{ syncingMercadoPago ? 'Sincronizando...' : 'Sincronizar Mercado Pago' }}</span>
              </button>

              <button 
                @click="loadPurchasesTraceability" 
                class="flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-xl text-xs font-bold transition-all"
                :disabled="loadingPurchases"
              >
                <Icon name="lucide:refresh-cw" :class="['w-4 h-4', loadingPurchases ? 'animate-spin' : '']" />
                <span>Actualizar Registros</span>
              </button>
            </div>
          </div>

          <!-- Filter Controls Grid -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
            <!-- Search Query -->
            <div class="md:col-span-4 relative">
              <Icon name="lucide:search" class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                v-model="purchasesSearch" 
                type="text" 
                placeholder="Buscar por comprador, fotógrafo, evento o ID..." 
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium outline-none focus:border-purple-500 focus:bg-white transition-all"
              />
            </div>

            <!-- Type Filter Select -->
            <div class="md:col-span-2 relative">
              <select 
                v-model="purchasesTypeFilter"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3 text-xs font-bold text-gray-700 outline-none focus:border-purple-500 transition-all appearance-none cursor-pointer"
              >
                <option value="ALL">Todos los tipos</option>
                <option value="INDIVIDUAL_PHOTO">Foto Individual</option>
                <option value="CART_PURCHASE">Carrito Múltiple</option>
                <option value="PACKAGE">Paquete de Fotos</option>
              </select>
              <Icon name="lucide:chevron-down" class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <!-- Status Filter Select -->
            <div class="md:col-span-2 relative">
              <select 
                v-model="purchasesStatusFilter"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3 text-xs font-bold text-gray-700 outline-none focus:border-purple-500 transition-all appearance-none cursor-pointer"
              >
                <option value="ALL">Todos los estados</option>
                <option value="APPROVED">Solo Aprobados</option>
                <option value="PENDING">Solo Pendientes</option>
                <option value="FAILED">Fallidos / Cancelados</option>
              </select>
              <Icon name="lucide:chevron-down" class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <!-- Start Date -->
            <div class="md:col-span-2">
              <input 
                v-model="purchasesStartDate" 
                type="date" 
                title="Fecha inicio"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3 text-xs font-bold text-gray-700 outline-none focus:border-purple-500 transition-all"
              />
            </div>

            <!-- End Date -->
            <div class="md:col-span-2 flex items-center gap-2">
              <input 
                v-model="purchasesEndDate" 
                type="date" 
                title="Fecha fin"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3 text-xs font-bold text-gray-700 outline-none focus:border-purple-500 transition-all"
              />
              <button 
                v-if="purchasesSearch || purchasesTypeFilter !== 'ALL' || purchasesStatusFilter !== 'ALL' || purchasesStartDate || purchasesEndDate" 
                @click="resetPurchaseFilters" 
                title="Limpiar filtros"
                class="p-2.5 text-gray-400 hover:text-red-500 bg-gray-100 hover:bg-red-50 rounded-xl transition-all"
              >
                <Icon name="lucide:x" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Metrics Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Facturado</p>
              <h4 class="text-2xl font-black text-gray-800 mt-1">${{ formatCurrency(filteredPurchasesVolume) }}</h4>
              <p class="text-[11px] text-gray-500 font-medium">{{ filteredPurchases.length }} transacciones</p>
            </div>
            <div class="w-11 h-11 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:dollar-sign" class="w-5 h-5" />
            </div>
          </div>

          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Fotos Entregadas</p>
              <h4 class="text-2xl font-black text-gray-800 mt-1">{{ filteredPurchasesPhotosCount }}</h4>
              <p class="text-[11px] text-gray-500 font-medium">Fotos compradas en total</p>
            </div>
            <div class="w-11 h-11 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:image" class="w-5 h-5" />
            </div>
          </div>

          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pagos a Fotógrafos</p>
              <h4 class="text-2xl font-black text-emerald-600 mt-1">${{ formatCurrency(filteredPurchasesPhotographerPayout) }}</h4>
              <p class="text-[11px] text-gray-500 font-medium">Neto acreditado a fotógrafos</p>
            </div>
            <div class="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:user-check" class="w-5 h-5" />
            </div>
          </div>

          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Comisión Plataforma</p>
              <h4 class="text-2xl font-black text-indigo-600 mt-1">${{ formatCurrency(filteredPurchasesPlatformFee) }}</h4>
              <p class="text-[11px] text-gray-500 font-medium">Ingresos de intermediación</p>
            </div>
            <div class="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:percent" class="w-5 h-5" />
            </div>
          </div>
        </div>

        <!-- Traceability Table -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm overflow-hidden">
          <div class="p-6 border-b border-[#dbdbdb] bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 class="text-base font-extrabold text-gray-900">Historial Detallado de Compras y Trazabilidad</h3>
              <p class="text-xs text-gray-500">Mostrando {{ filteredPurchases.length }} de {{ purchases.length }} registros</p>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#dbdbdb] bg-gray-50 text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  <th class="py-4 px-5">ID / Tipo / Fecha</th>
                  <th class="py-4 px-5">¿Quién Compró?</th>
                  <th class="py-4 px-5">¿A Quién Compró?</th>
                  <th class="py-4 px-5">Fotos y Evento</th>
                  <th class="py-4 px-5">Monto y Desglose</th>
                  <th class="py-4 px-5">Estado</th>
                  <th class="py-4 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#dbdbdb] text-xs text-gray-700">
                <tr v-for="item in paginatedPurchases" :key="item.id || item.purchaseId" class="hover:bg-purple-50/20 transition-colors">
                  
                  <!-- ID, Tipo y Fecha -->
                  <td class="py-4 px-5">
                    <div class="space-y-1">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <!-- Badge de Tipo de Compra -->
                        <span :class="['px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center gap-1',
                          (item.isPackage || item.purchaseType === 'PACKAGE' || item.purchaseType === 'PACKAGE_PURCHASE') ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                          item.purchaseType === 'CART_PURCHASE' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
                          'bg-indigo-100 text-indigo-700 border border-indigo-200']">
                          <Icon :name="(item.isPackage || item.purchaseType === 'PACKAGE') ? 'lucide:package' : item.purchaseType === 'CART_PURCHASE' ? 'lucide:shopping-bag' : 'lucide:camera'" class="w-2.5 h-2.5" />
                          {{ (item.isPackage || item.purchaseType === 'PACKAGE') ? 'Paquete' :
                             item.purchaseType === 'CART_PURCHASE' ? 'Carrito' : 'Individual' }}
                        </span>
                        <span class="font-mono text-[11px] font-bold text-gray-800">#{{ item.purchaseId || item.id }}</span>
                      </div>

                      <!-- Nombre de paquete si aplica -->
                      <p v-if="item.packageName" class="text-[10px] font-extrabold text-amber-800 flex items-center gap-1">
                        <Icon name="lucide:sparkles" class="w-3 h-3 text-amber-500 flex-shrink-0" />
                        <span class="truncate max-w-[160px]" :title="item.packageName">{{ item.packageName }}</span>
                      </p>

                      <p class="text-[11px] text-gray-600 font-semibold">{{ formatDate(item.createdAt) }}</p>
                      <p v-if="item.paymentReference" class="text-[10px] font-mono text-gray-400 truncate max-w-[140px]" :title="'Ref: ' + item.paymentReference">
                        Ref: {{ item.paymentReference }}
                      </p>
                      <span v-if="item.paymentMethod" class="inline-block text-[9px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                        {{ item.paymentMethod }}
                      </span>
                    </div>
                  </td>

                  <!-- Comprador -->
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 text-white flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 shadow-sm overflow-hidden">
                        <img v-if="item.buyerAvatarUrl || item.buyerProfilePhotoUrl" :src="item.buyerAvatarUrl || item.buyerProfilePhotoUrl" class="w-full h-full object-cover" />
                        <span v-else>{{ (item.buyerUsername || 'U').charAt(0) }}</span>
                      </div>
                      <div class="min-w-0">
                        <p class="font-bold text-gray-900 truncate">@{{ item.buyerUsername }}</p>
                        <p v-if="item.buyerFullName" class="text-[11px] text-gray-500 truncate">{{ item.buyerFullName }}</p>
                        <p class="text-[10px] text-gray-400 truncate max-w-[180px]" :title="item.buyerEmail">{{ item.buyerEmail }}</p>
                      </div>
                    </div>
                  </td>

                  <!-- Fotógrafo(s) -->
                  <td class="py-4 px-5">
                    <div v-if="item.photographerUsername" class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 shadow-sm overflow-hidden">
                        <img v-if="item.photographerAvatarUrl || item.photographerProfilePhotoUrl" :src="item.photographerAvatarUrl || item.photographerProfilePhotoUrl" class="w-full h-full object-cover" />
                        <span v-else>{{ item.photographerUsername.charAt(0) }}</span>
                      </div>
                      <div class="min-w-0">
                        <p class="font-bold text-gray-900 truncate">@{{ item.photographerUsername }}</p>
                        <p class="text-[10px] text-gray-400 truncate max-w-[180px]" :title="item.photographerEmail">{{ item.photographerEmail }}</p>
                      </div>
                    </div>
                    <div v-else class="space-y-1">
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[10px] font-bold">
                        <Icon name="lucide:users" class="w-3 h-3" />
                        Varios fotógrafos
                      </span>
                      <p class="text-[10px] text-gray-400">Ver fotos para detalle individual</p>
                    </div>
                  </td>

                  <!-- Fotos, Paquete y Evento -->
                  <td class="py-4 px-5">
                    <div class="space-y-1.5">
                      <!-- Indicador Destacado de Paquete -->
                      <div v-if="item.isPackage || item.packageName" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-extrabold">
                        <Icon name="lucide:package-check" class="w-3 h-3 text-amber-600" />
                        <span>Paquete: {{ item.packageName || 'Paquete Especial' }}</span>
                      </div>

                      <div class="flex items-center gap-1.5 flex-wrap">
                        <div 
                          v-for="(photo, pIdx) in (item.photos || []).slice(0, 3)" 
                          :key="photo.photoId || pIdx"
                          class="w-8 h-8 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                          @click="openPurchaseDetail(item)"
                        >
                          <img :src="photo.watermarkedUrl || photo.hdUrl" class="w-full h-full object-cover" />
                        </div>
                        <button 
                          v-if="(item.photos || []).length > 3" 
                          @click="openPurchaseDetail(item)"
                          class="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 text-purple-700 text-[10px] font-extrabold flex items-center justify-center hover:bg-purple-100 transition-colors"
                        >
                          +{{ item.photos.length - 3 }}
                        </button>
                      </div>
                      <div>
                        <p class="text-[11px] font-bold text-gray-800 truncate max-w-[190px]" :title="item.eventTitle || 'Evento general'">
                          {{ item.eventTitle || 'Evento general' }}
                        </p>
                        <span class="text-[10px] font-bold text-purple-600">
                          {{ item.photoCount || (item.photos ? item.photos.length : 1) }} foto(s) comprada(s)
                        </span>
                      </div>
                    </div>
                  </td>

                  <!-- Monto y Desglose Financiero -->
                  <td class="py-4 px-5">
                    <div class="space-y-1">
                      <p class="font-black text-sm text-gray-900">${{ formatCurrency(item.totalAmount) }} COP</p>
                      <div class="flex items-center gap-1.5 flex-wrap text-[10px] font-semibold">
                        <span class="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded" title="Pago al fotógrafo">
                          Fot: ${{ formatCurrency(item.photographerEarnings != null ? item.photographerEarnings : item.photographerPayout) }}
                        </span>
                        <span class="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200/60 rounded" title="Comisión plataforma Moments">
                          Plat: ${{ formatCurrency(item.platformFee) }}
                        </span>
                      </div>
                      <div v-if="item.giftCardCode" class="flex items-center gap-1 text-[10px] text-pink-600 font-bold">
                        <Icon name="lucide:gift" class="w-3 h-3" />
                        <span>Cupón: {{ item.giftCardCode }} (-${{ formatCurrency(item.discountAmount) }})</span>
                      </div>
                    </div>
                  </td>

                  <!-- Estado -->
                  <td class="py-4 px-5">
                    <span :class="['inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold',
                      item.status === 'APPROVED' || item.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      item.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-red-50 text-red-700 border border-red-200']">
                      <span class="w-1.5 h-1.5 rounded-full" :class="item.status === 'APPROVED' || item.status === 'COMPLETED' ? 'bg-emerald-500' : item.status === 'PENDING' ? 'bg-amber-500' : 'bg-red-500'"></span>
                      {{ item.status === 'APPROVED' || item.status === 'COMPLETED' ? 'Aprobado' : item.status === 'PENDING' ? 'Pendiente' : item.status }}
                    </span>
                  </td>

                  <!-- Acciones -->
                  <td class="py-4 px-5 text-right">
                    <div class="flex items-center justify-end gap-1.5">
                      <button 
                        v-if="item.status === 'PENDING'"
                        @click="verifySinglePurchaseMP(item)"
                        class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200/70 text-[11px] font-bold rounded-xl transition-all shadow-xs active:scale-95 disabled:opacity-50"
                        :disabled="verifyingPurchaseId === (item.id || item.purchaseId)"
                        title="Verificar estado en Mercado Pago ahora mismo"
                      >
                        <Icon name="lucide:refresh-cw" :class="['w-3.5 h-3.5', verifyingPurchaseId === (item.id || item.purchaseId) ? 'animate-spin' : '']" />
                        <span>{{ verifyingPurchaseId === (item.id || item.purchaseId) ? 'Revisando...' : 'Verificar MP' }}</span>
                      </button>

                      <button 
                        @click="openPurchaseDetail(item)"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-purple-600 hover:text-white text-gray-700 text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95"
                      >
                        <Icon name="lucide:eye" class="w-3.5 h-3.5" />
                        <span>Ver Fotos</span>
                      </button>
                    </div>
                  </td>

                </tr>
                
                <!-- Estado Vacío -->
                <tr v-if="filteredPurchases.length === 0 && !loadingPurchases">
                  <td colspan="7" class="py-16 text-center text-gray-400 font-medium">
                    <Icon name="lucide:shopping-bag" class="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p class="text-sm font-bold text-gray-600">No se encontraron compras registradas</p>
                    <p class="text-xs text-gray-400 mt-1">Prueba cambiando los filtros de búsqueda o fecha.</p>
                  </td>
                </tr>

                <!-- Loader -->
                <tr v-if="loadingPurchases">
                  <td colspan="7" class="py-16 text-center text-purple-600 font-bold">
                    <Icon name="lucide:loader-2" class="w-8 h-8 mx-auto mb-2 animate-spin" />
                    Cargando trazabilidad de compras...
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Purchases Pagination Toolbar -->
          <div v-if="filteredPurchases.length > 0" class="p-4 border-t border-[#dbdbdb] bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div class="flex items-center gap-2 text-gray-500 font-medium">
              <span>Mostrando</span>
              <span class="font-bold text-gray-800">{{ (purchasesPage - 1) * purchasesPerPage + 1 }}</span>
              <span>a</span>
              <span class="font-bold text-gray-800">{{ Math.min(purchasesPage * purchasesPerPage, filteredPurchases.length) }}</span>
              <span>de</span>
              <span class="font-bold text-gray-800">{{ filteredPurchases.length }}</span>
              <span>compras</span>
            </div>

            <div class="flex items-center gap-3">
              <!-- Per Page Selector -->
              <div class="flex items-center gap-1.5 text-gray-500">
                <span class="text-[11px] font-semibold">Por pág:</span>
                <select 
                  v-model.number="purchasesPerPage" 
                  class="bg-white border border-[#dbdbdb] rounded-lg px-2 py-1 text-xs font-bold text-gray-700 outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option :value="10">10</option>
                  <option :value="15">15</option>
                  <option :value="25">25</option>
                  <option :value="50">50</option>
                </select>
              </div>

              <!-- Page Navigation Buttons -->
              <div v-if="totalPurchasesPages > 1" class="flex items-center gap-1">
                <button 
                  @click="purchasesPage = Math.max(1, purchasesPage - 1)" 
                  :disabled="purchasesPage === 1"
                  class="px-2.5 py-1.5 rounded-lg border border-[#dbdbdb] bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all"
                  title="Página anterior"
                >
                  <Icon name="lucide:chevron-left" class="w-4 h-4" />
                </button>
                
                <span class="px-3 py-1 font-bold text-gray-800 text-xs">
                  {{ purchasesPage }} / {{ totalPurchasesPages }}
                </span>

                <button 
                  @click="purchasesPage = Math.min(totalPurchasesPages, purchasesPage + 1)" 
                  :disabled="purchasesPage === totalPurchasesPages"
                  class="px-2.5 py-1.5 rounded-lg border border-[#dbdbdb] bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all"
                  title="Página siguiente"
                >
                  <Icon name="lucide:chevron-right" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- TAB: CARRILLOS ABANDONADOS -->
      <div v-if="adminTab === 'abandoned_carts'" class="space-y-6 animate-fade-in">
        
        <!-- Toolbar & Header -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm space-y-4">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2">
                <span class="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                  <Icon name="lucide:shopping-cart" class="w-5 h-5" />
                </span>
                <div>
                  <h2 class="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    Carritos Abandonados & Oportunidades de Recuperación
                  </h2>
                  <p class="text-xs text-gray-500">Monitorea usuarios con fotos en carrito o checkouts no completados. Contáctalos directamente por WhatsApp o Correo para cerrar ventas.</p>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              <button 
                @click="copyAllAbandonedEmails" 
                class="flex items-center justify-center gap-2 px-3.5 py-2.5 bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-bold transition-all shadow-xs"
                title="Copiar lista de correos para campañas de remarketing"
              >
                <Icon name="lucide:copy" class="w-4 h-4 text-gray-500" />
                <span>Copiar Correos</span>
              </button>

              <button 
                @click="exportAbandonedCartsCSV" 
                class="flex items-center justify-center gap-2 px-3.5 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-xs font-bold transition-all shadow-xs"
                title="Descargar listado en formato CSV compatible con Excel"
              >
                <Icon name="lucide:download" class="w-4 h-4 text-emerald-600" />
                <span>Exportar CSV</span>
              </button>

              <button 
                @click="loadAbandonedCarts" 
                class="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 rounded-xl text-xs font-bold transition-all shadow-xs"
                :disabled="loadingAbandonedCarts"
              >
                <Icon name="lucide:refresh-cw" :class="['w-4 h-4', loadingAbandonedCarts ? 'animate-spin' : '']" />
                <span>Actualizar</span>
              </button>
            </div>
          </div>

          <!-- KPI Summary Metrics Grid -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <!-- Total Carritos -->
            <div class="p-4 bg-gradient-to-br from-amber-50 to-orange-50/40 rounded-xl border border-amber-100">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Total Abandonados</span>
                <Icon name="lucide:shopping-bag" class="w-4 h-4 text-amber-600" />
              </div>
              <h4 class="text-2xl font-black text-amber-950 mt-1">{{ filteredAbandonedCarts.length }}</h4>
              <p class="text-[10px] text-amber-700 font-medium mt-0.5">En seguimiento activo</p>
            </div>

            <!-- Total Valor en Riesgo -->
            <div class="p-4 bg-gradient-to-br from-purple-50 to-indigo-50/40 rounded-xl border border-purple-100">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-purple-800 uppercase tracking-wider">Valor en Riesgo</span>
                <Icon name="lucide:dollar-sign" class="w-4 h-4 text-purple-600" />
              </div>
              <h4 class="text-2xl font-black text-purple-950 mt-1">${{ formatCurrency(totalAbandonedVolume) }}</h4>
              <p class="text-[10px] text-purple-700 font-medium mt-0.5">Ingresos recuperables (COP)</p>
            </div>

            <!-- Listos para WhatsApp -->
            <div class="p-4 bg-gradient-to-br from-emerald-50 to-teal-50/40 rounded-xl border border-emerald-100">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Listos para WhatsApp</span>
                <Icon name="lucide:message-circle" class="w-4 h-4 text-emerald-600" />
              </div>
              <h4 class="text-2xl font-black text-emerald-950 mt-1">{{ withPhoneCount }}</h4>
              <p class="text-[10px] text-emerald-700 font-medium mt-0.5">Compradores con celular</p>
            </div>

            <!-- Ticket Promedio -->
            <div class="p-4 bg-gradient-to-br from-blue-50 to-sky-50/40 rounded-xl border border-blue-100">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-blue-800 uppercase tracking-wider">Ticket Promedio</span>
                <Icon name="lucide:receipt" class="w-4 h-4 text-blue-600" />
              </div>
              <h4 class="text-2xl font-black text-blue-950 mt-1">${{ formatCurrency(averageAbandonedTicket) }}</h4>
              <p class="text-[10px] text-blue-700 font-medium mt-0.5">Valor medio por carrito</p>
            </div>
          </div>

          <!-- Filter Controls Row -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
            <!-- Search Query -->
            <div class="md:col-span-5 relative">
              <Icon name="lucide:search" class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                v-model="abandonedCartsSearch" 
                type="text" 
                placeholder="Buscar por comprador, celular, correo, evento o ID..." 
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium outline-none focus:border-amber-500 focus:bg-white transition-all"
              />
            </div>

            <!-- Origin / Type Filter -->
            <div class="md:col-span-3 relative">
              <select 
                v-model="abandonedCartsTypeFilter"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3 text-xs font-bold text-gray-700 outline-none focus:border-amber-500 transition-all appearance-none cursor-pointer"
              >
                <option value="ALL">Todos los orígenes</option>
                <option value="IN_CART">En Carrito (Sin pagar)</option>
                <option value="CHECKOUT_PENDING">Checkout Pendiente</option>
                <option value="CHECKOUT_FAILED">Pago Fallido / Rechazado</option>
              </select>
              <Icon name="lucide:chevron-down" class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <!-- Contact Filter -->
            <div class="md:col-span-2 relative">
              <select 
                v-model="abandonedCartsContactFilter"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3 text-xs font-bold text-gray-700 outline-none focus:border-amber-500 transition-all appearance-none cursor-pointer"
              >
                <option value="ALL">Todos los contactos</option>
                <option value="WITH_PHONE">Solo con WhatsApp</option>
                <option value="NO_PHONE">Sin teléfono</option>
              </select>
              <Icon name="lucide:chevron-down" class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <!-- Sort Selector -->
            <div class="md:col-span-2 relative">
              <select 
                v-model="abandonedCartsSort"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3 text-xs font-bold text-gray-700 outline-none focus:border-amber-500 transition-all appearance-none cursor-pointer"
              >
                <option value="RECENT">Más recientes</option>
                <option value="AMOUNT_DESC">Mayor valor</option>
                <option value="ITEMS_DESC">Más fotos</option>
              </select>
              <Icon name="lucide:chevron-down" class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <!-- Abandoned Carts Table / Cards -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm overflow-hidden">
          
          <!-- Loading State -->
          <div v-if="loadingAbandonedCarts" class="p-12 text-center text-gray-400">
            <Icon name="lucide:refresh-cw" class="w-8 h-8 mx-auto animate-spin mb-3 text-amber-500" />
            <p class="text-sm font-bold">Cargando carritos abandonados...</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="filteredAbandonedCarts.length === 0" class="p-12 text-center text-gray-400">
            <Icon name="lucide:shopping-cart" class="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p class="text-sm font-bold text-gray-600">No se encontraron carritos abandonados</p>
            <p class="text-xs text-gray-400 mt-1">Intenta ajustando los filtros de búsqueda o fecha.</p>
          </div>

          <!-- Table Content -->
          <div v-else class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-gray-50/80 border-b border-gray-100 text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">
                  <th class="py-3.5 px-4">Comprador</th>
                  <th class="py-3.5 px-4">Fotos & Eventos</th>
                  <th class="py-3.5 px-4">Valor Carrito</th>
                  <th class="py-3.5 px-4">Origen / Estado</th>
                  <th class="py-3.5 px-4">Última Actividad</th>
                  <th class="py-3.5 px-4 text-right">Acciones Rápidas</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 text-xs">
                <tr 
                  v-for="cart in paginatedAbandonedCarts" 
                  :key="cart.id"
                  class="hover:bg-amber-50/30 transition-colors"
                >
                  <!-- Comprador -->
                  <td class="py-3.5 px-4">
                    <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-xs">
                        <img 
                          v-if="cart.buyerProfilePhotoUrl" 
                          :src="cart.buyerProfilePhotoUrl" 
                          class="w-full h-full object-cover" 
                          alt="Avatar" 
                        />
                        <span v-else>{{ (cart.buyerFullName || cart.buyerUsername || 'U').charAt(0).toUpperCase() }}</span>
                      </div>
                      <div class="min-w-0">
                        <p class="font-extrabold text-gray-900 truncate">
                          {{ cart.buyerFullName || cart.buyerUsername || 'Usuario Anónimo' }}
                        </p>
                        <p class="text-[11px] text-gray-500 truncate flex items-center gap-1">
                          <Icon name="lucide:at-sign" class="w-3 h-3 text-gray-400" />
                          <span>{{ cart.buyerUsername }}</span>
                          <span class="text-gray-300">•</span>
                          <a :href="'mailto:' + cart.buyerEmail" class="hover:text-purple-600 transition-colors">{{ cart.buyerEmail }}</a>
                        </p>
                        <!-- Phone / WhatsApp tag -->
                        <div class="mt-1">
                          <span 
                            v-if="cart.buyerPhone" 
                            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
                          >
                            <Icon name="lucide:phone" class="w-2.5 h-2.5 text-emerald-600" />
                            <span>{{ cart.buyerPhone }}</span>
                          </span>
                          <span 
                            v-else 
                            class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-medium text-gray-400 bg-gray-100"
                          >
                            Sin celular registrado
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <!-- Fotos & Eventos -->
                  <td class="py-3.5 px-4">
                    <div class="space-y-1.5">
                      <!-- Thumbnails Strip -->
                      <div class="flex items-center gap-1.5">
                        <template v-if="cart.items && cart.items.length > 0">
                          <div 
                            v-for="(item, idx) in cart.items.slice(0, 3)" 
                            :key="idx"
                            class="w-9 h-9 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0 shadow-xs relative group cursor-pointer"
                            @click="openAbandonedDetailModal(cart)"
                          >
                            <img 
                              v-if="item.thumbnailUrl" 
                              :src="item.thumbnailUrl" 
                              class="w-full h-full object-cover group-hover:scale-110 transition-transform" 
                              alt="Thumbnail" 
                            />
                            <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
                              <Icon name="lucide:image" class="w-4 h-4" />
                            </div>
                          </div>
                          <span 
                            v-if="cart.items.length > 3" 
                            class="w-8 h-8 rounded-lg bg-gray-100 border border-gray-200 text-gray-600 font-extrabold text-[10px] flex items-center justify-center shrink-0 cursor-pointer hover:bg-gray-200"
                            @click="openAbandonedDetailModal(cart)"
                          >
                            +{{ cart.items.length - 3 }}
                          </span>
                        </template>
                        <span class="text-xs font-bold text-gray-800 ml-1">
                          {{ cart.itemCount }} foto{{ cart.itemCount === 1 ? '' : 's' }}
                        </span>
                      </div>

                      <!-- Event Titles -->
                      <p class="text-[11px] font-semibold text-gray-600 truncate max-w-xs" :title="(cart.eventTitles || []).join(', ')">
                        <Icon name="lucide:calendar" class="w-3 h-3 inline mr-1 text-gray-400" />
                        {{ (cart.eventTitles && cart.eventTitles.length > 0) ? cart.eventTitles.join(', ') : 'Evento sin título' }}
                      </p>
                    </div>
                  </td>

                  <!-- Valor Carrito -->
                  <td class="py-3.5 px-4 whitespace-nowrap">
                    <div>
                      <p class="font-black text-sm text-gray-900">${{ formatCurrency(cart.totalAmount) }} COP</p>
                      <p v-if="cart.discountAmount && Number(cart.discountAmount) > 0" class="text-[10px] text-pink-600 font-bold">
                        Cupón aplicado: -${{ formatCurrency(cart.discountAmount) }}
                      </p>
                      <p v-if="cart.giftCardCode" class="text-[10px] text-purple-600 font-medium">
                        Código: {{ cart.giftCardCode }}
                      </p>
                    </div>
                  </td>

                  <!-- Origen / Estado -->
                  <td class="py-3.5 px-4 whitespace-nowrap">
                    <div>
                      <span 
                        v-if="cart.sourceType === 'IN_CART'"
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        <span>En Carrito (Sin pagar)</span>
                      </span>
                      <span 
                        v-else-if="cart.sourceType === 'CHECKOUT_PENDING'"
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                        <span>Checkout Pendiente</span>
                      </span>
                      <span 
                        v-else-if="cart.sourceType === 'CHECKOUT_FAILED'"
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-50 text-red-700 border border-red-200"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                        <span>Pago Fallido</span>
                      </span>

                      <p class="text-[10px] text-gray-400 mt-1 font-mono">
                        {{ cart.id }} • {{ cart.paymentMethod }}
                      </p>
                      <!-- Mercado Pago failure reason (auto-loaded for failed checkouts) -->
                      <div v-if="cart.externalReference && cart.sourceType !== 'IN_CART'" class="mt-1 max-w-[260px] whitespace-normal">
                        <p v-if="mpAttemptsByRef[cart.externalReference]?.loading" class="text-[10px] text-gray-400 italic">Consultando Mercado Pago...</p>
                        <template v-else-if="mpAttemptsByRef[cart.externalReference]?.data">
                          <p
                            class="text-[10px] font-bold leading-snug"
                            :class="mpAttemptsByRef[cart.externalReference].data.paidButNotDelivered ? 'text-red-700' : (mpAttemptsByRef[cart.externalReference].data.attemptCount ? 'text-red-600' : 'text-gray-500')"
                          >
                            <template v-if="mpAttemptsByRef[cart.externalReference].data.attempts?.[0]">
                              {{ mpAttemptsByRef[cart.externalReference].data.attempts[0].paymentMethodLabel }} ·
                              <span class="font-mono">{{ mpAttemptsByRef[cart.externalReference].data.attempts[0].status }}/{{ mpAttemptsByRef[cart.externalReference].data.attempts[0].statusDetail }}</span>
                              <span v-if="mpAttemptsByRef[cart.externalReference].data.attemptCount > 1"> ({{ mpAttemptsByRef[cart.externalReference].data.attemptCount }} intentos)</span>
                            </template>
                            <template v-else>Sin intento de pago en MP</template>
                          </p>
                          <p class="text-[10px] text-gray-500 leading-snug line-clamp-2" :title="mpAttemptsByRef[cart.externalReference].data.summary">
                            {{ mpAttemptsByRef[cart.externalReference].data.summary }}
                          </p>
                        </template>
                        <button
                          v-else
                          @click="loadMpAttempts(cart.externalReference)"
                          class="text-[10px] font-bold text-sky-700 hover:underline"
                        >Ver motivo en Mercado Pago</button>
                      </div>
                    </div>
                  </td>

                  <!-- Última Actividad -->
                  <td class="py-3.5 px-4 whitespace-nowrap">
                    <div>
                      <p class="font-bold text-gray-700 flex items-center gap-1">
                        <Icon name="lucide:clock" class="w-3 h-3 text-gray-400" />
                        <span>{{ formatTimeAgo(cart.updatedAt || cart.createdAt) }}</span>
                      </p>
                      <p class="text-[10px] text-gray-400" :title="formatDate(cart.updatedAt || cart.createdAt)">
                        {{ formatDate(cart.updatedAt || cart.createdAt) }}
                      </p>
                      <!-- Reminder Badge -->
                      <p v-if="cart.reminderCount && cart.reminderCount > 0" class="text-[10px] text-purple-600 font-bold mt-0.5">
                        <Icon name="lucide:mail-check" class="w-3 h-3 inline mr-0.5" />
                        {{ cart.reminderCount }} recordatorio{{ cart.reminderCount === 1 ? '' : 's' }}
                      </p>
                    </div>
                  </td>

                  <!-- Acciones Rápidas -->
                  <td class="py-3.5 px-4 text-right whitespace-nowrap">
                    <div class="flex items-center justify-end gap-1.5">
                      
                      <!-- WhatsApp 1-Click Button -->
                      <a 
                        v-if="cart.buyerPhone"
                        :href="buildWhatsAppLink(cart)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                        title="Abrir chat directo en WhatsApp con mensaje persuasivo"
                      >
                        <Icon name="lucide:message-circle" class="w-3.5 h-3.5" />
                        <span class="hidden sm:inline">WhatsApp</span>
                      </a>

                      <!-- Send Reminder by Email Button -->
                      <button 
                        @click="openAbandonedReminderModal(cart)"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition-all shadow-xs"
                        title="Enviar recordatorio automático de recuperación por correo"
                      >
                        <Icon name="lucide:mail" class="w-3.5 h-3.5" />
                        <span class="hidden sm:inline">Correo</span>
                      </button>

                      <!-- View Details Button -->
                      <button 
                        @click="openAbandonedDetailModal(cart)"
                        class="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all border border-gray-200"
                        title="Ver detalle completo e inspección de fotos"
                      >
                        <Icon name="lucide:eye" class="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination Bar -->
          <div class="p-4 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <p class="text-gray-500">
              Mostrando <span class="font-bold text-gray-800">{{ (abandonedCartsPage - 1) * abandonedCartsPageSize + 1 }}</span>
              a <span class="font-bold text-gray-800">{{ Math.min(abandonedCartsPage * abandonedCartsPageSize, filteredAbandonedCarts.length) }}</span>
              de <span class="font-bold text-gray-800">{{ filteredAbandonedCarts.length }}</span> carritos
            </p>
            <div class="flex items-center gap-1.5">
              <button 
                @click="abandonedCartsPage = Math.max(1, abandonedCartsPage - 1)"
                :disabled="abandonedCartsPage === 1"
                class="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all"
              >
                <Icon name="lucide:chevron-left" class="w-4 h-4" />
              </button>
              <span class="px-3 py-1 font-bold text-gray-700 bg-white border border-gray-200 rounded-lg">
                {{ abandonedCartsPage }} / {{ totalAbandonedPages }}
              </span>
              <button 
                @click="abandonedCartsPage = Math.min(totalAbandonedPages, abandonedCartsPage + 1)"
                :disabled="abandonedCartsPage === totalAbandonedPages"
                class="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all"
              >
                <Icon name="lucide:chevron-right" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

      </div>

      <!-- TAB: PLATFORM EARNINGS -->
      <div v-if="adminTab === 'earnings'" class="space-y-6 animate-fade-in">
        
        <!-- Filtro por fecha -->
        <div class="flex items-center gap-4 bg-white border border-[#dbdbdb] rounded-2xl p-4 shadow-sm">
          <label class="text-sm font-bold text-gray-700">Filtrar por fecha:</label>
          <input 
            type="date" 
            v-model="earningsDateFilter"
            @change="loadEarningsFiltered"
            class="bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2 px-3 text-sm font-bold outline-none focus:border-purple-500 transition-all"
          />
          <button v-if="earningsDateFilter" @click="earningsDateFilter = ''; loadEarningsFiltered()" class="text-xs text-red-500 hover:text-red-700 font-bold ml-2 transition-all">Limpiar Filtro</button>
        </div>

        <!-- Earnings Metrics Breakdown -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="p-6 bg-white border border-[#dbdbdb] rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Venta de Fotos Individuales</p>
              <h4 class="text-2xl font-black text-gray-800 mt-1">${{ formatCurrency(platformEarnings.individualEarnings || 0) }}</h4>
            </div>
            <div class="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center">
              <Icon name="lucide:image" class="w-5 h-5" />
            </div>
          </div>
          <div class="p-6 bg-white border border-[#dbdbdb] rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Venta de Paquetes</p>
              <h4 class="text-2xl font-black text-gray-800 mt-1">${{ formatCurrency(platformEarnings.packageEarnings || 0) }}</h4>
            </div>
            <div class="w-10 h-10 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
              <Icon name="lucide:package" class="w-5 h-5" />
            </div>
          </div>
          <div class="p-6 bg-white border border-[#dbdbdb] rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Total de Transacciones</p>
              <h4 class="text-2xl font-black text-gray-800 mt-1">{{ platformEarnings.totalTransactions || 0 }} transacciones</h4>
            </div>
            <div class="w-10 h-10 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center">
              <Icon name="lucide:credit-card" class="w-5 h-5" />
            </div>
          </div>
          <div class="p-6 bg-white border border-[#dbdbdb] rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Venta de Cupones</p>
              <h4 class="text-2xl font-black text-gray-800 mt-1">${{ formatCurrency(platformEarnings.giftCardEarnings || 0) }}</h4>
            </div>
            <div class="w-10 h-10 bg-pink-50 text-pink-500 rounded-xl flex items-center justify-center">
              <Icon name="lucide:gift" class="w-5 h-5" />
            </div>
          </div>
        </div>

        <!-- Recent Platform Earnings Table -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm overflow-hidden">
          <div class="p-6 border-b border-[#dbdbdb] bg-gray-50/50">
            <h3 class="text-lg font-extrabold text-gray-800">Transacciones e Ingresos de Plataforma</h3>
            <p class="text-xs text-gray-500">Historial en tiempo real de la participación/comisión cobrada por cada compra</p>
          </div>
          
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#dbdbdb] bg-gray-50 text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  <th class="py-4 px-6">Tipo</th>
                  <th class="py-4 px-6">Evento / Comprador</th>
                  <th class="py-4 px-6">Fotógrafo</th>
                  <th class="py-4 px-6">Monto Total</th>
                  <th class="py-4 px-6">Comisión %</th>
                  <th class="py-4 px-6">Ganancia Plataforma</th>
                  <th class="py-4 px-6">Fecha</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#dbdbdb] text-sm text-gray-700">
                <tr v-for="earn in platformEarnings.recentEarnings" :key="earn.id" class="hover:bg-gray-50/50 transition-colors">
                  <td class="py-4 px-6">
                    <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase',
                      earn.earningType === 'PACKAGE_SALE' ? 'bg-emerald-50 text-emerald-600' : 
                      earn.earningType === 'GIFT_CARD_BATCH' ? 'bg-pink-50 text-pink-600' : 
                      'bg-indigo-50 text-indigo-600']">
                      {{ earn.earningType === 'PACKAGE_SALE' ? 'Paquete' : 
                         earn.earningType === 'GIFT_CARD_BATCH' ? 'Lote de Cupones' : 
                         'Foto Individual' }}
                    </span>
                  </td>
                  <td class="py-4 px-6">
                    <p class="font-bold text-gray-800 truncate max-w-[200px]" :title="earn.eventTitle">{{ earn.eventTitle }}</p>
                    <p class="text-[11px] text-gray-400">Comprador: @{{ earn.buyerUsername }}</p>
                  </td>
                  <td class="py-4 px-6 font-semibold text-gray-800">
                    @{{ earn.photographerUsername }}
                  </td>
                  <td class="py-4 px-6 font-bold text-gray-900">
                    ${{ formatCurrency(earn.amount) }}
                  </td>
                  <td class="py-4 px-6 font-medium text-indigo-600">
                    {{ earn.feePercentage }}%
                  </td>
                  <td class="py-4 px-6 font-black text-purple-600">
                    ${{ formatCurrency(earn.amount * (earn.feePercentage / 100)) }}
                  </td>
                  <td class="py-4 px-6 text-xs text-gray-500 whitespace-nowrap">
                    {{ formatDate(earn.createdAt) }}
                  </td>
                </tr>
                <tr v-if="!platformEarnings.recentEarnings || platformEarnings.recentEarnings.length === 0">
                  <td colspan="7" class="py-12 text-center text-gray-400 font-medium">
                    <Icon name="lucide:info" class="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    Sin transacciones registradas
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB: GIFT CARDS -->
      <div v-if="adminTab === 'giftcards'" class="animate-fade-in space-y-6">

        <!-- ── Generator Card ── -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col gap-6">
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:gift" class="w-5 h-5" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-gray-800">Generador de Tarjetas de Regalo</h2>
              <p class="text-xs text-gray-500">Genera lotes de códigos de regalo al instante. Los códigos se agrupan por lote para facilitar su gestión y exportación.</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Monto por Tarjeta (COP)</label>
              <input
                v-model.number="adminGcAmount"
                type="number"
                placeholder="Ej: 10000"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-4 text-sm font-bold outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Cantidad</label>
              <input
                v-model.number="adminGcCount"
                type="number"
                placeholder="Ej: 10"
                min="1"
                max="500"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-4 text-sm font-bold outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider">ID Fotógrafo (Opcional)</label>
              <input
                v-model.number="adminGcPhotographerId"
                type="number"
                placeholder="En blanco = global"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-4 text-sm font-bold outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>
            <button
              @click="handleAdminGenerateGc"
              :disabled="generatingAdminGc"
              class="flex items-center justify-center gap-2 px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <Icon name="lucide:zap" class="w-4 h-4" />
              {{ generatingAdminGc ? 'Generando...' : 'Generar Lote' }}
            </button>
          </div>

          <!-- Last generated batch result -->
          <div v-if="lastGeneratedBatch" class="border border-purple-100 bg-purple-50/70 rounded-2xl p-4 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold text-purple-900 uppercase tracking-wider">✅ Lote generado exitosamente</p>
                <p class="text-[11px] font-mono text-purple-500 mt-0.5">{{ lastGeneratedBatch.batchReference }}</p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  @click="viewAdminBatchCodes(lastGeneratedBatch.batchReference)"
                  class="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-lg transition-all shadow-sm"
                >
                  <Icon name="lucide:eye" class="w-3.5 h-3.5" />
                  Ver Códigos y Estado
                </button>
                <button
                  @click="downloadBatchXml(lastGeneratedBatch.batchReference)"
                  class="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg transition-all shadow-sm"
                >
                  <Icon name="lucide:file-code" class="w-3.5 h-3.5" />
                  Descargar XML
                </button>
                <button
                  @click="downloadBatchExcel(lastGeneratedBatch.batchReference)"
                  class="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all shadow-sm"
                >
                  <Icon name="lucide:file-spreadsheet" class="w-3.5 h-3.5" />
                  Descargar Excel
                </button>
              </div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              <div
                v-for="code in lastGeneratedBatch.codes"
                :key="code"
                class="bg-white border border-purple-200 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold text-purple-700 flex items-center justify-between gap-1"
              >
                <span class="truncate">{{ code }}</span>
                <button @click="copyCode(code)" class="text-purple-400 hover:text-purple-600 flex-shrink-0">
                  <Icon name="lucide:copy" class="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- ── Batch History ── -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm overflow-hidden">
          <div class="flex items-center justify-between p-5 border-b border-gray-100">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center">
                <Icon name="lucide:layers" class="w-4 h-4 text-gray-500" />
              </div>
              <div>
                <h3 class="text-sm font-bold text-gray-800">Mis Lotes Generados</h3>
                <p class="text-xs text-gray-400">Historial completo de lotes con estadísticas de uso</p>
              </div>
            </div>
            <button @click="loadAdminBatches" class="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1">
              <Icon name="lucide:refresh-cw" class="w-3.5 h-3.5" />
              Actualizar
            </button>
          </div>

          <div v-if="adminBatchesLoading" class="py-12 flex justify-center">
            <div class="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
          </div>

          <div v-else-if="adminBatches.length === 0" class="py-14 flex flex-col items-center gap-2 text-gray-400">
            <Icon name="lucide:gift" class="w-10 h-10" />
            <p class="text-sm font-medium">Aún no has generado ningún lote.</p>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-left">
              <thead class="bg-gray-50/80">
                <tr class="border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th class="px-5 py-3">Referencia del Lote</th>
                  <th class="px-5 py-3 text-center">Total</th>
                  <th class="px-5 py-3 text-center">Disponibles</th>
                  <th class="px-5 py-3 text-center">Usados</th>
                  <th class="px-5 py-3">Monto</th>
                  <th class="px-5 py-3">Fecha</th>
                  <th class="px-5 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                <tr v-for="batch in adminBatches" :key="batch.batchReference" class="hover:bg-gray-50/50 transition-colors">
                  <td class="px-5 py-3">
                    <button
                      @click="viewAdminBatchCodes(batch.batchReference)"
                      class="font-mono text-xs text-purple-700 hover:text-purple-900 font-bold hover:underline flex items-center gap-1.5 group cursor-pointer text-left"
                      title="Ver códigos y estado de este lote"
                    >
                      <span>{{ batch.batchReference }}</span>
                      <Icon name="lucide:external-link" class="w-3 h-3 text-purple-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </td>
                  <td class="px-5 py-3 text-center">
                    <span class="font-bold text-gray-700">{{ batch.total }}</span>
                  </td>
                  <td class="px-5 py-3 text-center">
                    <span class="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full">{{ batch.active }}</span>
                  </td>
                  <td class="px-5 py-3 text-center">
                    <span class="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-bold rounded-full">{{ batch.used }}</span>
                  </td>
                  <td class="px-5 py-3 text-sm font-semibold text-gray-700">${{ Number(batch.amount).toLocaleString('es-CO') }}</td>
                  <td class="px-5 py-3 text-xs text-gray-400">{{ formatDate(batch.createdAt) }}</td>
                  <td class="px-5 py-3 text-right">
                    <div class="flex items-center justify-end gap-1.5">
                      <button
                        @click="viewAdminBatchCodes(batch.batchReference)"
                        class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg transition-all"
                        title="Ver Códigos"
                      >
                        <Icon name="lucide:eye" class="w-3.5 h-3.5" />
                        Ver Códigos
                      </button>
                      <button
                        @click="downloadBatchXml(batch.batchReference)"
                        class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-lg transition-all"
                        title="Descargar XML"
                      >
                        <Icon name="lucide:file-code" class="w-3.5 h-3.5" />
                        XML
                      </button>
                      <button
                        @click="downloadBatchExcel(batch.batchReference)"
                        class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg transition-all"
                        title="Descargar Excel"
                      >
                        <Icon name="lucide:file-spreadsheet" class="w-3.5 h-3.5" />
                        Excel
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB: AUDIT LOGS -->
      <div v-if="adminTab === 'audit'" class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm flex flex-col overflow-hidden animate-fade-in">
        <div class="p-6 border-b border-[#dbdbdb] bg-gray-50/50">
          <h2 class="text-lg font-extrabold text-gray-800">Trazabilidad y Auditoría de Fondos</h2>
          <p class="text-xs text-gray-500">Historial completo de recargas y ajustes manuales realizados por el equipo de administración</p>
        </div>
        
        <div class="divide-y divide-[#dbdbdb] p-4 space-y-4">
          <div v-for="log in auditLogs" :key="log.id" class="p-4 bg-gray-50/50 hover:bg-gray-50 border border-gray-150 rounded-2xl transition-all space-y-3">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-purple-600 uppercase tracking-wide">Log de Auditoría #{{ log.id }}</span>
              <span class="text-gray-400 font-semibold">{{ formatDate(log.createdAt) }}</span>
            </div>
            <p class="text-sm text-gray-700">
              El administrador <strong class="text-gray-900">@{{ log.adminUsername }}</strong> 
              ajustó el balance del usuario <strong class="text-gray-900">@{{ log.targetUsername }}</strong> en 
              <span :class="log.amount >= 0 ? 'text-green-600 font-black' : 'text-red-500 font-black'">
                {{ log.amount >= 0 ? '+' : '' }}${{ formatCurrency(log.amount) }}
              </span> COP.
            </p>
            <div class="bg-white border border-gray-100 rounded-xl p-3 text-xs text-gray-600 italic flex items-start gap-2 shadow-sm">
              <Icon name="lucide:info" class="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <span>Motivo del cambio: {{ log.reason }}</span>
            </div>
            <div class="flex items-center gap-4 text-xs text-gray-400 font-semibold pt-1">
              <span>Saldo anterior: ${{ formatCurrency(log.previousBalance) }}</span>
              <span>•</span>
              <span>Nuevo saldo: ${{ formatCurrency(log.newBalance) }}</span>
            </div>
          </div>
          <div v-if="auditLogs.length === 0" class="py-12 text-center text-gray-400 font-medium">
            <Icon name="lucide:history" class="w-12 h-12 mx-auto mb-3 text-gray-300" />
            Sin logs de auditoría disponibles
          </div>
        </div>
      </div>

      <!-- TAB: CONTENT REPORTS / RETIRO FOTOS -->
      <div v-if="adminTab === 'reports'" class="space-y-6 animate-fade-in">
        <!-- Indicadores Rápidos -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Denuncias</p>
              <h3 class="text-2xl font-black text-gray-900 mt-1">{{ reports.length }}</h3>
            </div>
            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
              <Icon name="lucide:flag" class="w-6 h-6" />
            </div>
          </div>
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-amber-600 uppercase tracking-wider">Pendientes de Revisión</p>
              <h3 class="text-2xl font-black text-amber-600 mt-1">{{ pendingReportsCount }}</h3>
            </div>
            <div class="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
              <Icon name="lucide:clock" class="w-6 h-6" />
            </div>
          </div>
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-indigo-600 uppercase tracking-wider">Derecho de Imagen</p>
              <h3 class="text-2xl font-black text-indigo-600 mt-1">
                {{ reports.filter(r => r.reason === 'IMAGE_RIGHTS_REMOVAL').length }}
              </h3>
            </div>
            <div class="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
              <Icon name="lucide:user-x" class="w-6 h-6" />
            </div>
          </div>
        </div>

        <!-- Filtros y Búsqueda -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <div class="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <span class="text-xs font-bold text-gray-500 uppercase flex-shrink-0">Estado:</span>
            <div class="flex gap-1.5 flex-shrink-0">
              <button 
                v-for="status in ['ALL', 'PENDING', 'RESOLVED', 'DISMISSED']" 
                :key="status"
                @click="reportsFilter = status; loadReports()"
                :class="['px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
                  reportsFilter === status ? 'bg-gray-900 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']">
                {{ status === 'ALL' ? 'Todas' : status === 'PENDING' ? 'Pendientes' : status === 'RESOLVED' ? 'Resueltas' : 'Descartadas' }}
              </button>
            </div>
          </div>

          <div class="flex items-center gap-3 w-full md:w-auto">
            <div class="relative flex-1 md:w-64">
              <Icon name="lucide:search" class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                v-model="reportsSearch" 
                type="text" 
                placeholder="Buscar por denunciante, evento..." 
                class="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:bg-white focus:border-red-500 outline-none transition-all"
              />
            </div>
            <button 
              @click="loadReports" 
              class="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-all"
              title="Refrescar denuncias">
              <Icon name="lucide:refresh-cw" :class="['w-4 h-4', loadingReports ? 'animate-spin' : '']" />
            </button>
          </div>
        </div>

        <!-- Tabla de Denuncias -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider">
                <tr>
                  <th class="py-4 px-4">ID / Fecha</th>
                  <th class="py-4 px-4">Motivo</th>
                  <th class="py-4 px-4">Evento / Fotógrafo</th>
                  <th class="py-4 px-4">Denunciante</th>
                  <th class="py-4 px-4">Detalle / Notas</th>
                  <th class="py-4 px-4">Estado</th>
                  <th class="py-4 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr v-if="filteredReports.length === 0">
                  <td colspan="7" class="py-12 text-center text-gray-400">
                    <Icon name="lucide:shield-check" class="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    No hay denuncias registradas en esta vista.
                  </td>
                </tr>
                <tr v-for="rep in filteredReports" :key="rep.id" class="hover:bg-gray-50/80 transition-colors">
                  <!-- ID & Fecha -->
                  <td class="py-4 px-4">
                    <span class="font-bold text-gray-900 block">#{{ rep.id }}</span>
                    <span class="text-[11px] text-gray-500">{{ formatDate(rep.createdAt) }}</span>
                  </td>

                  <!-- Motivo -->
                  <td class="py-4 px-4">
                    <span :class="['inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold',
                      rep.reason === 'IMAGE_RIGHTS_REMOVAL' ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300' :
                      rep.reason === 'INAPPROPRIATE_CONTENT' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-700']">
                      <Icon :name="rep.reason === 'IMAGE_RIGHTS_REMOVAL' ? 'lucide:user-x' : 'lucide:alert-triangle'" class="w-3.5 h-3.5" />
                      {{ rep.reasonLabel || rep.reason }}
                    </span>
                  </td>

                  <!-- Evento / Fotógrafo -->
                  <td class="py-4 px-4">
                    <NuxtLink 
                      :to="`/marketplace/events/${rep.eventId}`" 
                      target="_blank"
                      class="font-bold text-indigo-600 hover:underline flex items-center gap-1">
                      {{ rep.eventTitle || ('Evento #' + rep.eventId) }}
                      <Icon name="lucide:external-link" class="w-3 h-3" />
                    </NuxtLink>
                    <span class="text-[11px] text-gray-500 block">Fotógrafo: @{{ rep.photographerUsername || 'N/A' }}</span>
                  </td>

                  <!-- Denunciante -->
                  <td class="py-4 px-4">
                    <span class="font-bold text-gray-800 block">{{ rep.reporterUsername || 'Anónimo / Visitante' }}</span>
                    <span class="text-[11px] text-gray-500">{{ rep.reporterEmail || 'Sin correo' }}</span>
                  </td>

                  <!-- Detalle / Notas -->
                  <td class="py-4 px-4 max-w-xs">
                    <p class="line-clamp-2 text-gray-700 font-medium" :title="rep.description">
                      {{ rep.description || 'Sin comentarios adicionales.' }}
                    </p>
                    <p v-if="rep.adminNotes" class="text-[10px] text-purple-700 font-bold mt-1 bg-purple-50 p-1 rounded">
                      Admin: {{ rep.adminNotes }}
                    </p>
                  </td>

                  <!-- Estado -->
                  <td class="py-4 px-4">
                    <span :class="['px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider',
                      rep.status === 'PENDING' ? 'bg-amber-100 text-amber-700 ring-1 ring-amber-200' :
                      rep.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-gray-100 text-gray-600']">
                      {{ rep.status === 'PENDING' ? 'Pendiente' : rep.status === 'RESOLVED' ? 'Resuelta' : 'Descartada' }}
                    </span>
                  </td>

                  <!-- Acciones -->
                  <td class="py-4 px-4 text-right">
                    <div class="flex items-center justify-end gap-1.5">
                      <button 
                        @click="openReportDetail(rep)"
                        class="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-lg transition-colors"
                        title="Ver detalle y gestionar">
                        Gestionar
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB: PQR & RADICADOS -->
      <div v-if="adminTab === 'pqr'" class="space-y-6 animate-fade-in">
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-100">
              <Icon name="lucide:file-check-2" class="w-6 h-6" />
            </div>
            <div>
              <h2 class="text-lg font-extrabold text-gray-900">Bandeja Oficial de PQR (@mastermoments)</h2>
              <p class="text-xs text-gray-500">Cada PQR enviado en <NuxtLink to="/pqr" target="_blank" class="text-emerald-600 font-bold underline">/pqr</NuxtLink> llega a alejandroibarrab0532@gmail.com y aquí. Al responder se envía correo al usuario.</p>
            </div>
          </div>
          <button @click="loadPqrs" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer">
            <Icon name="lucide:refresh-cw" :class="['w-4 h-4', loadingPqrs ? 'animate-spin' : '']" />
            Actualizar
          </button>
        </div>

        <div v-if="pqrList.length === 0" class="bg-white border border-[#dbdbdb] rounded-2xl p-10 text-center text-gray-400 text-sm">
          No hay solicitudes PQR radicadas aún.
        </div>

        <div v-else class="space-y-4">
          <div v-for="p in pqrList" :key="p.id" class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-3 py-1 rounded-full bg-gray-900 text-[#3ef4a1] text-xs font-black tracking-wider">{{ p.radicado }}</span>
                <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">{{ p.requestType }}</span>
                <span class="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-bold">{{ p.countryCode || 'CO' }}</span>
                <span :class="['px-2.5 py-1 rounded-full text-[10px] font-black uppercase',
                  p.status === 'RADICADO' ? 'bg-amber-100 text-amber-800' :
                  p.status === 'EN_REVISION' ? 'bg-blue-100 text-blue-800' :
                  'bg-emerald-100 text-emerald-800']">{{ p.status }}</span>
              </div>
              <span class="text-xs text-gray-400">{{ p.createdAt ? new Date(p.createdAt).toLocaleString('es-CO') : '' }}</span>
            </div>

            <div class="text-xs text-gray-700">
              <strong>{{ p.fullName }}</strong> · <a :href="'mailto:' + p.email" class="text-emerald-700 underline">{{ p.email }}</a>
              <span v-if="p.orderCode" class="ml-2 text-gray-500">· Pedido/Evento: <strong>{{ p.orderCode }}</strong></span>
            </div>

            <div class="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-800 whitespace-pre-wrap">{{ p.message }}</div>

            <div class="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                v-model="p._draftResponse"
                type="text"
                :placeholder="p.adminResponse || 'Escribe la respuesta oficial que se enviará al usuario...'"
                class="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <select v-model="p._draftStatus" class="px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white">
                <option value="RADICADO">RADICADO</option>
                <option value="EN_REVISION">EN_REVISION</option>
                <option value="RESUELTO">RESUELTO</option>
                <option value="CERRADO">CERRADO</option>
              </select>
              <button
                type="button"
                @click="savePqrResponse(p)"
                class="px-4 py-2 rounded-xl bg-gray-900 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Guardar y Notificar
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB: EN LÍNEA & LOGS DE ACCESO -->
      <div v-if="adminTab === 'activity'" class="space-y-6 animate-fade-in">
        <!-- Header & Live Refresh -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-xs border border-emerald-100">
              <Icon name="lucide:activity" class="w-6 h-6" />
            </div>
            <div>
              <h2 class="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                Monitor en Vivo y Logs de Inicio de Sesión
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Auto-actualización 15s
                </span>
              </h2>
              <p class="text-xs text-gray-500">Consulta quién está conectado ahora mismo en el aplicativo y el historial reciente de inicios de sesión.</p>
            </div>
          </div>
          <button
            @click="loadActivityMonitor"
            :disabled="loadingActivity"
            class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 self-start md:self-auto"
          >
            <Icon name="lucide:refresh-cw" class="w-4 h-4" :class="{ 'animate-spin': loadingActivity }" />
            {{ loadingActivity ? 'Actualizando...' : 'Actualizar ahora' }}
          </button>
        </div>

        <!-- Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Usuarios En Línea</p>
              <h3 class="text-3xl font-black text-emerald-600 mt-1">{{ onlineUsersCount }}</h3>
              <p class="text-[11px] text-gray-500 mt-0.5">En vivo o activos (últimos 15 min)</p>
            </div>
            <div class="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:radio" class="w-6 h-6" />
            </div>
          </div>
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Visitantes Anónimos</p>
              <h3 class="text-3xl font-black text-indigo-600 mt-1">{{ anonymousOnlineCount }}</h3>
              <p class="text-[11px] text-gray-500 mt-0.5">Navegando sin iniciar sesión</p>
            </div>
            <div class="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:eye" class="w-6 h-6" />
            </div>
          </div>
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Últimos Accesos</p>
              <h3 class="text-3xl font-black text-gray-800 mt-1">{{ recentLoginLogs.length }}</h3>
              <p class="text-[11px] text-gray-500 mt-0.5">Registros recientes guardados</p>
            </div>
            <div class="w-11 h-11 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
              <Icon name="lucide:terminal" class="w-6 h-6" />
            </div>
          </div>
        </div>

        <!-- PANEL 1: USUARIOS EN LÍNEA AHORA -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm overflow-hidden">
          <div class="p-5 border-b border-gray-100 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <h3 class="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Personas En Línea Ahora ({{ onlineUsersList.length }})</h3>
            </div>
            <span v-if="activityLastUpdated" class="text-[11px] text-gray-400 font-medium">
              Última lectura: {{ activityLastUpdated }}
            </span>
          </div>

          <div v-if="onlineUsersList.length === 0" class="p-10 text-center text-gray-400 text-xs font-medium">
            No hay usuarios autenticados activos en este momento.
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-5">
            <div
              v-for="u in onlineUsersList"
              :key="u.username"
              class="p-4 rounded-xl border border-gray-200 hover:border-emerald-300 bg-gray-50/50 transition-all flex items-center gap-3"
            >
              <div class="relative shrink-0">
                <img
                  v-if="u.profilePhotoUrl"
                  :src="u.profilePhotoUrl"
                  :alt="u.username"
                  class="w-11 h-11 rounded-full object-cover border-2 border-emerald-400"
                />
                <div v-else class="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 font-black text-sm flex items-center justify-center border-2 border-emerald-400 uppercase">
                  {{ (u.username || '?').charAt(0) }}
                </div>
                <span class="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white"></span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <p class="text-xs font-extrabold text-gray-900 truncate">@{{ u.username }}</p>
                  <span
                    class="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase"
                    :class="u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : (u.role === 'PHOTOGRAPHER' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-200 text-gray-700')"
                  >
                    {{ u.role === 'PHOTOGRAPHER' ? 'Fotógrafo' : (u.role === 'ADMIN' ? 'Admin' : 'Cliente') }}
                  </span>
                </div>
                <p class="text-[11px] text-gray-500 truncate">{{ u.fullName || u.email || 'Usuario activo' }}</p>
                <div class="flex items-center gap-2 mt-1 flex-wrap">
                  <span v-if="u.hasWebSocket" class="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                    <Icon name="lucide:wifi" class="w-3 h-3" />
                    En vivo ({{ u.activeTabs }} {{ u.activeTabs === 1 ? 'pestaña' : 'pestañas' }})
                  </span>
                  <span v-else class="text-[10px] font-bold text-blue-600 flex items-center gap-1">
                    <Icon name="lucide:clock" class="w-3 h-3" />
                    Activo {{ formatRelativeActivity(u.lastSeenAt) }}
                  </span>
                  <span v-if="u.lastSeenAt" class="text-[10px] text-gray-400 font-mono">
                    · {{ formatColombiaHour(u.lastSeenAt) }} COL
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- PANEL 2: LOGS DE ÚLTIMOS INICIOS DE SESIÓN -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl shadow-sm overflow-hidden">
          <div class="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <Icon name="lucide:terminal" class="w-4 h-4 text-purple-600" />
              <h3 class="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Logs de Inicios de Sesión Recientes</h3>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input
                v-model="loginLogSearch"
                type="text"
                placeholder="Buscar usuario, correo o IP..."
                class="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none w-56"
              />
              <select
                v-model="loginLogRoleFilter"
                class="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-semibold text-gray-700 outline-none"
              >
                <option value="ALL">Todos los roles</option>
                <option value="PHOTOGRAPHER">Fotógrafos</option>
                <option value="CUSTOMER">Clientes</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-gray-50/80 border-b border-gray-200 text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
                  <th class="py-3 px-4">Fecha y Hora</th>
                  <th class="py-3 px-4">Usuario</th>
                  <th class="py-3 px-4">Rol</th>
                  <th class="py-3 px-4">Método</th>
                  <th class="py-3 px-4">Dispositivo / Navegador</th>
                  <th class="py-3 px-4">IP</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 text-xs">
                <tr v-if="filteredLoginLogs.length === 0">
                  <td colspan="6" class="py-10 text-center text-gray-400 font-medium">
                    Aún no hay inicios de sesión registrados con este filtro.
                  </td>
                </tr>
                <tr v-for="log in filteredLoginLogs" :key="log.id" class="hover:bg-gray-50/80 transition-colors">
                  <td class="py-3 px-4 font-mono text-[11px] text-gray-600 whitespace-nowrap">
                    {{ formatLoginLogDate(log.createdAt) }}
                  </td>
                  <td class="py-3 px-4">
                    <p class="font-bold text-gray-900">@{{ log.username }}</p>
                    <p class="text-[11px] text-gray-500">{{ log.email || log.fullName || '' }}</p>
                  </td>
                  <td class="py-3 px-4">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                      :class="log.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : (log.role === 'PHOTOGRAPHER' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-700')"
                    >
                      {{ log.role === 'PHOTOGRAPHER' ? 'Fotógrafo' : (log.role === 'ADMIN' ? 'Admin' : 'Cliente') }}
                    </span>
                  </td>
                  <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                      {{ formatLoginMethod(log.loginMethod) }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-[11px] text-gray-600 max-w-[220px] truncate" :title="log.userAgent || ''">
                    {{ parseUserAgentShort(log.userAgent) }}
                  </td>
                  <td class="py-3 px-4 font-mono text-[11px] text-gray-500 whitespace-nowrap">
                    {{ log.ipAddress || 'N/A' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB: ADVANCED ANALYTICS -->
      <div v-if="adminTab === 'analytics'" class="space-y-8 animate-fade-in">
        
        <!-- Header & Refresh -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-xs">
              <Icon name="lucide:bar-chart-2" class="w-6 h-6" />
            </div>
            <div>
              <h2 class="text-lg font-black text-gray-900 tracking-tight">Inteligencia de Negocio y Métricas en Tiempo Real</h2>
              <p class="text-xs text-gray-500 font-medium">Volumen bruto transaccionado (GMV), ticket promedio, velocidad de ventas y distribución de métodos de pago</p>
            </div>
          </div>
          <button 
            @click="loadAnalytics"
            :disabled="loadingAnalytics"
            class="px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition-all flex items-center gap-2 self-start md:self-auto active:scale-95"
          >
            <Icon name="lucide:refresh-cw" :class="['w-4 h-4', loadingAnalytics ? 'animate-spin' : '']" />
            Actualizar Métricas
          </button>
        </div>

        <!-- Filtros de Fecha & Rango -->
        <div class="bg-white border border-[#dbdbdb] rounded-2xl p-5 shadow-sm space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-gray-100 pb-3">
            <div class="flex items-center gap-2">
              <Icon name="lucide:calendar" class="w-4 h-4 text-purple-600" />
              <span class="text-xs font-bold uppercase tracking-wider text-gray-700">Filtrar Analítica por Fechas</span>
              <span class="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[11px] font-extrabold">
                {{ analyticsFilterTitle }}
              </span>
            </div>

            <button
              v-if="analyticsStartDate || analyticsEndDate || analyticsPreset !== 'all'"
              @click="clearAnalyticsFilter"
              class="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 self-start lg:self-auto transition-colors"
            >
              <Icon name="lucide:x" class="w-3.5 h-3.5" />
              Restablecer / Ver Histórico Total
            </button>
          </div>

          <!-- Presets rápidos + Selector de Mes + Rango Personalizado -->
          <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            
            <!-- Quick Presets -->
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                @click="setAnalyticsPreset('all')"
                :class="['px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  analyticsPreset === 'all' && !analyticsStartDate
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
              >
                Todo el tiempo
              </button>
              <button
                @click="setAnalyticsPreset('today')"
                :class="['px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  analyticsPreset === 'today'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
              >
                Hoy
              </button>
              <button
                @click="setAnalyticsPreset('last7')"
                :class="['px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  analyticsPreset === 'last7'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
              >
                Últimos 7 días
              </button>
              <button
                @click="setAnalyticsPreset('last30')"
                :class="['px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  analyticsPreset === 'last30'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
              >
                Últimos 30 días
              </button>
              <button
                @click="setAnalyticsPreset('thisMonth')"
                :class="['px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  analyticsPreset === 'thisMonth'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
              >
                Este Mes
              </button>
              <button
                @click="setAnalyticsPreset('lastMonth')"
                :class="['px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  analyticsPreset === 'lastMonth'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
              >
                Mes Anterior
              </button>
              <button
                @click="setAnalyticsPreset('thisYear')"
                :class="['px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  analyticsPreset === 'thisYear'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
              >
                Este Año
              </button>
            </div>

            <!-- Selectores de Mes y Rango de Fechas -->
            <div class="flex flex-wrap items-center gap-3">
              <!-- Selector de Mes Específico -->
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-gray-500 whitespace-nowrap">Por Mes:</span>
                <select
                  :value="analyticsSelectedMonth"
                  @change="setAnalyticsMonth($event.target.value)"
                  class="bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-1.5 px-3 text-xs font-bold text-gray-800 outline-none focus:border-purple-500 transition-all cursor-pointer"
                >
                  <option value="">Seleccionar mes...</option>
                  <option
                    v-for="m in availableMonths"
                    :key="m.key"
                    :value="m.key"
                  >
                    {{ m.label }}
                  </option>
                </select>
              </div>

              <!-- Rango personalizado Desde / Hasta -->
              <div class="flex items-center gap-2 bg-gray-50 border border-gray-200/80 rounded-xl p-1.5">
                <span class="text-xs font-semibold text-gray-500 pl-1 whitespace-nowrap">Rango:</span>
                <input
                  type="date"
                  v-model="analyticsStartDate"
                  @change="applyCustomAnalyticsDates"
                  class="bg-white border border-[#dbdbdb] rounded-lg py-1 px-2 text-xs font-bold text-gray-800 outline-none focus:border-purple-500 transition-all"
                  title="Fecha inicial"
                />
                <span class="text-xs text-gray-400 font-bold">-</span>
                <input
                  type="date"
                  v-model="analyticsEndDate"
                  @change="applyCustomAnalyticsDates"
                  class="bg-white border border-[#dbdbdb] rounded-lg py-1 px-2 text-xs font-bold text-gray-800 outline-none focus:border-purple-500 transition-all"
                  title="Fecha final"
                />
                <button
                  @click="applyCustomAnalyticsDates"
                  :disabled="!analyticsStartDate || !analyticsEndDate"
                  class="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-xs font-bold transition-all shadow-xs"
                >
                  Filtrar
                </button>
              </div>

            </div>

          </div>
        </div>

        <!-- Loader -->
        <div v-if="loadingAnalytics" class="p-16 bg-white border border-[#dbdbdb] rounded-2xl text-center text-purple-600 font-bold">
          <Icon name="lucide:loader-2" class="w-10 h-10 mx-auto mb-3 animate-spin" />
          <p class="text-sm">Analizando transacciones, ventas y base de datos...</p>
        </div>

        <div v-else-if="analyticsData" class="space-y-8">
          
          <!-- Key High Level Financial KPIs -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- GMV -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-gray-400 uppercase tracking-wider">Volumen Bruto (GMV)</span>
                <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Icon name="lucide:dollar-sign" class="w-5 h-5" />
                </div>
              </div>
              <div class="mt-4">
                <h3 class="text-2xl sm:text-3xl font-black text-gray-900">${{ formatCurrency(analyticsData.grossMerchandiseValue || 0) }}</h3>
                <p class="text-[11px] text-gray-500 mt-1 font-medium">Total facturado a clientes en COP</p>
              </div>
            </div>

            <!-- Net Platform Earnings -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-gray-400 uppercase tracking-wider">Ganancia Neta Plataforma</span>
                <div class="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Icon name="lucide:trending-up" class="w-5 h-5" />
                </div>
              </div>
              <div class="mt-4">
                <h3 class="text-2xl sm:text-3xl font-black text-purple-700">${{ formatCurrency(analyticsData.totalPlatformEarnings || 0) }}</h3>
                <p class="text-[11px] text-gray-500 mt-1 font-medium">Comisiones cobradas por Moments</p>
              </div>
            </div>

            <!-- Average Order Value (AOV) -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-gray-400 uppercase tracking-wider">Ticket Promedio (AOV)</span>
                <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Icon name="lucide:receipt" class="w-5 h-5" />
                </div>
              </div>
              <div class="mt-4">
                <h3 class="text-2xl sm:text-3xl font-black text-gray-900">
                  ${{ formatCurrency(analyticsData.totalTransactions > 0 ? Math.round((analyticsData.grossMerchandiseValue || 0) / analyticsData.totalTransactions) : 0) }}
                </h3>
                <p class="text-[11px] text-gray-500 mt-1 font-medium">Promedio facturado por compra</p>
              </div>
            </div>

            <!-- Total Transactions -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-gray-400 uppercase tracking-wider">Transacciones Completadas</span>
                <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Icon name="lucide:check-circle" class="w-5 h-5" />
                </div>
              </div>
              <div class="mt-4">
                <h3 class="text-2xl sm:text-3xl font-black text-gray-900">{{ analyticsData.totalTransactions || 0 }}</h3>
                <p class="text-[11px] text-gray-500 mt-1 font-medium">Órdenes procesadas exitosamente</p>
              </div>
            </div>
          </div>

          <!-- Payment Methods Breakdown & Volume Streams -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <!-- Methods Breakdown Card -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h4 class="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <Icon name="lucide:credit-card" class="w-4 h-4 text-purple-600" />
                  Canales y Medios de Pago
                </h4>
                <p class="text-xs text-gray-500 mt-1">Cómo pagan los usuarios al comprar fotos y paquetes.</p>
              </div>

              <div class="space-y-3">
                <div class="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <span class="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <div>
                      <p class="text-xs font-bold text-gray-800">Wompi (Pasarela Externa)</p>
                      <p class="text-[10px] text-gray-400">Tarjetas, PSE, Nequi y Bancolombia</p>
                    </div>
                  </div>
                  <span class="text-sm font-black text-gray-900">{{ analyticsData.wompiTransactions || 0 }}</span>
                </div>

                <div class="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <span class="w-3 h-3 rounded-full bg-blue-500"></span>
                    <div>
                      <p class="text-xs font-bold text-gray-800">Billetera Virtual (Wallet)</p>
                      <p class="text-[10px] text-gray-400">Saldo prepagado de clientes</p>
                    </div>
                  </div>
                  <span class="text-sm font-black text-gray-900">{{ analyticsData.walletTransactions || 0 }}</span>
                </div>

                <div class="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <span class="w-3 h-3 rounded-full bg-purple-500"></span>
                    <div>
                      <p class="text-xs font-bold text-gray-800">Tarjetas de Regalo (Gift Cards)</p>
                      <p class="text-[10px] text-gray-400">Cupones canjeados</p>
                    </div>
                  </div>
                  <span class="text-sm font-black text-gray-900">{{ analyticsData.giftCardTransactions || 0 }}</span>
                </div>
              </div>
            </div>

            <!-- Revenue Source Split -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h4 class="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <Icon name="lucide:pie-chart" class="w-4 h-4 text-purple-600" />
                  Origen de Comisiones
                </h4>
                <p class="text-xs text-gray-500 mt-1">Desglose de ingresos según tipo de venta.</p>
              </div>

              <div class="space-y-3">
                <div class="p-3.5 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-between">
                  <span class="text-xs font-bold text-gray-800">Fotos Individuales</span>
                  <span class="text-xs font-black text-purple-700">${{ formatCurrency(analyticsData.individualEarnings || 0) }}</span>
                </div>
                <div class="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-100 flex items-center justify-between">
                  <span class="text-xs font-bold text-gray-800">Paquetes de Fotos</span>
                  <span class="text-xs font-black text-indigo-700">${{ formatCurrency(analyticsData.packageEarnings || 0) }}</span>
                </div>
                <div class="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100 flex items-center justify-between">
                  <span class="text-xs font-bold text-gray-800">Emisión de Gift Cards</span>
                  <span class="text-xs font-black text-emerald-700">${{ formatCurrency(analyticsData.giftCardEarnings || 0) }}</span>
                </div>
              </div>
            </div>

            <!-- Platform Ecosystem & Assets -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h4 class="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <Icon name="lucide:server" class="w-4 h-4 text-purple-600" />
                  Ecosistema & Almacenamiento
                </h4>
                <p class="text-xs text-gray-500 mt-1">Métricas de infraestructura y activos.</p>
              </div>

              <div class="grid grid-cols-2 gap-3 text-center">
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p class="text-[10px] font-bold text-gray-400 uppercase">Fotógrafos</p>
                  <p class="text-xl font-black text-purple-700 mt-1">{{ analyticsData.photographersCount || 0 }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p class="text-[10px] font-bold text-gray-400 uppercase">Compradores</p>
                  <p class="text-xl font-black text-blue-600 mt-1">{{ analyticsData.customersCount || 0 }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p class="text-[10px] font-bold text-gray-400 uppercase">Eventos Creados</p>
                  <p class="text-xl font-black text-gray-800 mt-1">{{ analyticsData.totalEvents || 0 }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p class="text-[10px] font-bold text-gray-400 uppercase">Fotos en R2</p>
                  <p class="text-xl font-black text-emerald-600 mt-1">{{ analyticsData.totalPhotos || 0 }}</p>
                </div>
              </div>
            </div>

          </div>

          <!-- Daily Sales Activity Trend (14 days) -->
          <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h4 class="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <Icon name="lucide:activity" class="w-4 h-4 text-purple-600" />
                  Actividad Diaria de Ventas ({{ analyticsFilterTitle }})
                </h4>
                <p class="text-xs text-gray-500 mt-0.5">Evolución de comisiones y transacciones registradas en el período seleccionado.</p>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 pt-2">
              <div 
                v-for="d in analyticsData.dailyTrend" 
                :key="d.date"
                class="p-3 rounded-xl border text-center transition-all hover:border-purple-300"
                :class="d.transactions > 0 ? 'bg-purple-50/60 border-purple-200 shadow-2xs' : 'bg-gray-50/50 border-gray-100'"
              >
                <p class="text-[10px] font-bold text-gray-400">{{ d.date.slice(5) }}</p>
                <p class="text-sm font-black text-gray-900 mt-1">{{ d.transactions }} tx</p>
                <p class="text-[10px] font-extrabold text-purple-700 mt-0.5">${{ formatCurrency(d.earnings || 0) }}</p>
              </div>
            </div>
          </div>

          <!-- Top Photographers & Top Events -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <!-- Top Photographers -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm space-y-4">
              <h4 class="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <Icon name="lucide:award" class="w-4 h-4 text-amber-500" />
                Top 5 Fotógrafos por Facturación
              </h4>
              <div v-if="analyticsData.topPhotographers && analyticsData.topPhotographers.length > 0" class="space-y-2.5">
                <div 
                  v-for="(p, idx) in analyticsData.topPhotographers" 
                  :key="p.username"
                  class="flex items-center justify-between p-3 rounded-xl bg-gray-50/70 border border-gray-100"
                >
                  <div class="flex items-center gap-3">
                    <span class="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-black flex items-center justify-center">
                      {{ idx + 1 }}
                    </span>
                    <div>
                      <p class="text-xs font-bold text-gray-900">@{{ p.username }}</p>
                      <p class="text-[10px] text-gray-400">{{ p.photosSold }} fotos vendidas</p>
                    </div>
                  </div>
                  <span class="text-xs font-black text-purple-700">${{ formatCurrency(p.revenue) }} COP</span>
                </div>
              </div>
              <p v-else class="text-xs text-gray-400 text-center py-6">Sin registros de ventas aún.</p>
            </div>

            <!-- Top Events -->
            <div class="bg-white border border-[#dbdbdb] rounded-2xl p-6 shadow-sm space-y-4">
              <h4 class="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <Icon name="lucide:calendar-check" class="w-4 h-4 text-indigo-500" />
                Top 5 Eventos con Mayor Demanda
              </h4>
              <div v-if="analyticsData.topEvents && analyticsData.topEvents.length > 0" class="space-y-2.5">
                <div 
                  v-for="(e, idx) in analyticsData.topEvents" 
                  :key="e.title"
                  class="flex items-center justify-between p-3 rounded-xl bg-gray-50/70 border border-gray-100"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <span class="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center flex-shrink-0">
                      {{ idx + 1 }}
                    </span>
                    <p class="text-xs font-bold text-gray-900 truncate" :title="e.title">{{ e.title }}</p>
                  </div>
                  <span class="text-xs font-black text-indigo-700 flex-shrink-0">{{ e.photosSold }} fotos</span>
                </div>
              </div>
              <p v-else class="text-xs text-gray-400 text-center py-6">Sin registros de eventos vendidos aún.</p>
            </div>

          </div>

        </div>

      </div>

      </NuxtErrorBoundary>
      <ClientOnly>
        <Teleport to="body">
          <div>
          <div v-if="showReportDetailModal && activeReport" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white border border-[#dbdbdb] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl animate-scale-up">
          <div class="p-5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                <Icon name="lucide:shield-alert" class="w-5 h-5" />
              </div>
              <div>
                <h3 class="font-black text-gray-900 text-sm">Denuncia #{{ activeReport.id }}</h3>
                <p class="text-[11px] text-gray-500">{{ formatDate(activeReport.createdAt) }}</p>
              </div>
            </div>
            <button @click="showReportDetailModal = false" class="text-gray-400 hover:text-gray-600">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <div class="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
            <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <span class="text-[10px] font-black uppercase text-amber-700 block tracking-wider mb-0.5">Motivo reportado</span>
              <p class="font-bold text-amber-900 text-sm">{{ activeReport.reasonLabel || activeReport.reason }}</p>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span class="text-gray-400 font-bold uppercase text-[10px] block">Evento</span>
                <NuxtLink :to="`/marketplace/events/${activeReport.eventId}`" target="_blank" class="font-bold text-indigo-600 hover:underline flex items-center gap-1 mt-0.5">
                  {{ activeReport.eventTitle || ('Evento #' + activeReport.eventId) }}
                  <Icon name="lucide:external-link" class="w-3 h-3" />
                </NuxtLink>
              </div>
              <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span class="text-gray-400 font-bold uppercase text-[10px] block">Fotógrafo</span>
                <p class="font-bold text-gray-800 mt-0.5">@{{ activeReport.photographerUsername }}</p>
              </div>
            </div>

            <div class="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
              <span class="text-gray-400 font-bold uppercase text-[10px] block">Datos del Denunciante</span>
              <p class="text-gray-800 font-medium"><strong class="text-gray-900">Usuario:</strong> {{ activeReport.reporterUsername || 'Anónimo / Sin cuenta' }}</p>
              <p class="text-gray-800 font-medium"><strong class="text-gray-900">Email de Contacto:</strong> {{ activeReport.reporterEmail || 'No especificado' }}</p>
            </div>

            <div class="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
              <span class="text-gray-400 font-bold uppercase text-[10px] block">Detalles explicados por el usuario</span>
              <p class="text-gray-800 leading-relaxed font-medium whitespace-pre-wrap">{{ activeReport.description || 'Sin detalles adicionales proporcionados.' }}</p>
            </div>

            <div class="space-y-1.5 pt-2">
              <label class="font-bold text-gray-700 uppercase tracking-wider text-[11px] block">Notas del Administrador / Resolución</label>
              <textarea 
                v-model="activeReportAdminNotes" 
                rows="3"
                placeholder="Ej: Se contactó al fotógrafo y se eliminaron las fotos solicitadas..."
                class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:bg-white focus:border-purple-500 outline-none transition-all"
              ></textarea>
            </div>
          </div>

          <div class="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3">
            <button 
              @click="showReportDetailModal = false" 
              class="px-4 py-2 border border-gray-200 text-gray-600 font-bold text-xs rounded-xl hover:bg-white transition-colors">
              Cerrar
            </button>
            <div class="flex items-center gap-2">
              <button 
                @click="changeReportStatus(activeReport.id, 'DISMISSED')" 
                class="px-3.5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition-colors">
                Descartar
              </button>
              <button 
                @click="changeReportStatus(activeReport.id, 'RESOLVED')" 
                class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors shadow-sm flex items-center gap-1.5">
                <Icon name="lucide:check-circle" class="w-4 h-4" />
                Marcar Resuelta
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL DE EDICIÓN DE USUARIO (SUPER ADMIN) -->
      <div v-if="showEditUserModal && selectedEditUser" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white border border-[#dbdbdb] w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl animate-scale-up max-h-[90vh] flex flex-col">
          
          <!-- Header -->
          <div class="p-6 border-b border-[#dbdbdb] flex items-center justify-between bg-gradient-to-r from-gray-50 to-purple-50/40">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
                <Icon name="lucide:user-cog" class="w-5 h-5" />
              </div>
              <div>
                <h3 class="font-extrabold text-gray-900 text-base flex items-center gap-2">
                  Editar Usuario: <span class="text-purple-600">@{{ selectedEditUser?.username }}</span>
                </h3>
                <p class="text-xs text-gray-500">Panel de Super Administración • ID #{{ selectedEditUser?.id }}</p>
              </div>
            </div>
            <button @click="closeEditUserModal" class="text-gray-400 hover:text-gray-600 p-2 rounded-xl hover:bg-gray-100 transition-all">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <!-- Form -->
          <form @submit.prevent="submitEditUser" class="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            
            <!-- Alert Messages -->
            <div v-if="editUserError" class="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold flex items-center gap-2">
              <Icon name="lucide:alert-circle" class="w-4 h-4 shrink-0 text-red-500" />
              <span>{{ editUserError }}</span>
            </div>

            <div v-if="editUserSuccess" class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-semibold flex items-center gap-2">
              <Icon name="lucide:check-circle" class="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{{ editUserSuccess }}</span>
            </div>

            <!-- Profile Summary Card -->
            <div class="p-4 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full overflow-hidden bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm uppercase shadow-inner border border-purple-200 shrink-0">
                  <img v-if="selectedEditUser?.profilePhotoUrl" :src="selectedEditUser.profilePhotoUrl" :alt="selectedEditUser.username" class="w-full h-full object-cover" />
                  <span v-else>{{ (selectedEditUser?.username || 'US').substring(0, 2) }}</span>
                </div>
                <div>
                  <p class="font-extrabold text-gray-800 text-sm">
                    {{ (selectedEditUser?.firstName || selectedEditUser?.lastName) ? `${selectedEditUser.firstName || ''} ${selectedEditUser.lastName || ''}`.trim() : selectedEditUser?.username }}
                  </p>
                  <p class="text-xs text-gray-500">{{ selectedEditUser?.email }}</p>
                </div>
              </div>
              <div class="text-right">
                <span class="text-[11px] font-bold text-gray-500 block">Saldo en Billetera</span>
                <span class="text-base font-extrabold text-purple-700">${{ formatCurrency(selectedEditUser?.balance || 0) }}</span>
              </div>
            </div>

            <!-- Section 1: Nombres y Apellidos -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Nombre(s)</label>
                <input 
                  v-model="editUserForm.firstName"
                  type="text"
                  placeholder="Ej: Juan Camilo" 
                  class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3.5 text-xs font-semibold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                />
              </div>

              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Apellido(s)</label>
                <input 
                  v-model="editUserForm.lastName"
                  type="text"
                  placeholder="Ej: Pérez Rodríguez" 
                  class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3.5 text-xs font-semibold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                />
              </div>
            </div>

            <!-- Section 2: Nombre de Usuario y Email -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Nombre de Usuario <span class="text-red-500">*</span></label>
                <div class="relative">
                  <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">@</span>
                  <input 
                    v-model="editUserForm.username"
                    type="text"
                    required
                    placeholder="usuario123" 
                    class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 pl-8 pr-3.5 text-xs font-bold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Correo Electrónico <span class="text-red-500">*</span></label>
                <div class="relative">
                  <Icon name="lucide:mail" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input 
                    v-model="editUserForm.email"
                    type="email"
                    required
                    placeholder="correo@ejemplo.com" 
                    class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 pl-9 pr-3.5 text-xs font-semibold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                  />
                </div>
              </div>
            </div>

            <!-- Section 3: Teléfono y País -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Teléfono / WhatsApp</label>
                <div class="relative">
                  <Icon name="lucide:phone" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input 
                    v-model="editUserForm.phone"
                    type="text"
                    placeholder="Ej: +57 300 123 4567" 
                    class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 pl-9 pr-3.5 text-xs font-semibold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">País de Operación</label>
                <select 
                  v-model="editUserForm.country"
                  class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3.5 text-xs font-bold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all cursor-pointer"
                >
                  <option v-for="c in countryList" :key="c.code" :value="c.code">
                    {{ c.flag }} {{ c.name }} ({{ c.code }})
                  </option>
                </select>
              </div>
            </div>

            <!-- Section 4: Rol y Comisión de Plataforma -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Rol en el Sistema</label>
                <select 
                  v-model="editUserForm.role"
                  class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3.5 text-xs font-bold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all cursor-pointer"
                >
                  <option value="CUSTOMER">CUSTOMER (Cliente / Comprador)</option>
                  <option value="PHOTOGRAPHER">PHOTOGRAPHER (Fotógrafo)</option>
                  <option value="ADMIN">ADMIN (Super Administrador)</option>
                </select>
              </div>

              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Comisión Plataforma (%)
                  <span v-if="editUserForm.role !== 'PHOTOGRAPHER'" class="text-[10px] text-gray-400 font-normal ml-1">(Aplica a Fotógrafos)</span>
                </label>
                <div class="relative">
                  <input 
                    v-model.number="editUserForm.customPlatformFeePercentage"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    placeholder="Vacío = usa global" 
                    class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3.5 text-xs font-bold text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all pr-8"
                  />
                  <span class="absolute right-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-xs">%</span>
                </div>
              </div>
            </div>

            <!-- Section 5: Restablecer Contraseña (Opcional) -->
            <div class="p-4 bg-amber-50/60 border border-amber-200/80 rounded-xl space-y-2.5">
              <div class="flex items-center justify-between">
                <label class="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Icon name="lucide:key-round" class="w-4 h-4 text-amber-600" />
                  Restablecer Contraseña de Usuario
                </label>
                <span class="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Opcional</span>
              </div>
              <p class="text-[11px] text-amber-800/80">
                Deja este campo en blanco para mantener la contraseña actual. Si ingresas una nueva contraseña, se aplicará y el usuario podrá iniciar sesión con ella inmediatamente.
              </p>
              <div class="relative pt-1">
                <input 
                  v-model="editUserForm.newPassword"
                  :type="showNewPassword ? 'text' : 'password'"
                  placeholder="Nueva contraseña (mínimo 6 caracteres)"
                  class="w-full bg-white border border-amber-200 rounded-xl py-2.5 pl-3.5 pr-10 text-xs font-medium text-gray-800 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all"
                />
                <button 
                  type="button" 
                  @click="showNewPassword = !showNewPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
                >
                  <Icon :name="showNewPassword ? 'lucide:eye-off' : 'lucide:eye'" class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Modal Actions -->
            <div class="flex items-center gap-3 pt-3 border-t border-[#dbdbdb]">
              <button 
                type="button" 
                @click="closeEditUserModal"
                class="flex-1 py-3 border border-[#dbdbdb] rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                class="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="savingUser"
              >
                <Icon v-if="savingUser" name="lucide:loader-2" class="w-4 h-4 animate-spin" />
                <Icon v-else name="lucide:save" class="w-4 h-4" />
                <span>{{ savingUser ? 'Guardando...' : 'Guardar Cambios' }}</span>
              </button>
            </div>
          </form>

        </div>
      </div>

      <!-- MODAL DE AJUSTE DE SALDO -->
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="bg-white border border-[#dbdbdb] w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-scale-up">
          
          <div class="p-6 border-b border-[#dbdbdb] flex items-center justify-between bg-gray-50">
            <h3 class="font-extrabold text-gray-800 flex items-center gap-2">
              <Icon name="lucide:wallet" class="text-purple-600 w-5 h-5" />
              Ajustar Saldo: {{ selectedUser?.username }}
            </h3>
            <button @click="closeAdjustmentModal" class="text-gray-400 hover:text-gray-600 transition-all">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <form @submit.prevent="submitAdjustment" class="p-6 space-y-5">
            <!-- Balance actual -->
            <div class="bg-purple-50 border border-purple-100 rounded-xl p-4 flex items-center justify-between">
              <span class="text-xs font-bold text-purple-700">Saldo Actual:</span>
              <span class="text-lg font-black text-purple-900">${{ formatCurrency(selectedUser?.balance || 0) }}</span>
            </div>

            <!-- Cantidad a Ajustar -->
            <div class="space-y-2">
              <label class="block text-xs font-bold text-gray-600 uppercase tracking-wide">Monto del Ajuste (COP)</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">$</span>
                <input 
                  v-model.number="adjustmentForm.amount"
                  type="number"
                  step="0.01"
                  placeholder="Ej: 50.00 o -20.00" 
                  class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-3 pl-8 pr-4 text-sm font-bold outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                  required
                />
              </div>
              <p class="text-[10px] text-gray-400 font-medium">Usa valores positivos para recargar, y valores negativos para restar del saldo.</p>
            </div>

            <!-- Motivo/Razón -->
            <div class="space-y-2">
              <label class="block text-xs font-bold text-gray-600 uppercase tracking-wide">Motivo o Razón del Ajuste</label>
              <textarea 
                v-model="adjustmentForm.reason"
                rows="3"
                placeholder="Indica detalladamente por qué se realiza este cambio (ej. Recarga de prueba, reembolso por paquete cancelado, etc.)"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-3 px-4 text-xs outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                required
              ></textarea>
            </div>

            <!-- Botones de Acción -->
            <div class="flex gap-3 pt-2">
              <button 
                type="button" 
                @click="closeAdjustmentModal"
                class="flex-1 py-3 border border-[#dbdbdb] rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                class="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-purple-500/20 flex items-center justify-center gap-1.5"
                :disabled="submitting"
              >
                <Icon v-if="submitting" name="lucide:loader-2" class="w-4 h-4 animate-spin" />
                <span>Confirmar Ajuste</span>
              </button>
            </div>
          </form>

        </div>
      </div>

      <!-- MODAL DE COMISIÓN PERSONALIZADA DE FOTÓGRAFO -->
      <div v-if="showFeeModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="bg-white border border-[#dbdbdb] w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-scale-up">
          
          <div class="p-6 border-b border-[#dbdbdb] flex items-center justify-between bg-gray-50">
            <h3 class="font-extrabold text-gray-800 flex items-center gap-2">
              <Icon name="lucide:percent" class="text-purple-600 w-5 h-5" />
              Comisión de Fotógrafo: {{ selectedUser?.username }}
            </h3>
            <button @click="closeFeeModal" class="text-gray-400 hover:text-gray-600 transition-all">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <form @submit.prevent="submitCustomFee" class="p-6 space-y-5">
            <div class="space-y-2">
              <label class="block text-xs font-bold text-gray-600 uppercase tracking-wide">Porcentaje de Comisión Personalizado (%)</label>
              <div class="relative">
                <input 
                  v-model.number="customFeeForm.fee"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  placeholder="Ej: 12.50 (dejar vacío para usar la comisión global)" 
                  class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-3 px-4 text-sm font-bold outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all text-right pr-8"
                />
                <span class="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">%</span>
              </div>
              <p class="text-[10px] text-gray-400 font-medium">Si se deja vacío o en blanco, este fotógrafo usará el porcentaje de comisión global de la plataforma.</p>
            </div>

            <div class="flex items-center gap-3 pt-2">
              <button 
                type="button" 
                @click="closeFeeModal"
                class="flex-1 py-3 border border-gray-200 text-gray-500 text-xs font-bold rounded-xl hover:bg-gray-50 transition-all active:scale-[0.98]"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                class="flex-1 py-3 bg-purple-600 text-white text-xs font-bold rounded-xl hover:bg-purple-700 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-1.5"
                :disabled="savingFee"
              >
                <Icon name="lucide:check-circle" class="w-4 h-4" />
                {{ savingFee ? 'Guardando...' : 'Establecer Comisión' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL DE DETALLE DE COMPRA E INSPECCIÓN DE FOTOS -->
      <div v-if="showPurchaseModal && selectedPurchaseDetail" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div class="bg-white border border-[#dbdbdb] w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl animate-scale-up max-h-[90vh] flex flex-col">
          
          <!-- Modal Header -->
          <div class="p-6 border-b border-[#dbdbdb] flex items-center justify-between bg-gray-50/80">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Icon name="lucide:receipt" class="w-5 h-5" />
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="font-black text-gray-900 text-base">Detalle de Compra: #{{ selectedPurchaseDetail.purchaseId || selectedPurchaseDetail.id }}</h3>
                  <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase flex items-center gap-1',
                    (selectedPurchaseDetail.isPackage || selectedPurchaseDetail.purchaseType === 'PACKAGE' || selectedPurchaseDetail.purchaseType === 'PACKAGE_PURCHASE') ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                    selectedPurchaseDetail.purchaseType === 'CART_PURCHASE' ? 'bg-purple-100 text-purple-700' :
                    'bg-indigo-100 text-indigo-700']">
                    <Icon :name="(selectedPurchaseDetail.isPackage || selectedPurchaseDetail.purchaseType === 'PACKAGE') ? 'lucide:package' : selectedPurchaseDetail.purchaseType === 'CART_PURCHASE' ? 'lucide:shopping-bag' : 'lucide:camera'" class="w-3 h-3" />
                    {{ (selectedPurchaseDetail.isPackage || selectedPurchaseDetail.purchaseType === 'PACKAGE') ? 'Paquete' :
                       selectedPurchaseDetail.purchaseType === 'CART_PURCHASE' ? 'Carrito Múltiple' : 'Foto Individual' }}
                  </span>
                </div>
                <p class="text-xs text-gray-500 font-medium">Registrado el {{ formatDate(selectedPurchaseDetail.createdAt) }}</p>
              </div>
            </div>
            <button @click="closePurchaseDetail" class="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition-all">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <!-- Modal Scrollable Body -->
          <div class="p-6 overflow-y-auto space-y-6 flex-1">
            
            <!-- BANNER DESTACADO DE PAQUETE -->
            <div v-if="selectedPurchaseDetail.isPackage || selectedPurchaseDetail.purchaseType === 'PACKAGE' || selectedPurchaseDetail.packageName" class="bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-amber-500/10 border-2 border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center font-black shadow-sm flex-shrink-0">
                  <Icon name="lucide:package-check" class="w-6 h-6" />
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                      Compra de Paquete
                    </span>
                    <span v-if="selectedPurchaseDetail.paymentMethod" class="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                      {{ selectedPurchaseDetail.paymentMethod }}
                    </span>
                  </div>
                  <h4 class="text-sm font-black text-gray-900 mt-0.5">
                    {{ selectedPurchaseDetail.packageName || 'Paquete Oficial de Fotos' }}
                  </h4>
                  <p class="text-xs text-amber-900/80 font-medium">
                    Fotos adquiridas: <strong class="text-gray-900">{{ selectedPurchaseDetail.photoCount || (selectedPurchaseDetail.photos || []).length }} fotos</strong>
                    <span v-if="selectedPurchaseDetail.packagePhotoLimit"> (Límite del paquete: {{ selectedPurchaseDetail.packagePhotoLimit }} fotos)</span>
                  </p>
                </div>
              </div>
              <div class="sm:text-right flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-amber-200/60">
                <span class="text-[10px] text-amber-800 font-bold uppercase tracking-wider">Precio Paquete</span>
                <span class="text-base font-black text-gray-900">${{ formatCurrency(selectedPurchaseDetail.totalAmount) }} COP</span>
              </div>
            </div>
            
            <!-- Buyer and Photographer Info Cards -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Comprador -->
              <div class="bg-gradient-to-br from-purple-50/60 to-white border border-purple-100 rounded-2xl p-4 space-y-2">
                <p class="text-[10px] font-black text-purple-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Icon name="lucide:user" class="w-3.5 h-3.5" />
                  Información del Comprador
                </p>
                <div class="flex items-center gap-3 pt-1">
                  <div class="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-black text-sm uppercase overflow-hidden shadow-sm">
                    <img v-if="selectedPurchaseDetail.buyerAvatarUrl" :src="selectedPurchaseDetail.buyerAvatarUrl" class="w-full h-full object-cover" />
                    <span v-else>{{ (selectedPurchaseDetail.buyerUsername || 'U').charAt(0) }}</span>
                  </div>
                  <div class="min-w-0">
                    <p class="font-black text-gray-900 text-sm">@{{ selectedPurchaseDetail.buyerUsername }}</p>
                    <p v-if="selectedPurchaseDetail.buyerFullName" class="text-xs text-gray-600 font-semibold">{{ selectedPurchaseDetail.buyerFullName }}</p>
                    <p class="text-xs text-gray-400 font-medium truncate">{{ selectedPurchaseDetail.buyerEmail }}</p>
                  </div>
                </div>
              </div>

              <!-- Fotógrafo / Vendedor -->
              <div class="bg-gradient-to-br from-blue-50/60 to-white border border-blue-100 rounded-2xl p-4 space-y-2">
                <p class="text-[10px] font-black text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Icon name="lucide:camera" class="w-3.5 h-3.5" />
                  Fotógrafo / Vendedor
                </p>
                <div v-if="selectedPurchaseDetail.photographerUsername" class="flex items-center gap-3 pt-1">
                  <div class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-sm uppercase overflow-hidden shadow-sm">
                    <img v-if="selectedPurchaseDetail.photographerAvatarUrl" :src="selectedPurchaseDetail.photographerAvatarUrl" class="w-full h-full object-cover" />
                    <span v-else>{{ selectedPurchaseDetail.photographerUsername.charAt(0) }}</span>
                  </div>
                  <div class="min-w-0">
                    <p class="font-black text-gray-900 text-sm">@{{ selectedPurchaseDetail.photographerUsername }}</p>
                    <p class="text-xs text-gray-400 font-medium truncate">{{ selectedPurchaseDetail.photographerEmail }}</p>
                  </div>
                </div>
                <div v-else class="pt-1">
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-bold">
                    <Icon name="lucide:users" class="w-3.5 h-3.5" />
                    Múltiples Fotógrafos en Carrito
                  </span>
                  <p class="text-[11px] text-gray-500 mt-1">Revisa cada foto abajo para ver el fotógrafo correspondiente.</p>
                </div>
              </div>
            </div>

            <!-- Financial Breakdown Table -->
            <div class="bg-gray-50 border border-[#dbdbdb] rounded-2xl p-4 space-y-3">
              <h4 class="text-xs font-black text-gray-700 uppercase tracking-wider">Desglose Económico y Liquidación</h4>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div class="bg-white border border-gray-200 rounded-xl p-3">
                  <span class="text-gray-400 block text-[10px] font-bold uppercase">Total Facturado</span>
                  <span class="text-base font-black text-gray-900">${{ formatCurrency(selectedPurchaseDetail.totalAmount) }}</span>
                </div>
                <div class="bg-white border border-gray-200 rounded-xl p-3">
                  <span class="text-gray-400 block text-[10px] font-bold uppercase">Pago a Fotógrafo(s)</span>
                  <span class="text-base font-black text-emerald-600">${{ formatCurrency(selectedPurchaseDetail.photographerPayout) }}</span>
                </div>
                <div class="bg-white border border-gray-200 rounded-xl p-3">
                  <span class="text-gray-400 block text-[10px] font-bold uppercase">Comisión Plataforma</span>
                  <span class="text-base font-black text-indigo-600">${{ formatCurrency(selectedPurchaseDetail.platformFee) }}</span>
                </div>
                <div class="bg-white border border-gray-200 rounded-xl p-3">
                  <span class="text-gray-400 block text-[10px] font-bold uppercase">Referencia Wompi/Pago</span>
                  <span class="font-mono text-[11px] font-bold text-gray-700 truncate block" :title="selectedPurchaseDetail.paymentReference">
                    {{ selectedPurchaseDetail.paymentReference || 'N/A' }}
                  </span>
                </div>
              </div>
              <div v-if="selectedPurchaseDetail.giftCardCode" class="bg-pink-50 border border-pink-200 rounded-xl p-3 flex items-center justify-between text-xs">
                <div class="flex items-center gap-2 text-pink-700 font-bold">
                  <Icon name="lucide:gift" class="w-4 h-4 text-pink-600" />
                  <span>Código de Descuento Aplicado: <strong class="font-mono">{{ selectedPurchaseDetail.giftCardCode }}</strong></span>
                </div>
                <span class="font-black text-pink-700">-${{ formatCurrency(selectedPurchaseDetail.discountAmount) }} COP</span>
              </div>
            </div>

            <!-- Photos Gallery Traceability -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-black text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Icon name="lucide:images" class="w-4 h-4 text-purple-600" />
                  Fotos Incluidas en esta Compra ({{ (selectedPurchaseDetail.photos || []).length }})
                </h4>
                <span v-if="selectedPurchaseDetail.eventTitle" class="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">
                  Evento: {{ selectedPurchaseDetail.eventTitle }}
                </span>
              </div>

              <!-- Photo Cards Grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div 
                  v-for="(photo, index) in (selectedPurchaseDetail.photos || [])" 
                  :key="photo.photoId || index"
                  class="bg-white border border-[#dbdbdb] rounded-2xl overflow-hidden shadow-sm flex flex-col group hover:border-purple-300 transition-all"
                >
                  <!-- Photo Preview Container -->
                  <div class="relative aspect-square bg-gray-100 overflow-hidden">
                    <img 
                      :src="photo.watermarkedUrl || photo.hdUrl" 
                      :alt="'Foto #' + photo.photoId"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    />
                    <div class="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      ID #{{ photo.photoId }}
                    </div>
                    <div v-if="photo.price" class="absolute bottom-2 right-2 bg-purple-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow">
                      ${{ formatCurrency(photo.price) }}
                    </div>
                  </div>

                  <!-- Photo Metadata Card Footer -->
                  <div class="p-3 space-y-1 text-xs bg-gray-50/50 flex-1 flex flex-col justify-between">
                    <div>
                      <p v-if="photo.photographerUsername" class="text-[11px] font-bold text-gray-800 flex items-center gap-1">
                        <Icon name="lucide:camera" class="w-3 h-3 text-blue-500" />
                        <span>@{{ photo.photographerUsername }}</span>
                      </p>
                      <p v-if="photo.eventTitle" class="text-[10px] text-gray-500 truncate" :title="photo.eventTitle">
                        {{ photo.eventTitle }}
                      </p>
                    </div>

                    <div class="pt-2 flex items-center gap-2">
                      <a 
                        v-if="photo.hdUrl || photo.watermarkedUrl" 
                        :href="photo.hdUrl || photo.watermarkedUrl" 
                        target="_blank"
                        class="flex-1 py-1.5 px-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-[10px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
                      >
                        <Icon name="lucide:external-link" class="w-3 h-3" />
                        Ver Original
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Fallback if no specific photo items -->
              <div v-if="(!selectedPurchaseDetail.photos || selectedPurchaseDetail.photos.length === 0)" class="p-8 text-center text-gray-400 bg-gray-50 rounded-2xl">
                <Icon name="lucide:image-off" class="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p class="text-xs font-bold text-gray-500">No hay miniaturas directas disponibles para este paquete histórico.</p>
              </div>
            </div>

          </div>

          <!-- Modal Footer -->
          <div class="p-4 border-t border-[#dbdbdb] bg-gray-50 flex items-center justify-between gap-3">
            <button
              v-if="selectedPurchaseDetail.status === 'PENDING'"
              @click="verifyModalPurchaseMP"
              :disabled="verifyingPurchaseId === (selectedPurchaseDetail.id || selectedPurchaseDetail.purchaseId)"
              class="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
            >
              <Icon name="lucide:refresh-cw" :class="['w-4 h-4', verifyingPurchaseId === (selectedPurchaseDetail.id || selectedPurchaseDetail.purchaseId) ? 'animate-spin' : '']" />
              <span>{{ verifyingPurchaseId === (selectedPurchaseDetail.id || selectedPurchaseDetail.purchaseId) ? 'Verificando en MP...' : 'Verificar en Mercado Pago' }}</span>
            </button>
            <div v-else></div>

            <button 
              @click="closePurchaseDetail"
              class="px-6 py-2.5 bg-gray-800 hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95"
            >
              Cerrar Detalle
            </button>
          </div>

        </div>
      </div>

      <!-- MODAL DE DETALLE DEL CARRITO ABANDONADO -->
      <div v-if="showAbandonedDetailModal && selectedAbandonedCart" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div class="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-scale-up border border-gray-100">
          
          <!-- Modal Header -->
          <div class="p-5 border-b border-[#dbdbdb] flex items-center justify-between bg-gradient-to-r from-amber-50/60 to-white">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md">
                <Icon name="lucide:shopping-cart" class="w-5 h-5" />
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-extrabold text-gray-900 tracking-tight">
                    Detalle del Carrito Abandonado
                  </h3>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-gray-100 text-gray-700">
                    {{ selectedAbandonedCart.id }}
                  </span>
                </div>
                <p class="text-xs text-gray-500">Inspecciona los elementos en el carrito del cliente y contáctalo directamente</p>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <span 
                v-if="selectedAbandonedCart.sourceType === 'IN_CART'"
                class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200"
              >
                En Carrito (Sin Pagar)
              </span>
              <span 
                v-else-if="selectedAbandonedCart.sourceType === 'CHECKOUT_PENDING'"
                class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200"
              >
                Checkout Pendiente
              </span>
              <span 
                v-else-if="selectedAbandonedCart.sourceType === 'CHECKOUT_FAILED'"
                class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-50 text-red-700 border border-red-200"
              >
                Pago Fallido
              </span>

              <button 
                @click="showAbandonedDetailModal = false"
                class="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
              >
                <Icon name="lucide:x" class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Modal Scrollable Content -->
          <div class="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
            
            <!-- Cards Grid: Buyer & Financials -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <!-- Buyer Profile Card -->
              <div class="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-3">
                <div class="flex items-center gap-2 pb-2 border-b border-gray-200 text-gray-800 font-bold">
                  <Icon name="lucide:user" class="w-4 h-4 text-purple-600" />
                  <span>Información del Cliente</span>
                </div>
                <div class="flex items-start gap-3">
                  <div class="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-amber-400 to-orange-500 text-white font-extrabold text-base flex items-center justify-center shrink-0 shadow-sm">
                    <img 
                      v-if="selectedAbandonedCart.buyerProfilePhotoUrl" 
                      :src="selectedAbandonedCart.buyerProfilePhotoUrl" 
                      class="w-full h-full object-cover" 
                      alt="Avatar" 
                    />
                    <span v-else>{{ (selectedAbandonedCart.buyerFullName || selectedAbandonedCart.buyerUsername || 'U').charAt(0).toUpperCase() }}</span>
                  </div>
                  <div class="space-y-1 min-w-0">
                    <p class="text-sm font-extrabold text-gray-900 truncate">
                      {{ selectedAbandonedCart.buyerFullName || selectedAbandonedCart.buyerUsername }}
                    </p>
                    <p class="text-gray-500 font-medium">@{{ selectedAbandonedCart.buyerUsername }}</p>
                    <p class="text-gray-600">
                      <a :href="'mailto:' + selectedAbandonedCart.buyerEmail" class="hover:text-purple-600 underline">
                        {{ selectedAbandonedCart.buyerEmail }}
                      </a>
                    </p>
                    <div class="pt-1 flex items-center gap-2">
                      <span v-if="selectedAbandonedCart.buyerPhone" class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                        📱 {{ selectedAbandonedCart.buyerPhone }}
                      </span>
                      <span v-else class="text-gray-400 italic">Sin celular registrado</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Financial Summary Card -->
              <div class="p-4 rounded-2xl bg-gradient-to-br from-purple-50/50 to-indigo-50/40 border border-purple-100 space-y-3">
                <div class="flex items-center justify-between pb-2 border-b border-purple-100 text-purple-900 font-bold">
                  <span class="flex items-center gap-1.5">
                    <Icon name="lucide:badge-dollar-sign" class="w-4 h-4 text-purple-600" />
                    <span>Resumen de la Orden</span>
                  </span>
                  <span class="text-sm font-black text-purple-900">
                    ${{ formatCurrency(selectedAbandonedCart.totalAmount) }} COP
                  </span>
                </div>
                <div class="space-y-1.5 text-gray-600">
                  <div class="flex justify-between">
                    <span>Cantidad de fotos:</span>
                    <span class="font-bold text-gray-800">{{ selectedAbandonedCart.itemCount }} item{{ selectedAbandonedCart.itemCount === 1 ? '' : 's' }}</span>
                  </div>
                  <div v-if="selectedAbandonedCart.originalAmount && Number(selectedAbandonedCart.originalAmount) > Number(selectedAbandonedCart.totalAmount)" class="flex justify-between">
                    <span>Precio original:</span>
                    <span class="text-gray-400 line-through">${{ formatCurrency(selectedAbandonedCart.originalAmount) }}</span>
                  </div>
                  <div v-if="selectedAbandonedCart.discountAmount && Number(selectedAbandonedCart.discountAmount) > 0" class="flex justify-between text-pink-600 font-bold">
                    <span>Descuento aplicado:</span>
                    <span>-${{ formatCurrency(selectedAbandonedCart.discountAmount) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Última actividad:</span>
                    <span class="font-bold text-gray-800">{{ formatDate(selectedAbandonedCart.updatedAt || selectedAbandonedCart.createdAt) }}</span>
                  </div>
                  <div v-if="selectedAbandonedCart.externalReference" class="flex justify-between text-[11px] text-gray-500 font-mono">
                    <span>Referencia:</span>
                    <span class="truncate max-w-[200px]">{{ selectedAbandonedCart.externalReference }}</span>
                  </div>
                </div>
              </div>

            </div>

            <!-- Mercado Pago payment attempts (full detail) -->
            <div v-if="selectedAbandonedCart.externalReference && selectedAbandonedCart.sourceType !== 'IN_CART'" class="space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                  <Icon name="lucide:credit-card" class="w-4 h-4 text-sky-500" />
                  <span>Intentos de pago en Mercado Pago</span>
                </h4>
                <button
                  @click="loadMpAttempts(selectedAbandonedCart.externalReference, true)"
                  :disabled="mpAttemptsByRef[selectedAbandonedCart.externalReference]?.loading"
                  class="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline disabled:opacity-50"
                >
                  <Icon name="lucide:refresh-cw" class="w-3 h-3" :class="mpAttemptsByRef[selectedAbandonedCart.externalReference]?.loading ? 'animate-spin' : ''" />
                  Actualizar
                </button>
              </div>

              <p v-if="mpAttemptsByRef[selectedAbandonedCart.externalReference]?.loading" class="text-xs text-gray-400">Consultando Mercado Pago...</p>
              <p v-else-if="mpAttemptsByRef[selectedAbandonedCart.externalReference]?.error" class="text-xs text-red-600">
                {{ mpAttemptsByRef[selectedAbandonedCart.externalReference].error }}
              </p>
              <template v-else-if="mpAttemptsByRef[selectedAbandonedCart.externalReference]?.data">
                <div
                  class="rounded-xl border p-3 text-xs font-semibold"
                  :class="mpAttemptsByRef[selectedAbandonedCart.externalReference].data.paidButNotDelivered
                    ? 'bg-red-100 border-red-300 text-red-800'
                    : (mpAttemptsByRef[selectedAbandonedCart.externalReference].data.hasApproved ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800')"
                >
                  {{ mpAttemptsByRef[selectedAbandonedCart.externalReference].data.summary }}
                  <span class="block mt-1 font-normal text-[11px] opacity-80">
                    Estado en Moments: <b>{{ mpAttemptsByRef[selectedAbandonedCart.externalReference].data.orderStatus || '—' }}</b> ·
                    {{ mpAttemptsByRef[selectedAbandonedCart.externalReference].data.attemptCount }} intento(s) en Mercado Pago
                  </span>
                </div>

                <div
                  v-for="att in mpAttemptsByRef[selectedAbandonedCart.externalReference].data.attempts"
                  :key="att.paymentId"
                  class="rounded-xl border border-gray-200 bg-white p-3 text-xs space-y-2"
                >
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <span
                        class="px-2 py-0.5 rounded-full font-extrabold text-[10px] uppercase border"
                        :class="att.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : (att.status === 'pending' || att.status === 'in_process' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200')"
                      >{{ att.status }}</span>
                      <span class="font-mono text-gray-700">{{ att.statusDetail }}</span>
                    </div>
                    <span class="font-black text-gray-900">${{ formatCurrency(att.amount) }} {{ att.currency }}</span>
                  </div>
                  <p class="text-gray-700 leading-snug">{{ att.explanation }}</p>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-gray-500">
                    <div><span class="text-gray-400">Medio de pago:</span> <b class="text-gray-700">{{ att.paymentMethodLabel }}</b></div>
                    <div><span class="text-gray-400">ID pago MP:</span> <span class="font-mono text-gray-700 select-all">{{ att.paymentId }}</span></div>
                    <div><span class="text-gray-400">Fecha intento:</span> {{ att.dateCreated ? formatDate(att.dateCreated) : '—' }}</div>
                    <div><span class="text-gray-400">Última actualización:</span> {{ att.dateLastUpdated ? formatDate(att.dateLastUpdated) : '—' }}</div>
                    <div v-if="att.dateApproved"><span class="text-gray-400">Aprobado:</span> {{ formatDate(att.dateApproved) }}</div>
                    <div v-if="att.bank"><span class="text-gray-400">Banco (PSE):</span> {{ att.bank }}</div>
                    <div v-if="att.cardLastFour"><span class="text-gray-400">Tarjeta:</span> •••• {{ att.cardLastFour }}</div>
                    <div v-if="att.installments && att.installments > 1"><span class="text-gray-400">Cuotas:</span> {{ att.installments }}</div>
                    <div v-if="att.payerEmail"><span class="text-gray-400">Email pagador:</span> {{ att.payerEmail }}</div>
                    <div v-if="att.payerDocNumber"><span class="text-gray-400">Documento:</span> {{ att.payerDocType }} {{ att.payerDocNumber }}</div>
                    <div><span class="text-gray-400">Cuenta MP:</span> {{ att.account === 'PLATAFORMA' ? 'Moments (plataforma)' : 'Fotógrafo (split)' }}</div>
                    <div v-if="att.liveMode === false"><span class="text-orange-600 font-bold">Pago de PRUEBA (sandbox)</span></div>
                  </div>
                </div>
              </template>
            </div>

            <!-- Photos & Packages Gallery -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                  <Icon name="lucide:images" class="w-4 h-4 text-amber-500" />
                  <span>Fotos y Paquetes en el Carrito ({{ selectedAbandonedCart.items?.length || 0 }})</span>
                </h4>
                <span class="text-xs text-gray-400">Inspección de miniaturas en baja/media resolución</span>
              </div>

              <!-- Gallery Grid -->
              <div v-if="selectedAbandonedCart.items && selectedAbandonedCart.items.length > 0" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                <div 
                  v-for="(item, idx) in selectedAbandonedCart.items" 
                  :key="idx"
                  class="rounded-2xl border border-gray-200 overflow-hidden bg-gray-50 shadow-xs flex flex-col group hover:shadow-md transition-all"
                >
                  <div class="aspect-square bg-gray-200 relative overflow-hidden">
                    <img 
                      v-if="item.thumbnailUrl" 
                      :src="item.thumbnailUrl" 
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      alt="Foto" 
                    />
                    <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
                      <Icon name="lucide:image" class="w-8 h-8" />
                    </div>
                    <span v-if="item.type === 'package'" class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-purple-600 text-white shadow-xs">
                      Paquete
                    </span>
                  </div>
                  <div class="p-3 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <p class="font-bold text-gray-900 truncate" :title="item.title">{{ item.title || 'Foto #' + (item.photoId || idx + 1) }}</p>
                      <p v-if="item.eventTitle" class="text-[10px] text-gray-500 truncate" :title="item.eventTitle">
                        📍 {{ item.eventTitle }}
                      </p>
                      <p v-if="item.photographerUsername" class="text-[10px] text-purple-600 font-semibold truncate">
                        📸 @{{ item.photographerUsername }}
                      </p>
                    </div>
                    <div class="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                      <span class="font-black text-gray-900">${{ formatCurrency(item.price) }}</span>
                      <a 
                        v-if="item.thumbnailUrl" 
                        :href="item.thumbnailUrl" 
                        target="_blank" 
                        class="text-gray-400 hover:text-purple-600 transition-colors"
                        title="Ver imagen en pestaña nueva"
                      >
                        <Icon name="lucide:external-link" class="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Fallback Empty Items -->
              <div v-else class="p-8 text-center text-gray-400 bg-gray-50 rounded-2xl border border-gray-200">
                <Icon name="lucide:image-off" class="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p class="font-bold text-gray-600">No hay fotos directas registradas en los items de este carrito.</p>
              </div>

            </div>

          </div>

          <!-- Modal Footer -->
          <div class="p-4 border-t border-[#dbdbdb] bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div class="flex items-center gap-2 w-full sm:w-auto">
              <!-- WhatsApp Contact Button -->
              <a 
                v-if="selectedAbandonedCart.buyerPhone"
                :href="buildWhatsAppLink(selectedAbandonedCart)"
                target="_blank"
                rel="noopener noreferrer"
                class="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                <Icon name="lucide:message-circle" class="w-4 h-4" />
                <span>Contactar por WhatsApp</span>
              </a>

              <!-- Open Reminder Modal -->
              <button 
                @click="showAbandonedDetailModal = false; openAbandonedReminderModal(selectedAbandonedCart)"
                class="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                <Icon name="lucide:mail" class="w-4 h-4" />
                <span>Enviar Recordatorio</span>
              </button>
            </div>

            <button 
              @click="showAbandonedDetailModal = false"
              class="w-full sm:w-auto px-6 py-2.5 bg-gray-800 hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95"
            >
              Cerrar Detalle
            </button>
          </div>

        </div>
      </div>

      <!-- MODAL DE ENVÍO DE RECORDATORIO POR CORREO -->
      <div v-if="showAbandonedReminderModal && selectedAbandonedCart" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div class="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-scale-up border border-gray-100">
          
          <div class="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-white">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md">
                <Icon name="lucide:mail-plus" class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-extrabold text-gray-900 tracking-tight">Enviar Recordatorio de Carrito</h3>
                <p class="text-xs text-gray-500">Notificación automática al correo del comprador</p>
              </div>
            </div>
            <button @click="showAbandonedReminderModal = false" class="p-2 text-gray-400 hover:text-gray-600 rounded-xl">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <div class="p-6 space-y-4 text-xs">
            <!-- Recipient Box -->
            <div class="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-1">
              <p class="text-gray-500 font-medium">Destinatario:</p>
              <p class="font-extrabold text-purple-900 text-sm">
                {{ selectedAbandonedCart.buyerFullName || selectedAbandonedCart.buyerUsername }}
                <span class="text-gray-400 font-normal">({{ selectedAbandonedCart.buyerEmail }})</span>
              </p>
              <p class="text-[11px] text-purple-700">
                Fotos pendientes: <span class="font-bold">{{ selectedAbandonedCart.itemCount }}</span> • Total: <span class="font-bold">${{ formatCurrency(selectedAbandonedCart.totalAmount) }} COP</span>
              </p>
            </div>

            <!-- Custom Message Input -->
            <div class="space-y-1.5">
              <label class="block font-bold text-gray-700">
                Mensaje personalizado adicional (opcional):
              </label>
              <textarea 
                v-model="reminderCustomMessage"
                rows="3"
                placeholder="Ejemplo: ¡Hola! Te dejamos este cupón especial 'MOMENTS10' con un 10% de descuento adicional para que completes tu compra hoy..."
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl p-3 text-xs outline-none focus:border-purple-500 focus:bg-white transition-all resize-none"
              ></textarea>
              <p class="text-[10px] text-gray-400">Este mensaje aparecerá resaltado dentro del correo electrónico de recuperación.</p>
            </div>

            <!-- Success Alert -->
            <div v-if="sendingReminderSuccess" class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <Icon name="lucide:check-circle" class="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{{ sendingReminderSuccess }}</span>
            </div>

            <!-- Error Alert -->
            <div v-if="sendingReminderError" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2">
              <Icon name="lucide:alert-circle" class="w-4 h-4 text-red-600 shrink-0" />
              <span>{{ sendingReminderError }}</span>
            </div>
          </div>

          <div class="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2">
            <button 
              @click="showAbandonedReminderModal = false"
              class="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs font-bold transition-all"
            >
              Cancelar
            </button>
            <button 
              @click="sendReminderFromModal"
              :disabled="sendingReminderCartId === selectedAbandonedCart.id"
              class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              <Icon name="lucide:send" :class="['w-4 h-4', sendingReminderCartId === selectedAbandonedCart.id ? 'animate-spin' : '']" />
              <span>{{ sendingReminderCartId === selectedAbandonedCart.id ? 'Enviando correo...' : 'Enviar Recordatorio Ahora' }}</span>
            </button>
          </div>

        </div>
      </div>

      <!-- MODAL DE ASIGNAR PLAN A FOTÓGRAFO (ADMIN) -->
      <div v-if="showAssignPlanModal && selectedUserForPlan" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white border border-[#dbdbdb] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl animate-scale-up">
          <!-- Header -->
          <div class="p-5 border-b border-[#dbdbdb] flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-white to-amber-50/70">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center font-bold shadow-xs">
                <Icon name="lucide:crown" class="w-5 h-5 fill-amber-500" />
              </div>
              <div>
                <h3 class="font-black text-gray-900 text-sm">Gestionar Plan PRO de Fotógrafo</h3>
                <p class="text-xs text-gray-500">Asigna o modifica membresías para @{{ selectedUserForPlan.username }}</p>
              </div>
            </div>
            <button @click="closeAssignPlanModal" class="text-gray-400 hover:text-gray-600 transition-colors p-1 cursor-pointer">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <form @submit.prevent="submitAssignPlan" class="p-6 space-y-5">
            <!-- Info actual del fotógrafo -->
            <div class="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
              <div>
                <span class="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">Plan Actual</span>
                <div class="flex items-center gap-2 mt-0.5">
                  <span 
                    class="font-black text-xs px-2 py-0.5 rounded-full"
                    :class="selectedUserForPlan.photographerPlan === 'PREMIUM' ? 'bg-amber-100 text-amber-900 border border-amber-300' : (selectedUserForPlan.photographerPlan === 'BASIC' ? 'bg-indigo-100 text-indigo-900 border border-indigo-300' : 'bg-gray-100 text-gray-700')"
                  >
                    {{ selectedUserForPlan.photographerPlan || 'FREE' }}
                  </span>
                  <span v-if="selectedUserForPlan.subscriptionEndDate" class="text-xs text-gray-500">
                    (Hasta: {{ formatDate(selectedUserForPlan.subscriptionEndDate) }})
                  </span>
                </div>
              </div>
              <div class="text-right">
                <span class="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">Email</span>
                <span class="text-xs font-semibold text-gray-700">{{ selectedUserForPlan.email }}</span>
              </div>
            </div>

            <!-- Selección de Plan -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Seleccionar Plan</label>
              <div class="grid grid-cols-1 gap-2.5">
                <!-- Premium -->
                <label 
                  class="flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all"
                  :class="assignPlanForm.plan === 'PREMIUM' ? 'border-amber-400 bg-amber-50/60 ring-2 ring-amber-400/20' : 'border-gray-200 hover:bg-gray-50'"
                >
                  <div class="flex items-center gap-3">
                    <input type="radio" v-model="assignPlanForm.plan" value="PREMIUM" class="text-amber-500 focus:ring-amber-400" />
                    <div>
                      <p class="font-extrabold text-xs text-gray-900 flex items-center gap-1.5">
                        <Icon name="lucide:crown" class="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        Plan Premium (Recomendado)
                      </p>
                      <p class="text-[11px] text-gray-500">Comisión 15%, eventos y fotos ilimitadas, álbumes VIP y logo propio</p>
                    </div>
                  </div>
                  <span class="text-[10px] font-black uppercase text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded">Mejor Opción</span>
                </label>

                <!-- Básico -->
                <label 
                  class="flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all"
                  :class="assignPlanForm.plan === 'BASIC' ? 'border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-400/20' : 'border-gray-200 hover:bg-gray-50'"
                >
                  <div class="flex items-center gap-3">
                    <input type="radio" v-model="assignPlanForm.plan" value="BASIC" class="text-indigo-600 focus:ring-indigo-500" />
                    <div>
                      <p class="font-extrabold text-xs text-gray-900 flex items-center gap-1.5">
                        <Icon name="lucide:zap" class="w-3.5 h-3.5 text-indigo-500" />
                        Plan Básico
                      </p>
                      <p class="text-[11px] text-gray-500">Comisión 20%, 8 eventos simultáneos, 2.500 fotos y 3 álbumes VIP</p>
                    </div>
                  </div>
                </label>

                <!-- Free / Revocar -->
                <label 
                  class="flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all"
                  :class="assignPlanForm.plan === 'FREE' ? 'border-gray-400 bg-gray-100 ring-2 ring-gray-300' : 'border-gray-200 hover:bg-gray-50'"
                >
                  <div class="flex items-center gap-3">
                    <input type="radio" v-model="assignPlanForm.plan" value="FREE" class="text-gray-600 focus:ring-gray-400" />
                    <div>
                      <p class="font-bold text-xs text-gray-800">Plan Free (Revocar Membresía de Pago)</p>
                      <p class="text-[11px] text-gray-500">Vuelve al tier gratuito (25% comisión, 5 eventos, 1.000 fotos)</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Duración en Meses (si no es FREE) -->
            <div v-if="assignPlanForm.plan !== 'FREE'" class="space-y-1.5">
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide">Duración del Beneficio</label>
              <select 
                v-model="assignPlanForm.months"
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl py-2.5 px-3.5 text-xs font-bold text-gray-800 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all cursor-pointer"
              >
                <option :value="1">1 Mes</option>
                <option :value="3">3 Meses (Cortesía / Bienvenida)</option>
                <option :value="6">6 Meses (Semestral)</option>
                <option :value="12">12 Meses (1 Año Completo)</option>
                <option :value="60">5 Años (Acceso Vitalicio / Partner VIP)</option>
              </select>

              <!-- Botones rápidos de meses -->
              <div class="flex items-center gap-2 pt-1 flex-wrap">
                <button 
                  type="button"
                  @click="assignPlanForm.months = 3"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer"
                  :class="assignPlanForm.months === 3 ? 'bg-amber-100 text-amber-900 border-amber-300' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'"
                >
                  3 Meses (Estándar)
                </button>
                <button 
                  type="button"
                  @click="assignPlanForm.months = 6"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer"
                  :class="assignPlanForm.months === 6 ? 'bg-amber-100 text-amber-900 border-amber-300' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'"
                >
                  6 Meses
                </button>
                <button 
                  type="button"
                  @click="assignPlanForm.months = 12"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer"
                  :class="assignPlanForm.months === 12 ? 'bg-amber-100 text-amber-900 border-amber-300' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'"
                >
                  1 Año
                </button>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center gap-3 pt-3 border-t border-[#dbdbdb]">
              <button 
                type="button" 
                @click="closeAssignPlanModal"
                class="flex-1 py-3 border border-[#dbdbdb] rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all cursor-pointer active:scale-95"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                :disabled="assigningPlan"
                class="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs py-3 rounded-xl transition-all active:scale-95 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Icon v-if="assigningPlan" name="lucide:loader-2" class="w-4 h-4 animate-spin text-slate-950" />
                <Icon v-else name="lucide:check-circle" class="w-4 h-4 text-slate-950" />
                <span>{{ assigningPlan ? 'Asignando Plan...' : 'Guardar y Asignar Plan' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- ═══════════════════════════════════════════════════════ -->
      <!-- MODAL: VIEW ADMIN BATCH CODES                          -->
      <!-- ═══════════════════════════════════════════════════════ -->
      <div v-if="showAdminBatchModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" @click.self="showAdminBatchModal = false">
        <div class="bg-white w-full max-w-3xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-up">
          <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
            <div>
              <h3 class="text-sm font-bold text-gray-900 flex items-center gap-2">
                <span>Códigos del Lote:</span>
                <span class="text-purple-600 font-mono text-xs bg-purple-50 px-2 py-0.5 rounded border border-purple-200">{{ selectedAdminBatchRef }}</span>
              </h3>
              <p class="text-xs text-gray-500 mt-0.5">Total: {{ selectedAdminBatchCodes.length }} códigos generados</p>
            </div>
            <div class="flex items-center gap-2">
              <button
                @click="copyAllAdminCodes"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition-all"
                title="Copiar todos los códigos"
              >
                <Icon name="lucide:copy" class="w-3.5 h-3.5" />
                Copiar Todos
              </button>
              <button
                @click="downloadBatchXml(selectedAdminBatchRef)"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-lg transition-all"
                title="Descargar XML"
              >
                <Icon name="lucide:file-code" class="w-3.5 h-3.5" />
                XML
              </button>
              <button
                @click="downloadBatchExcel(selectedAdminBatchRef)"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg transition-all"
                title="Descargar Excel"
              >
                <Icon name="lucide:file-spreadsheet" class="w-3.5 h-3.5" />
                Excel
              </button>
              <button @click="showAdminBatchModal = false" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg transition-colors ml-1">
                <Icon name="lucide:x" class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Filter tabs & Search input inside modal -->
          <div class="px-6 py-3 border-b border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white">
            <div class="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                @click="adminBatchStatusFilter = 'ALL'"
                :class="adminBatchStatusFilter === 'ALL' ? 'bg-white text-gray-900 shadow-xs font-bold' : 'text-gray-500 hover:text-gray-900 font-medium'"
                class="px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Todos</span>
                <span class="px-1.5 py-0.2 bg-gray-200 text-gray-700 text-[10px] rounded-full">{{ adminBatchStats.all }}</span>
              </button>
              <button
                @click="adminBatchStatusFilter = 'ACTIVE'"
                :class="adminBatchStatusFilter === 'ACTIVE' ? 'bg-white text-emerald-700 shadow-xs font-bold' : 'text-gray-500 hover:text-gray-900 font-medium'"
                class="px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Disponibles</span>
                <span class="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 text-[10px] rounded-full">{{ adminBatchStats.active }}</span>
              </button>
              <button
                @click="adminBatchStatusFilter = 'USED'"
                :class="adminBatchStatusFilter === 'USED' ? 'bg-white text-gray-800 shadow-xs font-bold' : 'text-gray-500 hover:text-gray-900 font-medium'"
                class="px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span class="w-2 h-2 rounded-full bg-gray-400"></span>
                <span>Usados</span>
                <span class="px-1.5 py-0.2 bg-gray-200 text-gray-700 text-[10px] rounded-full">{{ adminBatchStats.used }}</span>
              </button>
            </div>

            <div class="relative flex-1 max-w-xs">
              <Icon name="lucide:search" class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="adminBatchFilter"
                type="text"
                placeholder="Buscar por código o usuario..."
                class="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-xl pl-9 pr-4 py-1.5 text-xs font-medium outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-6">
            <div v-if="loadingAdminBatchCodes" class="flex justify-center py-12">
              <div class="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div v-else-if="filteredAdminBatchCodes.length === 0" class="text-center py-10 text-gray-400 text-xs">
              No se encontraron códigos con los filtros seleccionados.
            </div>
            <div v-else class="grid gap-3 grid-cols-1 sm:grid-cols-2">
              <div
                v-for="card in filteredAdminBatchCodes"
                :key="card.id"
                class="border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors"
                :class="card.active ? 'border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50/40' : 'border-gray-200 bg-gray-50/80 hover:bg-gray-100/60 opacity-90'"
              >
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2">
                    <span class="font-mono font-bold text-gray-900 text-base tracking-wider">{{ card.code }}</span>
                    <button
                      @click="copyCode(card.code)"
                      class="text-gray-400 hover:text-purple-600 p-1"
                      title="Copiar código"
                    >
                      <Icon name="lucide:copy" class="w-3.5 h-3.5" />
                    </button>
                    <span
                      class="px-2 py-0.5 text-[10px] font-black rounded-full uppercase tracking-wider"
                      :class="card.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'"
                    >
                      {{ card.active ? 'Disponible' : 'Usado' }}
                    </span>
                  </div>

                  <!-- Details -->
                  <div class="mt-1 space-y-0.5">
                    <p class="text-xs font-semibold" :class="card.active ? 'text-emerald-700' : 'text-gray-500'">
                      <span v-if="card.cardType === 'BALANCE' || Number(card.amount) > 0">
                        <template v-if="card.active">
                          ${{ Number(card.amount || 0).toLocaleString('es-CO') }} COP disponible
                          <span v-if="card.initialAmount && Number(card.initialAmount) > Number(card.amount)" class="text-amber-600 text-[11px] font-normal">
                            (Inicial: ${{ Number(card.initialAmount).toLocaleString('es-CO') }})
                          </span>
                        </template>
                        <template v-else>
                          ${{ Number(card.initialAmount || card.amount || 0).toLocaleString('es-CO') }} COP canjeados
                        </template>
                      </span>
                      <span v-else>
                        {{ card.active ? ((card.photosRemaining ?? card.photoCount ?? 1) === 1 ? '1 foto disponible' : `${card.photosRemaining ?? card.photoCount ?? 1} fotos disp.`) : 'Fotos agotadas / canjeadas' }}
                      </span>
                    </p>

                    <!-- Claimed by info if used -->
                    <div v-if="card.claimedBy || !card.active" class="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                      <span v-if="card.claimedBy" class="flex items-center gap-1 font-medium text-gray-700">
                        <Icon name="lucide:user-check" class="w-3.5 h-3.5 text-indigo-500" />
                        Usado por: <strong class="text-gray-900">@{{ card.claimedBy.username }}</strong>
                      </span>
                      <span v-if="card.claimedAt" class="flex items-center gap-1 text-gray-400">
                        <Icon name="lucide:clock" class="w-3 h-3" />
                        {{ formatDate(card.claimedAt) }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="flex gap-1.5 items-center shrink-0 self-end sm:self-center">
                  <button
                    @click="copyCardLink(card.code)"
                    class="p-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors shadow-xs"
                    title="Copiar enlace de regalo"
                  >
                    <Icon name="lucide:link" class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="shareAdminOnWhatsApp(card)"
                    class="p-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors shadow-xs"
                    title="Compartir por WhatsApp"
                  >
                    <Icon name="lucide:share-2" class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
        </div>
      </Teleport>
    </ClientOnly>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useRouter, useRoute } from '#app'
import { formatColombiaDateTime, formatTimeAgo } from '~/utils/date'

// Page Meta & Configuration
definePageMeta({
  layout: 'default'
})

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const { $api } = useNuxtApp()

// Component States
const users = ref([])
const platformEarnings = ref({})
const auditLogs = ref([])
const searchQuery = ref('')
const roleFilter = ref('ALL')
const adminTab = ref('users')
const earningsDateFilter = ref('')

// Analytics States & Date Filtering
const analyticsData = ref(null)
const loadingAnalytics = ref(false)
const analyticsPreset = ref('all')
const analyticsSelectedMonth = ref('')
const analyticsStartDate = ref('')
const analyticsEndDate = ref('')

const availableMonths = computed(() => {
  const list = []
  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const key = `${y}-${m}`
    const label = `${monthNames[d.getMonth()]} ${y}`
    list.push({ key, label })
  }
  return list
})

function formatAnalyticsDateDisplay(isoStr) {
  if (!isoStr) return ''
  const parts = isoStr.split('-')
  if (parts.length !== 3) return isoStr
  const [y, m, d] = parts
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const mIdx = parseInt(m, 10) - 1
  return `${d} ${months[mIdx] || m} ${y}`
}

const analyticsFilterTitle = computed(() => {
  if (analyticsPreset.value === 'all' || (!analyticsStartDate.value && !analyticsEndDate.value)) {
    return 'Histórico Total'
  }
  if (analyticsPreset.value === 'today') {
    return `Hoy (${formatAnalyticsDateDisplay(analyticsStartDate.value)})`
  }
  if (analyticsPreset.value === 'last7') {
    return `Últimos 7 días (${formatAnalyticsDateDisplay(analyticsStartDate.value)} al ${formatAnalyticsDateDisplay(analyticsEndDate.value)})`
  }
  if (analyticsPreset.value === 'last30') {
    return `Últimos 30 días (${formatAnalyticsDateDisplay(analyticsStartDate.value)} al ${formatAnalyticsDateDisplay(analyticsEndDate.value)})`
  }
  if (analyticsPreset.value === 'thisMonth') {
    return `Este Mes (${formatAnalyticsDateDisplay(analyticsStartDate.value)} al ${formatAnalyticsDateDisplay(analyticsEndDate.value)})`
  }
  if (analyticsPreset.value === 'lastMonth') {
    return `Mes Anterior (${formatAnalyticsDateDisplay(analyticsStartDate.value)} al ${formatAnalyticsDateDisplay(analyticsEndDate.value)})`
  }
  if (analyticsPreset.value === 'thisYear') {
    return `Año en Curso (${formatAnalyticsDateDisplay(analyticsStartDate.value)} al ${formatAnalyticsDateDisplay(analyticsEndDate.value)})`
  }
  if (analyticsPreset.value === 'month' && analyticsSelectedMonth.value) {
    const item = availableMonths.value.find(m => m.key === analyticsSelectedMonth.value)
    return item ? item.label : `Mes ${analyticsSelectedMonth.value}`
  }
  return `${formatAnalyticsDateDisplay(analyticsStartDate.value)} al ${formatAnalyticsDateDisplay(analyticsEndDate.value)}`
})

function setAnalyticsPreset(preset) {
  analyticsPreset.value = preset
  const now = new Date()
  const toIso = (d) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
  const todayStr = toIso(now)

  if (preset === 'all') {
    analyticsStartDate.value = ''
    analyticsEndDate.value = ''
    analyticsSelectedMonth.value = ''
  } else if (preset === 'today') {
    analyticsStartDate.value = todayStr
    analyticsEndDate.value = todayStr
    analyticsSelectedMonth.value = ''
  } else if (preset === 'last7') {
    const d7 = new Date()
    d7.setDate(now.getDate() - 6)
    analyticsStartDate.value = toIso(d7)
    analyticsEndDate.value = todayStr
    analyticsSelectedMonth.value = ''
  } else if (preset === 'last30') {
    const d30 = new Date()
    d30.setDate(now.getDate() - 29)
    analyticsStartDate.value = toIso(d30)
    analyticsEndDate.value = todayStr
    analyticsSelectedMonth.value = ''
  } else if (preset === 'thisMonth') {
    const yStr = String(now.getFullYear())
    const mStr = String(now.getMonth() + 1).padStart(2, '0')
    analyticsStartDate.value = `${yStr}-${mStr}-01`
    analyticsEndDate.value = todayStr
    analyticsSelectedMonth.value = `${yStr}-${mStr}`
  } else if (preset === 'lastMonth') {
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const yStr = String(lastMonthDate.getFullYear())
    const mStr = String(lastMonthDate.getMonth() + 1).padStart(2, '0')
    const lastDay = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth() + 1, 0).getDate()
    analyticsStartDate.value = `${yStr}-${mStr}-01`
    analyticsEndDate.value = `${yStr}-${mStr}-${String(lastDay).padStart(2, '0')}`
    analyticsSelectedMonth.value = `${yStr}-${mStr}`
  } else if (preset === 'thisYear') {
    analyticsStartDate.value = `${now.getFullYear()}-01-01`
    analyticsEndDate.value = todayStr
    analyticsSelectedMonth.value = ''
  }
  loadAnalytics()
}

function setAnalyticsMonth(monthKey) {
  if (!monthKey) {
    setAnalyticsPreset('all')
    return
  }
  const [yStr, mStr] = monthKey.split('-')
  const y = parseInt(yStr, 10)
  const m = parseInt(mStr, 10)
  const startDay = `${yStr}-${mStr.padStart(2, '0')}-01`
  const lastDayNum = new Date(y, m, 0).getDate()
  const endDay = `${yStr}-${mStr.padStart(2, '0')}-${String(lastDayNum).padStart(2, '0')}`

  analyticsPreset.value = 'month'
  analyticsSelectedMonth.value = monthKey
  analyticsStartDate.value = startDay
  analyticsEndDate.value = endDay
  loadAnalytics()
}

function applyCustomAnalyticsDates() {
  if (!analyticsStartDate.value || !analyticsEndDate.value) return
  if (analyticsStartDate.value > analyticsEndDate.value) {
    const tmp = analyticsStartDate.value
    analyticsStartDate.value = analyticsEndDate.value
    analyticsEndDate.value = tmp
  }
  analyticsPreset.value = 'custom'
  analyticsSelectedMonth.value = ''
  loadAnalytics()
}

function clearAnalyticsFilter() {
  analyticsPreset.value = 'all'
  analyticsStartDate.value = ''
  analyticsEndDate.value = ''
  analyticsSelectedMonth.value = ''
  loadAnalytics()
}

async function loadAnalytics() {
  loadingAnalytics.value = true
  try {
    let url = '/admin/analytics/overview'
    const params = []
    if (analyticsStartDate.value) params.push(`startDate=${analyticsStartDate.value}`)
    if (analyticsEndDate.value) params.push(`endDate=${analyticsEndDate.value}`)
    if (params.length > 0) url += `?${params.join('&')}`

    const res = await $api(url)
    analyticsData.value = res
  } catch (e) {
    console.error('Error loading analytics:', e)
  } finally {
    loadingAnalytics.value = false
  }
}

// Traceability Component States
const purchases = ref([])
const loadingPurchases = ref(false)
const purchasesSearch = ref('')
const purchasesTypeFilter = ref('ALL')
const purchasesStatusFilter = ref('ALL')
const purchasesStartDate = ref('')
const purchasesEndDate = ref('')
const showPurchaseModal = ref(false)
const selectedPurchaseDetail = ref(null)
const syncingMercadoPago = ref(false)
const verifyingPurchaseId = ref(null)

// Abandoned Carts Component States
const abandonedCarts = ref([])
const loadingAbandonedCarts = ref(false)
const abandonedCartsSearch = ref('')
const abandonedCartsTypeFilter = ref('ALL')
const abandonedCartsContactFilter = ref('ALL')
const abandonedCartsSort = ref('RECENT')
const abandonedCartsPage = ref(1)
const abandonedCartsPageSize = ref(15)
const showAbandonedDetailModal = ref(false)
const selectedAbandonedCart = ref(null)
const showAbandonedReminderModal = ref(false)
const reminderCustomMessage = ref('')
const sendingReminderCartId = ref(null)
const sendingReminderSuccess = ref('')
const sendingReminderError = ref('')

const filteredAbandonedCarts = computed(() => {
  let list = [...abandonedCarts.value]

  // Filter by Type
  if (abandonedCartsTypeFilter.value !== 'ALL') {
    list = list.filter(c => c.sourceType === abandonedCartsTypeFilter.value)
  }

  // Filter by Contact
  if (abandonedCartsContactFilter.value === 'WITH_PHONE') {
    list = list.filter(c => c.buyerPhone && String(c.buyerPhone).trim().length > 0)
  } else if (abandonedCartsContactFilter.value === 'NO_PHONE') {
    list = list.filter(c => !c.buyerPhone || String(c.buyerPhone).trim().length === 0)
  }

  // Filter by Search Query
  if (abandonedCartsSearch.value && abandonedCartsSearch.value.trim()) {
    const q = abandonedCartsSearch.value.toLowerCase().trim()
    list = list.filter(c => {
      const buyerName = (c.buyerFullName || '').toLowerCase()
      const username = (c.buyerUsername || '').toLowerCase()
      const email = (c.buyerEmail || '').toLowerCase()
      const phone = (c.buyerPhone || '').toLowerCase()
      const ref = (c.externalReference || '').toLowerCase()
      const events = (c.eventTitles || []).join(' ').toLowerCase()
      const photogs = (c.photographerUsernames || []).join(' ').toLowerCase()
      return buyerName.includes(q) || username.includes(q) || email.includes(q) || phone.includes(q) || ref.includes(q) || events.includes(q) || photogs.includes(q)
    })
  }

  // Sorting
  if (abandonedCartsSort.value === 'AMOUNT_DESC') {
    list.sort((a, b) => Number(b.totalAmount || 0) - Number(a.totalAmount || 0))
  } else if (abandonedCartsSort.value === 'ITEMS_DESC') {
    list.sort((a, b) => Number(b.itemCount || 0) - Number(a.itemCount || 0))
  } else {
    // RECENT
    list.sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime()
      const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime()
      return dateB - dateA
    })
  }

  return list
})

const totalAbandonedVolume = computed(() => {
  return filteredAbandonedCarts.value.reduce((sum, c) => sum + Number(c.totalAmount || 0), 0)
})

const withPhoneCount = computed(() => {
  return filteredAbandonedCarts.value.filter(c => c.buyerPhone && String(c.buyerPhone).trim().length > 0).length
})

const averageAbandonedTicket = computed(() => {
  if (filteredAbandonedCarts.value.length === 0) return 0
  return Math.round(totalAbandonedVolume.value / filteredAbandonedCarts.value.length)
})

const totalAbandonedPages = computed(() => {
  return Math.ceil(filteredAbandonedCarts.value.length / abandonedCartsPageSize.value) || 1
})

const paginatedAbandonedCarts = computed(() => {
  const start = (abandonedCartsPage.value - 1) * abandonedCartsPageSize.value
  return filteredAbandonedCarts.value.slice(start, start + abandonedCartsPageSize.value)
})

async function loadAbandonedCarts() {
  loadingAbandonedCarts.value = true
  try {
    const data = await $api('/admin/abandoned-carts')
    abandonedCarts.value = Array.isArray(data) ? data : []
    abandonedCartsPage.value = 1
    prefetchFailedMpReasons()
  } catch (err) {
    console.error('Error loading abandoned carts:', err)
  } finally {
    loadingAbandonedCarts.value = false
  }
}

// Mercado Pago attempts per external reference: { loading, data, error }
const mpAttemptsByRef = ref({})

async function loadMpAttempts(reference, force = false) {
  if (!reference) return
  const current = mpAttemptsByRef.value[reference]
  if (current?.loading || (current?.data && !force)) return
  mpAttemptsByRef.value = { ...mpAttemptsByRef.value, [reference]: { loading: true } }
  try {
    const data = await $api('/admin/mercadopago/attempts', { params: { reference } })
    mpAttemptsByRef.value = { ...mpAttemptsByRef.value, [reference]: { loading: false, data } }
  } catch (err) {
    console.error('Error loading Mercado Pago attempts:', err)
    mpAttemptsByRef.value = { ...mpAttemptsByRef.value, [reference]: { loading: false, error: 'No se pudo consultar Mercado Pago. Intenta de nuevo.' } }
  }
}

// Auto-load the Mercado Pago reason for failed checkouts (a few at a time)
async function prefetchFailedMpReasons() {
  const refs = abandonedCarts.value
    .filter(c => c.sourceType === 'CHECKOUT_FAILED' && c.externalReference)
    .slice(0, 40)
    .map(c => c.externalReference)
  const queue = [...refs]
  const worker = async () => { while (queue.length) await loadMpAttempts(queue.shift()) }
  await Promise.all([worker(), worker(), worker(), worker()])
}

function openAbandonedDetailModal(cart) {
  selectedAbandonedCart.value = cart
  showAbandonedDetailModal.value = true
  if (cart?.externalReference && cart.sourceType !== 'IN_CART') loadMpAttempts(cart.externalReference)
}

function openAbandonedReminderModal(cart) {
  selectedAbandonedCart.value = cart
  reminderCustomMessage.value = ''
  sendingReminderSuccess.value = ''
  sendingReminderError.value = ''
  showAbandonedReminderModal.value = true
}

async function sendReminderFromModal() {
  if (!selectedAbandonedCart.value) return
  sendingReminderCartId.value = selectedAbandonedCart.value.id
  sendingReminderSuccess.value = ''
  sendingReminderError.value = ''
  try {
    const res = await $api('/admin/abandoned-carts/send-reminder', {
      method: 'POST',
      body: {
        cartId: selectedAbandonedCart.value.id,
        customMessage: reminderCustomMessage.value || ''
      }
    })
    sendingReminderSuccess.value = res.message || 'Recordatorio enviado exitosamente'
    selectedAbandonedCart.value.lastReminderSentAt = new Date().toISOString()
    selectedAbandonedCart.value.reminderCount = (selectedAbandonedCart.value.reminderCount || 0) + 1
    setTimeout(() => {
      showAbandonedReminderModal.value = false
      sendingReminderSuccess.value = ''
    }, 1800)
  } catch (err) {
    sendingReminderError.value = err.response?._data?.error || err.message || 'Error al enviar recordatorio'
  } finally {
    sendingReminderCartId.value = null
  }
}

function buildWhatsAppLink(cart) {
  if (!cart.buyerPhone) return '#'
  const cleanPhone = String(cart.buyerPhone).replace(/[^0-9]/g, '')
  if (!cleanPhone) return '#'
  
  let phoneWithCountry = cleanPhone
  if (phoneWithCountry.length === 10 && phoneWithCountry.startsWith('3')) {
    phoneWithCountry = '57' + phoneWithCountry
  }

  const name = cart.buyerFullName || cart.buyerUsername || 'amigo/a'
  const count = cart.itemCount || 1
  const eventName = cart.eventTitles && cart.eventTitles.length > 0 ? cart.eventTitles[0] : 'tu evento'

  const message = `Hola ${name} 👋 Te escribimos desde Moments Gallery (moments-gallery.com). Notamos que dejaste ${count} foto${count > 1 ? 's' : ''} en tu carrito del evento "${eventName}". ¿Tuviste algún problema con el pago o te gustaría un beneficio para completar tu compra? ¡Estamos atentos para ayudarte!`

  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`
}

function copyAllAbandonedEmails() {
  const emails = Array.from(new Set(filteredAbandonedCarts.value.map(c => c.buyerEmail).filter(Boolean)))
  if (emails.length === 0) {
    alert('No hay correos en la lista actual.')
    return
  }
  navigator.clipboard.writeText(emails.join(', '))
  alert(`Se copiaron ${emails.length} correos al portapapeles.`)
}

function exportAbandonedCartsCSV() {
  if (filteredAbandonedCarts.value.length === 0) {
    alert('No hay registros para exportar.')
    return
  }
  const headers = ['ID', 'Cliente', 'Usuario', 'Email', 'Telefono', 'Fotos', 'Monto COP', 'Origen', 'Estado', 'Eventos', 'Fotografos', 'Fecha']
  const rows = filteredAbandonedCarts.value.map(c => [
    `"${c.id || ''}"`,
    `"${c.buyerFullName || ''}"`,
    `"${c.buyerUsername || ''}"`,
    `"${c.buyerEmail || ''}"`,
    `"${c.buyerPhone || ''}"`,
    c.itemCount || 0,
    c.totalAmount || 0,
    `"${c.sourceTypeLabel || ''}"`,
    `"${c.status || ''}"`,
    `"${(c.eventTitles || []).join('; ')}"`,
    `"${(c.photographerUsernames || []).join('; ')}"`,
    `"${formatDate(c.updatedAt || c.createdAt)}"`
  ])
  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `carritos_abandonados_moments_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// Content Reports States
const reports = ref([])
const loadingReports = ref(false)
const reportsFilter = ref('ALL')
const reportsSearch = ref('')
const pendingReportsCount = ref(0)
const showReportDetailModal = ref(false)
const activeReport = ref(null)
const activeReportAdminNotes = ref('')

// PQR States
const pqrList = ref([])
const loadingPqrs = ref(false)
const pendingPqrsCount = computed(() => pqrList.value.filter(p => p.status === 'RADICADO' || p.status === 'EN_REVISION').length)

// Modal States
const showModal = ref(false)
const selectedUser = ref(null)
const submitting = ref(false)
const adjustmentForm = ref({
  amount: null,
  reason: ''
})

const globalFeeValue = ref(15)
const savingGlobalFee = ref(false)
const showFeeModal = ref(false)
const savingFee = ref(false)
const customFeeForm = ref({
  fee: null
})

// Edit User Modal States (Super Admin)
const showEditUserModal = ref(false)
const selectedEditUser = ref(null)
const savingUser = ref(false)
const editUserError = ref('')
const editUserSuccess = ref('')
const showNewPassword = ref(false)
const editUserForm = ref({
  username: '',
  email: '',
  firstName: '',
  lastName: '',
  phone: '',
  country: 'CO',
  role: 'CUSTOMER',
  customPlatformFeePercentage: null,
  newPassword: ''
})

const countryList = [
  { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'MX', name: 'México', flag: '🇲🇽' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱' },
  { code: 'PE', name: 'Perú', flag: '🇵🇪' },
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨' },
  { code: 'ES', name: 'España', flag: '🇪🇸' },
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸' },
  { code: 'BR', name: 'Brasil', flag: '🇧🇷' },
  { code: 'UY', name: 'Uruguay', flag: '🇺🇾' },
  { code: 'BO', name: 'Bolivia', flag: '🇧🇴' },
  { code: 'PY', name: 'Paraguay', flag: '🇵🇾' },
  { code: 'PA', name: 'Panamá', flag: '🇵🇦' },
  { code: 'CR', name: 'Costa Rica', flag: '🇨🇷' },
  { code: 'DO', name: 'Rep. Dominicana', flag: '🇩🇴' },
  { code: 'GT', name: 'Guatemala', flag: '🇬🇹' }
]

function getCountryFlag(code) {
  if (!code) return '🇨🇴 CO'
  const c = countryList.find(x => x.code === code.toUpperCase())
  return c ? `${c.flag} ${c.code}` : code
}

// Authentication & Role Check
onMounted(async () => {
  authStore.init()
  if (!authStore.isAuthenticated || !authStore.isAdmin) {
    router.push('/')
    return
  }
  const queryTab = route.query.tab
  if (queryTab && ['users', 'purchases', 'abandoned_carts', 'earnings', 'giftcards', 'audit', 'reports', 'analytics', 'activity'].includes(String(queryTab))) {
    adminTab.value = String(queryTab)
  }
  await loadData()
  if (adminTab.value === 'activity') {
    startActivityPolling()
  }
})

// Load Stats and Listings
async function loadData() {
  try {
    const [usersRes, earningsRes, auditRes, globalFeeRes, abandonedRes] = await Promise.allSettled([
      $api('/admin/users'),
      $api('/admin/earnings'),
      $api('/admin/audit-logs'),
      $api('/admin/settings/global-fee'),
      $api('/admin/abandoned-carts')
    ])
    if (usersRes.status === 'fulfilled') users.value = Array.isArray(usersRes.value) ? usersRes.value : []
    if (earningsRes.status === 'fulfilled') platformEarnings.value = earningsRes.value || {}
    if (auditRes.status === 'fulfilled') auditLogs.value = Array.isArray(auditRes.value) ? auditRes.value : []
    if (globalFeeRes.status === 'fulfilled') globalFeeValue.value = Number(globalFeeRes.value?.globalFee || 15.00)
    if (abandonedRes.status === 'fulfilled') {
      abandonedCarts.value = Array.isArray(abandonedRes.value) ? abandonedRes.value : []
      prefetchFailedMpReasons()
    }
    
    // Also preload purchases traceability, pending reports, and live activity monitor after auth init
    loadPurchasesTraceability()
    loadPendingReportsCount()
    loadActivityMonitor()
  } catch (e) {
    console.error('Error loading admin dashboard data:', e)
  }
}

// Traceability Loader
async function loadPurchasesTraceability() {
  loadingPurchases.value = true
  try {
    let url = '/admin/purchases/traceability?'
    const params = new URLSearchParams()
    if (purchasesSearch.value) params.append('query', purchasesSearch.value)
    if (purchasesTypeFilter.value && purchasesTypeFilter.value !== 'ALL') params.append('type', purchasesTypeFilter.value)
    if (purchasesStartDate.value) params.append('startDate', purchasesStartDate.value)
    if (purchasesEndDate.value) params.append('endDate', purchasesEndDate.value)

    const res = await $api(url + params.toString())
    purchases.value = Array.isArray(res) ? res : []
  } catch (e) {
    console.error('Error loading purchases traceability:', e)
    purchases.value = []
  } finally {
    loadingPurchases.value = false
  }
}

function resetPurchaseFilters() {
  purchasesSearch.value = ''
  purchasesTypeFilter.value = 'ALL'
  purchasesStatusFilter.value = 'ALL'
  purchasesStartDate.value = ''
  purchasesEndDate.value = ''
  loadPurchasesTraceability()
}

function openPurchaseDetail(item) {
  selectedPurchaseDetail.value = item
  showPurchaseModal.value = true
}

function closePurchaseDetail() {
  showPurchaseModal.value = false
  selectedPurchaseDetail.value = null
}

async function syncAllPendingMercadoPago() {
  if (syncingMercadoPago.value) return
  syncingMercadoPago.value = true
  try {
    const res = await $api('/admin/purchases/sync-mercadopago', {
      method: 'POST'
    })
    const updatedCount = (res?.updatedCarts || 0) + (res?.updatedPackages || 0) + (res?.updatedTransactions || 0)
    const checkedCount = (res?.checkedCarts || 0) + (res?.checkedPackages || 0) + (res?.checkedTransactions || 0)
    alert(`Sincronización con Mercado Pago finalizada:\n• Órdenes pendientes auditadas: ${checkedCount}\n• Órdenes aprobadas y completadas: ${updatedCount}`)
    await loadPurchasesTraceability()
  } catch (err) {
    console.error('Error sincronizando con Mercado Pago:', err)
    alert('Error al sincronizar con Mercado Pago: ' + (err?.data?.message || err?.message || 'Error desconocido'))
  } finally {
    syncingMercadoPago.value = false
  }
}

async function verifySinglePurchaseMP(item) {
  const purchaseId = item.id || item.purchaseId
  const type = (item.isPackage || item.purchaseType === 'PACKAGE' || item.purchaseType === 'PACKAGE_PURCHASE')
    ? 'package'
    : item.purchaseType === 'CART_PURCHASE'
      ? 'cart'
      : 'transaction'
  
  verifyingPurchaseId.value = purchaseId
  try {
    const res = await $api(`/admin/purchases/${type}/${purchaseId}/verify-mercadopago`, {
      method: 'POST'
    })
    alert(res?.message || 'Estado verificado en Mercado Pago.')
    await loadPurchasesTraceability()
    if (selectedPurchaseDetail.value && (selectedPurchaseDetail.value.id === purchaseId || selectedPurchaseDetail.value.purchaseId === purchaseId)) {
      const updated = purchases.value.find(p => (p.id === purchaseId || p.purchaseId === purchaseId))
      if (updated) {
        selectedPurchaseDetail.value = updated
      }
    }
  } catch (err) {
    console.error('Error verificando compra en MP:', err)
    alert('Error al consultar Mercado Pago: ' + (err?.data?.message || err?.message || 'Error desconocido'))
  } finally {
    verifyingPurchaseId.value = null
  }
}

async function verifyModalPurchaseMP() {
  if (!selectedPurchaseDetail.value) return
  await verifySinglePurchaseMP(selectedPurchaseDetail.value)
}

// Traceability Computed Filters, Stats & Pagination
const purchasesPage = ref(1)
const purchasesPerPage = ref(15)

const filteredPurchases = computed(() => {
  if (!Array.isArray(purchases.value)) return []
  return purchases.value.filter(p => {
    // Client-side quick filter for Type
    if (purchasesTypeFilter.value !== 'ALL') {
      if (purchasesTypeFilter.value === 'PACKAGE' || purchasesTypeFilter.value === 'PACKAGE_PURCHASE') {
        if (p.purchaseType !== 'PACKAGE' && p.purchaseType !== 'PACKAGE_PURCHASE' && !p.isPackage) {
          return false
        }
      } else if (p.purchaseType !== purchasesTypeFilter.value) {
        return false
      }
    }
    // Client-side quick filter for Status
    if (purchasesStatusFilter.value !== 'ALL') {
      const isApproved = p.status === 'APPROVED' || p.status === 'COMPLETED'
      if (purchasesStatusFilter.value === 'APPROVED' && !isApproved) return false
      if (purchasesStatusFilter.value === 'PENDING' && p.status !== 'PENDING') return false
      if (purchasesStatusFilter.value === 'FAILED' && (isApproved || p.status === 'PENDING')) return false
    }
    if (purchasesSearch.value) {
      const q = purchasesSearch.value.toLowerCase()
      const matchBuyer = (p.buyerUsername && p.buyerUsername.toLowerCase().includes(q)) ||
                         (p.buyerEmail && p.buyerEmail.toLowerCase().includes(q)) ||
                         (p.buyerFullName && p.buyerFullName.toLowerCase().includes(q))
      const matchPhotographer = (p.photographerUsername && p.photographerUsername.toLowerCase().includes(q)) ||
                                (p.photographerEmail && p.photographerEmail.toLowerCase().includes(q))
      const matchEvent = p.eventTitle && p.eventTitle.toLowerCase().includes(q)
      const matchId = (p.purchaseId && String(p.purchaseId).toLowerCase().includes(q)) ||
                      (p.id && String(p.id).toLowerCase().includes(q)) ||
                      (p.paymentReference && p.paymentReference.toLowerCase().includes(q))
      const matchPackage = p.packageName && p.packageName.toLowerCase().includes(q)
      if (!matchBuyer && !matchPhotographer && !matchEvent && !matchId && !matchPackage) {
        return false
      }
    }
    return true
  })
})

const paginatedPurchases = computed(() => {
  const start = (purchasesPage.value - 1) * purchasesPerPage.value
  return filteredPurchases.value.slice(start, start + purchasesPerPage.value)
})

const totalPurchasesPages = computed(() => {
  return Math.ceil(filteredPurchases.value.length / purchasesPerPage.value) || 1
})

const filteredPurchasesVolume = computed(() => {
  if (!Array.isArray(filteredPurchases.value)) return 0
  return filteredPurchases.value
    .filter(p => purchasesStatusFilter.value === 'ALL' ? (p.status === 'APPROVED' || p.status === 'COMPLETED') : true)
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0)
})

const filteredPurchasesPhotosCount = computed(() => {
  if (!Array.isArray(filteredPurchases.value)) return 0
  return filteredPurchases.value.reduce((acc, curr) => acc + (curr.photoCount || (curr.photos ? curr.photos.length : 1)), 0)
})

const filteredPurchasesPhotographerPayout = computed(() => {
  if (!Array.isArray(filteredPurchases.value)) return 0
  return filteredPurchases.value
    .filter(p => purchasesStatusFilter.value === 'ALL' ? (p.status === 'APPROVED' || p.status === 'COMPLETED') : true)
    .reduce((acc, curr) => acc + (curr.photographerPayout != null ? curr.photographerPayout : (curr.photographerEarnings || 0)), 0)
})

const filteredPurchasesPlatformFee = computed(() => {
  if (!Array.isArray(filteredPurchases.value)) return 0
  return filteredPurchases.value
    .filter(p => purchasesStatusFilter.value === 'ALL' ? (p.status === 'APPROVED' || p.status === 'COMPLETED') : true)
    .reduce((acc, curr) => acc + (curr.platformFee || 0), 0)
})

async function loadEarningsFiltered() {
  try {
    let url = '/admin/earnings'
    if (earningsDateFilter.value) {
      url += `?startDate=${earningsDateFilter.value}&endDate=${earningsDateFilter.value}`
    }
    const res = await $api(url)
    platformEarnings.value = res || {}
  } catch (e) {
    console.error('Error loading earnings', e)
  }
}

// Compute Metrics
const totalUsers = computed(() => (Array.isArray(users.value) ? users.value.length : 0))
const totalBalance = computed(() => {
  if (!Array.isArray(users.value)) return 0
  return users.value.reduce((acc, curr) => acc + (curr.balance || 0), 0)
})
const topUser = computed(() => {
  if (!Array.isArray(users.value) || users.value.length === 0) return null
  return [...users.value].sort((a, b) => (b.balance || 0) - (a.balance || 0))[0]
})

// Filtered Users List & Pagination
const usersPage = ref(1)
const usersPerPage = ref(15)

const filteredUsers = computed(() => {
  if (!Array.isArray(users.value)) return []
  return users.value.filter(u => {
    const q = (searchQuery.value || '').toLowerCase().trim()
    const matchesSearch = !q || 
                          (u.username && u.username.toLowerCase().includes(q)) || 
                          (u.email && u.email.toLowerCase().includes(q)) ||
                          (u.firstName && u.firstName.toLowerCase().includes(q)) ||
                          (u.lastName && u.lastName.toLowerCase().includes(q)) ||
                          (u.phone && u.phone.toLowerCase().includes(q)) ||
                          (u.country && u.country.toLowerCase().includes(q))
    const matchesRole = roleFilter.value === 'ALL' || u.role === roleFilter.value
    return matchesSearch && matchesRole
  })
})

const paginatedUsers = computed(() => {
  const start = (usersPage.value - 1) * usersPerPage.value
  return filteredUsers.value.slice(start, start + usersPerPage.value)
})

const totalUsersPages = computed(() => {
  return Math.ceil(filteredUsers.value.length / usersPerPage.value) || 1
})

watch([searchQuery, roleFilter, usersPerPage], () => {
  usersPage.value = 1
})

watch([purchasesSearch, purchasesTypeFilter, purchasesStartDate, purchasesEndDate, purchasesPerPage], () => {
  purchasesPage.value = 1
})

// Helpers
function getRoleClass(role) {
  switch (role) {
    case 'ADMIN':
      return 'bg-purple-100 text-purple-700'
    case 'PHOTOGRAPHER':
      return 'bg-blue-100 text-blue-700'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

function formatCurrency(val) {
  if (val === null || val === undefined || isNaN(Number(val))) return '0'
  return Number(val).toLocaleString('es-CO')
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  try {
    return formatColombiaDateTime(dateStr) || '-'
  } catch (e) {
    return String(dateStr)
  }
}

function formatRelativeTime(dateStr) {
  if (!dateStr) return ''
  try {
    return formatTimeAgo(dateStr) || ''
  } catch (e) {
    return ''
  }
}

// Actions
function handleLogout() {
  authStore.logout()
  router.push('/login')
}

function openAdjustmentModal(user) {
  selectedUser.value = user
  adjustmentForm.value.amount = null
  adjustmentForm.value.reason = ''
  showModal.value = true
}

function closeAdjustmentModal() {
  showModal.value = false
  selectedUser.value = null
}

// MODAL: ASIGNAR PLAN PRO (ADMIN)
const showAssignPlanModal = ref(false)
const selectedUserForPlan = ref(null)
const assigningPlan = ref(false)
const assignPlanForm = ref({
  plan: 'PREMIUM',
  months: 3
})

function openAssignPlanModal(user) {
  selectedUserForPlan.value = user
  assignPlanForm.value = {
    plan: user.photographerPlan === 'BASIC' ? 'BASIC' : 'PREMIUM',
    months: 3
  }
  showAssignPlanModal.value = true
}

function closeAssignPlanModal() {
  showAssignPlanModal.value = false
  selectedUserForPlan.value = null
}

async function submitAssignPlan() {
  if (assigningPlan.value || !selectedUserForPlan.value) return
  assigningPlan.value = true
  try {
    const targetUsername = encodeURIComponent(selectedUserForPlan.value.username)
    const res = await $api(`/admin/users/${targetUsername}/assign-plan`, {
      method: 'POST',
      body: {
        plan: assignPlanForm.value.plan,
        months: Number(assignPlanForm.value.months) || 3
      }
    })
    
    // Immediately update user in local list if returned
    if (res?.user) {
      const idx = users.value.findIndex(u => u.id === selectedUserForPlan.value.id || u.username === selectedUserForPlan.value.username)
      if (idx !== -1) {
        users.value[idx] = res.user
      }
    } else {
      const usersRes = await $api('/admin/users')
      if (Array.isArray(usersRes)) {
        users.value = usersRes
      }
    }
    
    closeAssignPlanModal()
    alert(res?.message || 'Plan asignado exitosamente.')
  } catch (err) {
    console.error('Error assigning plan:', err)
    alert(err?.data?.error || err?.data?.message || err.message || 'Error al asignar el plan')
  } finally {
    assigningPlan.value = false
  }
}

async function submitAdjustment() {
  if (submitting.value) return
  if (!adjustmentForm.value.amount || !adjustmentForm.value.reason.trim()) {
    alert('Por favor completa todos los campos del ajuste.')
    return
  }

  submitting.value = true
  try {
    const updatedUser = await $api(`/admin/users/${selectedUser.value.id}/balance`, {
      method: 'POST',
      body: {
        amount: adjustmentForm.value.amount,
        reason: adjustmentForm.value.reason
      }
    })

    // Update in UI list
    const index = users.value.findIndex(u => u.id === selectedUser.value.id)
    if (index !== -1) {
      users.value[index] = updatedUser
    }

    // Refresh audit logs and stats
    const auditRes = await $api('/admin/audit-logs')
    auditLogs.value = auditRes

    closeAdjustmentModal()
  } catch (e) {
    console.error('Error submitting balance adjustment:', e)
    alert('Error al ajustar el saldo.')
  } finally {
    submitting.value = false
  }
}

async function saveGlobalFee() {
  if (savingGlobalFee.value) return
  savingGlobalFee.value = true
  try {
    await $api('/admin/settings/global-fee', {
      method: 'PUT',
      body: { globalFee: globalFeeValue.value.toString() }
    })
    alert('Comisión global de plataforma actualizada con éxito.')
  } catch (e) {
    console.error('Error saving global fee:', e)
    alert('Error al guardar la comisión global.')
  } finally {
    savingGlobalFee.value = false
  }
}

function openCustomFeeModal(user) {
  selectedUser.value = user
  customFeeForm.value.fee = user.customPlatformFeePercentage
  showFeeModal.value = true
}

function closeFeeModal() {
  showFeeModal.value = false
  selectedUser.value = null
}

async function submitCustomFee() {
  if (savingFee.value) return
  savingFee.value = true
  try {
    await $api(`/admin/users/${selectedUser.value.id}/custom-fee`, {
      method: 'PUT',
      body: { customFee: customFeeForm.value.fee }
    })
    
    // Update local user list
    const index = users.value.findIndex(u => u.id === selectedUser.value.id)
    if (index !== -1) {
      users.value[index].customPlatformFeePercentage = customFeeForm.value.fee
    }
    
    closeFeeModal()
  } catch (e) {
    console.error('Error submitting custom fee:', e)
    alert('Error al guardar la comisión del fotógrafo.')
  } finally {
    savingFee.value = false
  }
}

// Super Admin User Edit Actions
function openEditUserModal(user) {
  selectedEditUser.value = user
  editUserError.value = ''
  editUserSuccess.value = ''
  showNewPassword.value = false
  editUserForm.value = {
    username: user.username || '',
    email: user.email || '',
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    phone: user.phone || '',
    country: user.country || 'CO',
    role: user.role || 'CUSTOMER',
    customPlatformFeePercentage: user.customPlatformFeePercentage != null ? user.customPlatformFeePercentage : null,
    newPassword: ''
  }
  showEditUserModal.value = true
}

function closeEditUserModal() {
  showEditUserModal.value = false
  selectedEditUser.value = null
  editUserError.value = ''
  editUserSuccess.value = ''
}

async function submitEditUser() {
  if (savingUser.value) return
  if (!selectedEditUser.value) return

  if (!editUserForm.value.username || !editUserForm.value.username.trim()) {
    editUserError.value = 'El nombre de usuario es obligatorio.'
    return
  }
  if (!editUserForm.value.email || !editUserForm.value.email.trim()) {
    editUserError.value = 'El correo electrónico es obligatorio.'
    return
  }
  if (editUserForm.value.newPassword && editUserForm.value.newPassword.trim().length < 6) {
    editUserError.value = 'La nueva contraseña debe tener al menos 6 caracteres.'
    return
  }

  savingUser.value = true
  editUserError.value = ''
  editUserSuccess.value = ''

  try {
    const payload = {
      username: editUserForm.value.username.trim(),
      email: editUserForm.value.email.trim(),
      firstName: editUserForm.value.firstName ? editUserForm.value.firstName.trim() : '',
      lastName: editUserForm.value.lastName ? editUserForm.value.lastName.trim() : '',
      phone: editUserForm.value.phone ? editUserForm.value.phone.trim() : '',
      country: editUserForm.value.country || 'CO',
      role: editUserForm.value.role,
      customPlatformFeePercentage: editUserForm.value.customPlatformFeePercentage !== '' && editUserForm.value.customPlatformFeePercentage != null 
        ? Number(editUserForm.value.customPlatformFeePercentage) 
        : null,
      newPassword: editUserForm.value.newPassword && editUserForm.value.newPassword.trim() 
        ? editUserForm.value.newPassword.trim() 
        : null
    }

    const updatedUser = await $api(`/admin/users/${selectedEditUser.value.id}`, {
      method: 'PUT',
      body: payload
    })

    // Update locally in users array
    const index = users.value.findIndex(u => u.id === selectedEditUser.value.id)
    if (index !== -1) {
      users.value[index] = { ...users.value[index], ...updatedUser }
    }

    editUserSuccess.value = '¡Usuario actualizado exitosamente!'
    setTimeout(() => {
      closeEditUserModal()
    }, 800)
  } catch (err) {
    console.error('Error actualizando usuario:', err)
    editUserError.value = err?.data?.message || err?.message || 'Error al actualizar el usuario.'
  } finally {
    savingUser.value = false
  }
}

// Admin Gift Card Generator state & logic
const adminGcAmount = ref(10000)
const adminGcCount = ref(10)
const adminGcPhotographerId = ref(null)
const generatingAdminGc = ref(false)
const lastGeneratedBatch = ref(null)
const adminBatches = ref([])
const adminBatchesLoading = ref(false)

// Admin Batch Modal state
const showAdminBatchModal = ref(false)
const selectedAdminBatchRef = ref('')
const selectedAdminBatchCodes = ref([])
const loadingAdminBatchCodes = ref(false)
const adminBatchFilter = ref('')
const adminBatchStatusFilter = ref('ALL') // 'ALL' | 'ACTIVE' | 'USED'

const adminBatchStats = computed(() => {
  const all = selectedAdminBatchCodes.value.length
  const active = selectedAdminBatchCodes.value.filter(c => c.active).length
  const used = all - active
  return { all, active, used }
})

const filteredAdminBatchCodes = computed(() => {
  let list = selectedAdminBatchCodes.value
  if (adminBatchStatusFilter.value === 'ACTIVE') {
    list = list.filter(c => c.active)
  } else if (adminBatchStatusFilter.value === 'USED') {
    list = list.filter(c => !c.active)
  }
  if (!adminBatchFilter.value || !adminBatchFilter.value.trim()) return list
  const q = adminBatchFilter.value.toLowerCase().trim()
  return list.filter(c => 
    (c.code && c.code.toLowerCase().includes(q)) ||
    (c.claimedBy?.username && c.claimedBy.username.toLowerCase().includes(q)) ||
    (c.claimedBy?.email && c.claimedBy.email.toLowerCase().includes(q))
  )
})

async function viewAdminBatchCodes(batchRef) {
  selectedAdminBatchRef.value = batchRef
  adminBatchFilter.value = ''
  adminBatchStatusFilter.value = 'ALL'
  showAdminBatchModal.value = true
  loadingAdminBatchCodes.value = true
  try {
    const res = await $api(`/giftcards/batch/${batchRef}/cards`)
    selectedAdminBatchCodes.value = Array.isArray(res) ? res : []
  } catch (e) {
    console.error('Error fetching batch cards', e)
    alert('No se pudieron cargar los códigos del lote: ' + (e.response?._data?.error || e.message))
  } finally {
    loadingAdminBatchCodes.value = false
  }
}

function copyAllAdminCodes() {
  if (!selectedAdminBatchCodes.value.length) return
  const text = selectedAdminBatchCodes.value.map(c => c.code).join('\n')
  navigator.clipboard.writeText(text)
  alert(`¡${selectedAdminBatchCodes.value.length} códigos copiados al portapapeles!`)
}

function copyCardLink(code) {
  const url = `https://www.moments-gallery.com/gift/${code}`
  navigator.clipboard.writeText(url)
  alert('Enlace copiado: ' + url)
}

function shareAdminOnWhatsApp(card) {
  const url = `https://www.moments-gallery.com/gift/${card.code}`
  const val = Number(card.amount || 0).toLocaleString('es-CO')
  const message = `¡Hola! 🎁 Te comparto este cupón de descuento por $${val} COP para tus fotos: ${card.code}\n\nPuedes canjearlo aquí: ${url}`
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`
  window.open(whatsappUrl, '_blank')
}

async function loadAdminBatches() {
  adminBatchesLoading.value = true
  try {
    const res = await $api('/giftcards/my-batches')
    adminBatches.value = Array.isArray(res) ? res : []
  } catch (e) {
    console.error('Error loading batches', e)
    adminBatches.value = []
  } finally {
    adminBatchesLoading.value = false
  }
}

async function handleAdminGenerateGc() {
  if (adminGcAmount.value <= 0 || adminGcCount.value <= 0) {
    alert('Monto y cantidad deben ser mayores a 0.')
    return
  }
  generatingAdminGc.value = true
  lastGeneratedBatch.value = null
  try {
    const res = await $api('/giftcards/admin/generate', {
      method: 'POST',
      body: {
        amount: adminGcAmount.value,
        count: adminGcCount.value,
        photographerId: adminGcPhotographerId.value || null
      }
    })
    lastGeneratedBatch.value = res
    await loadAdminBatches()
  } catch (error) {
    console.error('Error generating gift cards:', error)
    alert('Error al generar códigos de regalo: ' + (error.response?._data?.error || error.message))
  } finally {
    generatingAdminGc.value = false
  }
}

function copyCode(text) {
  navigator.clipboard.writeText(text)
  alert('Copiado: ' + text)
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text)
  alert('Copiado: ' + text)
}

async function downloadBatchXml(batchRef) {
  try {
    const config = useRuntimeConfig()
    const token = useAuthStore().token
    const response = await fetch(`${config.public.apiBase}/giftcards/batch/${batchRef}/export.xml`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (!response.ok) {
      const errText = await response.text()
      throw new Error(errText || 'Error al descargar')
    }
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gift_cards_${batchRef}.xml`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch (e) {
    alert('Error al descargar el XML: ' + e.message)
  }
}

async function downloadBatchExcel(batchRef) {
  try {
    const config = useRuntimeConfig()
    const token = useAuthStore().token
    const response = await fetch(`${config.public.apiBase}/giftcards/batch/${batchRef}/export.xlsx`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (!response.ok) {
      const errText = await response.text()
      throw new Error(errText || 'Error al descargar')
    }
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gift_cards_${batchRef}.xlsx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch (e) {
    alert('Error al descargar el archivo Excel: ' + e.message)
  }
}

// Reports Methods
const filteredReports = computed(() => {
  if (!Array.isArray(reports.value)) return []
  if (!reportsSearch.value) return reports.value
  const q = reportsSearch.value.toLowerCase().trim()
  return reports.value.filter(r => 
    (r.eventTitle && r.eventTitle.toLowerCase().includes(q)) ||
    (r.photographerUsername && r.photographerUsername.toLowerCase().includes(q)) ||
    (r.reporterUsername && r.reporterUsername.toLowerCase().includes(q)) ||
    (r.reporterEmail && r.reporterEmail.toLowerCase().includes(q)) ||
    (r.description && r.description.toLowerCase().includes(q)) ||
    (r.reasonLabel && r.reasonLabel.toLowerCase().includes(q))
  )
})

async function loadPqrs() {
  loadingPqrs.value = true
  try {
    const data = await $api('/pqr/admin')
    pqrList.value = (Array.isArray(data) ? data : []).map(item => ({
      ...item,
      _draftResponse: item.adminResponse || '',
      _draftStatus: item.status || 'RADICADO'
    }))
  } catch (e) {
    console.error('Error loading PQRs:', e)
  } finally {
    loadingPqrs.value = false
  }
}

async function savePqrResponse(p) {
  try {
    const updated = await $api(`/pqr/admin/${p.id}`, {
      method: 'PATCH',
      body: {
        status: p._draftStatus,
        adminResponse: p._draftResponse
      }
    })
    p.status = updated.status
    p.adminResponse = updated.adminResponse
    toast.success('PQR actualizado', `Radicado ${p.radicado} actualizado y notificado al usuario por correo.`)
  } catch (e) {
    toast.error('Error', 'No se pudo actualizar el PQR.')
  }
}

async function loadReports() {
  loadingReports.value = true
  try {
    const url = reportsFilter.value !== 'ALL' 
      ? `/reports/admin?status=${reportsFilter.value}` 
      : '/reports/admin'
    const res = await $api(url)
    reports.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Error loading reports:', err)
    reports.value = []
  } finally {
    loadingReports.value = false
  }
}

async function loadPendingReportsCount() {
  try {
    const res = await $api('/reports/admin/pending-count')
    pendingReportsCount.value = res?.count || 0
  } catch (err) {
    console.error('Error loading pending reports count:', err)
  }
}

function openReportDetail(report) {
  activeReport.value = report
  activeReportAdminNotes.value = report.adminNotes || ''
  showReportDetailModal.value = true
}

async function changeReportStatus(reportId, status) {
  try {
    await $api(`/reports/admin/${reportId}/status`, {
      method: 'PATCH',
      body: {
        status: status,
        adminNotes: activeReportAdminNotes.value
      }
    })
    showReportDetailModal.value = false
    alert(status === 'RESOLVED' ? 'Denuncia marcada como resuelta con éxito.' : 'Denuncia descartada.')
    await loadReports()
  await loadPqrs()
    await loadPendingReportsCount()
  } catch (err) {
    console.error('Error updating report status:', err)
    alert('Error al actualizar el estado de la denuncia: ' + (err.response?._data?.error || err.message))
  }
}

// ═════════════════════════════════════════════════════
// MONITOR EN VIVO & LOGS DE INICIO DE SESIÓN
// ═════════════════════════════════════════════════════
const loadingActivity = ref(false)
const onlineUsersCount = ref(0)
const anonymousOnlineCount = ref(0)
const onlineUsersList = ref([])
const recentLoginLogs = ref([])
const activityLastUpdated = ref('')
const loginLogSearch = ref('')
const loginLogRoleFilter = ref('ALL')
let activityPollTimer = null

const filteredLoginLogs = computed(() => {
  const q = loginLogSearch.value.trim().toLowerCase()
  const role = loginLogRoleFilter.value
  return recentLoginLogs.value.filter((log) => {
    if (role !== 'ALL' && (log.role || '').toUpperCase() !== role) return false
    if (!q) return true
    return (
      (log.username || '').toLowerCase().includes(q) ||
      (log.email || '').toLowerCase().includes(q) ||
      (log.fullName || '').toLowerCase().includes(q) ||
      (log.ipAddress || '').toLowerCase().includes(q) ||
      (log.loginMethod || '').toLowerCase().includes(q)
    )
  })
})

async function loadActivityMonitor() {
  loadingActivity.value = true
  try {
    const data = await $api('/admin/activity-monitor')
    onlineUsersCount.value = data?.onlineCount || 0
    anonymousOnlineCount.value = data?.anonymousOnlineCount || 0
    onlineUsersList.value = Array.isArray(data?.onlineUsers) ? data.onlineUsers : []
    recentLoginLogs.value = Array.isArray(data?.recentLogins) ? data.recentLogins : []
    activityLastUpdated.value = new Date().toLocaleTimeString('es-CO', {
      timeZone: 'America/Bogota',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }) + ' (COL)'
  } catch (err) {
    console.error('Error loading activity monitor:', err)
  } finally {
    loadingActivity.value = false
  }
}

function startActivityPolling() {
  stopActivityPolling()
  activityPollTimer = setInterval(() => {
    if (adminTab.value === 'activity') {
      loadActivityMonitor()
    }
  }, 15000)
}

function stopActivityPolling() {
  if (activityPollTimer) {
    clearInterval(activityPollTimer)
    activityPollTimer = null
  }
}

function formatLoginLogDate(dateVal) {
  if (!dateVal) return 'N/A'
  try {
    return formatColombiaDateTime(dateVal)
  } catch {
    return String(dateVal)
  }
}

function formatRelativeActivity(dateVal) {
  if (!dateVal) return 'hace un momento'
  try {
    return formatTimeAgo(dateVal)
  } catch {
    return 'recientemente'
  }
}

function formatLoginMethod(method) {
  const map = {
    PASSWORD: 'Contraseña',
    '2FA': 'Código 2FA',
    GOOGLE: 'Google',
    FACEBOOK: 'Facebook',
    INSTAGRAM: 'Instagram',
    OAUTH_REGISTER: 'Registro OAuth'
  }
  return map[method] || method || 'Directo'
}

function parseUserAgentShort(ua) {
  if (!ua) return 'Desconocido'
  const lower = ua.toLowerCase()
  let device = 'PC'
  if (lower.includes('iphone')) device = 'iPhone'
  else if (lower.includes('ipad')) device = 'iPad'
  else if (lower.includes('android')) device = 'Android'
  else if (lower.includes('macintosh') || lower.includes('mac os')) device = 'Mac'
  else if (lower.includes('windows')) device = 'Windows'
  else if (lower.includes('linux')) device = 'Linux'

  let browser = 'Navegador'
  if (lower.includes('edg/')) browser = 'Edge'
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera'
  else if (lower.includes('chrome/')) browser = 'Chrome'
  else if (lower.includes('safari/') && !lower.includes('chrome')) browser = 'Safari'
  else if (lower.includes('firefox/')) browser = 'Firefox'

  return `${device} · ${browser}`
}

onUnmounted(() => {
  stopActivityPolling()
})

// Watch tab changes to lazy load and update query
watch(() => adminTab.value, (tab) => {
  if (tab === 'giftcards') loadAdminBatches()
  if (tab === 'purchases') loadPurchasesTraceability()
  if (tab === 'abandoned_carts') loadAbandonedCarts()
  if (tab === 'reports') loadReports()
  if (tab === 'analytics') loadAnalytics()
  if (tab === 'activity') {
    loadActivityMonitor()
    startActivityPolling()
  } else {
    stopActivityPolling()
  }
  try {
    router.replace({ query: { ...(route?.query || {}), tab } }).catch(() => {})
  } catch (e) {
    console.warn('Failed to update URL query for tab:', e)
  }
})
watch([purchasesStartDate, purchasesEndDate, purchasesTypeFilter], () => {
  loadPurchasesTraceability()
})
</script>

<style scoped>
@keyframes scaleUp {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: none; opacity: 1; }
}
.animate-scale-up {
  animation: scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.animate-fade-in {
  animation: fadeIn 0.2s ease-out;
}
</style>
