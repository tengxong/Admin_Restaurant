<template>
  <v-card elevation="2">
    <v-card-title :class="`${cardColor} white--text`">
      <v-icon class="mr-2" color="white">{{ cardIcon }}</v-icon>
      {{ cardTitle }}
      <v-spacer></v-spacer>
      <!-- Refresh button (optional) -->
      <v-btn 
        v-if="showRefreshButton"
        icon 
        small 
        color="white" 
        @click="$emit('refresh')"
        :loading="loading"
        :title="refreshTitle"
      >
        <v-icon small>mdi-refresh</v-icon>
      </v-btn>
    </v-card-title>
    
    <v-card-text class="text-center">
      <!-- Loading state -->
      <div v-if="loading" class="pa-4">
        <v-progress-circular 
          indeterminate 
          :color="cardColor"
          size="120"
          width="8"
          class="mb-4"
        ></v-progress-circular>
        <div class="mt-2">{{ loadingText }}</div>
      </div>
      
      <!-- Data display -->
      <div v-else>
        <!-- Main circular progress -->
        <v-progress-circular
          :value="progressValue"
          :size="progressSize"
          :width="progressWidth"
          :color="progressColor"
          class="mb-4"
        >
          <span :class="`text-h${centerTextSize} font-weight-bold`">
            {{ centerValue }}
          </span>
          <div v-if="centerSubtext" class="text-caption mt-1">
            {{ centerSubtext }}
          </div>
        </v-progress-circular>
        
        <!-- Status breakdown -->
        <div v-if="statusItems && statusItems.length > 0" class="mt-4">
          <div
            v-for="(status, index) in statusItems"
            :key="index"
            class="d-flex align-center justify-space-between mb-2"
          >
            <div class="d-flex align-center">
              <div
                class="rounded-circle mr-2"
                :style="`background-color: ${status.color}; width: 12px; height: 12px;`"
              ></div>
              <span class="text-caption">{{ status.name }}</span>
            </div>
            <span class="text-body-2 font-weight-medium">
              {{ status.value }}
            </span>
          </div>
          
          <!-- Additional info (totals, percentages, etc.) -->
          <div v-if="additionalInfo && additionalInfo.length > 0" class="mt-3">
            <v-divider class="my-2"></v-divider>
            <div
              v-for="(info, index) in additionalInfo"
              :key="index"
              class="d-flex align-center justify-space-between"
              :class="{ 'mt-1': index > 0 }"
            >
              <span class="text-caption font-weight-medium">{{ info.label }}:</span>
              <span 
                class="text-body-2 font-weight-bold"
                :class="info.color ? `${info.color}--text` : ''"
              >
                {{ info.value }}
              </span>
            </div>
          </div>
        </div>
        
        <!-- No data state -->
        <div v-if="showNoData" class="pa-4">
          <v-icon size="48" color="grey">{{ noDataIcon }}</v-icon>
          <div class="mt-2 grey--text">{{ noDataText }}</div>
          <v-btn 
            v-if="showRefreshButton"
            small 
            :color="cardColor" 
            text 
            class="mt-2"
            @click="$emit('refresh')"
          >
            {{ refreshButtonText }}
          </v-btn>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'ReportPieChart',
  
  props: {
    // Card styling
    cardColor: {
      type: String,
      default: 'green'
    },
    cardIcon: {
      type: String,
      default: 'mdi-chart-pie'
    },
    cardTitle: {
      type: String,
      required: true
    },
    
    // Progress circle configuration
    progressValue: {
      type: Number,
      default: 0
    },
    progressSize: {
      type: Number,
      default: 120
    },
    progressWidth: {
      type: Number,
      default: 15
    },
    progressColor: {
      type: String,
      default: 'green'
    },
    
    // Center content
    centerValue: {
      type: [String, Number],
      default: 0
    },
    centerTextSize: {
      type: Number,
      default: 5 // text-h5
    },
    centerSubtext: {
      type: String,
      default: null
    },
    
    // Status items array
    statusItems: {
      type: Array,
      default: () => []
      // Expected format: [{ name: 'Label', value: 10, color: '#4CAF50' }]
    },
    
    // Additional info (totals, percentages, etc.)
    additionalInfo: {
      type: Array,
      default: () => []
      // Expected format: [{ label: 'Total', value: '20 items', color: 'green' }]
    },
    
    // Loading and states
    loading: {
      type: Boolean,
      default: false
    },
    loadingText: {
      type: String,
      default: 'ກຳລັງໂຫຼດຂໍ້ມູນ...'
    },
    
    // Refresh functionality
    showRefreshButton: {
      type: Boolean,
      default: false
    },
    refreshTitle: {
      type: String,
      default: 'ໂຫຼດຂໍ້ມູນໃໝ່'
    },
    refreshButtonText: {
      type: String,
      default: 'ໂຫຼດໃໝ່'
    },
    
    // No data state
    showNoData: {
      type: Boolean,
      default: false
    },
    noDataIcon: {
      type: String,
      default: 'mdi-chart-pie'
    },
    noDataText: {
      type: String,
      default: 'ບໍ່ມີຂໍ້ມູນ'
    }
  },
  
  emits: ['refresh']
}
</script>

<style scoped>
.rounded-circle {
  border-radius: 50% !important;
}
</style>