<template>
  <div>
    <div class="my-5">
      <!-- Header -->
      <v-card-title class="primary mb-4 white--text">
        <h4>ສິນຄ້າທັງໝົດ</h4>
      </v-card-title>

      <!-- Search and Filter Section -->
      <div class="d-flex justify-space-between">
        <v-row>
          <v-col cols="3">
            <v-text-field
              v-model="searchText"
              label="ຄົ້ນຫາຊື່ສິນຄ້າ"
              outlined
              dense
              clearable
            ></v-text-field>
          </v-col>
          <v-col cols="3">
            <v-select
              v-model="productTypeFilter"
              :items="productTypeOptions"
              label="ປະເພດສິນຄ້າ"
              outlined
              dense
              clearable
            ></v-select>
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
          <v-col cols="3" class="d-flex gap-2">
            <v-btn color="primary" @click="searchProducts" :loading="loading">
              <v-icon>mdi-magnify</v-icon> ຄົ້ນຫາ
            </v-btn>
            <v-btn color="success" to="product/create">
              <v-icon>mdi-plus</v-icon> ເພີ່ມສິນຄ້າ
            </v-btn>
          </v-col>
        </v-row>
      </div>

      <!-- Data Table -->
      <v-data-table
        :headers="headers"
        :items="products"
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

        <template #[`item.image`]="{ item }">
          <div>
            <v-avatar size="60" >

              <v-img
                v-if="item.image"
                :src="'http://localhost:8080/' + item.image"
                :alt="item.title"
                cover
                height="50"
                width="50"
                loading="/images/loading.gif"
              ></v-img>
              <v-icon v-else size="30">mdi-image-off</v-icon>
            </v-avatar>
          </div>
        </template>

        <template #[`item.price`]="{ item }">
          <div>
            <strong>{{ formatCurrency(item.price) }}</strong>
          </div>
        </template>

        <template #[`item.quantity`]="{ item }">
          <div>
            <v-chip
              :color="getStockColor(item)"
              text-color="white"
              small
            >
              {{ item.quantity }} {{ getUnitText(item.unit) }}
            </v-chip>
          </div>
        </template>

        <template #[`item.unit`]="{ item }">
          <div>
            {{ getUnitText(item.unit) }}
          </div>
        </template>

        <template #[`item.productType`]="{ item }">
          <div>
            <v-chip color="blue" text-color="white" small>
              {{ item.productType?.title || '-' }}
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

        <template #[`item.cookingTime`]="{ item }">
          <div>
            {{ item.cookingTime ? `${item.cookingTime} ນາທີ` : '-' }}
          </div>
        </template>

        <template #[`item.inventory`]="{ item }">
          <div>
            <span :class="getStockTextColor(item)">
              {{ item.inventory?.currentStock || 0 }} / {{ item.inventory?.minimumStock || 0 }}
            </span>
          </div>
        </template>

        <template #[`item.createdAt`]="{ item }">
          <div>
            <span>{{ $moment(item.createdAt).format('DD/MM/YYYY') }}</span>
          </div>
        </template>

        <template #[`item.actions`]="{ item }">
          <v-btn color="primary" icon :to="`product/update/${item.id}`" >
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
          <v-btn 
            :color="item.status === 'ACTIVE' ? 'orange' : 'green'" 
            icon 
            @click="openStatusDialog(item)"
          >
            <v-icon>{{ item.status === 'ACTIVE' ? 'mdi-eye-off' : 'mdi-eye' }}</v-icon>
          </v-btn>
          <v-btn color="red" icon @click="openDeleteDialog(item)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </div>

    <!-- Status Dialog -->
    <v-dialog v-model="statusDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title>
          {{ selectedProduct?.status === 'ACTIVE' ? 'ປິດການໃຊ້ງານສິນຄ້າ' : 'ເປີດການໃຊ້ງານສິນຄ້າ' }}
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          {{ selectedProduct?.status === 'ACTIVE' 
            ? 'ທ່ານຕ້ອງການປິດການໃຊ້ງານສິນຄ້ານີ້ບໍ?' 
            : 'ທ່ານຕ້ອງການເປີດການໃຊ້ງານສິນຄ້ານີ້ບໍ?' 
          }}
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="statusDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="primary" dense dark @click="updateProductStatus" :loading="loading">
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title class="red--text">ລົບສິນຄ້າ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          ທ່ານຕ້ອງການລົບສິນຄ້ານີ້ບໍ? ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້!
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" outlined dense @click="deleteDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="red" dense dark @click="deleteProduct" :loading="loading">
            ລົບ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: "ProductsIndex",
  data() {
    return {
      // Dialog states
      statusDialog: false,
      deleteDialog: false,
      
      // Selected items
      selectedProduct: null,
      
      // Search and filters
      searchText: '',
      productTypeFilter: '',
      statusFilter: '',
      
      // Pagination
      currentPage: 1,
      itemsPerPage: 10,
      pageCount: 0,
      
      // Options
      statusOptions: [
        { text: 'ໃຊ້ງານ', value: 'ACTIVE' },
        { text: 'ປິດໃຊ້ງານ', value: 'INACTIVE' },
        { text: 'ໝົດສະຕ໋ອກ', value: 'OUT_OF_STOCK' }
      ],
      
      // Table headers
      headers: [
        { text: 'ລຳດັບ', value: 'idx', sortable: false },
        { text: 'ຮູບພາບ', value: 'image', sortable: false },
        { text: 'ຊື່ສິນຄ້າ', value: 'title' },
        { text: 'ລາຄາ', value: 'price' },
        { text: 'ຈຳນວນ', value: 'quantity' },
        { text: 'ຫົວໜ່ວຍ', value: 'unit' },
        { text: 'ປະເພດ', value: 'productType' },
        { text: 'ເວລາປຸງແຕ່ງ', value: 'cookingTime' },
        { text: 'ສະຕ໋ອກ', value: 'inventory' },
        { text: 'ສະຖານະ', value: 'status' },
        { text: 'ວັນທີ່ສ້າງ', value: 'createdAt' },
        { text: 'ຈັດການ', value: 'actions', sortable: false }
      ]
    }
  },
  
  computed: {
    products() {
      return this.$store.state.product.products || []
    },
    loading() {
      return this.$store.state.product.loading
    },
    totalCount() {
      return this.$store.state.product.totalCount || 0
    },
    productTypeOptions() {
      const types = this.$store.state.productType?.productTypes || []
      return types.map(type => ({
        text: type.title,
        value: type.id
      }))
    }
  },
  
  watch: {
    currentPage() {
      this.loadProducts()
    },
    itemsPerPage() {
      this.currentPage = 1
      this.loadProducts()
    }
  },
  
  mounted() {
    this.loadProducts()
    this.loadProductTypes()
  },
  
  methods: {
    async loadProducts() {
      const params = {
        page: this.currentPage,
        limit: this.itemsPerPage
      }
      
      if (this.statusFilter) params.status = this.statusFilter
      if (this.productTypeFilter) params.productTypeId = this.productTypeFilter
      if (this.searchText) params.search = this.searchText
      
      await this.$store.dispatch('product/getAllProducts', params)
    },
    
    async loadProductTypes() {
      await this.$store.dispatch('productType/getAllProductTypes', { limit: 100 })
    },
    
    searchProducts() {
      this.currentPage = 1
      this.loadProducts()
    },
    
    // Helper methods

    
    formatCurrency(amount) {
      return new Intl.NumberFormat('lo-LA').format(amount) + ' ກີບ'
    },
    
    getStatusColor(status) {
      const colors = {
        'ACTIVE': 'green',
        'INACTIVE': 'orange',
        'OUT_OF_STOCK': 'red'
      }
      return colors[status] || 'grey'
    },
    
    getStatusText(status) {
      const statusTexts = {
        'ACTIVE': 'ໃຊ້ງານ',
        'INACTIVE': 'ປິດໃຊ້ງານ',
        'OUT_OF_STOCK': 'ໝົດສະຕ໋ອກ'
      }
      return statusTexts[status] || status
    },
    
    getUnitText(unit) {
      const unitTexts = {
        'PIECE': 'ຊິ້ນ',
        'KG': 'ກິໂລກຣາມ',
        'GRAM': 'ກຣາມ',
        'LITER': 'ລິດ',
        'ML': 'ມິລລິລິດ',
        'PORTION': 'ສ່ວນ'
      }
      return unitTexts[unit] || unit
    },
    
    getStockColor(item) {
      const current = item.inventory?.currentStock || 0
      const minimum = item.inventory?.minimumStock || 0
      
      if (current === 0) return 'red'
      if (current <= minimum) return 'orange'
      return 'green'
    },
    
    getStockTextColor(item) {
      const current = item.inventory?.currentStock || 0
      const minimum = item.inventory?.minimumStock || 0
      
      if (current === 0) return 'red--text'
      if (current <= minimum) return 'orange--text'
      return 'green--text'
    },
    
    // Dialog methods
    openStatusDialog(product) {
      this.selectedProduct = product
      this.statusDialog = true
    },
    
    openDeleteDialog(product) {
      this.selectedProduct = product
      this.deleteDialog = true
    },
    
    // Actions
    async updateProductStatus() {
      const newStatus = this.selectedProduct.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      
      await this.$store.dispatch('product/updateProductStatus', {
        id: this.selectedProduct.id,
        status: newStatus
      })
      
      this.loadProducts()
      this.statusDialog = false
      this.selectedProduct = null
    },
    
    async deleteProduct() {
      await this.$store.dispatch('product/deleteProduct', this.selectedProduct.id)
      this.loadProducts()
      this.deleteDialog = false
      this.selectedProduct = null
    }
  }
}
</script>

<style scoped>
.gap-2 {
  gap: 8px;
}
</style>