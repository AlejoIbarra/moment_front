<template>
  <!-- Cart Drawer -->
  <ClientOnly>
    <Teleport to="body">
      <div v-if="cartStore.showCart" class="fixed inset-0 z-[200] overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
    <div class="absolute inset-0 overflow-hidden">
      <!-- Background backdrop -->
      <div @click="cartStore.showCart = false" class="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity animate-fade-in" aria-hidden="true"></div>

      <div class="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div class="pointer-events-auto w-screen max-w-md animate-slide-in">
          <div class="flex h-full flex-col bg-white shadow-xl">
            <div class="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
              <div class="flex items-start justify-between">
                <div>
                  <h2 class="text-lg font-bold text-gray-900" id="slide-over-title">{{ $t('cart.title') }} 🛒</h2>
                  <div class="mt-1 flex items-center gap-2">
                    <span 
                      class="text-[11px] font-bold px-2 py-0.5 rounded-full"
                      :class="cartStore.totalPhotosCount > 20 ? 'bg-red-100 text-red-700' : cartStore.totalPhotosCount === 20 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-50 text-emerald-700'"
                    >
                      {{ cartStore.totalPhotosCount }}/20 {{ $t('cart.photos_count') }}
                    </span>
                    <span v-if="cartStore.totalPhotosCount >= 20" class="text-[11px] text-amber-600 font-medium">{{ $t('cart.limit_reached') }}</span>
                  </div>
                </div>
                <div class="ml-3 flex h-7 items-center gap-2">
                  <button @click="cartStore.showCart = false" type="button" class="relative -m-2 p-2 text-gray-400 hover:text-gray-500 cursor-pointer">
                    <span class="sr-only">Close panel</span>
                    <Icon name="lucide:x" class="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div class="mt-8">
                <div class="flow-root">
                  <ul role="list" class="-my-6 divide-y divide-gray-200">
                    <li v-for="item in cartStore.items" :key="item.id" class="flex py-6">
                      <div class="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                        <img :src="item.type === 'package' ? (item.photos[0]?.watermarkedR2Url || item.photos[0]?.watermarkedUrl) : (item.watermarkedR2Url || item.watermarkedUrl)" alt="Item image" class="h-full w-full object-cover object-center" />
                      </div>

                      <div class="ml-4 flex flex-1 flex-col">
                        <div>
                          <div class="flex justify-between text-base font-semibold text-gray-900">
                            <h3 class="text-sm font-bold text-gray-900">
                              {{ item.type === 'package' ? `${$t('cart.package')}: ${item.package.name}` : `${$t('cart.photo')} #${item.id}` }}
                            </h3>
                            <p class="ml-4 text-sm font-bold text-[#3ef4a1]">${{ Number(item.price).toLocaleString('es-CO') }}</p>
                          </div>
                          <p class="mt-1 text-[11px] text-gray-500">{{ $t('cart.photographer') }}: {{ item.event?.photographer?.username || 'Asignado' }}</p>
                          <p class="mt-0.5 text-[11px] text-gray-500">
                            {{ item.type === 'package' ? `${item.photos.length} ${$t('cart.selected_photos')}` : `${$t('cart.event')}: ${item.event?.title || 'Galería'}` }}
                          </p>
                        </div>
                        <div class="flex flex-1 items-end justify-between text-sm">
                          <button @click="cartStore.removeFromCart(item.id)" type="button" class="font-bold text-red-500 hover:text-red-700 text-xs flex items-center gap-1">
                            <Icon name="lucide:trash-2" class="w-3.5 h-3.5" />
                            {{ $t('cart.remove') }}
                          </button>
                        </div>
                      </div>
                    </li>
                  </ul>
                  <div v-if="cartStore.items.length === 0" class="text-center py-16 text-gray-400">
                    <Icon name="lucide:shopping-cart" class="w-12 h-12 mx-auto mb-2 opacity-30" />
                    <p class="text-sm font-medium">{{ $t('cart.empty') }}</p>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="cartStore.items.length > 0" class="border-t border-gray-200 px-4 py-6 sm:px-6 bg-gray-50/50">
              <!-- Coupon input -->
              <div class="mb-4">
                <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">{{ $t('cart.coupon_title') }}</label>
                <div class="flex gap-2">
                  <input
                    v-model="cartStore.giftCardCode"
                    @keyup.enter="handleApplyCoupon"
                    type="text"
                    :placeholder="$t('cart.coupon_placeholder')"
                    class="flex-1 min-w-0 rounded-xl border border-gray-200 px-3 py-2 text-sm uppercase font-mono tracking-wider focus:border-[#3ef4a1] focus:ring-[#3ef4a1] bg-white"
                  />
                  <button
                    @click="handleApplyCoupon"
                    :disabled="!cartStore.giftCardCode?.trim() || cartStore.isValidatingGiftCard"
                    class="px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all disabled:opacity-40 flex items-center gap-1.5 shrink-0"
                  >
                    <Icon v-if="cartStore.isValidatingGiftCard" name="lucide:loader-2" class="w-3.5 h-3.5 animate-spin" />
                    <span>{{ cartStore.isValidatingGiftCard ? $t('cart.validating') : $t('cart.apply') }}</span>
                  </button>
                </div>

                <!-- Applied coupon pill -->
                <div v-if="cartStore.appliedGiftCard" class="mt-2.5 flex items-center justify-between text-xs bg-emerald-50 text-emerald-800 px-3 py-2 rounded-xl border border-emerald-200">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <Icon name="lucide:check-circle" class="w-4 h-4 text-emerald-600 shrink-0" />
                    <span class="truncate">
                      Cupón <strong>{{ cartStore.appliedGiftCard.code }}</strong>:
                      {{ (cartStore.appliedGiftCard.cardType === 'PHOTOS' && (!cartStore.appliedGiftCard.amount || Number(cartStore.appliedGiftCard.amount) <= 0)) ? ((cartStore.appliedGiftCard.photosRemaining ?? cartStore.appliedGiftCard.photoCount) === 1 ? '1 foto de regalo' : `${cartStore.appliedGiftCard.photosRemaining || cartStore.appliedGiftCard.photoCount} fotos de regalo`) : `$${Number(cartStore.appliedGiftCard.amount || 0).toLocaleString('es-CO')} de saldo` }}
                    </span>
                  </div>
                  <button @click="cartStore.removeGiftCard" class="text-xs font-bold text-red-500 hover:text-red-700 ml-2 shrink-0">
                    {{ $t('cart.remove') }}
                  </button>
                </div>

                <!-- Coupon error feedback -->
                <div v-else-if="cartStore.giftCardError" class="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                  <Icon name="lucide:alert-circle" class="w-3.5 h-3.5 shrink-0" />
                  <span>{{ cartStore.giftCardError }}</span>
                </div>
              </div>

              <div class="space-y-2 border-t border-gray-100 pt-4 text-sm">
                <div class="flex justify-between text-gray-600">
                  <span>{{ $t('cart.subtotal') }}</span>
                  <span class="font-medium">${{ cartStore.subtotal.toLocaleString('es-CO') }}</span>
                </div>


                <!-- Coupon discount line -->
                <div v-if="cartStore.couponDiscount > 0" class="flex justify-between items-center text-emerald-700 font-semibold bg-emerald-50/80 px-2.5 py-1.5 rounded-lg border border-emerald-200/60">
                  <span class="flex items-center gap-1.5 text-xs">
                    <span class="bg-emerald-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-sm">🎁 CUPÓN</span>
                    {{ $t('cart.discount') }} {{ cartStore.appliedGiftCard?.code ? `(${cartStore.appliedGiftCard.code})` : '' }}
                  </span>
                  <span class="text-xs font-bold">-${{ cartStore.couponDiscount.toLocaleString('es-CO') }}</span>
                </div>

                <div class="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-100">
                  <span>{{ $t('cart.total') }}</span>
                  <span class="text-[#10b981]">${{ cartStore.total.toLocaleString('es-CO') }}</span>
                </div>
              </div>
              <p class="mt-1 text-[10px] text-gray-400">El cargo final e impuestos de plataforma se aplican al pagar.</p>
              
              <div v-if="cartStore.totalPhotosCount > 20" class="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-bold flex items-center gap-2">
                <Icon name="lucide:alert-triangle" class="w-4 h-4 shrink-0 text-red-500" />
                El límite máximo por compra es de 20 fotos (tienes {{ cartStore.totalPhotosCount }} fotos). Elimina algunas para poder pagar.
              </div>

              <!-- Only show minimum threshold if user DOES NOT have a coupon code -->
              <div v-if="!hasCouponOrGift && cartStore.total > 0 && cartStore.total < 10000" class="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-xs font-bold flex items-center gap-2">
                <Icon name="lucide:alert-circle" class="w-4 h-4 shrink-0" />
                El valor mínimo de compra para pasarela es de $10.000 COP (o puedes usar un cupón)
              </div>

              <div class="mt-6">
                <button
                  @click="handleCartCheckout"
                  :disabled="cartStore.loading || cartStore.totalPhotosCount > 20 || (!hasCouponOrGift && cartStore.total > 0 && cartStore.total < 10000)"
                  class="flex w-full items-center justify-center rounded-xl bg-[#3ef4a1] px-6 py-3 text-sm font-bold text-slate-900 shadow-lg hover:bg-[#3ef4a1]/90 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  {{ cartStore.loading ? 'Procesando...' : (cartStore.total === 0 ? 'Obtener Fotos con Cupón ($0 COP)' : `Pagar $${cartStore.total.toLocaleString('es-CO')} COP`) }}
                </button>

                <!-- Clear cart: full-width secondary button -->
                <button
                  @click="handleClearCart"
                  type="button"
                  :disabled="cartStore.loading"
                  class="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-bold text-red-600 hover:bg-red-50 hover:border-red-300 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Icon name="lucide:trash-2" class="w-4 h-4" />
                  {{ $t('cart.clear_cart') || 'Vaciar Carrito' }}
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
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const cartStore = useCartStore()
const router = useRouter()
const toast = useToast()
const { triggerSuccess } = usePurchaseSuccess()
const { $api } = useNuxtApp()

