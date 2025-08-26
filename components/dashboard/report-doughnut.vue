<template>
  <div>
          <v-card elevation="1">
            <v-card-title class="purple white--text d-flex justify-space-between align-center">
              <span>ສິນຄ້າຂາຍດີແລ້ວ</span>
             
              <!-- Period Selector -->
              <v-menu offset-y>
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                    icon
                    small
                    v-bind="attrs"
                    color="white"
                    :loading="bestSellingLoading"
                    v-on="on"
                  >
                    <v-icon>mdi-calendar</v-icon>
                  </v-btn>
                </template>
                <v-list>
                  <v-list-item @click="changeBestSellingPeriod('today')">
                    <v-list-item-title>ມື້ນີ້</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="changeBestSellingPeriod('week')">
                    <v-list-item-title>ອາທິດນີ້</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="changeBestSellingPeriod('month')">
                    <v-list-item-title>ເດືອນນີ້</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="changeBestSellingPeriod('year')">
                    <v-list-item-title>ປີນີ້</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </v-card-title>
            <!-- Loading State -->
            <div v-if="bestSellingLoading" class="text-center pa-4">
              <v-progress-circular indeterminate color="primary" size="40"></v-progress-circular>
              <div class="text-caption mt-2">ກຳລັງໂຫຼດ...</div>
            </div>
            <!-- Doughnut Chart -->
            <div v-else>
              <Doughnut
                :chart-options="bestSellingChartOptions"
                :chart-data="bestSellingChartData"
                :chart-id="'best-selling-chart'"
                :dataset-id-key="'bestselling'"
                styles="height: 300px"
                />
                <!-- :plugins="plugins" -->
                <!-- :css-classes="cssClasses" -->
             
              <!-- Period Indicator -->
              <div class="text-center pb-2">
                <v-chip x-small outlined color="primary">
                  {{ getBestSellingPeriodLabel(bestSellingPeriod) }}
                </v-chip>
              </div>
            </div>
          </v-card>
    </div>
  </template>
  
  <script>
  export default {
    name: 'HomeDashboardPage',
    
    data() {
      return {
        // API Configuration
        apiBaseUrl: 'http://localhost:8080/api/v1',
        
        // Best Selling Products Data
        bestSellingLoading: false,
        bestSellingPeriod: 'week',
        bestSellingProducts: [],

        // Best Selling Table Configuration
        bestSellingHeaders: [
          { text: 'ອັນດັບ', value: 'rank', width: '80px' },
          { text: 'ຊື່ສິນຄ້າ', value: 'name' },
          { text: 'ຈຳນວນ', value: 'orders', width: '100px' },
        ],

        // Chart data for other charts
        chartDataLine: {
        labels: ['January', 'February', 'March', 'April'],
        datasets: [
          {
            label: 'Sales',
            backgroundColor: '#42A5F5',
            borderColor: '#1E88E5',
            data: [40, 39, 10, 40],
            fill: false
          }
        ]
        },
        chartData: {
          labels: ['1', '2', '3', '4', '5'],
          datasets: [
            {
              backgroundColor: [
                '#41B883',
                '#E46651',
                '#00D8FF',
                '#DD1B16',
                '#00D855',
              ],
              data: [40, 20, 80, 10, 5],
            },
          ],
        },
        chartOptions: {
          responsive: true,
          maintainAspectRatio: false,
        },
      }
    },

    computed: {
      // Dynamic chart data for best selling products doughnut
      bestSellingChartData() {
        if (!this.bestSellingProducts || this.bestSellingProducts.length === 0) {
          return {
            labels: ['ບໍ່ມີຂໍ້ມູນ'],
            datasets: [{
              backgroundColor: ['#E0E0E0'],
              data: [1],
            }]
          }
        }

        return {
          labels: this.bestSellingProducts.map(product => product.name),
          datasets: [{
            backgroundColor: this.bestSellingProducts.map(product => this.getChartColor(product.color)),
            data: this.bestSellingProducts.map(product => product.orders),
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        }
      },

      // Chart options for best selling doughnut
      bestSellingChartOptions() {
        return {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 20,
                usePointStyle: true,
                font: {
                  size: 11
                }
              }
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const label = context.label || '';
                  const value = context.parsed || 0;
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const percentage = ((value / total) * 100).toFixed(1);
                  return `${label}: ${value} ຄັ້ງ (${percentage}%)`;
                }
              }
            }
          },
          cutout: '60%'
        }
      },

      // Table data for best selling products
      bestSellingTableData() {
        return this.bestSellingProducts.map((product, index) => ({
          rank: index + 1,
          name: product.name,
          orders: product.orders,
          color: product.color
        }))
      }
    },

    async mounted() {
      await this.fetchBestSellingProducts()
    },

    methods: {
      // Fetch best selling products from API
      async fetchBestSellingProducts() {
        this.bestSellingLoading = true
        
        try {
          const response = await fetch(`${this.apiBaseUrl}/orderitems/popular-dishes?limit=5&period=${this.bestSellingPeriod}`)
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }
          
          const data = await response.json()
          
          if (Array.isArray(data) && data.length > 0) {
            this.bestSellingProducts = data
            console.log('Best selling products loaded:', this.bestSellingProducts)
          } else {
            // Fallback data if no real data
            this.bestSellingProducts = [
              { name: 'ລາບໝູ', orders: 45, color: 'red' },
              { name: 'ຕົ້ມຂ່າ', orders: 38, color: 'orange' },
              { name: 'ສົ້ມຕຳ', orders: 32, color: 'green' },
              { name: 'ປິ້ງໄກ່', orders: 28, color: 'blue' },
            ]
          }
          
        } catch (error) {
          console.error('Error fetching best selling products:', error)
          // Use fallback data on error
          this.bestSellingProducts = [
            { name: 'ລາບໝູ', orders: 45, color: 'red' },
            { name: 'ຕົ້ມຂ່າ', orders: 38, color: 'orange' },
            { name: 'ສົ້ມຕຳ', orders: 32, color: 'green' },
            { name: 'ປິ້ງໄກ່', orders: 28, color: 'blue' },
          ]
        } finally {
          this.bestSellingLoading = false
        }
      },

      // Change period for best selling products
      async changeBestSellingPeriod(period) {
        this.bestSellingPeriod = period
        await this.fetchBestSellingProducts()
      },

      // Get period label for display
      getBestSellingPeriodLabel(period) {
        const labels = {
          'today': 'ມື້ນີ້',
          'week': 'ອາທິດນີ້',
          'month': 'ເດືອນນີ້',
          'year': 'ປີນີ້'
        }
        return labels[period] || 'ທັງໝົດ'
      },

      // Convert color names to hex colors for chart
      getChartColor(colorName) {
        const colors = {
          'red': '#F44336',
          'orange': '#FF9800',
          'green': '#4CAF50',
          'blue': '#2196F3',
          'purple': '#9C27B0',
          'teal': '#009688',
          'indigo': '#3F51B5',
          'pink': '#E91E63'
        }
        return colors[colorName] || '#757575'
      }
    }
  }
  </script>

  <style scoped>
  .cursor-pointer {
    cursor: pointer;
  }
  </style>