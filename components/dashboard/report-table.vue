<template>
  <v-card elevation="2">
    <v-card-title :class="`${cardColor} white--text`">
      <v-icon class="mr-2" color="white">{{ cardIcon }}</v-icon>
      {{ cardTitle }}
      <v-spacer></v-spacer>
      <v-chip small color="white" :text-color="cardColor" class="mr-2">
        {{ totalItems }} ລາຍການ
      </v-chip>
      <v-btn 
        v-if="showRefreshButton"
        icon 
        small 
        color="white" 
        @click="$emit('refresh')"
        :loading="loading"
      >
        <v-icon small>mdi-refresh</v-icon>
      </v-btn>
    </v-card-title>
    
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="itemsPerPage"
      :loading="loading"
      class="elevation-0"
      hide-default-footer
    >
      <!-- Username with avatar -->
      <template #[`item.username`]="{ item }">
        <div class="d-flex align-center">
          <v-avatar size="32" :color="item.color" class="mr-2">
            <span class="white--text text-caption">{{
              item.username.charAt(0).toUpperCase()
            }}</span>
          </v-avatar>
          {{ item.username }}
        </div>
      </template>

      <!-- Phone number with icon -->
      <template #[`item.phone`]="{ item }">
        <div class="d-flex align-center">
          <v-icon small class="mr-1" color="grey">mdi-phone</v-icon>
          {{ item.phone }}
        </div>
      </template>

      <!-- Table number (for orders) -->
      <template #[`item.table`]="{ item }">
        <v-chip small color="blue" text-color="white">
          {{ item.table }}
        </v-chip>
      </template>

      <!-- Total amount (for orders) -->
      <template #[`item.total`]="{ item }">
        <span class="font-weight-bold green--text">
          {{ item.total }} ກີບ
        </span>
      </template>

      <!-- Status for bookings -->
      <template #[`item.status`]="{ item }">
        <v-chip small :color="item.statusColor" text-color="white">
          {{ item.status }}
        </v-chip>
      </template>

      <!-- Status in Lao (for orders) -->
      <template #[`item.statusLao`]="{ item }">
        <v-chip 
          small 
          :color="getStatusColor(item.statusLao)" 
          text-color="white"
        >
          {{ item.statusLao }}
        </v-chip>
      </template>

      <!-- Action buttons (for orders) -->
      <template #[`item.actions`]="{ item }">
        <v-btn 
          icon 
          small 
          color="primary" 
          @click="$emit('view-item', item)"
          :title="`ເບິ່ງອໍເດີ ${item.orderNumber || item.id}`"
        >
          <v-icon small>mdi-eye</v-icon>
        </v-btn>
        <v-btn 
          icon 
          small 
          color="green" 
          @click="$emit('edit-item', item)"
          :title="`ແກ້ໄຂອໍເດີ ${item.orderNumber || item.id}`"
        >
          <v-icon small>mdi-pencil</v-icon>
        </v-btn>
      </template>

      <!-- Loading state -->
      <template #loading>
        <div class="text-center pa-4">
          <v-progress-circular indeterminate :color="cardColor"></v-progress-circular>
          <div class="mt-2">{{ loadingText }}</div>
        </div>
      </template>

      <!-- No data state -->
      <template #no-data>
        <div class="text-center pa-4">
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
            ໂຫຼດໃໝ່
          </v-btn>
        </div>
      </template>
    </v-data-table>
  </v-card>
</template>

<script>
export default {
  name: 'ReportTable',
  props: {
    // Card styling
    cardColor: {
      type: String,
      default: 'blue'
    },
    cardIcon: {
      type: String,
      default: 'mdi-table'
    },
    cardTitle: {
      type: String,
      required: true
    },
    
    // Table data
    headers: {
      type: Array,
      required: true
    },
    items: {
      type: Array,
      default: () => []
    },
    totalItems: {
      type: Number,
      default: 0
    },
    
    // Table configuration
    itemsPerPage: {
      type: Number,
      default: 5
    },
    loading: {
      type: Boolean,
      default: false
    },
    
    // UI configuration
    showRefreshButton: {
      type: Boolean,
      default: false
    },
    loadingText: {
      type: String,
      default: 'ກຳລັງໂຫຼດຂໍ້ມູນ...'
    },
    noDataIcon: {
      type: String,
      default: 'mdi-table-remove'
    },
    noDataText: {
      type: String,
      default: 'ບໍ່ມີຂໍ້ມູນ'
    }
  },
  
  emits: ['refresh', 'view-item', 'edit-item'],
  
  methods: {
    // Get status color based on status text
    getStatusColor(status) {
      const statusColors = {
        'ລໍຖ້າ': 'orange',      // Waiting - Orange
        'ຢືນຍັນ': 'green',      // Confirmed - Green  
        'ສຳເລັດ': 'blue',       // Completed - Blue
        'ຍົກເລີກ': 'red',       // Cancelled - Red
      }
      
      return statusColors[status] || 'grey'
    }
  }
}
</script>

<style scoped>
/* Add any component-specific styles here */
</style>