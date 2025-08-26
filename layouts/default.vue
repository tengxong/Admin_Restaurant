<template>
  <v-app dark>
    <v-navigation-drawer
      v-model="drawer"
      :mini-variant="miniVariant"
      :clipped="clipped"
      fixed
      app
    >
      <v-list
        v-for="(item, i) in filteredItems"
        :key="i"
        dense
        class="py-0"
        tile
        flat
      >
        <v-list-group
          v-if="item.children"
          :prepend-icon="item.icon"
          no-action
          dark
          active-class="primary--text font-weight-bold active-menu-shadow"
          style="font-size: 14px"
        >
          <template #activator >
            <v-list-item-title class="py-2 bold ml-n5" style="font-size: 14px">
              {{ item.title }}
            </v-list-item-title>
          </template>
          <v-list-item
            v-for="(subItem, subI) in getFilteredChildren(item.children)"
            :key="subI"
            exact
            :to="subItem.to"
            link
            active-class="primary--text active-submenu-shadow"
            class="submenu-item"
          >
            <v-list-item-action class="mr-3">
              <v-icon color="">{{ subItem.icon }}</v-icon>
            </v-list-item-action>
            <v-list-item-title
              color="white"
              class="py-2"
              style="font-size: 14px"
            >
              <div class="d-flex justify-space-between">
                <div>
                  {{ subItem.title }}
                  <!-- Role indicator for children
                  <v-chip
                    v-if="subItem.adminOnly && isAdmin"
                    x-small
                    color="red"
                    text-color="white"
                    class="ml-1"
                  >
                    ແອດມິນ
                  </v-chip> -->
                </div>
                <!-- Show count from store for children -->
                <div
                  v-if="getItemCount(subItem)"
                  class="red--text font-weight-bold"
                >
                  <v-chip x-small color="red" text-color="white" class="ml-1">
                    {{ getItemCount(subItem) }}
                  </v-chip>
                </div>
              </div>
            </v-list-item-title>
          </v-list-item>
        </v-list-group>
        <v-list-item
          v-else
          :to="item.to"
          router
          exact
          dense
          active-class="primary--text active-menu-shadow"
          class="main-menu-item"
        >
          <v-list-item-action class="mr-3">
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-action>
          <v-list-item-content>
            <v-list-item-title class="font-weight-bold" style="font-size: 14px">
              <div class="d-flex justify-space-between">
                <div>
                  {{ item.title }}
                  <!-- Role indicator -->
                  <!-- <v-chip
                    v-if="item.adminOnly && isAdmin"
                    x-small
                    color="red"
                    text-color="white"
                    class="ml-1"
                  >
                    ແອດມິນ
                  </v-chip> -->
                </div>
                <!-- Show count from store -->
                <div
                  v-if="getItemCount(item)"
                  class="red--text font-weight-bold"
                >
                  <v-chip x-small color="red" text-color="white" class="ml-1">
                    {{ getItemCount(item) }}
                  </v-chip>
                </div>
              </div>
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar :clipped-left="clipped" fixed app elevation="0" color="primary">
      <v-avatar size="50" color="primary" @click.stop="drawer = !drawer">
        <v-img src="/images/maload.jpg" alt="profile"></v-img>
      </v-avatar>
      <v-btn icon @click.stop="miniVariant = !miniVariant">
        <v-icon class="white--text"
          >mdi-{{ `chevron-${miniVariant ? 'right' : 'left'}` }}</v-icon
        >
      </v-btn>

      <v-toolbar-title class="font-weight-bold white--text">{{
        title
      }}</v-toolbar-title>
      <v-spacer />

      <!-- User info section -->
      <div class="d-flex align-center">
        <div class="mr-0">
          <v-chip
            :color="userRole === 'ADMIN' ? 'success' : 'info'"
            text-color="white"
            small
          >
            <v-icon left small>{{
              userRole === 'ADMIN' ? 'mdi-shield-check' : 'mdi-account'
            }}</v-icon>
            {{ getRoleText(userRole) }}
          </v-chip>
        </div>

        <!-- <p
          class="mt-4 white--text"
          style="border-bottom: 1px solid #fff; font-weight: bold"
        >
          ຜູ້ໃຊ້ລະບົບ:
        </p> -->
        <div class="mt-1 ml-1">
          <v-tab>
            <v-badge color="blue" dot>
              <span class="font-weight-bold white--text">{{ userData }}</span>
            </v-badge>
          </v-tab>
        </div>
      </div>

      <v-btn icon class="ml-1" @click="dialog = true">
        <v-icon color="white">mdi-power</v-icon>
      </v-btn>
    </v-app-bar>

    <v-main>
      <v-container>
        <!-- Access denied message for unauthorized users -->
        <v-alert
          v-if="showAccessDenied"
          type="error"
          prominent
          outlined
          class="mb-4"
        >
          <v-row align="center">
            <v-col class="grow">
              <div class="title">ບໍ່ມີສິດເຂົ້າເຖິງ</div>
              <div>
                ທ່ານບໍ່ມີສິດໃນການເຂົ້າເຖິງໜ້ານີ້ (ຕ້ອງການສິດ {{ requiredRole }})
              </div>
            </v-col>
            <v-col class="shrink">
              <v-btn color="red" @click="goToDashboard">ກັບໄປໜ້າຫຼັກ</v-btn>
            </v-col>
          </v-row>
        </v-alert>

        <Nuxt v-if="!showAccessDenied" />
      </v-container>
    </v-main>

    <!-- Logout confirmation dialog -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <v-card-title primary-title>ອອກຈາກລະບົບ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          ທ່ານຕ້ອງການອອກຈາກລະບົບບໍ່?
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="dialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="primary" dense dark @click="confirmLogout()">
            ອອກຈາກລະບົບ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<script>
