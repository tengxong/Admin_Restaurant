<template>
  <div>
    <div class="scroll-none">
      <v-card-title class="primary mb-4 white--text">
        <h4>ໂຕະທັງໝົດ</h4>
      </v-card-title>
      
      <!-- Search and Filter Section -->
      <div class="d-flex justify-space-between">
        <v-row>
          <v-col cols="3">
            <v-text-field 
              v-model="searchText"
              label="ຄົ້ນຫາໂຕະ" 
              outlined 
              dense
              clearable
            ></v-text-field>
          </v-col>
          <v-col cols="2">
            <v-select
              v-model="statusFilter"
              :items="statusOptions"
              label="ສະຖານະ"
              outlined
              dense
              clearable
            ></v-select>
          </v-col>
          <v-col cols="2">
            <v-select
              v-model="locationFilter"
              :items="locationOptions"
              label="ສະຖານທີ່"
              outlined
              dense
              clearable
            ></v-select>
          </v-col>
          <v-col cols="2">
            <v-btn color="primary" @click="searchTables" :loading="loading">
              <v-icon>mdi-magnify</v-icon> ຄົ້ນຫາ
            </v-btn>
          </v-col>
          <v-col cols="3" class="d-flex justify-end">
            <v-btn color="primary" to="table/create">
              <v-icon>mdi-plus</v-icon> ເພີ່ມໂຕະ
            </v-btn>
          </v-col>
        </v-row>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center my-10">
      <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
      <div class="mt-3">ກຳລັງໂຫລດຂໍ້ມູນ...</div>
    </div>

    <!-- Table Cards -->
    <div v-else class="my-5">
      <v-row>
        <v-col 
          v-for="(item, index) in tables" 
          :key="item.id || index" 
          cols="12" 
          md="4" 
          lg="3"
        >
          <v-card max-width="300" hover class="table-card">
            <!-- QR Code Image -->
            <!-- <div class="qr-image-container">
              <v-img
                v-if="item.qrCodeLink"
                :src="generateQRCodeUrl(item.qrCodeLink)"
                height="200"
                class="qr-image"
              >
                <template v-slot:placeholder>
                  <div class="d-flex align-center justify-center fill-height">
                    <v-progress-circular indeterminate color="primary"></v-progress-circular>
                  </div>
                </template>
              </v-img>
              <div v-else class="no-qr-placeholder">
                <v-icon size="60" color="grey">mdi-qrcode</v-icon>
                <div class="text-caption">ບໍ່ມີ QR Code</div>
              </div>
            </div> -->
            <div class="d-flex justify-center align-center qr-display">

              <v-icon size="100" color="grey">mdi-table-chair</v-icon>
            </div>

            <!-- Table Info -->
            <v-card-text class="pb-2">
              <div class="text-center">
                <h3 class="font-weight-bold mb-2">{{ item.title || item.table_name }}</h3>
                <div class="table-number mb-2">{{ item.tableNumber }}</div>
                
                <!-- Status Chip -->
                <v-chip
                  :color="getStatusColor(item.status)"
                  text-color="white"
                  small
                  class="mb-2"
                >
                  {{ getStatusText(item.status) }}
                </v-chip>
                
                <!-- Table Details -->
                <div class="table-details">
                  <div class="detail-row">
                    <v-icon small class="mr-1">mdi-account-group</v-icon>
                    <span>{{ item.capacity }} ຄົນ</span>
                  </div>
                  <div class="detail-row">
                    <v-icon small class="mr-1">mdi-map-marker</v-icon>
                    <span>{{ getLocationText(item.location) }}</span>
                  </div>
                  <div class="detail-row" v-if="item.floorLevel">
                    <v-icon small class="mr-1">mdi-stairs</v-icon>
                    <span>ຊັ້ນ {{ item.floorLevel }}</span>
                  </div>
                </div>
              </div>
            </v-card-text>

            <!-- Action Buttons -->
            <v-card-actions class="justify-center pa-3">
              <v-btn color="info" icon @click="openViewDialog(item)">
                <v-icon>mdi-eye</v-icon>
              </v-btn>
              <v-btn color="primary" icon :to="`table/update?id=${item.id}`">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
              <v-btn 
                :color="getStatusActionColor(item.status)" 
                icon 
                @click="openStatusDialog(item)"
              >
                <v-icon>{{ getStatusActionIcon(item.status) }}</v-icon>
              </v-btn>
              <v-btn color="red" icon @click="openDeleteDialog(item)">
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>

      <!-- Empty State -->
      <div v-if="!loading && tables.length === 0" class="text-center my-10">
        <v-icon size="80" color="grey">mdi-table-chair</v-icon>
        <h3 class="grey--text mt-3">ບໍ່ມີຂໍ້ມູນໂຕະ</h3>
        <p class="grey--text">ກະລຸນາເພີ່ມໂຕະໃໝ່</p>
      </div>
    </div>

    <!-- View Detail Dialog -->
    <v-dialog v-model="viewDialog" max-width="600px">
      <v-card v-if="selectedTable">
        <v-card-title class="primary white--text">
          <v-icon class="mr-2" color="white">mdi-table-chair</v-icon>
          ລາຍລະອຽດໂຕະ
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-row>
            <!-- QR Code -->
            <v-col cols="12" md="6" class="text-center">
              <div class="qr-display mb-3">
                <!-- <v-img
                  v-if="selectedTable.qrCodeLink"
                  :src="generateQRCodeUrl(selectedTable.qrCodeLink)"
                  max-width="200"
                  max-height="200"
                ></v-img>
                <div v-else class="no-qr-large">
                  <v-icon size="100" color="grey">mdi-qrcode</v-icon>
                  <div>ບໍ່ມີ QR Code</div>
                </div> -->
                <v-icon size="100" color="grey">mdi-table-chair</v-icon>
              </div>
            </v-col>

            <!-- Details -->
            <v-col cols="12" md="6">
              <div class="detail-section">
                <h3 class="mb-3">{{ selectedTable.title }}</h3>
                
                <div class="detail-item">
                  <strong>ເລກໂຕະ:</strong>
                  <span>{{ selectedTable.tableNumber }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ຄວາມຈຸ:</strong>
                  <span>{{ selectedTable.capacity }} ຄົນ</span>
                </div>
                
                <div class="detail-item">
                  <strong>ສະຖານທີ່:</strong>
                  <span>{{ getLocationText(selectedTable.location) }}</span>
                </div>
                
                <div class="detail-item" v-if="selectedTable.floorLevel">
                  <strong>ຊັ້ນ:</strong>
                  <span>{{ selectedTable.floorLevel }}</span>
                </div>
                
                <div class="detail-item">
                  <strong>ສະຖານະ:</strong>
                  <v-chip
                    :color="getStatusColor(selectedTable.status)"
                    text-color="white"
                    small
                  >
                    {{ getStatusText(selectedTable.status) }}
                  </v-chip>
                </div>

                <div class="detail-item" v-if="selectedTable.qrCodeLink">
                  <strong>QR Code Link:</strong>
                  <a :href="selectedTable.qrCodeLink" target="_blank" class="text-decoration-none">
                    {{ selectedTable.qrCodeLink }}
                  </a>
                </div>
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
          <v-btn 
            color="primary" 
            :to="`table/update?id=${selectedTable.id}`"
            @click="viewDialog = false"
          >
            <v-icon class="mr-2">mdi-pencil</v-icon>
            ແກ້ໄຂ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Status Dialog -->
    <v-dialog v-model="statusDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title>
          ປ່ຽນສະຖານະໂຕະ
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <div class="text-center mb-4">
            <strong>{{ selectedTable?.title }}</strong>
          </div>
          <v-select
            v-model="newStatus"
            :items="statusOptions"
            label="ເລືອກສະຖານະໃໝ່"
            outlined
            dense
          ></v-select>
        </v-card-text>
        
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="statusDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn 
            color="primary" 
            dense 
            dark 
            @click="updateTableStatus"
            :loading="loading"
          >
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title class="red--text">ລົບໂຕະ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          ທ່ານຕ້ອງການລົບໂຕະ "{{ selectedTable?.title }}" ບໍ? 
          ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້!
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" outlined dense @click="deleteDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="red" dense dark @click="deleteTable" :loading="loading">
            ລົບ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: "TablesIndex",
  data() {
    return {
      // Dialog states
      viewDialog: false,
      statusDialog: false,
      deleteDialog: false,
      
      // Selected items
      selectedTable: null,
      newStatus: '',
      
      // Search and filters
      searchText: '',
      statusFilter: '',
      locationFilter: '',
      
      // Options
      statusOptions: [
        { text: 'ຫວ່າງ', value: 'AVAILABLE' },
        { text: 'ມີຄົນນັ່ງ', value: 'OCCUPIED' },
        { text: 'ຈອງແລ້ວ', value: 'RESERVED' },
        { text: 'ບຳລຸງຮັກສາ', value: 'MAINTENANCE' }
      ],
      
      locationOptions: [
        { text: 'ພາຍໃນ', value: 'INDOOR' },
        { text: 'ພາຍນອກ', value: 'OUTDOOR' },
        { text: 'ລະບຽງ', value: 'TERRACE' },
        { text: 'VIP', value: 'VIP' }
      ]
    }
  },
  
  computed: {
    tables() {
      return this.$store.state.table.qrData || []
    },
    loading() {
      return this.$store.state.table.loading
    }
  },
  
  mounted() {
    this.getAllTable()
  },
  
  methods: {
    async getAllTable() {
      await this.$store.dispatch('table/selectTable')
    },
    
    async searchTables() {
      const params = {}
      
      if (this.statusFilter) params.status = this.statusFilter
      if (this.locationFilter) params.location = this.locationFilter
      if (this.searchText) params.search = this.searchText
      
      await this.$store.dispatch('table/selectTable', params)
    },
    
    // Helper methods
    generateQRCodeUrl(link) {
      // Using a QR code generation service - you can replace with your preferred service
      return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(link)}`
    },
    
    getStatusColor(status) {
      const colors = {
        'AVAILABLE': 'green',
        'OCCUPIED': 'red',
        'RESERVED': 'orange',
        'MAINTENANCE': 'grey'
      }
      return colors[status] || 'grey'
    },
    
    getStatusText(status) {
      const statusTexts = {
        'AVAILABLE': 'ຫວ່າງ',
        'OCCUPIED': 'ມີຄົນນັ່ງ',
        'RESERVED': 'ຈອງແລ້ວ',
        'MAINTENANCE': 'ບຳລຸງຮັກສາ'
      }
      return statusTexts[status] || status
    },
    
    getLocationText(location) {
      const locationTexts = {
        'INDOOR': 'ພາຍໃນ',
        'OUTDOOR': 'ພາຍນອກ',
        'TERRACE': 'ລະບຽງ',
        'VIP': 'VIP'
      }
      return locationTexts[location] || location
    },
    
    getStatusActionColor(status) {
      return status === 'AVAILABLE' ? 'orange' : 'green'
    },
    
    getStatusActionIcon(status) {
      return status === 'AVAILABLE' ? 'mdi-pause' : 'mdi-play'
    },
    
    // Dialog methods
    openViewDialog(table) {
      this.selectedTable = table
      this.viewDialog = true
    },
    
    openStatusDialog(table) {
      this.selectedTable = table
      this.newStatus = table.status
      this.statusDialog = true
    },
    
    openDeleteDialog(table) {
      this.selectedTable = table
      this.deleteDialog = true
    },
    
    // Actions
    async updateTableStatus() {
      if (this.newStatus && this.newStatus !== this.selectedTable.status) {
        await this.$store.dispatch('table/updateTableStatus', {
          id: this.selectedTable.id,
          status: this.newStatus
        })
        
        this.getAllTable()
      }
      this.statusDialog = false
      this.selectedTable = null
      this.newStatus = ''
    },
    
    async deleteTable() {
      await this.$store.dispatch('table/deleteTable', this.selectedTable.id)
      this.getAllTable()
      this.deleteDialog = false
      this.selectedTable = null
    }
  }
}
</script>

<style scoped>
.scroll-none {
  background-color: white;
  position: -webkit-sticky;
  position: sticky;
  top: 64px;
  width: 100%;
  z-index: 10;
  padding-bottom: 10px;
}

.table-card {
  transition: transform 0.2s ease-in-out;
}

.table-card:hover {
  transform: translateY(-2px);
}

.qr-image-container {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-qr-placeholder, .no-qr-large {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
}

.table-number {
  font-size: 14px;
  color: #666;
  font-weight: bold;
}

.table-details {
  margin-top: 10px;
}

.detail-row {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  font-size: 13px;
  color: #666;
}

.detail-section .detail-item {
  margin-bottom: 12px;
}

.detail-section .detail-item strong {
  display: block;
  color: #333;
  font-size: 14px;
  margin-bottom: 4px;
}

.detail-section .detail-item span, 
.detail-section .detail-item a {
  color: #666;
  font-size: 14px;
}

.qr-display {
  display: flex;
  justify-content: center;
}
</style>