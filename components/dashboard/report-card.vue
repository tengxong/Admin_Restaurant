<template>
  <v-row no-gutters>
    <v-col cols="12" md="3" class="px-2 py-1">
      <v-card elevation="2" color="blue" dark>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2" size="32">mdi-calendar-today</v-icon>
          ການຈອງມື້ນີ້
        </v-card-title>
        <v-card-text class="d-flex justify-space-between align-end">
          <h2 class="text-h3 font-weight-bold">{{ bookingCount }}</h2>
          <!-- <div class="text-caption">
            <v-btn color="blue" to="/bookingTable">

              <v-icon>mdi-arrow-right-bold-circle</v-icon>
            </v-btn>
          </div> -->
        </v-card-text>
      </v-card>
    </v-col>
    <v-col cols="12" md="3" class="px-2 py-1">
      <v-card elevation="2" color="green" dark>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2" size="32">mdi-calendar-today</v-icon>
          ລູກຄ້າທັງໝົດ
        </v-card-title>
        <v-card-text>
          <h2 class="text-h3 font-weight-bold">{{ allcustomers }}</h2>
          <div class="text-caption"></div>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col cols="12" md="3" class="px-2 py-1">
      <v-card elevation="2" color="purple" dark>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2" size="32">mdi-account-group</v-icon>
         ພະນັກງານທັງໝົດ
        </v-card-title>
        <v-card-text>
          <h2 class="text-h3 font-weight-bold"> {{ employeeCount }}</h2>
          <div class="text-caption"></div>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col cols="12" md="3" class="px-2 py-1">
      <v-card elevation="2" color="orange" dark>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2" size="32">mdi-calendar-today</v-icon>
          ໂຕະວ່າງ
        </v-card-title>
        <v-card-text>
          <h2 class="text-h3 font-weight-bold">
            {{ numberTableAvailable }}/{{ numberTableAll }}
          </h2>
          <div class="text-caption"></div>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import axios from 'axios'
export default {
  data() {
    return {
      bookingCount: 0,
      allcustomers: 0,
      numberTableAvailable: 0,
      numberTableAll: 0,
      employeeCount: 0,
    }
  },
  async mounted() {
    await this.BookingCountToday()
    await this.AllCustomer()
    await this.tableAvailable()
    await this.EmployeeCount()
  },
  methods: {
    async BookingCountToday() {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/v1/bookings/stats/today-count`
        )

        if (response.data) {
          this.bookingCount = response?.data?.todayBookingCount || 0
        }
      } catch (error) {
        this.$emit('error', 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນການຈອງໄດ້')
      }
    },
    async AllCustomer() {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/v1/customers`
        )

        if (response.data) {
          this.allcustomers = response?.data?.totalCount || 0
        }
      } catch (error) {
        this.$emit('error', 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນການຈອງໄດ້')
      }
    },
    async tableAvailable() {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/v1/tables?status=AVAILABLE`
        )
        const allTable = await axios.get(
          `http://localhost:8080/api/v1/tables?status`
        )

        if (response.data) {
          this.numberTableAvailable = response?.data?.length || 0
          this.numberTableAll = allTable?.data?.length || 0
          console.log('ຕອນນີ້ມີໂຕະວ່າງ:', this.tableActive)
        }
      } catch (error) {
        this.$emit('error', 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນການຈອງໄດ້')
      }
    },
    // http://localhost:8080/api/v1/employees
    async EmployeeCount() {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/v1/employees`
        )

        if (response.data) {
          this.employeeCount = response?.data?.totalCount || 0
        }
      } catch (error) {
        this.$emit('error', 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນພະນັກງານໄດ້')
      }
    },
  },
}
</script>

<style></style>
