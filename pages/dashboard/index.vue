<template>
  <div class="pa-4">
    <!-- Stats Cards -->
     <dashboard-report-card />

    <!-- Charts Section -->
    <v-row class="my-4" no-gutters justify="center">
      <!-- Bar Chart Alternative -->
      <v-col cols="12" md="6" class="px-2 py-1">
        <dashboard-bar-chart />
      </v-col>

      <!-- Pie Chart Alternative -->
      <v-col cols="12" md="3" class="px-2 py-1">
        <report-pie-chart
          card-color="green"
          card-icon="mdi-chart-pie"
          card-title="ໂຕະວ່າງ"
          :progress-value="totalTables > 0 ? (availableTables / totalTables) * 100 : 0"
          progress-color="green"
          :center-value="availableTables"
          :status-items="tableStatus"
          :additional-info="tableAdditionalInfo"
          :loading="tablesLoading"
          loading-text="ກຳລັງໂຫຼດຂໍ້ມູນໂຕະ..."
          :show-refresh-button="true"
          refresh-title="ໂຫຼດຂໍ້ມູນໃໝ່"
          :show-no-data="totalTables === 0 && !tablesLoading"
          no-data-icon="mdi-table-remove"
          no-data-text="ບໍ່ມີຂໍ້ມູນໂຕະ"
          @refresh="fetchTableStats"
        />
      </v-col>

      <!-- Popular Dishes - Updated with API Integration -->
      <v-col cols="12" md="3" class="px-2 py-1">

         <dashboard-report-doughnut/>
       </v-col>
    </v-row>

    <!-- Tables Section -->
    <v-row class="my-4" no-gutters>
      <!-- Recent Bookings -->
      <v-col cols="12" md="6" class="px-2 py-1">
        <report-table
          card-color="blue"
          card-icon="mdi-calendar-clock"
          card-title="ການຈອງຫຼ້າສຸດ"
          :headers="bookingHeaders"
          :items="recentBookings"
          :total-items="totalBookings"
          :loading="bookingsLoading"
          :show-refresh-button="true"
          loading-text="ກຳລັງໂຫຼດຂໍ້ມູນ..."
          no-data-icon="mdi-calendar-remove"
          no-data-text="ບໍ່ມີຂໍ້ມູນການຈອງ"
          @refresh="fetchRecentBookings"
        />
      </v-col>

      <!-- Customer Orders -->
      <v-col cols="12" md="6" class="px-2 py-1">
        <report-table
          card-color="orange"
          card-icon="mdi-account-group"
          card-title="ອໍເດີຈາກລູກຄ້າ"
          :headers="orderHeaders"
          :items="customerOrders"
          :total-items="totalOrders"
          :loading="ordersLoading"
          :show-refresh-button="true"
          loading-text="ກຳລັງໂຫຼດຂໍ້ມູນອໍເດີ..."
          no-data-icon="mdi-cart-remove"
          no-data-text="ບໍ່ມີຂໍ້ມູນອໍເດີ"
          @refresh="fetchRecentOrders"
          @view-item="viewOrder"
          @edit-item="editOrder"
        />
      </v-col>
    </v-row>

    <!-- Quick Actions -->
    <!-- <v-row class="my-4" no-gutters>
      <v-col
        v-for="(action, index) in quickActions"
        :key="index"
        cols="6"
        md="3"
        class="px-2 py-1"
      >
        <v-card
          elevation="2"
          :color="action.color"
          dark
          class="text-center pa-4 cursor-pointer"
          hover
          @click="action.onClick"
        >
          <v-icon size="48" class="mb-2">{{ action.icon }}</v-icon>
          <div class="text-h6 font-weight-medium">{{ action.title }}</div>
        </v-card>
      </v-col>
    </v-row> -->

    <!-- Snackbar for error messages -->
    <v-snackbar
      v-model="showError"
      color="error"
      timeout="5000"
      top
    >
      {{ errorMessage }}
      <template #action="{ attrs }">
        <v-btn
          color="white"
          text
          v-bind="attrs"
          @click="showError = false"
        >
          ປິດ
        </v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import ReportTable from '@/components/dashboard/report-table.vue'
