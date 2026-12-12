<template>
  <div class="max-w-4xl mx-auto px-4 py-8">
    <!-- Loading Screen -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-24">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-3"></div>
      <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">Cargando perfil...</span>
    </div>

    <!-- User Not Found -->
    <div v-else-if="!profile" class="text-center py-20 bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
      <div class="w-20 h-20 rounded-full border-2 border-gray-300 flex items-center justify-center mx-auto mb-4 bg-gray-50">
        <Icon name="lucide:user-x" class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-xl font-bold text-gray-900 mb-2">Usuario no encontrado</h3>
      <p class="text-gray-500 mb-6 text-sm">Este perfil no existe, ha cambiado de nombre o fue eliminado.</p>
      <NuxtLink to="/marketplace" class="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-black transition-colors">
        <Icon name="lucide:arrow-left" class="w-4 h-4" />
        Volver al Marketplace
      </NuxtLink>
    </div>

    <template v-else>
      <!-- Profile Header (Instagram Style) -->
      <div class="flex flex-col md:flex-row items-center md:items-start gap-8 mb-10 border-b border-gray-200 pb-10">
        <!-- Avatar -->
        <div class="relative flex-shrink-0">
          <div
            class="w-32 h-32 md:w-40 md:h-40 rounded-full p-1 transition-transform hover:scale-105"
            :class="profile.isPro 
              ? 'bg-gradient-to-tr from-amber-400 via-fuchsia-500 to-[#3ef4a1] shadow-lg shadow-amber-500/25' 
              : (isPhotographer ? 'bg-[#3ef4a1] shadow-md shadow-emerald-500/20' : 'bg-gray-200')">
            <div class="w-full h-full rounded-full bg-white p-1">
              <div class="w-full h-full rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-100">
                <img v-if="profile.profilePhotoUrl" :src="profile.profilePhotoUrl" alt="Profile"
                  fetchpriority="high" decoding="async"
                  class="w-full h-full object-cover">
                <span v-else class="text-4xl md:text-5xl font-black text-gray-700">
                  {{ profile.username ? profile.username.charAt(0).toUpperCase() : 'U' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Role Badge below Avatar -->
          <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-md whitespace-nowrap flex items-center gap-1 z-10"
            :class="profile.isPro
              ? 'bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 font-black border border-amber-300'
              : (isPhotographer ? 'bg-[#3ef4a1] text-slate-900 font-extrabold' : 'bg-gray-800 text-white')">
            <Icon v-if="profile.isPro" name="lucide:crown" class="w-3 h-3 fill-current text-slate-950" />
            <span v-if="profile.isPro">Miembro PRO</span>
            <span v-else-if="isPhotographer">📷 Fotógrafo</span>
            <span v-else>✨ {{ profile.title || 'Coleccionista' }}</span>
          </div>
        </div>

        <!-- Profile Info & Actions -->
        <div class="flex-1 text-center md:text-left min-w-0">
          <div class="flex flex-col md:flex-row md:items-center gap-4 mb-5">
            <!-- Username & PRO icon -->
            <div class="flex items-center justify-center md:justify-start gap-2.5 flex-wrap">
              <h1 class="text-2xl md:text-3xl font-light text-gray-900 tracking-tight">{{ profile.username }}</h1>
              <span
                v-if="profile.isPro"
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-slate-950 shadow-sm border border-amber-300 tracking-wide"
                title="Miembro Moments PRO Activo"
              >
                <Icon name="lucide:crown" class="w-3.5 h-3.5 fill-current text-slate-950" />
                PRO
              </span>
            </div>

            <!-- Action Buttons -->
            <div class="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <!-- If Own Profile -->
              <template v-if="isOwnProfile">
                <button
                  v-if="isPhotographer"
                  @click="router.push('/dashboard/photographer')"
                  class="px-4 py-1.5 bg-gray-900 hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-sm flex items-center gap-1.5"
                >
                  <Icon name="lucide:layout-dashboard" class="w-4 h-4" />
                  Panel Fotógrafo
                </button>
                <button
                  @click="router.push(isPhotographer ? '/dashboard/photographer' : '/dashboard/customer')"
                  class="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold rounded-xl transition-colors"
                >
                  Editar Perfil
                </button>
                <button
                  @click="router.push('/wallet')"
                  class="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Icon name="lucide:wallet" class="w-4 h-4" />
                  Billetera
                </button>
              </template>

              <!-- If Admin Profile -->
              <template v-else-if="isAdminProfile">
                <span class="px-4 py-1.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl flex items-center gap-1.5 border border-slate-200">
                  <Icon name="lucide:shield-check" class="w-4 h-4 text-indigo-600" />
                  Cuenta Oficial de Administración
                </span>
              </template>

              <!-- If Another User's Profile -->
              <template v-else>
                <!-- Follow / Unfollow Button -->
                <button
                  @click="toggleFollowProfile"
                  :disabled="followActionLoading"
                  :class="[
                    'px-5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50 active:scale-95',
                    profile.isFollowing
                      ? 'bg-gray-100 hover:bg-red-50 text-gray-800 hover:text-red-600 border border-gray-200'
                      : 'bg-black hover:bg-gray-800 text-white'
                  ]"
                >
                  <Icon :name="profile.isFollowing ? 'lucide:user-check' : 'lucide:user-plus'" class="w-4 h-4" />
                  <span>{{ profile.isFollowing ? 'Siguiendo' : 'Seguir' }}</span>
                </button>

                <!-- Send Message (Direct Chat) Button -->
                <button
                  @click="openChatWithUser"
                  class="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold rounded-xl transition-all flex items-center gap-1.5 border border-gray-200 active:scale-95"
                  title="Enviar mensaje directo"
                >
                  <Icon name="lucide:message-circle" class="w-4 h-4 text-indigo-600" />
                  <span>Mensaje</span>
                </button>

                <!-- Share Profile Button -->
                <button
                  @click="copyProfileLink"
                  class="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all border border-gray-200 active:scale-95"
                  title="Copiar enlace del perfil"
                >
                  <Icon name="lucide:share-2" class="w-4 h-4" />
                </button>
              </template>
            </div>
          </div>

          <!-- Stats Counter Row -->
          <div class="flex justify-center md:justify-start gap-6 sm:gap-8 mb-5 text-sm">
            <!-- Publications / Events count (if photographer or has events) -->
            <div v-if="isPhotographer || events.length > 0">
              <span class="text-gray-900">
                <strong class="font-bold text-gray-900 text-base">{{ events.length }}</strong>
                <span class="text-gray-500 ml-1">álbumes</span>
              </span>
            </div>
            <!-- Photos count (if customer) -->
            <div v-else>
              <span class="text-gray-900">
                <strong class="font-bold text-gray-900 text-base">{{ currentPhotoList.length }}</strong>
                <span class="text-gray-500 ml-1">fotos</span>
              </span>
            </div>

            <!-- Followers (CLICKABLE -> Opens Modal) -->
            <button
              @click="openFollowModal('followers')"
              class="cursor-pointer group flex items-baseline gap-1 hover:opacity-80 transition-opacity"
            >
              <strong class="font-bold text-gray-900 text-base group-hover:underline">{{ profile.followerCount || 0 }}</strong>
              <span class="text-gray-500 group-hover:text-gray-700">seguidores</span>
            </button>

            <!-- Following (CLICKABLE -> Opens Modal) -->
            <button
              @click="openFollowModal('following')"
              class="cursor-pointer group flex items-baseline gap-1 hover:opacity-80 transition-opacity"
            >
              <strong class="font-bold text-gray-900 text-base group-hover:underline">{{ profile.followingCount || 0 }}</strong>
              <span class="text-gray-500 group-hover:text-gray-700">seguidos</span>
            </button>
          </div>

          <!-- Bio & Details -->
          <div class="text-sm space-y-1.5">
            <!-- Location & Coverage area for Photographers -->
            <div v-if="profile.city || profile.coverageArea" class="flex flex-wrap items-center gap-2 text-xs">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100 shadow-2xs">
                <Icon name="lucide:map-pin" class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{{ profile.city }}</span>
                <span v-if="profile.coverageArea" class="text-emerald-500 font-medium">• {{ profile.coverageArea }}</span>
              </span>
              <span v-if="profile.phone" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-gray-50 text-gray-700 font-medium border border-gray-100">
                <Icon name="lucide:phone" class="w-3 h-3 text-gray-500" />
                <span>{{ profile.phone }}</span>
              </span>
            </div>

            <p v-if="profile.memberSince" class="font-semibold text-gray-900 text-xs">
              Miembro desde {{ profile.memberSince }}
            </p>
            <p class="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {{ profile.description || (isPhotographer
                ? 'Fotógrafo profesional capturando momentos inolvidables. 📸✨' 
                : 'Coleccionista de momentos únicos en Moments.') }}
            </p>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs (Instagram Style) -->
      <div class="flex justify-center gap-8 sm:gap-14 border-t border-gray-200">
        <!-- Tab: Álbumes / Eventos (for Photographers or users with events) -->
        <button
          v-if="isPhotographer || events.length > 0"
          @click="switchTab('events')"
          :class="[
            'flex items-center gap-2 py-3.5 text-xs font-bold uppercase tracking-widest border-t-2 -mt-px transition-all',
            currentTab === 'events'
              ? 'text-gray-900 border-gray-900'
              : 'text-gray-400 border-transparent hover:text-gray-600'
          ]"
        >
          <Icon name="lucide:grid" class="w-3.5 h-3.5" />
          <span>Álbumes</span>
          <span v-if="events.length > 0" class="text-[10px] px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600">
            {{ events.length }}
          </span>
        </button>

        <!-- Tab: Fotos / Colección -->
        <button
          @click="switchTab(isPhotographer ? 'photos' : 'collection')"
          :class="[
            'flex items-center gap-2 py-3.5 text-xs font-bold uppercase tracking-widest border-t-2 -mt-px transition-all',
            currentTab === 'photos' || currentTab === 'collection'
              ? 'text-gray-900 border-gray-900'
              : 'text-gray-400 border-transparent hover:text-gray-600'
          ]"
        >
          <Icon name="lucide:image" class="w-3.5 h-3.5" />
          <span>{{ isPhotographer ? 'Fotos' : 'Colección' }}</span>
          <span v-if="currentPhotoList.length > 0" class="text-[10px] px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600">
            {{ currentPhotoList.length }}
          </span>
        </button>

        <!-- Tab: Guardados (Only on own profile) -->
        <button
          v-if="isOwnProfile"
          @click="switchTab('saved')"
          :class="[
            'flex items-center gap-2 py-3.5 text-xs font-bold uppercase tracking-widest border-t-2 -mt-px transition-all',
            currentTab === 'saved'
              ? 'text-gray-900 border-gray-900'
              : 'text-gray-400 border-transparent hover:text-gray-600'
          ]"
        >
          <Icon name="lucide:bookmark" class="w-3.5 h-3.5" />
          <span>Guardados</span>
        </button>
      </div>

      <!-- Content Area -->
      <div class="mt-6">

        <!-- ===== TAB 1: ÁLBUMES / EVENTOS GRID ===== -->
        <div v-if="currentTab === 'events'">
          <!-- Loading events -->
          <div v-if="loadingEvents" class="flex flex-col items-center justify-center py-20 text-gray-400">
            <Icon name="lucide:loader-2" class="h-8 w-8 animate-spin mb-3 text-indigo-500" />
            <span class="text-xs font-semibold uppercase tracking-wider">Cargando álbumes...</span>
          </div>

          <!-- Empty Events State -->
          <div v-else-if="events.length === 0" class="flex flex-col items-center justify-center py-20 text-center bg-gray-50/50 rounded-2xl border border-gray-100 p-8">
            <div class="w-16 h-16 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center mb-4 bg-white">
              <Icon name="lucide:camera" class="w-8 h-8 text-gray-400" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-1">Sin álbumes publicados</h3>
            <p class="text-gray-500 text-sm max-w-sm mb-6">
              {{ isOwnProfile ? 'Aún no has publicado álbumes. ¡Sube tu primer evento deportivo o sesión!' : 'Este fotógrafo aún no ha subido álbumes o fotos públicas.' }}
            </p>
            <button
              v-if="isOwnProfile"
              @click="router.push('/dashboard/photographer')"
              class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-100 flex items-center gap-2"
            >
              <Icon name="lucide:upload-cloud" class="w-4 h-4" />
              Subir Fotos / Crear Álbum
            </button>
          </div>

          <!-- Instagram-style 3-Column Events Grid -->
          <div v-else class="grid grid-cols-3 gap-1 sm:gap-4 md:gap-6">
            <div
              v-for="(event, eIndex) in events"
              :key="'event-item-' + (event.uuid || event.id)"
              class="aspect-square bg-gray-100 cursor-pointer overflow-hidden group relative rounded-sm sm:rounded-xl border border-gray-200/50"
              @click="goToEvent(event)"
            >
              <!-- Event Cover Image -->
              <div class="absolute inset-0 bg-gray-900 flex items-center justify-center">
                <img
                  v-if="getEventCover(event)"
                  :src="getEventCover(event)"
                  :alt="event.title"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  :loading="eIndex < 3 ? 'eager' : 'lazy'"
                  :fetchpriority="eIndex === 0 ? 'high' : 'auto'"
                  decoding="async"
                />
                <div v-else class="w-full h-full bg-slate-800 flex items-center justify-center text-gray-400">
                  <Icon name="lucide:camera" class="h-10 w-10 text-white/50 drop-shadow-sm" />
                </div>
              </div>

              <!-- Top-right Multi-photo Indicator Badge -->
              <div
                v-if="(event.photoCount || 0) > 1"
                class="absolute top-2 right-2 z-10 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-white/10"
              >
                <Icon name="lucide:copy" class="w-3 h-3" />
                <span>{{ event.photoCount }}</span>
              </div>

              <!-- Hover Stats Overlay -->
              <div class="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center space-x-6 text-white z-20">
                <div class="flex items-center space-x-1.5 font-bold text-sm sm:text-base">
                  <Icon name="lucide:heart" class="h-5 w-5 fill-current text-rose-400" />
                  <span>{{ event.likesCount || 0 }}</span>
                </div>
                <div class="flex items-center space-x-1.5 font-bold text-sm sm:text-base">
                  <Icon name="lucide:message-circle" class="h-5 w-5 fill-current text-white" />
                  <span>{{ event.commentsCount || 0 }}</span>
                </div>
              </div>

              <!-- Bottom Title & Photos Bar (Always visible) -->
              <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2 sm:p-3 z-10">
                <div class="flex justify-between items-center gap-2">
                  <span class="text-[11px] sm:text-xs font-bold text-white truncate drop-shadow-sm">
                    {{ event.title || 'Álbum sin título' }}
                  </span>
                  <span class="text-[10px] sm:text-[11px] font-semibold text-emerald-400 whitespace-nowrap drop-shadow-sm flex-shrink-0">
                    {{ event.photoCount || 0 }} fotos
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== TAB 2: COLECCIÓN / FOTOS GRID ===== -->
        <div v-else-if="currentTab === 'collection' || currentTab === 'photos'">
          <!-- Loading Photos -->
          <div v-if="loadingPhotos" class="flex flex-col items-center justify-center py-20 text-gray-400">
            <Icon name="lucide:loader-2" class="h-8 w-8 animate-spin mb-3 text-indigo-500" />
            <span class="text-xs font-semibold uppercase tracking-wider">Cargando fotos...</span>
          </div>

          <!-- Empty Photos State -->
          <div v-else-if="currentPhotoList.length === 0" class="flex flex-col items-center justify-center py-20 text-center bg-gray-50/50 rounded-2xl border border-gray-100 p-8">
            <div class="w-16 h-16 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center mb-4 bg-white">
              <Icon name="lucide:image" class="w-8 h-8 text-gray-400" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-1">Sin fotos aún</h3>
            <p class="text-gray-500 text-sm max-w-sm mb-6">
              {{ isOwnProfile ? 'Aún no tienes fotos en esta sección.' : 'Este usuario aún no tiene fotos públicas o en su colección.' }}
            </p>
            <NuxtLink v-if="isOwnProfile" to="/marketplace" class="px-5 py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl text-sm font-semibold transition-all">
              Explorar Marketplace
            </NuxtLink>
          </div>

          <template v-else>
          <!-- Selection toolbar (own collection only) -->
          <div v-if="canSelectPhotos" class="flex items-center justify-between gap-3 -mt-3 mb-3 min-h-[36px]">
            <template v-if="!isSelecting">
              <span class="text-xs font-semibold text-gray-400">{{ currentPhotoList.length }} {{ currentPhotoList.length === 1 ? 'foto' : 'fotos' }}</span>
              <button
                @click="startSelection"
                class="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold transition-all active:scale-95 cursor-pointer"
              >
                <Icon name="lucide:check-square" class="w-4 h-4" />
                Seleccionar
              </button>
            </template>
            <template v-else>
              <span class="text-xs font-black text-gray-900">
                {{ selectedPhotoIds.length }} {{ selectedPhotoIds.length === 1 ? 'seleccionada' : 'seleccionadas' }}
              </span>
              <div class="flex items-center gap-1.5">
                <button
                  @click="toggleSelectAll"
                  class="px-3 py-2 rounded-full text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-all cursor-pointer"
                >
                  {{ allSelected ? 'Quitar todas' : 'Todas' }}
                </button>
                <button
                  @click="cancelSelection"
                  class="px-3.5 py-2 rounded-full bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </template>
          </div>

          <!-- Photos Grid (Instagram-Style with Likes & Comments Count on Hover) -->
          <div class="grid grid-cols-3 gap-1 sm:gap-4 md:gap-6" :class="{ 'pb-28': isSelecting }">
            <div
              v-for="(photo, pIndex) in currentPhotoList"
              :key="'photo-' + (photo.id || photo.photoId)"
              class="relative aspect-square overflow-hidden bg-gray-100 group cursor-pointer rounded-sm sm:rounded-xl border border-gray-200/50 select-none"
              :class="{ 'ring-2 ring-emerald-500 ring-offset-1': isSelecting && isPhotoSelected(photo) }"
              @click="isSelecting ? togglePhotoSelection(photo) : openPhotoDetail(photo)"
            >
              <!-- Selection check -->
              <div v-if="isSelecting" class="absolute inset-0 z-30 transition-colors" :class="isPhotoSelected(photo) ? 'bg-white/25' : 'bg-transparent'">
                <span
                  class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-sm transition-all"
                  :class="isPhotoSelected(photo) ? 'bg-emerald-500 border-white text-white scale-105' : 'bg-black/25 border-white/90'"
                >
                  <Icon v-if="isPhotoSelected(photo)" name="lucide:check" class="w-3.5 h-3.5" />
                </span>
              </div>
              <img
                :src="photo.watermarkedR2Url || photo.watermarkedUrl || photo.previewUrl || photo.url"
                :alt="photo.eventTitle || 'Foto'"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                :loading="pIndex < 3 ? 'eager' : 'lazy'"
                :fetchpriority="pIndex === 0 ? 'high' : 'auto'"
                decoding="async"
              />
              
              <!-- Hover Stats Overlay (Likes & Comments count) -->
              <div v-show="!isSelecting" class="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center space-x-6 text-white z-20">
                <div class="flex items-center space-x-1.5 font-bold text-sm sm:text-base">
                  <Icon name="lucide:heart" class="h-5 w-5 fill-current text-rose-400" />
                  <span>{{ photo.likesCount || 0 }}</span>
                </div>
                <div class="flex items-center space-x-1.5 font-bold text-sm sm:text-base">
                  <Icon name="lucide:message-circle" class="h-5 w-5 fill-current text-white" />
                  <span>{{ photo.commentsCount || 0 }}</span>
                </div>
              </div>

              <!-- Photographer / Event Badge on Hover -->
              <div v-if="photo.photographerUsername" v-show="!isSelecting" class="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <span class="bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-full text-[9px] font-bold text-white">
                  @{{ photo.photographerUsername }}
                </span>
              </div>
            </div>
          </div>
          </template>

          <!-- Selection action bar (sits above the mobile bottom nav) -->
          <Transition name="selection-bar">
            <div
              v-if="isSelecting"
              class="fixed left-3 right-3 bottom-[calc(3.75rem+env(safe-area-inset-bottom,0px)+10px)] md:bottom-6 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-[420px] z-[45] bg-slate-950/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-white/10 p-2 flex items-center gap-2"
            >
              <button
                @click="hideSelectedPhotos"
                :disabled="!selectedPhotoIds.length || selectionBusy"
                class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-white/10 hover:bg-white/15 disabled:opacity-40 transition-all active:scale-[0.98] cursor-pointer"
              >
                <Icon name="lucide:eye-off" class="w-4 h-4" />
                Ocultar
              </button>
              <button
                @click="downloadSelectedPhotos"
                :disabled="!selectedPhotoIds.length || selectionBusy"
                class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black bg-[#3ef4a1] text-slate-950 hover:brightness-95 disabled:opacity-40 transition-all active:scale-[0.98] cursor-pointer"
              >
                <Icon :name="selectionBusy ? 'lucide:loader-2' : 'lucide:download'" class="w-4 h-4" :class="{ 'animate-spin': selectionBusy }" />
                Descargar
              </button>
            </div>
          </Transition>
        </div>

        <!-- ===== TAB 3: GUARDADOS (SAVED) ===== -->
        <div v-else-if="currentTab === 'saved'" class="flex flex-col items-center justify-center py-20 text-center bg-gray-50/50 rounded-2xl border border-gray-100 p-8">
          <div class="w-16 h-16 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center mb-4 bg-white">
            <Icon name="lucide:bookmark" class="w-8 h-8 text-gray-400" />
          </div>
          <h3 class="text-xl font-bold text-gray-900 mb-1">Guardados</h3>
          <p class="text-gray-500 text-sm max-w-sm">Guarda fotos o eventos favoritos para revisarlos fácilmente en el futuro.</p>
        </div>
      </div>

      <!-- Photo Detail Modal (High-Res Gallery Viewer with Interactive Comments & Likes) -->
      <ClientOnly>
        <Teleport to="body">
          <div v-if="selectedPhoto" class="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-0 md:p-6 select-none" @click.self="closePhotoDetail">
        
        <!-- Top bar close button -->
        <button @click="closePhotoDetail" class="absolute top-4 right-4 md:top-6 md:right-6 text-white/80 hover:text-white transition-colors z-[140] cursor-pointer p-2 rounded-full bg-black/50 md:bg-transparent backdrop-blur-md md:backdrop-blur-none" title="Cerrar (Esc)">
          <Icon name="lucide:x" class="h-6 w-6 md:h-8 md:w-8" />
        </button>

        <!-- Main Modal Container -->
        <div class="bg-black md:bg-white w-full max-w-6xl h-full md:h-[85vh] md:max-h-[85vh] rounded-none md:rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl relative" @click.stop>
          
          <!-- Left side: Photo Display with Prev/Next Navigation -->
          <div class="flex-1 bg-black flex flex-col items-center justify-center relative group select-none overflow-hidden h-full w-full">
            
            <!-- Top Counter & Price/Badge -->
            <div class="absolute top-4 left-4 z-20 flex items-center gap-2 select-none">
              <div v-if="selectedPhotoIndex >= 0" class="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-semibold text-white/90 border border-white/15 flex items-center gap-1.5 shadow-lg">
                <Icon name="lucide:image" class="w-3.5 h-3.5 text-[#3ef4a1]" />
                <span>{{ selectedPhotoIndex + 1 }} / {{ currentPhotoList.length }}</span>
              </div>
              <div v-if="selectedPhoto.price !== undefined && selectedPhoto.price > 0" class="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-bold text-emerald-400 border border-emerald-500/30 shadow-lg">
                ${{ Number(selectedPhoto.price).toFixed(2) }}
              </div>
            </div>

            <!-- Previous Button -->
            <button
              v-if="currentPhotoList.length > 1"
              @click.stop="prevPhoto"
              class="absolute left-2.5 md:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all hover:scale-110 active:scale-95 shadow-xl cursor-pointer"
              title="Foto anterior (←)"
              aria-label="Foto anterior"
            >
              <Icon name="lucide:chevron-left" class="w-5 h-5 md:w-7 md:h-7" />
            </button>

            <!-- Next Button -->
            <button
              v-if="currentPhotoList.length > 1"
              @click.stop="nextPhoto"
              class="absolute right-2.5 md:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all hover:scale-110 active:scale-95 shadow-xl cursor-pointer"
              title="Foto siguiente (→)"
              aria-label="Foto siguiente"
            >
              <Icon name="lucide:chevron-right" class="w-5 h-5 md:w-7 md:h-7" />
            </button>

            <!-- Main High-Res Photo -->
            <img
              :key="selectedPhoto.id || selectedPhoto.photoId"
              :src="selectedPhoto.watermarkedR2Url || selectedPhoto.watermarkedUrl || selectedPhoto.previewUrl || selectedPhoto.url"
              class="max-w-full max-h-[74vh] md:max-h-full object-contain select-none transition-all duration-200"
              alt="Foto ampliada"
            />

            <!-- Mobile Floating Bottom Action Bar -->
            <div class="absolute bottom-4 left-0 right-0 px-4 flex items-center justify-between md:justify-center gap-3 z-[99] pointer-events-auto">
              <div class="flex items-center gap-2 md:hidden">
                <button
                  @click.stop="handleTogglePhotoLike"
                  class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white active:scale-90 transition-all shadow-lg cursor-pointer"
                  title="Me gusta"
                >
                  <Icon name="lucide:heart" :class="['w-5 h-5', selectedPhoto.isLiked ? 'text-red-500 fill-current' : 'text-white']" />
                </button>
                <button
                  @click.stop="showMobileComments = !showMobileComments"
                  class="h-10 px-3.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center gap-1.5 text-white active:scale-90 transition-all shadow-lg cursor-pointer"
                  title="Ver comentarios"
                >
                  <Icon name="lucide:message-circle" class="w-5 h-5 text-indigo-300" />
                  <span class="text-xs font-bold">{{ comments.length }}</span>
                </button>
                <button
                  @click.stop="openSharePhotoModal"
                  class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white active:scale-90 transition-all shadow-lg cursor-pointer"
                  title="Compartir"
                >
                  <Icon name="lucide:share-2" class="w-4 h-4" />
                </button>
              </div>

              <!-- Download Button if owner / purchaser -->
              <button
                v-if="isOwnProfile || selectedPhoto.purchasedAt"
                @click.stop="downloadPhoto(selectedPhoto.photoId || selectedPhoto.id)"
                class="px-5 md:px-6 py-2.5 rounded-full font-bold shadow-lg flex items-center space-x-2 transition-all text-xs md:text-sm cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Icon name="lucide:download" class="h-4 w-4 md:h-5 md:w-5" />
                <span>Descargar Original</span>
              </button>
            </div>
          </div>

          <!-- Right side: Creator Header, Embedded CommentSection, Like/Share Toolbar -->
          <div
            :class="[
              'flex flex-col bg-white border-l border-gray-100 z-30 transition-all duration-300',
              'md:w-[380px] md:relative md:h-full md:translate-y-0 md:rounded-none',
              showMobileComments
                ? 'fixed inset-x-0 bottom-0 h-[72vh] rounded-t-3xl shadow-2xl z-[130] translate-y-0'
                : 'fixed inset-x-0 bottom-0 h-0 pointer-events-none translate-y-full md:pointer-events-auto md:h-full'
            ]"
          >
            <!-- Mobile Sheet Header -->
            <div class="md:hidden flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/80 rounded-t-3xl">
              <div class="flex items-center gap-2">
                <Icon name="lucide:message-circle" class="w-4 h-4 text-indigo-600" />
                <span class="text-sm font-bold text-gray-900">Comentarios ({{ comments.length }})</span>
              </div>
              <button @click="showMobileComments = false" class="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-200 cursor-pointer">
                <Icon name="lucide:x" class="w-5 h-5" />
              </button>
            </div>

            <!-- Creator / Header Info -->
            <div class="p-4 border-b border-gray-100 flex items-center justify-between">
              <div
                @click="goToUserProfile(selectedPhoto.photographerUsername || profile?.username)"
                class="flex items-center gap-3 cursor-pointer group truncate"
              >
                <div class="w-9 h-9 rounded-full bg-indigo-50 border border-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  <img
                    v-if="selectedPhoto.photographerProfilePhotoUrl || (profile && profile.profilePhotoUrl)"
                    :src="selectedPhoto.photographerProfilePhotoUrl || profile.profilePhotoUrl"
                    class="w-full h-full object-cover"
                  />
                  <span v-else class="text-xs font-bold text-indigo-600">
                    {{ (selectedPhoto.photographerUsername || profile?.username || 'F').charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div class="truncate">
                  <p class="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                    @{{ selectedPhoto.photographerUsername || profile?.username }}
                  </p>
                  <p class="text-xs text-gray-500 truncate">
                    {{ selectedPhoto.eventTitle || 'Moments Gallery' }}
                  </p>
                </div>
              </div>

              <!-- Close desktop button -->
              <button @click="closePhotoDetail" class="hidden md:flex text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <Icon name="lucide:x" class="w-5 h-5" />
              </button>
            </div>

            <!-- CommentSection Component -->
            <div class="flex-1 overflow-hidden">
              <CommentSection
                ref="commentSectionRef"
                :comments="comments"
                :is-submitting="postingComment"
                :current-username="authStore.user?.username || ''"
                @submit="handleAddComment"
                @delete="handleDeleteComment"
                @like="handleCommentLike"
              />
            </div>

            <!-- Desktop Action Bar (Like, Comment focus, Share) -->
            <div class="hidden md:flex p-4 border-t border-gray-100 items-center justify-between bg-white">
              <div class="flex items-center gap-4">
                <button
                  @click="handleTogglePhotoLike"
                  class="hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                  title="Me gusta"
                >
                  <Icon
                    name="lucide:heart"
                    :class="['w-6 h-6', selectedPhoto.isLiked ? 'text-red-500 fill-current' : 'text-gray-700 hover:text-gray-900']"
                  />
                </button>
                <button
                  @click="focusCommentInput"
                  class="hover:scale-110 active:scale-95 transition-transform cursor-pointer text-gray-700 hover:text-gray-900"
                  title="Comentar"
                >
                  <Icon name="lucide:message-circle" class="w-6 h-6" />
                </button>
                <button
                  @click="openSharePhotoModal"
                  class="hover:scale-110 active:scale-95 transition-transform cursor-pointer text-gray-700 hover:text-gray-900"
                  title="Compartir"
                >
                  <Icon name="lucide:share-2" class="w-6 h-6" />
                </button>
              </div>

              <div v-if="isOwnProfile || selectedPhoto.purchasedAt">
                <button
                  @click="downloadPhoto(selectedPhoto.photoId || selectedPhoto.id)"
                  class="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <Icon name="lucide:download" class="w-3.5 h-3.5" />
                  Descargar
                </button>
              </div>
            </div>

            <!-- Likes Counter & Date Footer -->
            <div class="hidden md:block px-4 pb-4 text-xs bg-white">
              <p class="font-bold text-gray-900 mb-0.5">
                {{ selectedPhoto.likesCount || 0 }} {{ selectedPhoto.likesCount === 1 ? 'me gusta' : 'me gusta' }}
              </p>
              <p class="text-[10px] text-gray-400 uppercase tracking-wider">
                {{ formatDate(selectedPhoto.createdAt || selectedPhoto.purchasedAt) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </ClientOnly>

      <!-- Followers / Following Modal -->
      <ClientOnly>
        <Teleport to="body">
          <div v-if="showFollowListModal" class="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" @click.self="closeFollowListModal">
        <div class="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
          <!-- Modal Header -->
          <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 class="text-lg font-bold text-gray-900 capitalize">{{ followModalType === 'followers' ? 'Seguidores' : 'Seguidos' }}</h3>
            <button @click="closeFollowListModal" class="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100">
              <Icon name="lucide:x" class="w-5 h-5" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="flex-1 overflow-y-auto p-6 space-y-4">
            <div v-if="followListLoading" class="flex flex-col items-center justify-center py-10">
              <div class="animate-spin rounded-full h-7 w-7 border-b-2 border-indigo-600 mb-2"></div>
              <span class="text-xs text-gray-400">Cargando lista...</span>
            </div>

            <div v-else-if="followList.length === 0" class="text-center py-10 text-gray-400">
              <Icon :name="followModalType === 'followers' ? 'lucide:users' : 'lucide:user-plus'" class="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p class="text-sm">Sin {{ followModalType === 'followers' ? 'seguidores' : 'seguidos' }} aún.</p>
            </div>

            <div v-else class="space-y-3.5">
              <div v-for="u in followList" :key="u.id" class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 cursor-pointer overflow-hidden flex-1 min-w-0" @click="goToUserProfile(u.username)">
                  <div class="w-10 h-10 rounded-full overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center flex-shrink-0">
                    <img v-if="u.profilePhotoUrl" :src="u.profilePhotoUrl" class="w-full h-full object-cover" />
                    <Icon v-else name="lucide:user" class="text-gray-400 w-5 h-5" />
                  </div>
                  <div class="truncate">
                    <p class="text-sm font-bold text-gray-900 truncate hover:text-indigo-600 transition-colors">@{{ u.username }}</p>
                    <span class="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                      {{ u.role === 'PHOTOGRAPHER' ? 'Fotógrafo' : 'Coleccionista' }}
                    </span>
                  </div>
                </div>

                <!-- Follow / Unfollow user in modal -->
                <button
                  v-if="authStore.isAuthenticated && authStore.user?.username !== u.username && u.role === 'PHOTOGRAPHER' && u.role !== 'ADMIN' && (u.username || '').toLowerCase() !== 'admin' && (u.username || '').toLowerCase() !== 'superadmin'"
                  @click="toggleFollowUser(u)"
                  :class="[
                    'px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex-shrink-0 active:scale-95 shadow-sm',
                    u.isFollowing 
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200' 
                      : 'bg-black text-white hover:bg-gray-800'
                  ]"
                >
                  {{ u.isFollowing ? 'Dejar de seguir' : 'Seguir' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
        </Teleport>
      </ClientOnly>

      <!-- Send Event / Photo to Chat Modal -->
      <SendEventToChatModal
        v-model="showShareModal"
        :event="shareEventData"
        :event-id="shareEventData?.id"
      />
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'
import CommentSection from '~/components/CommentSection.vue'
import SendEventToChatModal from '~/components/chat/SendEventToChatModal.vue'
import { formatColombiaDate } from '~/utils/date'
import { triggerDirectDownload, triggerBlobDownload, downloadMultiplePhotos } from '~/utils/download'
import { useBulkPhotoDownload } from '~/composables/useBulkPhotoDownload'
import { useConfirm } from '~/composables/useConfirm'

// Module-level in-memory cache for profiles across navigation (SWR)
const profileCache = new Map()
const PROFILE_CACHE_TTL = 3 * 60 * 1000 // 3 minutes

const props = defineProps({
  targetUsername: {
    type: String,
    default: ''
  }
})

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const config = useRuntimeConfig()
const toast = useToast()

// Resolve active username from prop or route parameter
const activeUsername = computed(() => {
  return props.targetUsername || route.params.username || ''
})

// State
const profile = ref(null)
const events = ref([])
const collection = ref([])
const photographerPhotos = ref([])
const loading = ref(true)
const loadingEvents = ref(false)
const loadingCollection = ref(false)
const loadingPhotographerPhotos = ref(false)
const initialTabParam = route.query.tab ? String(route.query.tab) : null
const currentTab = ref(initialTabParam && ['events', 'photos', 'collection', 'saved'].includes(initialTabParam) ? initialTabParam : 'events')
const selectedPhotoIndex = ref(-1)

function switchTab(tab) {
  cancelSelection()
  currentTab.value = tab
  router.replace({
    query: {
      ...route.query,
      tab
    }
  })
}

watch(() => route.query.tab, (newTab) => {
  if (newTab && typeof newTab === 'string' && ['events', 'photos', 'collection', 'saved'].includes(newTab)) {
    currentTab.value = newTab
  }
})

// Comments & Interaction State
const comments = ref([])
const loadingComments = ref(false)
const postingComment = ref(false)
const showMobileComments = ref(false)
const commentSectionRef = ref(null)

// Share Modal State
const showShareModal = ref(false)
const shareEventData = ref(null)

const isPhotographer = computed(() => {
  if (!profile.value) return false
  return profile.value.role === 'PHOTOGRAPHER'
})

const isOwnProfile = computed(() => {
  if (!authStore.isAuthenticated || !authStore.user?.username) return false
  const currentParam = String(activeUsername.value || '').toLowerCase()
  return authStore.user.username.toLowerCase() === currentParam
})

const isAdminProfile = computed(() => {
  if (!profile.value) return false
  const name = String(profile.value.username || '').toLowerCase()
  return profile.value.role === 'ADMIN' || name === 'admin' || name === 'superadmin'
})

// Unified list of photos displayed on profile (photographer's portfolio or user's collection)
const currentPhotoList = computed(() => {
  if (isPhotographer.value && photographerPhotos.value.length > 0) {
    return photographerPhotos.value
  }
  if (collection.value.length > 0) {
    return collection.value
  }
  return photographerPhotos.value
})

const loadingPhotos = computed(() => loadingCollection.value || loadingPhotographerPhotos.value)

const selectedPhoto = computed(() => {
  if (selectedPhotoIndex.value >= 0 && selectedPhotoIndex.value < currentPhotoList.value.length) {
    return currentPhotoList.value[selectedPhotoIndex.value]
  }
  return null
})

// Followers / Following Modal State
const showFollowListModal = ref(false)
const followModalType = ref('followers')
const followList = ref([])
const followListLoading = ref(false)
const followActionLoading = ref(false)

// Lifecycle
onMounted(async () => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown)
  }
  await loadFullProfile()
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeyDown)
  }
  document.body.style.overflow = ''
})