const hasCouponOrGift = computed(() => {
  return Boolean(cartStore.appliedGiftCard || cartStore.giftCardCode?.trim())
})

async function handleApplyCoupon() {
  if (!cartStore.giftCardCode?.trim()) return
  const res = await cartStore.validateGiftCard()
  if (res.success) {
    toast.success('Cupón aplicado', `Se ha aplicado el cupón ${res.data.code}.`)
  } else {
    toast.error('Cupón no válido', res.message || 'El cupón no pudo ser aplicado.')
  }
}

const authRedirect = useAuthRedirect()
const { confirm: appConfirm } = useConfirm()

async function handleClearCart() {
  if (!cartStore.items.length) return
  let confirmed = false
  try {
    confirmed = await appConfirm({
      title: '¿Vaciar carrito?',
      message: '¿Estás seguro de que deseas eliminar todas las fotos de tu carrito?',
      confirmText: 'Sí, vaciar',
      cancelText: 'Cancelar',
      icon: 'lucide:trash-2'
    })
  } catch (e) {
    confirmed = window.confirm('¿Estás seguro de que deseas eliminar todas las fotos de tu carrito?')
  }
  if (confirmed) {
    cartStore.clearCart()
    toast.info('Carrito vaciado', 'Se han eliminado todas las fotos de tu carrito.')
  }
}

