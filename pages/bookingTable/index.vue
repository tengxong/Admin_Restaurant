<template>
  <div>
    <v-card elevation="0">
      <!-- Header with Date Filter -->
      <v-card-title class="primary--text ma-0 pa-0 pb-2">
       <!-- icon booking -->
        <v-icon large  color="primary" class="mr-3">mdi-table</v-icon>
        <h3>ຈັດການການຈອງໂຕະ</h3>
        <v-spacer></v-spacer>
        <v-btn color="primary" outlined @click="openDateDialog">
          <v-icon class=" mr-2">mdi-calendar</v-icon>
          {{ selectedDate ? formatDate(selectedDate) : 'ເລືອກວັນທີ່' }}
        </v-btn>
        <v-btn color="primary" outlined class="ml-2" @click="refreshBookings">
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-card-title>

      <!-- Tabs -->
      <v-tabs v-model="tab" background-color="primary" color="white" slider-color="black" grow>
        <v-tab v-for="item in tabItems" :key="item.key">
          {{ item.label }}
          <v-chip
            v-if="getTabCount(item.key) > 0"
            color="red"
            text-color="white"
            small
            class="ml-2"
          >
            {{ getTabCount(item.key) }}
          </v-chip>
        </v-tab>
      </v-tabs>

      <v-tabs-items v-model="tab">
        <!-- Pending Bookings Tab -->
        <v-tab-item key="pending">
          <v-card flat>
            <v-data-table
              :headers="headers"
              :items="pendingBookings"
              :loading="loading"
              class="elevation-1"
              no-data-text="ບໍ່ມີການຈອງລໍຖ້າອະນຸມັດ"
            >
              <template #[`item.idx`]="{ index }">
                {{ index + 1 }}
              </template>

              <template #[`item.customerInfo`]="{ item }">
                <div>
                  <strong>{{ item.customer?.username }}</strong><br>
                  <span class="text-caption phone-link" @click="openWhatsApp(item.customer?.phone)">
                    📱 {{ item.customer?.phone }}
                  </span>
                  <div class="text-caption" v-if="item.customer?.email">{{ item.customer.email }}</div>
                </div>
              </template>

              <template #[`item.tableInfo`]="{ item }">
                <div>
                  <v-chip color="blue" text-color="white" small>
                    {{ item.table?.tableNumber }}
                  </v-chip>
                  <div class="text-caption" v-if="item.table?.capacity">
                    ຄວາມຈຸ: {{ item.table.capacity }} ຄົນ
                  </div>
                </div>
              </template>

              <template #[`item.bookingInfo`]="{ item }">
                <div>
                  <div><strong>{{ item.bookingNumber }}</strong></div>
                  <div class="text-caption">ລະຫັດການຈອງ</div>
                </div>
              </template>

              <template #[`item.bookingTime`]="{ item }">
                <div>
                  <div><strong>{{ formatTime(item.bookingTime) }}</strong></div>
                  <div class="text-caption">{{ formatDate(item.bookingDate) }}</div>
                </div>
              </template>

              <template #[`item.partySize`]="{ item }">
                <v-chip color="orange" text-color="white" small>
                  {{ item.partySize }} ຄົນ
                </v-chip>
              </template>

              <template #[`item.status`]="{ item }">
                <v-chip
                  :color="getStatusColor(item.status)"
                  text-color="white"
                  small
                >
                  {{ getStatusText(item.status) }}
                </v-chip>
              </template>

              <template #[`item.actions`]="{ item }">
                <v-btn color="success" icon @click="confirmBooking(item)" :loading="loading">
                  <v-icon>mdi-check-decagram</v-icon>
                </v-btn>
                <v-btn color="red" icon @click="cancelBooking(item)" :loading="loading">
                  <v-icon>mdi-cancel</v-icon>
                </v-btn>
                <v-btn color="green" icon @click="openWhatsApp(item.customer?.phone)">
                  <v-icon>mdi-whatsapp</v-icon>
                </v-btn>
                <v-btn color="info" icon @click="openViewDialog(item)">
                  <v-icon>mdi-eye</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card>
        </v-tab-item>

        <!-- Confirmed Bookings Tab -->
        <v-tab-item key="confirmed">
          <v-card flat>
            <v-data-table
              :headers="headers"
              :items="confirmedBookings"
              :loading="loading"
              class="elevation-1"
              no-data-text="ບໍ່ມີການຈອງທີ່ອະນຸມັດແລ້ວ"
            >
              <template #[`item.idx`]="{ index }">
                {{ index + 1 }}
              </template>

              <template #[`item.customerInfo`]="{ item }">
                <div>
                  <strong>{{ item.customer?.username }}</strong><br>
                  <span class="text-caption phone-link" @click="openWhatsApp(item.customer?.phone)">
                    📱 {{ item.customer?.phone }}
                  </span>
                  <div class="text-caption" v-if="item.customer?.email">{{ item.customer.email }}</div>
                </div>
              </template>

              <template #[`item.tableInfo`]="{ item }">
                <div>
                  <v-chip color="blue" text-color="white" small>
                    {{ item.table?.tableNumber }}
                  </v-chip>
                  <div class="text-caption" v-if="item.table?.capacity">
                    ຄວາມຈຸ: {{ item.table.capacity }} ຄົນ
                  </div>
                </div>
              </template>

              <template #[`item.bookingInfo`]="{ item }">
                <div>
                  <div><strong>{{ item.bookingNumber }}</strong></div>
                  <div class="text-caption">ລະຫັດການຈອງ</div>
                </div>
              </template>

              <template #[`item.bookingTime`]="{ item }">
                <div>
                  <div><strong>{{ formatTime(item.bookingTime) }}</strong></div>
                  <div class="text-caption">{{ formatDate(item.bookingDate) }}</div>
                </div>
              </template>

              <template #[`item.partySize`]="{ item }">
                <v-chip color="orange" text-color="white" small>
                  {{ item.partySize }} ຄົນ
                </v-chip>
              </template>

              <template #[`item.status`]="{ item }">
                <v-chip
                  :color="getStatusColor(item.status)"
                  text-color="white"
                  small
                >
                  {{ getStatusText(item.status) }}
                </v-chip>
              </template>

              <template #[`item.actions`]="{ item }">
                <v-btn color="success" icon @click="completeBooking(item)" :loading="loading">
                  <v-icon>mdi-check-circle</v-icon>
                </v-btn>
                <v-btn color="orange" icon @click="noShowBooking(item)" :loading="loading">
                  <v-icon>mdi-account-off</v-icon>
                </v-btn>
                <v-btn color="green" icon @click="openWhatsApp(item.customer?.phone)">
                  <v-icon>mdi-whatsapp</v-icon>
                </v-btn>
                <v-btn color="info" icon @click="openViewDialog(item)">
                  <v-icon>mdi-eye</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card>
        </v-tab-item>

        <!-- Completed Bookings Tab -->
        <v-tab-item key="completed">
          <v-card flat>
            <v-data-table
              :headers="headersCompleted"
              :items="completedBookings"
              :loading="loading"
              class="elevation-1"
              no-data-text="ບໍ່ມີການຈອງທີ່ສຳເລັດແລ້ວ"
            >
              <template #[`item.idx`]="{ index }">
                {{ index + 1 }}
              </template>

              <template #[`item.customerInfo`]="{ item }">
                <div>
                  <strong>{{ item.customer?.username }}</strong><br>
                  <span class="text-caption phone-link" @click="openWhatsApp(item.customer?.phone)">
                    📱 {{ item.customer?.phone }}
                  </span>
                  <div class="text-caption" v-if="item.customer?.email">{{ item.customer.email }}</div>
                </div>
              </template>

              <template #[`item.tableInfo`]="{ item }">
                <div>
                  <v-chip color="blue" text-color="white" small>
                    {{ item.table?.tableNumber }}
                  </v-chip>
                  <div class="text-caption" v-if="item.table?.capacity">
                    ຄວາມຈຸ: {{ item.table.capacity }} ຄົນ
                  </div>
                </div>
              </template>

              <template #[`item.bookingInfo`]="{ item }">
                <div>
                  <div><strong>{{ item.bookingNumber }}</strong></div>
                  <div class="text-caption">ລະຫັດການຈອງ</div>
                </div>
              </template>

              <template #[`item.bookingTime`]="{ item }">
                <div>
                  <div><strong>{{ formatTime(item.bookingTime) }}</strong></div>
                  <div class="text-caption">{{ formatDate(item.bookingDate) }}</div>
                </div>
              </template>

              <template #[`item.status`]="{ item }">
                <v-chip 
                  :color="getStatusColor(item.status)" 
                  text-color="white" 
                  small
                >
                  {{ getStatusText(item.status) }}
                </v-chip>
              </template>

              <template #[`item.actions`]="{ item }">
                <v-btn color="green" icon @click="openWhatsApp(item.customer?.phone)">
                  <v-icon>mdi-whatsapp</v-icon>
                </v-btn>
                <v-btn color="info" icon @click="openViewDialog(item)">
                  <v-icon>mdi-eye</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card>
        </v-tab-item>

        <!-- Cancelled/No Show Bookings Tab -->
        <v-tab-item key="cancelled">
          <v-card flat>
            <v-data-table
              :headers="headersCompleted"
              :items="cancelledAndNoShowBookings"
              :loading="loading"
              class="elevation-1"
              no-data-text="ບໍ່ມີການຈອງທີ່ຖືກຍົກເລີກ"
            >
              <template #[`item.idx`]="{ index }">
                {{ index + 1 }}
              </template>

              <template #[`item.customerInfo`]="{ item }">
                <div>
                  <strong>{{ item.customer?.username }}</strong><br>
                  <span class="text-caption phone-link" @click="openWhatsApp(item.customer?.phone)">
                    📱 {{ item.customer?.phone }}
                  </span>
                  <div class="text-caption" v-if="item.customer?.email">{{ item.customer.email }}</div>
                </div>
              </template>

              <template #[`item.tableInfo`]="{ item }">
                <div>
                  <v-chip color="blue" text-color="white" small>
                    {{ item.table?.tableNumber }}
                  </v-chip>
                  <div class="text-caption" v-if="item.table?.capacity">
                    ຄວາມຈຸ: {{ item.table.capacity }} ຄົນ
                  </div>
                </div>
              </template>

              <template #[`item.bookingInfo`]="{ item }">
                <div>
                  <div><strong>{{ item.bookingNumber }}</strong></div>
                  <div class="text-caption">ລະຫັດການຈອງ</div>
                </div>
              </template>

              <template #[`item.bookingTime`]="{ item }">
                <div>
                  <div><strong>{{ formatTime(item.bookingTime) }}</strong></div>
                  <div class="text-caption">{{ formatDate(item.bookingDate) }}</div>
                </div>
              </template>

              <template #[`item.status`]="{ item }">
                <v-chip
                  :color="getStatusColor(item.status)"
                  text-color="white"
                  small
                >
                  {{ getStatusText(item.status) }}
                </v-chip>
              </template>

              <template #[`item.actions`]="{ item }">
                <v-btn color="green" icon @click="openWhatsApp(item.customer?.phone)">
                  <v-icon>mdi-whatsapp</v-icon>
                </v-btn>
                <v-btn color="info" icon @click="openViewDialog(item)">
                  <v-icon>mdi-eye</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card>
        </v-tab-item>
      </v-tabs-items>
    </v-card>

    <!-- Date Picker Dialog -->
    <v-dialog v-model="dateDialog" max-width="400px">
      <v-card>
        <v-card-title>
          <h4>ເລືອກວັນທີ່</h4>
        </v-card-title>
        <v-card-text>
          <v-date-picker 
            v-model="selectedDate" 
            :max="maxDate"
            full-width
          ></v-date-picker>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined @click="dateDialog = false">
            <v-icon class="mr-2">mdi-close</v-icon> ຍົກເລີກ
          </v-btn>
          <v-btn color="primary" @click="applyDateFilter">
            <v-icon class="mr-2">mdi-content-save</v-icon> ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- View Detail Dialog -->
    <v-dialog v-model="viewDialog" max-width="700px">
      <v-card v-if="selectedBooking">
        <v-card-title class="primary white--text">
          <v-icon class="mr-2" color="white">mdi-calendar-check</v-icon>
          ລາຍລະອຽດການຈອງ
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-row>
            <v-col cols="12" md="6">
              <div class="detail-section">
                <h3 class="mb-3">ຂໍ້ມູນລູກຄ້າ</h3>
                
                <div class="detail-item">
                  <strong>ຊື່ຜູ້ໃຊ້:</strong>
                  <span>{{ selectedBooking.customer?.username }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ເບີໂທ:</strong>
                  <span class="phone-link" @click="openWhatsApp(selectedBooking.customer?.phone)">
                    📱 {{ selectedBooking.customer?.phone }}
                  </span>
                </div>
                
                <div class="detail-item" v-if="selectedBooking.customer?.email">
                  <strong>ອີເມວ:</strong>
                  <span>{{ selectedBooking.customer.email }}</span>
                </div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="detail-section">
                <h3 class="mb-3">ຂໍ້ມູນການຈອງ</h3>
                
                <div class="detail-item">
                  <strong>ລະຫັດການຈອງ:</strong>
                  <span>{{ selectedBooking.bookingNumber }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ໂຕະ:</strong>
                  <v-chip color="blue" text-color="white" small>
                    {{ selectedBooking.table?.tableNumber }}
                  </v-chip>
                  <span v-if="selectedBooking.table?.capacity" class="ml-2">
                    (ຄວາມຈຸ: {{ selectedBooking.table.capacity }} ຄົນ)
                  </span>
                </div>
                
                <div class="detail-item" v-if="selectedBooking.table?.location">
                  <strong>ສະຖານທີ່ໂຕະ:</strong>
                  <span>{{ selectedBooking.table.location }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ວັນທີ່:</strong>
                  <span>{{ formatDate(selectedBooking.bookingDate) }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ເວລາເລີ່ມຕົ້ນ:</strong>
                  <span>{{ formatTime(selectedBooking.bookingTime) }}</span>
                </div>
                
                <div class="detail-item" v-if="selectedBooking.endTime">
                  <strong>ເວລາສິ້ນສຸດ:</strong>
                  <span>{{ formatTime(selectedBooking.endTime) }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ຈຳນວນຄົນ:</strong>
                  <span>{{ selectedBooking.partySize }} ຄົນ</span>
                </div>
                
                <div class="detail-item">
                  <strong>ສະຖານະ:</strong>
                  <v-chip
                    :color="getStatusColor(selectedBooking.status)"
                    text-color="white"
                    small
                  >
                    {{ getStatusText(selectedBooking.status) }}
                  </v-chip>
                </div>
                
                <div class="detail-item" v-if="selectedBooking.depositAmount">
                  <strong>ເງິນມັດຈຳ:</strong>
                  <span>{{ formatCurrency(selectedBooking.depositAmount) }}</span>
                </div>
                
                <div class="detail-item" v-if="selectedBooking.employee">
                  <strong>ພະນັກງານຮັບຈອງ:</strong>
                  <span>{{ selectedBooking.employee.username }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ວັນທີ່ສ້າງການຈອງ:</strong>
                  <span>{{ formatDateTime(selectedBooking.createdAt) }}</span>
                </div>
              </div>
            </v-col>

            <v-col cols="12" v-if="selectedBooking.specialRequests">
              <div class="detail-section">
                <h3 class="mb-3">ຄຳຂໍພິເສດ</h3>
                <p>{{ selectedBooking.specialRequests }}</p>
              </div>
            </v-col>
          </v-row>
        </v-card-text>
        
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" outlined @click="viewDialog = false">
            <v-icon class="mr-2">mdi-close</v-icon>
            ປິດ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
/* eslint-disable vue/no-unused-vars */
export default {
  name: "BookingManagement",
  data() {
    return {
      tab: 0,
      dateDialog: false,
      viewDialog: false,
      selectedDate: null,
      selectedBooking: null,
      
      tabItems: [
        { key: 'pending', label: 'ຈອງໂຕະ' },
        { key: 'confirmed', label: 'ຈອງສຳເລັດ' },
        { key: 'completed', label: 'ໃຊ້ງານສຳເລັດ' },
        { key: 'cancelled', label: 'ຍົກເລີກ/ບໍ່ມາ' }
      ],
      
      headers: [
        { text: 'ລຳດັບ', value: 'idx', sortable: false },
        { text: 'ລະຫັດການຈອງ', value: 'bookingInfo', sortable: false },
        { text: 'ຂໍ້ມູນລູກຄ້າ', value: 'customerInfo', sortable: false },
        { text: 'ໂຕະ', value: 'tableInfo', sortable: false },
        { text: 'ເວລາຈອງ', value: 'bookingTime', sortable: false },
        { text: 'ຈຳນວນຄົນ', value: 'partySize' },
        { text: 'ສະຖານະ', value: 'status' },
        { text: 'ຈັດການ', value: 'actions', sortable: false }
      ],
      
      headersCompleted: [
        { text: 'ລຳດັບ', value: 'idx', sortable: false },
        { text: 'ລະຫັດການຈອງ', value: 'bookingInfo', sortable: false },
        { text: 'ຂໍ້ມູນລູກຄ້າ', value: 'customerInfo', sortable: false },
        { text: 'ໂຕະ', value: 'tableInfo', sortable: false },
        { text: 'ເວລາຈອງ', value: 'bookingTime', sortable: false },
        { text: 'ສະຖານະ', value: 'status' },
        { text: 'ຈັດການ', value: 'actions', sortable: false }
      ]
    }
  },
  
  computed: {
    loading() {
      return this.$store.state.booking.loading
    },
    pendingBookings() {
      return this.$store.state.booking.pendingBookings || []
    },
    confirmedBookings() {
      return this.$store.state.booking.confirmedBookings || []
    },
    completedBookings() {
      return this.$store.state.booking.completedBookings || []
    },
    cancelledAndNoShowBookings() {
      const cancelled = this.$store.state.booking.cancelledBookings || []
      const noShow = this.$store.state.booking.noShowBookings || []
      return [...cancelled, ...noShow]
    },
    maxDate() {
      // Allow selecting dates up to 1 year from today
      const date = new Date()
      date.setFullYear(date.getFullYear() + 1)
      return date.toISOString().split('T')[0]
    }
  },
  
  mounted() {
    this.loadAllBookings()
  },
  
  methods: {
    async loadAllBookings() {
      // Load bookings for each status
      const promises = [
        this.$store.dispatch('booking/getBookingsByStatus', { 
          status: 'PENDING',
          ...(this.selectedDate && { bookingDate: this.selectedDate })
        }),
        this.$store.dispatch('booking/getBookingsByStatus', { 
          status: 'CONFIRMED',
          ...(this.selectedDate && { bookingDate: this.selectedDate })
        }),
        this.$store.dispatch('booking/getBookingsByStatus', { 
          status: 'COMPLETED',
          ...(this.selectedDate && { bookingDate: this.selectedDate })
        }),
        this.$store.dispatch('booking/getBookingsByStatus', { 
          status: 'CANCELLED',
          ...(this.selectedDate && { bookingDate: this.selectedDate })
        }),
        this.$store.dispatch('booking/getBookingsByStatus', { 
          status: 'NO_SHOW',
          ...(this.selectedDate && { bookingDate: this.selectedDate })
        })
      ]
      
      await Promise.all(promises)
    },
    
    async refreshBookings() {
      await this.loadAllBookings()
      this.$toast.success('ອັບເດດຂໍ້ມູນການຈອງສຳເລັດ')
    },
    
    getTabCount(tabKey) {
      switch (tabKey) {
        case 'pending':
          return this.pendingBookings.length
        case 'confirmed':
          return this.confirmedBookings.length
        case 'completed':
          return this.completedBookings.length
        case 'cancelled':
          return this.cancelledAndNoShowBookings.length
        default:
          return 0
      }
    },
    
    // Helper methods
    formatDate(date) {
      if (!date) return '-'
      return this.$moment(date).format('DD/MM/YYYY')
    },
    
    formatTime(time) {
      if (!time) return '-'
      return this.$moment(time, 'HH:mm:ss').format('HH:mm')
    },
    
    formatDateTime(datetime) {
      if (!datetime) return '-'
      return this.$moment(datetime).format('DD/MM/YYYY HH:mm')
    },
    
    formatCurrency(amount) {
      if (!amount) return '-'
      return new Intl.NumberFormat('lo-LA').format(amount) + ' ກີບ'
    },
    
    getStatusColor(status) {
      const colors = {
        'PENDING': 'orange',
        'CONFIRMED': 'green',
        'COMPLETED': 'blue',
        'CANCELLED': 'red',
        'NO_SHOW': 'grey'
      }
      return colors[status] || 'grey'
    },
    
    getStatusText(status) {
      const statusTexts = {
        'PENDING': 'ລໍຖ້າອະນຸມັດ',
        'CONFIRMED': 'ອະນຸມັດແລ້ວ',
        'COMPLETED': 'ສຳເລັດ',
        'CANCELLED': 'ຍົກເລີກ',
        'NO_SHOW': 'ບໍ່ມາຮ້ານ'
      }
      return statusTexts[status] || status
    },
    
    // Dialog methods
    openDateDialog() {
      this.dateDialog = true
    },
    
    async applyDateFilter() {
      this.dateDialog = false
      await this.loadAllBookings()
      
      if (this.selectedDate) {
        this.$toast.success(`ສະແດງການຈອງວັນທີ່ ${this.formatDate(this.selectedDate)}`)
      } else {
        this.$toast.success('ສະແດງການຈອງທັງໝົດ')
      }
    },
    
    openViewDialog(booking) {
      this.selectedBooking = booking
      this.viewDialog = true
    },
    
    // Booking actions
    async confirmBooking(booking) {
      try {
        await this.$store.dispatch('booking/updateBookingStatus', {
          id: booking.id,
          status: 'CONFIRMED'
        })
        await this.loadAllBookings()
      } catch (error) {
        console.error('Error confirming booking:', error)
      }
    },
    
    async cancelBooking(booking) {
      try {
        await this.$store.dispatch('booking/updateBookingStatus', {
          id: booking.id,
          status: 'CANCELLED'
        })
        await this.loadAllBookings()
      } catch (error) {
        console.error('Error cancelling booking:', error)
      }
    },
    
    async completeBooking(booking) {
      try {
        await this.$store.dispatch('booking/updateBookingStatus', {
          id: booking.id,
          status: 'COMPLETED'
        })
        await this.loadAllBookings()
      } catch (error) {
        console.error('Error completing booking:', error)
      }
    },
    
    async noShowBooking(booking) {
      try {
        await this.$store.dispatch('booking/updateBookingStatus', {
          id: booking.id,
          status: 'NO_SHOW'
        })
        await this.loadAllBookings()
      } catch (error) {
        console.error('Error marking booking as no-show:', error)
      }
    },

    // WhatsApp notification methods
    openWhatsApp(phone) {
      if (!phone) {
        this.$toast.error('ບໍ່ມີເບີໂທລູກຄ້າ')
        return
      }
      
      // Format phone number for WhatsApp
      let cleanPhone = phone.replace(/\D/g, '')
      
      // If phone starts with 0, replace with Laos country code (+856)
      if (cleanPhone.startsWith('0')) {
        cleanPhone = '856' + cleanPhone.substring(1)
      }
      
      // If doesn't start with country code, add Laos country code
      if (!cleanPhone.startsWith('856')) {
        cleanPhone = '856' + cleanPhone
      }
      
      // Open WhatsApp in new tab/window
      const whatsappUrl = `https://wa.me/${cleanPhone}`
      window.open(whatsappUrl, '_blank')
    }
  }
}
</script>

<style scoped>
.detail-section {
  margin-bottom: 20px;
}

.detail-item {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-item strong {
  min-width: 100px;
  color: #333;
  font-size: 14px;
}

.detail-item span {
  color: #666;
  font-size: 14px;
}

.text-caption {
  color: #999;
  font-size: 12px;
}

.phone-link {
  color: #25D366 !important;
  cursor: pointer;
  text-decoration: underline;
  font-weight: 500;
  transition: color 0.3s ease;
}

.phone-link:hover {
  color: #128C7E !important;
  text-decoration: none;
}

.v-chip.v-size--small {
  font-size: 11px;
}
</style>