watch(() => activeUsername.value, async (newVal) => {
  if (newVal) {
    selectedPhotoIndex.value = -1
    comments.value = []
    showMobileComments.value = false
    closeFollowListModal()
    const cached = profileCache.get(newVal.toLowerCase())
    if (!cached) {
      profile.value = null
      events.value = []
      collection.value = []
      photographerPhotos.value = []
    }
    await loadFullProfile()
  }
})

// Core Profile Loader
async function loadFullProfile() {
  const username = activeUsername.value
  if (!username) return

  const cacheKey = username.toLowerCase()
  const cached = profileCache.get(cacheKey)

  if (cached) {
    profile.value = cached.profile
    events.value = cached.events || []
    collection.value = cached.collection || []
    photographerPhotos.value = cached.photographerPhotos || []
    loading.value = false
    // If cached within the last 30s, reuse without redundant background re-fetch
    if (Date.now() - cached.cachedAt < 30 * 1000) {
      return
    }
  } else {
    loading.value = true
  }

  try {
    const headers = authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {}
    const data = await $fetch(`${config.public.apiBase}/users/profile/${encodeURIComponent(username)}`, {
      headers
    })
    profile.value = data

    // Set initial tab based on route query or role
    const requestedTab = route.query.tab ? String(route.query.tab) : null
    if (requestedTab && ['events', 'photos', 'collection', 'saved'].includes(requestedTab)) {
      currentTab.value = requestedTab
    } else if (data.role === 'PHOTOGRAPHER') {
      currentTab.value = 'events'
    } else {
      currentTab.value = 'collection'
    }

    // Role-specific targeted fetching to avoid redundant requests
    const tasks = []
    if (data.role === 'PHOTOGRAPHER') {
      tasks.push(fetchEvents())
      tasks.push(fetchPhotographerPhotos())
    } else {
      tasks.push(fetchCollection())
    }
    await Promise.allSettled(tasks)

    // Update in-memory SWR cache
    profileCache.set(cacheKey, {
      profile: profile.value,
      events: events.value,
      collection: collection.value,
      photographerPhotos: photographerPhotos.value,
      cachedAt: Date.now()
    })

    // If events exist and NO specific tab was requested in the URL, ensure default to events
    if (!requestedTab && events.value.length > 0 && currentTab.value !== 'events' && currentPhotoList.value.length === 0) {
      currentTab.value = 'events'
    }
  } catch (e) {
    console.error('Error fetching profile:', e)
    if (!profile.value) {
      profile.value = null
    }
  } finally {
    loading.value = false
  }
}

