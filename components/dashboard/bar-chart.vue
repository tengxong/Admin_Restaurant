<template>
  <div>
    <!-- Bar Chart with API Connection -->
    <v-col cols="12" class="px-2 py-1">
      <v-card elevation="1" >
        <v-card-title class=" primary white--text d-flex align-center">
          ການຈອງຕາມເດືອນ ({{ currentYear }})
          <v-spacer></v-spacer>
          <v-btn 
            icon 
            small 
            color="white"
            :loading="loadingChart"
            @click="refreshChartData" 
          >
            <v-icon>mdi-refresh</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <div v-if="loadingChart" class="text-center pa-4">
            <v-progress-circular indeterminate color="primary"></v-progress-circular>
            <div class="mt-2">ກຳລັງໂຫຼດຂໍ້ມູນ...</div>
          </div>
          <div v-else-if="chartError" class="text-center pa-4 red--text">
            <v-icon color="red">mdi-alert-circle</v-icon>
            <div class="mt-2">{{ chartError }}</div>
            <v-btn small color="primary" @click="refreshChartData" class="mt-2">
              ລອງໃໝ່
            </v-btn>
          </div>
          <bar
            v-else
            :chart-options="chartOptions"
            :chart-data="chartDataLine"
            :chart-id="'monthly-bookings-chart'"
            :dataset-id-key="'monthly-bookings'"
            :plugins="plugins"
            :css-classes="cssClasses"
            styles="height: 300px"
          />
        </v-card-text>
      </v-card>
    </v-col>

    <!-- Error Snackbar -->
    <v-snackbar
      v-model="showError"
      color="error"
      timeout="5000"
      top
    >
      {{ errorMessage }}
      <template v-slot:action="{ attrs }">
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
import axios from 'axios'

export default {
  name: 'BarChartComponent',
  data() {
    return {
      // API Configuration
      apiBaseUrl: 'http://localhost:8080/api/v1',
      
      // Loading states
      loadingChart: false,
      
      // Error handling
      showError: false,
      errorMessage: '',
      chartError: null,
      
      // Current year
      currentYear: new Date().getFullYear(),

      // Chart data for bar chart (populated from API)
      chartDataLine: {
        labels: [],
        datasets: [
          {
            label: 'ການຈອງ',
            backgroundColor: '#42A5F5',
            borderColor: '#1E88E5',
            data: [],
            fill: false,
            borderWidth: 2,
            tension: 0.1
          }
        ]
      },

      // Chart options
      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
          },
          title: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        }
      },

      // Chart.js plugins
      plugins: [],
      cssClasses: '',
    }
  },

  async mounted() {
    // Load chart data when component mounts
    await this.fetchMonthlyBookings()
  },

  methods: {
    // API method to fetch monthly bookings for bar chart
    async fetchMonthlyBookings() {
      this.loadingChart = true
      this.chartError = null
      
      try {
        const response = await axios.get(`${this.apiBaseUrl}/bookings/stats/monthly`)
        
        if (response.data && response.data.monthlyBookings) {
          const monthlyData = response.data.monthlyBookings
          
          // Update chart data
          this.chartDataLine.labels = monthlyData.map(item => item.month)
          this.chartDataLine.datasets[0].data = monthlyData.map(item => item.value)
          
          // Update current year
          this.currentYear = response.data.year || this.currentYear
          
          console.log('Monthly bookings loaded:', monthlyData)
        } else {
          throw new Error('ບໍ່ມີຂໍ້ມູນການຈອງ')
        }
      } catch (error) {
        console.error('Error fetching monthly bookings:', error)
        this.chartError = 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນການຈອງໄດ້'
        this.showErrorMessage('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນການຈອງໄດ້')
      } finally {
        this.loadingChart = false
      }
    },

    // Refresh chart data
    async refreshChartData() {
      await this.fetchMonthlyBookings()
    },

    showErrorMessage(message) {
      this.errorMessage = message
      this.showError = true
    }
  }
}
</script>

<style scoped>
.v-card-title {
  font-weight: 600;
}
</style>