async function handleCartCheckout() {
  if (!authStore.isAuthenticated) {
    toast.warning('Inicia sesión', 'Debes iniciar sesión para comprar.')
    const target = (typeof window !== 'undefined') ? (window.location.pathname + window.location.search) : '/marketplace'
    authRedirect.saveIntendedRedirect(target)
    router.push({ path: '/login', query: { redirect: target } })
    return
  }

  if (cartStore.totalPhotosCount > 20) {
    toast.warning('Límite de fotos superado', 'El límite máximo por compra es de 20 fotos. Por favor elimina fotos del carrito.')
    return
  }

  try {
    const purchasedItems = [...cartStore.items]
    const data = await cartStore.checkout()

    if (data.fullyCovered) {
      cartStore.clearCart()
      cartStore.showCart = false
      
      const photos = purchasedItems.flatMap(item => {
        if (item.type === 'package') return item.photos || []
        return [item]
      })

      triggerSuccess({
        title: '¡Compra del Carrito Exitosa!',
        subtitle: `Has adquirido ${photos.length || purchasedItems.length} fotografías en máxima calidad.`,
        photos: photos,
        presignedUrls: data.presignedUrls || (data.presignedUrl ? [data.presignedUrl] : []),
        presignedUrl: data.presignedUrl,
        message: data.message
      })
      return
    }

    if (data.initPoint) {
      cartStore.showCart = false
      window.location.href = data.initPoint
      return
    }

    toast.error('Error al iniciar el pago', data.message || 'No se pudo generar la pasarela de Mercado Pago. Intenta nuevamente.')
  } catch (error) {
    const errorMsg = error.response?._data?.error
      || (typeof error.response?._data === 'string' ? error.response._data : null)
      || error.data?.error
      || (typeof error.data === 'string' ? error.data : null)
      || error.message
      || 'No se pudo iniciar la transacción.'
    toast.error('No se pudo procesar la compra', errorMsg)
  }
}
</script>

<style scoped>
.animate-slide-in {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