// Fetch Photographer Events/Albums
async function fetchEvents() {
  if (!profile.value?.id) return
  loadingEvents.value = true
  try {
    const headers = authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {}
    const data = await $fetch(`${config.public.apiBase}/events/photographer/${profile.value.id}`, {
      headers
    })
    const list = Array.isArray(data) ? data : []
    // If visitor (not owner and not admin), filter out private/unlisted albums
    if (!isOwnProfile.value && !authStore.isAdmin) {
      events.value = list.filter(e => !e.isPrivate && !e.private && e.accessType !== 'UNLISTED' && e.accessType !== 'RESTRICTED')
    } else {
      events.value = list
    }
  } catch (e) {
    console.error('Error fetching photographer events:', e)
    events.value = []
  } finally {
    loadingEvents.value = false
  }
}

// Fetch Purchased Photos Collection
async function fetchCollection() {
  const username = activeUsername.value
  if (!username) return
  loadingCollection.value = true
  try {
    const headers = authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {}
    const data = await $fetch(`${config.public.apiBase}/users/profile/${encodeURIComponent(username)}/collection`, {
      headers
    })
    collection.value = Array.isArray(data) ? data : []
  } catch (e) {
    console.error('Error fetching collection:', e)
    collection.value = []
  } finally {
    loadingCollection.value = false
  }
}

