<template>
  <div>
    <div class="my-2">
      <!-- Header -->
      <v-card-title class="primary mb-4 white--text">
        <h4>ຜູ້ສະໜອງທັງໝົດ</h4>
      </v-card-title>
      
      <!-- Search and Filter Section -->
      <div class="d-flex justify-space-between">
        <v-row>
          <v-col cols="3">
            <v-text-field
              v-model="searchText"
              label="ຄົ້ນຫາຊື່ບໍລິສັດ"
              outlined
              dense
              clearable
            ></v-text-field>
          </v-col>
          <v-col cols="3">
            <v-select
              v-model="statusFilter"
              :items="statusOptions"
              label="ສະຖານະ"
              outlined
              dense
              clearable
            ></v-select>
          </v-col>
          <v-col cols="3">
            <v-btn color="primary" @click="searchSuppliers" :loading="loading">
              <v-icon>mdi-magnify</v-icon> ຄົ້ນຫາ
            </v-btn>
          </v-col>
          <v-col cols="3" class="text-end">
            <v-btn color="primary" to="supplier/create">
              <v-icon>mdi-plus</v-icon> ເພີ່ມຜູ້ສະໜອງ
            </v-btn>
          </v-col>
        </v-row>
      </div>
      
      <!-- Data Table -->
      <v-data-table
        :headers="headers"
        :items="suppliers"
        :loading="loading"
        :server-items-length="totalCount"
        :page.sync="currentPage"
        :items-per-page.sync="itemsPerPage"
        @page-count="pageCount = $event"
        class="elevation-1"
      >
        <template #[`item.idx`]="{ index }">
          <div>
            {{ (currentPage - 1) * itemsPerPage + index + 1 }}
          </div>
        </template>

        <template #[`item.avatar`]="{ item }">
          <div>
            <v-avatar size="50">
              <v-img
                v-if="item.avatar"
                :src="getImageUrl(item.avatar)"
                :alt="item.companyName"
              ></v-img>
              <v-icon v-else size="25">mdi-domain</v-icon>
            </v-avatar>
          </div>
        </template>

        <template #[`item.contactInfo`]="{ item }">
          <div>
            <div><strong>{{ item.contactPerson }}</strong></div>
            <div class="text-caption">{{ item.contactPhone }}</div>
          </div>
        </template>

        <template #[`item.paymentTerms`]="{ item }">
          <div>
            <v-chip color="info" text-color="white" small>
              {{ getPaymentTermsText(item.paymentTerms) }}
            </v-chip>
          </div>
        </template>

        <template #[`item.status`]="{ item }">
          <div>
            <v-chip
              :color="getStatusColor(item.status)"
              text-color="white"
              small
            >
              {{ getStatusText(item.status) }}
            </v-chip>
          </div>
        </template>

        <template #[`item.createdAt`]="{ item }">
          <div>
            <span>{{ $moment(item.createdAt).format('DD/MM/YYYY') }}</span>
          </div>
        </template>

        <template #[`item.actions`]="{ item }">
          <v-btn color="info" icon @click="openViewDialog(item)">
            <v-icon>mdi-eye</v-icon>
          </v-btn>
          <v-btn color="primary" icon :to="`supplier/update?id=${item.id}`">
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
        </template>
      </v-data-table>
    </div>

    <!-- View Detail Dialog -->
    <v-dialog v-model="viewDialog" max-width="800px">
      <v-card>
        <v-card-title class="primary white--text">
          <v-icon class="mr-2" color="white">mdi-eye</v-icon>
          ລາຍລະອຽດຜູ້ສະໜອງ
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4" v-if="selectedSupplier">
          <v-row>
            <!-- Avatar Section -->
            <v-col cols="12" md="4" class="text-center">
              <v-avatar size="120" class="mb-3">
                <v-img
                  v-if="selectedSupplier.avatar"
                  :src="getImageUrl(selectedSupplier.avatar)"
                  :alt="selectedSupplier.companyName"
                ></v-img>
                <v-icon v-else size="60" color="grey">mdi-domain</v-icon>
              </v-avatar>
              <div class="text-center">
                <v-chip
                  :color="getStatusColor(selectedSupplier.status)"
                  text-color="white"
                  class="mb-2"
                >
                  {{ getStatusText(selectedSupplier.status) }}
                </v-chip>
              </div>
            </v-col>

            <!-- Details Section -->
            <v-col cols="12" md="8">
              <v-row>
                <v-col cols="12">
                  <h3 class="mb-3">{{ selectedSupplier.companyName }}</h3>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ຊື່ຜູ້ໃຊ້:</strong>
                    <span>{{ selectedSupplier.username }}</span>
                  </div>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ອີເມວ:</strong>
                    <span>{{ selectedSupplier.email }}</span>
                  </div>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ເບີໂທບໍລິສັດ:</strong>
                    <span>{{ selectedSupplier.phone }}</span>
                  </div>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ຜູ້ຕິດຕໍ່:</strong>
                    <span>{{ selectedSupplier.contactPerson }}</span>
                  </div>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ເບີໂທຜູ້ຕິດຕໍ່:</strong>
                    <span>{{ selectedSupplier.contactPhone }}</span>
                  </div>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ເງື່ອນໄຂການຈ່າຍ:</strong>
                    <v-chip color="info" text-color="white" small>
                      {{ getPaymentTermsText(selectedSupplier.paymentTerms) }}
                    </v-chip>
                  </div>
                </v-col>
                
                <v-col cols="12">
                  <div class="detail-item">
                    <strong>ທີ່ຢູ່:</strong>
                    <span>{{ selectedSupplier.address }}</span>
                  </div>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ວັນທີ່ສ້າງ:</strong>
                    <span>{{ $moment(selectedSupplier.createdAt).format('DD/MM/YYYY HH:mm') }}</span>
                  </div>
                </v-col>
                
                <v-col cols="6">
                  <div class="detail-item">
                    <strong>ອັບເດດຄັ້ງສຸດທ້າຍ:</strong>
                    <span>{{ $moment(selectedSupplier.updatedAt).format('DD/MM/YYYY HH:mm') }}</span>
                  </div>
                </v-col>
              </v-row>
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
            :to="`supplier/update?id=${selectedSupplier?.id}`"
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
          ປ່ຽນສະຖານະຜູ້ສະໜອງ
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <div class="text-center mb-4">
            <strong>{{ selectedSupplier?.companyName }}</strong>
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
            @click="updateSupplierStatus"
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
        <v-card-title primary-title class="red--text">ລົບຜູ້ສະໜອງ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          ທ່ານຕ້ອງການລົບຜູ້ສະໜອງ "{{ selectedSupplier?.companyName }}" ບໍ? 
          ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້!
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" outlined dense @click="deleteDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="red" dense dark @click="deleteSupplier" :loading="loading">
            ລົບ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: "SuppliersIndex",
  data() {
    return {
      // Dialog states
      viewDialog: false,
      statusDialog: false,
      deleteDialog: false,
      
      // Selected items
      selectedSupplier: null,
      newStatus: '',
      
      // Search and filters
      searchText: '',
      statusFilter: '',
      
      // Pagination
      currentPage: 1,
      itemsPerPage: 10,
      pageCount: 0,
      
      // Options
      statusOptions: [
        { text: 'ໃຊ້ງານ', value: 'ACTIVE' },
        { text: 'ປິດໃຊ້ງານ', value: 'INACTIVE' },
        { text: 'ຖືກບລັອກ', value: 'BLOCKED' }
      ],
      
      // Table headers
      headers: [
        { text: 'ລຳດັບ', value: 'idx', sortable: false },
        { text: 'ໂລໂກ້', value: 'avatar', sortable: false },
        { text: 'ຊື່ບໍລິສັດ', value: 'companyName' },
        { text: 'ຜູ້ຕິດຕໍ່', value: 'contactInfo', sortable: false },
        { text: 'ເບີໂທ', value: 'phone' },
        { text: 'ສະຖານະ', value: 'status' },
        { text: 'ຈັດການ', value: 'actions', sortable: false }
      ]
    }
  },
  
  computed: {
    suppliers() {
      return this.$store.state.supplier.suppliers || []
    },
    loading() {
      return this.$store.state.supplier.loading
    },
    totalCount() {
      return this.$store.state.supplier.totalCount || 0
    }
  },
  
  watch: {
    currentPage() {
      this.loadSuppliers()
    },
    itemsPerPage() {
      this.currentPage = 1
      this.loadSuppliers()
    }
  },
  
  mounted() {
    this.loadSuppliers()
  },
  
  methods: {
    async loadSuppliers() {
      const params = {
        page: this.currentPage,
        limit: this.itemsPerPage
      }
      
      if (this.statusFilter) params.status = this.statusFilter
      if (this.searchText) params.search = this.searchText
      
      await this.$store.dispatch('supplier/getAllSuppliers', params)
    },
    
    searchSuppliers() {
      this.currentPage = 1
      this.loadSuppliers()
    },
    
    // Helper methods
    getImageUrl(imagePath) {
      if (!imagePath) return null
      let normalizedPath = imagePath.replace(/\\/g, '/')
      normalizedPath = normalizedPath.replace(/\/+/g, '/')
      if (!normalizedPath.startsWith('/uploads/')) {
        if (normalizedPath.startsWith('uploads/')) {
          normalizedPath = '/' + normalizedPath
        } else {
          normalizedPath = '/uploads/' + normalizedPath
        }
      }
      return `http://localhost:8080${normalizedPath}`
    },
    
    getStatusColor(status) {
      const colors = {
        'ACTIVE': 'green',
        'INACTIVE': 'orange',
        'BLOCKED': 'red'
      }
      return colors[status] || 'grey'
    },
    
    getStatusText(status) {
      const statusTexts = {
        'ACTIVE': 'ໃຊ້ງານ',
        'INACTIVE': 'ປິດໃຊ້ງານ',
        'BLOCKED': 'ຖືກບລັອກ'
      }
      return statusTexts[status] || status
    },
    
    getStatusActionColor(status) {
      return status === 'ACTIVE' ? 'orange' : 'green'
    },
    
    getStatusActionIcon(status) {
      return status === 'ACTIVE' ? 'mdi-eye-off' : 'mdi-eye'
    },
    
    getPaymentTermsText(terms) {
      const termTexts = {
        'NET_30': 'ໃນ 30 ວັນ',
        'NET_15': 'ໃນ 15 ວັນ',
        'NET_7': 'ໃນ 7 ວັນ',
        'COD': 'ເກັບເງິນປາຍທາງ',
        'PREPAID': 'ຈ່າຍລ່ວງໜ້າ'
      }
      return termTexts[terms] || terms
    },
    
    // Dialog methods
    openViewDialog(supplier) {
      this.selectedSupplier = supplier
      this.viewDialog = true
    },
    
    openStatusDialog(supplier) {
      this.selectedSupplier = supplier
      this.newStatus = supplier.status
      this.statusDialog = true
    },
    
    openDeleteDialog(supplier) {
      this.selectedSupplier = supplier
      this.deleteDialog = true
    },
    
    // Actions
    async updateSupplierStatus() {
      if (this.newStatus && this.newStatus !== this.selectedSupplier.status) {
        await this.$store.dispatch('supplier/updateSupplierStatus', {
          id: this.selectedSupplier.id,
          status: this.newStatus
        })
        
        this.loadSuppliers()
      }
      this.statusDialog = false
      this.selectedSupplier = null
      this.newStatus = ''
    },
    
    async deleteSupplier() {
      await this.$store.dispatch('supplier/deleteSupplier', this.selectedSupplier.id)
      this.loadSuppliers()
      this.deleteDialog = false
      this.selectedSupplier = null
    }
  }
}
</script>

<style scoped>
.text-caption {
  color: #666;
  font-size: 12px;
}

.detail-item {
  margin-bottom: 8px;
}

.detail-item strong {
  display: block;
  color: #333;
  font-size: 14px;
  margin-bottom: 2px;
}

.detail-item span {
  color: #666;
  font-size: 14px;
}
</style>