import ReportPieChart from '@/components/dashboard/report-pie-chart.vue'

export default {
  name: 'HomeDashboardPage',
  
  components: {
    ReportTable,
    ReportPieChart
  },
  
  data() {
    return {
      // API Configuration
      apiBaseUrl: 'http://localhost:8080/api/v1',
      
      // Loading states
      bookingsLoading: false,
      ordersLoading: false,
      tablesLoading: false,
      popularDishesLoading: false, // NEW: Loading state for popular dishes
      
      // Error handling
      showError: false,
      errorMessage: '',

      // Booking data from API
      totalBookings: 0,
      recentBookings: [],

      // Customer orders data from API
      customerOrders: [],
      totalOrders: 0,

      // Table statistics from API
      availableTables: 0,
      totalTables: 0,
      availablePercentage: 0,
      tableStatus: [],

      // Booking table headers
      bookingHeaders: [
        { text: 'ລຳດັບ', value: 'idx' },
        { text: 'ຊື່ລູກຄ້າ', value: 'username' },
        { text: 'ເບີໂທ', value: 'phone' },
        { text: 'ວັນທີ', value: 'date' },
      ],

      // Order table headers
      orderHeaders: [
        { text: 'ລຳດັບ', value: 'idx' },
        { text: 'ຊື່ລູກຄ້າ', value: 'username' },
        { text: 'ເບີໂທ', value: 'phone' },
        { text: 'ໂຕະ', value: 'table' },
        { text: 'ລວມເງິນ', value: 'total' },
      ],

      // Quick actions
      // quickActions: [
      //   {
      //     title: 'ເພີ່ມການຊອງ',
      //     icon: 'mdi-calendar-plus',
      //     color: 'blue',
      //     onClick: () => this.addBooking(),
      //   },
      //   {
      //     title: 'ຈັດການໂຕະ',
      //     icon: 'mdi-table-furniture',
      //     color: 'green',
      //     onClick: () => this.manageTables(),
      //   },
      //   {
      //     title: 'ລາຍງານ',
      //     icon: 'mdi-chart-line',
      //     color: 'purple',
      //     onClick: () => this.viewReports(),
      //   },
      //   {
      //     title: 'ຕັ້ງຄ່າ',
      //     icon: 'mdi-cog',
      //     color: 'orange',
      //     onClick: () => this.openSettings(),
      //   },
      // ],

      // Color palette for user avatars
      avatarColors: [
        'blue', 'green', 'purple', 'red', 'orange', 'teal', 
        'indigo', 'pink', 'cyan', 'brown', 'lime', 'amber'
      ],
    }
  },

  computed: {
    // Additional info for table pie chart
    tableAdditionalInfo() {
      return [
        {
          label: 'ລວມທັງໝົດ',
          value: `${this.totalTables} ໂຕະ`
        },
        {
          label: 'ເປີເຊັນວ່າງ',
          value: `${this.availablePercentage}%`,
          color: 'green'
        }
      ]
    }
  },

  async mounted() {
    await Promise.all([
      this.fetchRecentBookings(),
      this.fetchRecentOrders(),
      this.fetchTableStats(),
    ])
  },

  methods: {
    // NEW METHOD: Change period for popular dishes
    async changePeriod(period) {
      this.selectedPeriod = period
      await this.fetchPopularDishes()
    },
    // Fetch table statistics from API
    async fetchTableStats() {
      this.tablesLoading = true
      
      try {
        const response = await fetch(`${this.apiBaseUrl}/tables/stats/overview`)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        
        // Update component data with API response
        this.totalTables = data.totalTables || 0
        this.availableTables = data.availableTables || 0
        this.availablePercentage = data.availablePercentage || 0
        this.tableStatus = data.tableStatus || []
        
     
        
      } catch (error) {
        this.showErrorMessage('ເກີດຂໍ້ຜິດພາດໃນການໂຫຼດຂໍ້ມູນໂຕະ: ' + error.message)
        
        // Fallback to default values
        this.totalTables = 0
        this.availableTables = 0
        this.availablePercentage = 0
        this.tableStatus = []
        
      } finally {
        this.tablesLoading = false
      }
    },

    // Fetch recent customer orders from API
    async fetchRecentOrders() {
      this.ordersLoading = true
      
      try {
        const response = await fetch(`${this.apiBaseUrl}/customer-orders-recent?limit=5`)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        
        if (data.recentOrders && Array.isArray(data.recentOrders)) {
          this.customerOrders = data.recentOrders.map((order, index) => ({
            ...order,
            color: this.avatarColors[index % this.avatarColors.length]
          }))
          this.totalOrders = data.recentOrders.length
        } else {
          throw new Error('Invalid data format received from orders API')
        }
        
      } catch (error) {
        this.showErrorMessage('ເກີດຂໍ້ຜິດພາດໃນການໂຫຼດຂໍ້ມູນການສັ່ງຊື້: ' + error.message)
        
        // Fallback to empty array
        this.customerOrders = []
        this.totalOrders = 0
        
      } finally {
        this.ordersLoading = false
      }
    },

    // Fetch recent bookings from API
    async fetchRecentBookings() {
      this.bookingsLoading = true
      
      try {
        const response = await fetch(`${this.apiBaseUrl}/bookings/stats/recent`)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        
        if (data.recentBookings && Array.isArray(data.recentBookings)) {
          this.totalBookings = data.totalCount || data.recentBookings.length
          
          // Process the bookings data and add UI enhancements
          this.recentBookings = data.recentBookings.map((booking, index) => ({
            ...booking,
            // Add status color based on status
            statusColor: this.getStatusColor(booking.status),
            // Add random avatar color for visual variety
            color: this.avatarColors[index % this.avatarColors.length]
          }))
        } else {
          throw new Error('Invalid data format received from API')
        }
        
      } catch (error) {
        this.showErrorMessage('ເກີດຂໍ້ຜິດພາດໃນການໂຫຼດຂໍ້ມູນການຈອງ: ' + error.message)
        
        // Fallback to empty array
        this.recentBookings = []
        this.totalBookings = 0
        
      } finally {
        this.bookingsLoading = false
      }
    },

    // Refresh all dashboard data including popular dishes
    async refreshAllData() {
      await Promise.all([
        this.fetchRecentBookings(),
        this.fetchRecentOrders(),
        this.fetchTableStats(),
      ])
    },

    // Get status color based on status text
    getStatusColor(status) {
      const statusColors = {
        'ລໍຖ້າ': 'orange',      // Waiting - Orange
        'ຢືນຍັນ': 'green',      // Confirmed - Green  
        'ສຳເລັດ': 'blue',       // Completed - Blue
        'ຍົກເລີກ': 'red',       // Cancelled - Red
      }
      
      return statusColors[status] || 'grey'
    },

    // Show error message
    showErrorMessage(message) {
      this.errorMessage = message
      this.showError = true
    },

    // View order details
    viewOrder(order) {
      // console.log('View order:', order)
      // Navigate to order details page or open modal
      // Example: this.$router.push(`/orders/${order.id}`)
    },

    // Edit order
    editOrder(order) {
      // console.log('Edit order:', order)
      // Navigate to order edit page or open edit modal
      // Example: this.$router.push(`/orders/${order.id}/edit`)
    },

    // // Quick action methods
    // addBooking() {
    //   console.log('Add booking')
    //   // Add your logic here
    // },

    // manageTables() {
    //   console.log('Manage tables')
    //   // Add your logic here
    // },

    // viewReports() {
    //   console.log('View reports')
    //   // Add your logic here
    // },

    // openSettings() {
    //   console.log('Open settings')
    //   // Add your logic here
    // },
  },
}
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}

.chart-container {
  border-radius: 8px;
  background: #fafafa;
}

.popular-dishes {
  max-height: 120px;
  overflow-y: auto;
}

.rounded-circle {
  border-radius: 50% !important;
}
</style>