// Fetch Photographer's Individual Published Photos
async function fetchPhotographerPhotos() {
  const username = activeUsername.value
  if (!username) return
  loadingPhotographerPhotos.value = true
  try {
    const headers = authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {}
    const data = await $fetch(`${config.public.apiBase}/photos/photographer/${encodeURIComponent(username)}`, {
      headers
    })
    let list = []
    if (data && Array.isArray(data.content)) {
      list = data.content
    } else if (Array.isArray(data)) {
      list = data
    } else {
      list = []
    }
    
    // If visitor, ensure no private event photos leak into the profile
    if (!isOwnProfile.value && !authStore.isAdmin) {
      photographerPhotos.value = list.filter(p => {
        if (!p.event) return true
        return !p.event.isPrivate && !p.event.private && p.event.accessType !== 'UNLISTED' && p.event.accessType !== 'RESTRICTED' && !p.event.hasPassword
      })
    } else {
      photographerPhotos.value = list
    }
  } catch (e) {
    console.error('Error fetching photographer photos:', e)
    photographerPhotos.value = []
  } finally {
    loadingPhotographerPhotos.value = false
  }
}

// Navigation & Actions
function getEventCover(event) {
  if (event.coverPhotoUrl) return event.coverPhotoUrl
  if (event.previewPhotos && event.previewPhotos.length > 0) return event.previewPhotos[0]
  return null
}