import Cookies from 'js-cookie'

export default {
  name: 'DefaultLayout',
  middleware: 'auth',

  data() {
    return {
      dialog: false,
      clipped: true,
      drawer: true,
      fixed: false,
      totalCount: 0,
      showAccessDenied: false,
      requiredRole: '',

      // User data from cookies
      userData: 'ບໍ່ມີຂໍ້ມູນ',
      userRole: 'EMPLOYEE',
      token: null,

      // All menu items with role-based access
      allItems: [
        {
          icon: 'mdi-view-dashboard-variant',
          title: 'ໜ້າຫຼັກ',
          to: '/dashboard',
          roles: ['ADMIN', 'EMPLOYEE'], // Both can access
        },
        {
          icon: 'mdi-database-cog',
          title: 'ຈັດການຂໍ້ມູນພື້ນຖານ',
          roles: ['ADMIN', 'EMPLOYEE'], // Both can see parent, but children have their own permissions
          children: [
            {
              icon: 'mdi-account-multiple',
              title: 'ຈັດການຜູ້ໃຊ້',
              to: '/users',
              roles: ['ADMIN'], // Admin only
              adminOnly: true,
              hideForNonAdmin: true, // Hide completely for non-admin
            },
            {
              icon: 'mdi-face-agent',
              title: 'ຈັດການລູກຄ້າ',
              to: '/customer',
              roles: ['ADMIN', 'EMPLOYEE'],
            },
            {
              icon: 'mdi-food',
              title: 'ຈັດການສິນຄ້າ',
              to: '/product',
              roles: ['ADMIN'], // Admin only for product management
              adminOnly: true,
              hideForNonAdmin: true, // Hide completely for non-admin
            },
            {
              icon: 'mdi-format-list-bulleted-type',
              title: 'ຈັດການປະເພດສິນຄ້າ',
              to: '/manageType',
              roles: ['ADMIN'], // Admin only
              adminOnly: true,
              hideForNonAdmin: true, // Hide completely for non-admin
            },
            {
              icon: 'mdi-account-group',
              title: 'ຈັດການຜູ້ສະໜອງ',
              to: '/supplier',
              roles: ['ADMIN'], // Admin only
              adminOnly: true,
              hideForNonAdmin: true, // Hide completely for non-admin
            },
            {
              icon: 'mdi-table',
              title: 'ຈັດການໂຕະ',
              to: '/table',
              roles: ['ADMIN', 'EMPLOYEE'],
            },
          ],
        },
        {
          icon: 'mdi-book-account',
          title: 'ຈອງໂຕະ',
          to: '/bookingTable',
          roles: ['ADMIN', 'EMPLOYEE'],
          storeCount: 'pendingBookings', // Link to store getter
        },
        {
          icon: 'mdi-order-bool-ascending',
          title: 'ເຮືອນຄົວ',
          to: '/orderFood',
          roles: ['ADMIN', 'EMPLOYEE'],
          storeCount: 'pendingOrders', // You can add this for orders too
        },
        {
          icon: 'mdi-cart-plus',
          title: 'ສັ່ງຊື້ ແລະ ນຳເຂົ້າ',
          to: '/restaurant-orders',
          roles: ['ADMIN'], // Admin only for purchasing
          adminOnly: true,
          hideForNonAdmin: true, // Hide completely for non-admin
        },
        {
          icon: 'mdi-cash-register',
          title: 'ການຊໍາລະເງິນ',
          to: '/payment',
          roles: ['ADMIN', 'EMPLOYEE'],
        },
        {
          icon: 'mdi-warehouse',
          title: 'ລາຍງານ',
          to: '/report',
          roles: ['ADMIN', 'EMPLOYEE'], // Both can view, but different permissions inside
        },
      ],

      miniVariant: false,
      right: true,
      rightDrawer: false,
      title: 'ຮ້ານອາຫານມາໂລດ',
    }
  },

  computed: {
    isAdmin() {
      return this.userRole === 'ADMIN'
    },

    isEmployee() {
      return this.userRole === 'EMPLOYEE'
    },

    // Get pending bookings count from store
    pendingBookingsCount() {
      return this.$store.state.booking.pendingBookings.length || 0
    },

    // Get pending orders count from store
    pendingOrdersCount() {
      return this.$store.getters['foodOrder/pendingOrdersCount']
    },

    // Filter menu items based on user role
    filteredItems() {
      return this.allItems.filter((item) => {
        // If item should be hidden for non-admin and user is not admin, hide it
        if (item.hideForNonAdmin && !this.isAdmin) {
          return false
        }
        // For parent items with children, show if user has access to at least one child
        if (item.children) {
          const accessibleChildren = this.getFilteredChildren(item.children)
          return accessibleChildren.length > 0
        }
        // Otherwise check normal permission
        return this.hasPermission(item.roles)
      })
    },

    // Computed property for filtered children to avoid v-if with v-for
    getFilteredChildren() {
      return (children) => {
        if (!children) return []
        return children.filter((child) => {
          // If child should be hidden for non-admin and user is not admin, hide it
          if (child.hideForNonAdmin && !this.isAdmin) {
            return false
          }
          // Otherwise check normal permission
          return this.hasPermission(child.roles)
        })
      }
    },
  },

  mounted() {
    this.$store.dispatch('booking/getBookingsByStatus', {
      status: 'PENDING',
    })
    this.loadUserDataFromCookies()
    this.checkRoutePermission()
    this.initializeOrdersData() // Initialize orders data from store

    // Watch for route changes to check permissions
    this.$router.afterEach((to, from) => {
      this.checkRoutePermission()
    })
  },

  methods: {
    // Initialize orders data using store
    async initializeOrdersData() {
      if (!this.hasPermission(['ADMIN', 'EMPLOYEE'])) return

      try {
        // Fetch orders summary using store action
        await this.$store.dispatch('foodOrder/fetchOrdersSummary')

        console.log('Orders summary initialized from store')
      } catch (error) {
        console.error('Error initializing orders summary:', error)
      }
    },

    // Get count for menu item based on store
    getItemCount(item) {
      if (!item.storeCount) return 0

      switch (item.storeCount) {
        case 'pendingBookings':
          return this.pendingBookingsCount
        case 'pendingOrders':
          return this.pendingOrdersCount
        default:
          return 0
      }
    },

    // Load user data from cookies
    loadUserDataFromCookies() {
      try {
        this.userData = Cookies.get('username') || 'ບໍ່ມີຂໍ້ມູນ'
        this.userRole = Cookies.get('roles') || 'EMPLOYEE'
        this.token = Cookies.get('token')

        console.log('User data loaded:', {
          username: this.userData,
          role: this.userRole,
          hasToken: !!this.token,
        })

        // Set default axios authorization header
        if (this.token) {
          this.$axios.defaults.headers.common.Authorization = `Bearer ${this.token}`
        }
      } catch (error) {
        console.error('Error loading user data from cookies:', error)
        this.setDefaultUserData()
      }
    },

    setDefaultUserData() {
      this.userData = 'Guest'
      this.userRole = 'EMPLOYEE'
      this.token = null
    },

    // Check if user has permission for specific roles
    hasPermission(requiredRoles) {
      if (!requiredRoles || requiredRoles.length === 0) {
        return true // No role restriction
      }
      return requiredRoles.includes(this.userRole)
    },

    // Check if current route is accessible by user role
    checkRoutePermission() {
      const currentRoute = this.$route.path
      const routeItem = this.findRouteItem(currentRoute)

      if (routeItem && !this.hasPermission(routeItem.roles)) {
        this.showAccessDenied = true
        this.requiredRole = routeItem.roles.join(' หรือ ')
      } else {
        this.showAccessDenied = false
        this.requiredRole = ''
      }
    },

    // Find route item in menu structure
    findRouteItem(path) {
      for (const item of this.allItems) {
        if (item.to === path) {
          return item
        }
        if (item.children) {
          for (const child of item.children) {
            if (child.to === path) {
              return child
            }
          }
        }
      }
      return null
    },

    getRoleText(role) {
      const roleTexts = {
        ADMIN: 'ຜູ້ບໍລິຫານ',
        EMPLOYEE: 'ພະນັກງານ',
      }
      return roleTexts[role] || role
    },

    goToDashboard() {
      this.$router.push('/dashboard')
    },

    confirmLogout() {
      // Clear all cookies
      Cookies.remove('username')
      Cookies.remove('phone')
      Cookies.remove('profile')
      Cookies.remove('gender')
      Cookies.remove('roles')
      Cookies.remove('token')
      Cookies.remove('user')
      Cookies.remove('userId')

      // Clear axios authorization header
      delete this.$axios.defaults.headers.common.Authorization

      // Redirect to login
      this.$router.push('/login')
    },

    // Method to programmatically check permission (can be used in pages)
    $hasPermission(requiredRoles) {
      return this.hasPermission(requiredRoles)
    },

    // Method to get current user role (can be used in pages)
    $getUserRole() {
      return this.userRole
    },

    // Method to get current user data (can be used in pages)
    $getUserData() {
      return {
        username: this.userData,
        role: this.userRole,
        token: this.token,
        isAdmin: this.isAdmin,
        isEmployee: this.isEmployee,
      }
    },
  },

  // Make methods available globally
  beforeCreate() {
    // Add global methods to Vue prototype for use in pages
    this.$root.$hasPermission = (requiredRoles) => {
      const userRole = Cookies.get('roles') || 'EMPLOYEE'
      if (!requiredRoles || requiredRoles.length === 0) return true
      return requiredRoles.includes(userRole)
    }

    this.$root.$getUserRole = () => {
      return Cookies.get('roles') || 'EMPLOYEE'
    }

    this.$root.$isAdmin = () => {
      return Cookies.get('roles') === 'ADMIN'
    }
  },
}
</script>

<style>
@import url('./default.css');
</style>