function goToEvent(event) {
  const identifier = event.uuid || event.id
  router.push(`/marketplace/events/${identifier}`)
}

function openChatWithUser() {
  if (!authStore.isAuthenticated) {
    toast.error('Inicia sesión', 'Debes iniciar sesión para enviar mensajes.')
    router.push('/login')
    return
  }
  if (!profile.value?.username) return
  router.push(`/chat?user=${encodeURIComponent(profile.value.username)}`)
}

function copyProfileLink() {
  if (typeof window !== 'undefined') {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Enlace copiado', 'El enlace de este perfil se copió al portapapeles.')
  }
}

// Follow / Unfollow Profile
async function toggleFollowProfile() {
  if (!authStore.isAuthenticated) {
    toast.error('Inicia sesión', 'Debes iniciar sesión para seguir usuarios.')
    router.push('/login')
    return
  }
  if (!profile.value || followActionLoading.value) return

  followActionLoading.value = true
  const previousState = profile.value.isFollowing
  const previousCount = profile.value.followerCount || 0
  
  // Optimistic update
  profile.value.isFollowing = !previousState
  profile.value.followerCount = previousState ? Math.max(0, previousCount - 1) : previousCount + 1

  try {
    const method = previousState ? 'DELETE' : 'POST'
    await $fetch(`${config.public.apiBase}/users/${profile.value.id}/follow`, {
      method,
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    toast.success(
      profile.value.isFollowing ? '¡Siguiendo!' : 'Dejaste de seguir',
      profile.value.isFollowing
        ? `Ahora sigues a @${profile.value.username}`
        : `Has dejado de seguir a @${profile.value.username}`
    )

    const cacheKey = String(activeUsername.value).toLowerCase()
    if (profileCache.has(cacheKey)) {
      const c = profileCache.get(cacheKey)
      c.profile = { ...profile.value }
    }
  } catch (error) {
    profile.value.isFollowing = previousState
    profile.value.followerCount = previousCount
    console.error('Error toggling follow status:', error)
    toast.error('Error', 'No se pudo actualizar el estado de seguimiento.')
  } finally {
    followActionLoading.value = false
  }
}

// Followers / Following Modal Logic
async function openFollowModal(type) {
  followModalType.value = type
  showFollowListModal.value = true
  followListLoading.value = true
  try {
    const encodedUsername = encodeURIComponent(activeUsername.value)
    const data = await $fetch(`${config.public.apiBase}/users/profile/${encodedUsername}/${type}`, {
      headers: authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {}
    })
    followList.value = Array.isArray(data) ? data : []
  } catch (error) {
    console.error('Error fetching follow list:', error)
    toast.error('Error', 'No se pudo cargar la lista.')
    followList.value = []
  } finally {
    followListLoading.value = false
  }
}

function closeFollowListModal() {
  showFollowListModal.value = false
  followList.value = []
}

function goToUserProfile(targetUsername) {
  closeFollowListModal()
  router.push(`/profile/${encodeURIComponent(targetUsername)}`)
}

async function toggleFollowUser(user) {
  if (!authStore.isAuthenticated) {
    toast.error('Inicia sesión', 'Debes iniciar sesión para seguir usuarios.')
    router.push('/login')
    return
  }
  try {
    const method = user.isFollowing ? 'DELETE' : 'POST'
    await $fetch(`${config.public.apiBase}/users/${user.id}/follow`, {
      method,
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    user.isFollowing = !user.isFollowing
    user.followerCount = (user.followerCount || 0) + (user.isFollowing ? 1 : -1)
    if (profile.value && profile.value.id === user.id) {
      profile.value.isFollowing = user.isFollowing
      profile.value.followerCount = user.followerCount
    }
  } catch (error) {
    console.error('Error toggling follow user:', error)
    toast.error('Error', 'No se pudo actualizar el seguimiento.')
  }
}

// Photo Viewer Modal
function openPhotoDetail(photo) {
  const pId = photo.id || photo.photoId
  const idx = currentPhotoList.value.findIndex(p => (p.id || p.photoId) === pId)
  selectedPhotoIndex.value = idx !== -1 ? idx : 0
  comments.value = []
  showMobileComments.value = false
  document.body.style.overflow = 'hidden'
  fetchComments(pId)
}

function closePhotoDetail() {
  selectedPhotoIndex.value = -1
  comments.value = []
  showMobileComments.value = false
  document.body.style.overflow = ''
}

function prevPhoto() {
  if (currentPhotoList.value.length <= 1) return
  if (selectedPhotoIndex.value > 0) {
    selectedPhotoIndex.value--
  } else {
    selectedPhotoIndex.value = currentPhotoList.value.length - 1
  }
  onPhotoChanged()
}

function nextPhoto() {
  if (currentPhotoList.value.length <= 1) return
  if (selectedPhotoIndex.value < currentPhotoList.value.length - 1) {
    selectedPhotoIndex.value++
  } else {
    selectedPhotoIndex.value = 0
  }
  onPhotoChanged()
}

function onPhotoChanged() {
  const photo = selectedPhoto.value
  if (!photo) return
  comments.value = []
  showMobileComments.value = false
  fetchComments(photo.id || photo.photoId)
}

function handleKeyDown(e) {
  if (selectedPhotoIndex.value === -1) return
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) {
    return
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    prevPhoto()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    nextPhoto()
  } else if (e.key === 'Escape') {
    e.preventDefault()
    closePhotoDetail()
  }
}

// Comments & Likes API Handlers
async function fetchComments(photoId) {
  if (!photoId) return
  loadingComments.value = true
  try {
    const headers = authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {}
    const data = await $fetch(`${config.public.apiBase}/comments/photo/${photoId}`, { headers })
    comments.value = Array.isArray(data) ? data : []
  } catch (err) {
    console.error('Error fetching comments:', err)
    comments.value = []
  } finally {
    loadingComments.value = false
  }
}

async function handleAddComment(content) {
  const photo = selectedPhoto.value
  if (!photo || !content || postingComment.value) return
  if (!authStore.isAuthenticated) {
    toast.info('Inicia sesión', 'Debes iniciar sesión para comentar.')
    router.push('/login')
    return
  }
  const photoId = photo.id || photo.photoId
  postingComment.value = true
  try {
    const newComment = await $fetch(`${config.public.apiBase}/comments/photo/${photoId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
        'Content-Type': 'application/json'
      },
      body: { content }
    })
    if (newComment) {
      comments.value.unshift(newComment)
      photo.commentsCount = (photo.commentsCount || 0) + 1
      toast.success('Comentario publicado')
      commentSectionRef.value?.clearInput()
    }
  } catch (err) {
    console.error('Error posting comment:', err)
    toast.error('Error al comentar', err?.data?.message || err?.message || 'No se pudo publicar el comentario')
  } finally {
    postingComment.value = false
  }
}

async function handleDeleteComment(commentId) {
  const photo = selectedPhoto.value
  if (!photo || !commentId) return
  try {
    await $fetch(`${config.public.apiBase}/comments/${commentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    comments.value = comments.value.filter(c => c.id !== commentId)
    if (photo.commentsCount && photo.commentsCount > 0) {
      photo.commentsCount--
    }
    toast.success('Comentario eliminado')
  } catch (err) {
    console.error('Error deleting comment:', err)
    toast.error('Error', 'No se pudo eliminar el comentario')
  }
}

async function handleCommentLike(commentId) {
  if (!authStore.isAuthenticated) {
    toast.info('Inicia sesión', 'Debes iniciar sesión para dar me gusta.')
    router.push('/login')
    return
  }
  try {
    const res = await $fetch(`${config.public.apiBase}/comments/${commentId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    const comment = comments.value.find(c => c.id === commentId)
    if (comment && res) {
      comment.isLiked = res.isLiked
      comment.likesCount = res.likesCount
    }
  } catch (err) {
    console.error('Error liking comment:', err)
  }
}

async function handleTogglePhotoLike() {
  const photo = selectedPhoto.value
  if (!photo) return
  if (!authStore.isAuthenticated) {
    toast.info('Inicia sesión', 'Debes iniciar sesión para dar me gusta.')
    router.push('/login')
    return
  }
  const photoId = photo.id || photo.photoId
  try {
    const res = await $fetch(`${config.public.apiBase}/photos/${photoId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    if (res) {
      photo.isLiked = res.liked !== undefined ? res.liked : res.isLiked
      photo.likesCount = res.likesCount !== undefined ? res.likesCount : (photo.likesCount || 0)
    }
  } catch (err) {
    console.error('Error liking photo:', err)
    toast.error('Error', 'No se pudo actualizar el like.')
  }
}

function focusCommentInput() {
  showMobileComments.value = true
  setTimeout(() => {
    commentSectionRef.value?.focusInput()
  }, 100)
}

function openSharePhotoModal() {
  const photo = selectedPhoto.value
  if (!photo) return
  shareEventData.value = {
    id: photo.eventId || null,
    uuid: photo.eventId || null,
    title: photo.eventTitle || `Foto de @${photo.photographerUsername || profile.value?.username || 'usuario'}`,
    description: `Foto compartida de ${photo.photographerUsername ? '@' + photo.photographerUsername : 'Moments'}`,
    coverPhotoUrl: photo.watermarkedR2Url || photo.watermarkedUrl || photo.previewUrl || photo.url,
    photographerUsername: photo.photographerUsername || profile.value?.username
  }
  showShareModal.value = true
}

// --- Photo selection (own collection): hide or download several photos at once ---
const bulkDownload = useBulkPhotoDownload()
const { confirm } = useConfirm()
const isSelecting = ref(false)
const selectedPhotoIds = ref([])
const selectionBusy = ref(false)

const canSelectPhotos = computed(() => isOwnProfile.value && currentTab.value === 'collection' && collection.value.length > 0)
const allSelected = computed(() => currentPhotoList.value.length > 0 && selectedPhotoIds.value.length === currentPhotoList.value.length)

function photoKey(photo) {
  return photo?.photoId ?? photo?.id
}

function isPhotoSelected(photo) {
  return selectedPhotoIds.value.includes(photoKey(photo))
}

function startSelection() {
  selectedPhotoIds.value = []
  isSelecting.value = true
}

function cancelSelection() {
  isSelecting.value = false
  selectedPhotoIds.value = []
}

function togglePhotoSelection(photo) {
  const id = photoKey(photo)
  if (id == null) return
  const idx = selectedPhotoIds.value.indexOf(id)
  if (idx > -1) selectedPhotoIds.value.splice(idx, 1)
  else selectedPhotoIds.value.push(id)
}

function toggleSelectAll() {
  selectedPhotoIds.value = allSelected.value ? [] : currentPhotoList.value.map(photoKey).filter(id => id != null)
}

async function hideSelectedPhotos() {
  const ids = [...selectedPhotoIds.value]
  if (!ids.length) return
  const ok = await confirm({
    title: ids.length === 1 ? '¿Ocultar esta foto?' : `¿Ocultar ${ids.length} fotos?`,
    message: 'Dejarán de verse en tu perfil. Puedes restaurarlas cuando quieras desde tu panel, en Fotos Ocultas.',
    confirmText: 'Ocultar',
    cancelText: 'Cancelar',
    icon: 'lucide:eye-off'
  })
  if (!ok) return

  selectionBusy.value = true
  try {
    const headers = { Authorization: `Bearer ${authStore.token}` }
    const current = await $fetch(`${config.public.apiBase}/users/settings/hidden-photos`, { headers })
    const merged = Array.from(new Set([...(Array.isArray(current) ? current : []), ...ids]))
    await $fetch(`${config.public.apiBase}/users/settings/hidden-photos`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: merged
    })
    collection.value = collection.value.filter(p => !ids.includes(photoKey(p)))
    profileCache.delete(String(activeUsername.value).toLowerCase())
    toast.success('Fotos ocultadas', ids.length === 1 ? 'La foto ya no se ve en tu perfil.' : `${ids.length} fotos ya no se ven en tu perfil.`)
    cancelSelection()
  } catch (e) {
    console.error(e)
    toast.error('Error', 'No se pudieron ocultar las fotos.')
  } finally {
    selectionBusy.value = false
  }
}

async function downloadSelectedPhotos() {
  const ids = [...selectedPhotoIds.value]
  if (!ids.length) return
  if (ids.length === 1) {
    await downloadPhoto(ids[0])
    cancelSelection()
    return
  }

  selectionBusy.value = true
  try {
    // Phones: save every photo straight to the gallery (native share sheet)
    const items = ids.map((id, i) => ({ photoId: id, filename: `Moments_Foto_${i + 1}.jpg` }))
    if (await bulkDownload.tryMobileSave(items)) {
      cancelSelection()
      return
    }

    // Desktop / fallback: one ZIP file
    try {
      const blob = await $fetch(`${config.public.apiBase}/photos/download-zip`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authStore.token}` },
        body: { photoIds: ids },
        responseType: 'blob'
      })
      if (blob && blob.size > 0 && !String(blob.type || '').includes('json')) {
        triggerBlobDownload(blob, 'Moments_Fotos.zip')
        toast.success('Descargando', `${ids.length} fotos en un archivo ZIP.`)
        cancelSelection()
        return
      }
    } catch (zipErr) {
      console.warn('ZIP download failed, downloading one by one:', zipErr)
    }

    // Last resort: one file at a time
    const headers = { Authorization: `Bearer ${authStore.token}` }
    const resolved = await Promise.all(ids.map(async (id, i) => {
      try {
        const res = await $fetch(`${config.public.apiBase}/photos/${id}/download`, { headers })
        const url = res?.presignedUrl || res
        return typeof url === 'string' ? { url, filename: `Moments_Foto_${i + 1}.jpg` } : null
      } catch {
        return null
      }
    }))
    const items2 = resolved.filter(Boolean)
    if (!items2.length) throw new Error('No download URLs')
    toast.info('Descargando', `Descargando ${items2.length} fotos...`)
    await downloadMultiplePhotos(items2, 700)
    cancelSelection()
  } catch (e) {
    console.error(e)
    toast.error('Error', 'No se pudieron descargar las fotos.')
  } finally {
    selectionBusy.value = false
  }
}

async function downloadPhoto(photoId) {
  try {
    toast.info('Iniciando descarga', 'Preparando archivo original...')
    const res = await $fetch(`${config.public.apiBase}/photos/${photoId}/download`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    const downloadUrl = res?.presignedUrl || res
    
    if (downloadUrl && typeof downloadUrl === 'string') {
      const filename = `moment-photo-${photoId}.jpg`
      triggerDirectDownload(downloadUrl, filename)
      toast.success('Descargando', 'Tu fotografía se está guardando.')
    } else {
      toast.error('Error', 'No se pudo obtener el enlace de descarga.')
    }
  } catch (e) {
    if (e?.response?.status === 404 || e?.status === 404 || e?.data?.status === 404) {
      toast.error('Recurso no encontrado', 'Esta fotografía fue eliminada por el fotógrafo y ya no está disponible.')
    } else {
      toast.error('Error', 'No se pudo descargar la foto.')
    }
    console.error(e)
  }
}

function formatDate(dateString) {
  return formatColombiaDate(dateString)
}
</script>

<style scoped>
.selection-bar-enter-active,
.selection-bar-leave-active {
  transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.selection-bar-enter-from,
.selection-bar-leave-to {
  opacity: 0;
  transform: translateY(16px);
}
</style>
