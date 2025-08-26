<template>
  <div class="restaurant-order-create">
    <v-card>
      <v-card-title class="primary white--text">
        <v-icon class="mr-2" color="white">mdi-plus</v-icon>
        ສ້າງ Order ໃໝ່
        <v-spacer></v-spacer>
        <v-btn icon dark @click="goBack">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="py-4">
        <v-form ref="orderForm" v-model="orderFormValid">
          <!-- Basic Information Section -->
          <div class="section-title mb-4">
            <v-icon class="mr-2">mdi-information</v-icon>
            ຂໍ້ມູນພື້ນຖານ
          </div>

          <v-row>
            <v-col cols="12" md="6">
              <v-autocomplete
                v-model="orderForm.supplierId"
                :items="supplierOptions"
                :loading="loadingSuppliers"
                :search-input.sync="supplierSearch"
                label="ຜູ້ສະໜອງ *"
                outlined
                :rules="[(v) => !!v || 'ກະລຸນາເລືອກຜູ້ສະໜອງ']"
                required
                clearable
                @update:search-input="handleSupplierSearch"
                @click:clear="clearSupplierSearch"
              >
                <template #item="{ item }">
                  <v-list-item-avatar>
                    <img v-if="item?.image" :src="`http://localhost:8080/${item?.image}`"/>
                    <v-icon v-else>mdi-store</v-icon>
                  </v-list-item-avatar>
                  <v-list-item-content>
                    <v-list-item-title>{{ item.text }}</v-list-item-title>
                    <v-list-item-subtitle>{{ item.subtitle }}</v-list-item-subtitle>
                  </v-list-item-content>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col cols="12" md="6">
              <v-autocomplete
                v-model="orderForm.employeeId"
                :items="employeeOptions"
                label="ພະນັກງານ *"
                outlined
                :rules="[(v) => !!v || 'ກະລຸນາເລືອກພະນັກງານ']"
                required
              >
                <template #item="{ item }">
                  <v-list-item-avatar>
                    <img v-if="item?.image" :src="`http://localhost:8080/${item?.image}`"/>
                    <v-icon v-else>mdi-account</v-icon>
                  </v-list-item-avatar>
                  <v-list-item-content>
                    <v-list-item-title>{{ item.text }}</v-list-item-title>
                    <v-list-item-subtitle>{{ item.subtitle }}</v-list-item-subtitle>
                  </v-list-item-content>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="orderForm.expectedDeliveryDate"
                label="ວັນທີຄາດວ່າຈະໄດ້ຮັບ *"
                type="date"
                outlined
                :rules="[(v) => !!v || 'ກະລຸນາເລືອກວັນທີ']"
                required
              ></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-textarea
                v-model="orderForm.notes"
                label="ໝາຍເຫດ"
                outlined
                rows="3"
                auto-grow
              ></v-textarea>
            </v-col>
          </v-row>

          <!-- Low Stock Items Section -->
          <v-divider class="my-6"></v-divider>
          <div class="section-title mb-4">
            <v-icon class="mr-2" color="warning">mdi-alert</v-icon>
            ສິນຄ້າທີ່ເກືອບຈະໝົດ ({{ lowStockItems.length }} ລາຍການ)
          </div>

          <v-card outlined class="mb-6">
            <v-data-table
              :headers="lowStockHeaders"
              :items="lowStockItems"
              :loading="loadingLowStock"
              hide-default-footer
              class="elevation-0"
              show-select
              v-model="selectedLowStockItems"
            >
              <template #[`item.product`]="{ item }">
                <div class="d-flex align-center">
                  <v-avatar size="40" class="mr-3">
                    <img v-if="item.product?.image" :src="`http://localhost:8080/${item?.product?.image}`"/>
                    <v-icon v-else>mdi-package</v-icon>
                  </v-avatar>
                  <div>
                    <div class="font-weight-medium">{{ item.product?.title || `ສິນຄ້າ #${item?.productId}` }}</div>
                    <div class="text-caption">{{ item.product?.unit || '' }}</div>
                  </div>
                </div>
              </template>

              <template #[`item.stock`]="{ item }">
                <v-chip small :color="getStockColor(item)" dark>
                  {{ item.currentStock }} / {{ item.minimumStock }}
                </v-chip>
              </template>

              <template #[`item.suggestedQuantity`]="{ item }">
                <v-text-field
                  v-model.number="item.suggestedQuantity"
                  type="number"
                  outlined
                  dense
                  :min="1"
                  :max="item.maximumStock - item.currentStock"
                  :rules="[
                    v => !!v || 'ກະລຸນາໃສ່ຈຳນວນ',
                    v => (v > 0) || 'ຈຳນວນຕ້ອງຫຼາຍກວ່າ 0',
                    v => (v <= item.maximumStock - item.currentStock) || 'ບໍ່ສາມາດເກີນສະຕ໋ອກສູງສຸດ'
                  ]"
                ></v-text-field>
              </template>

              <template #[`item.expiryDate`]="{ item }">
                <v-text-field
                  v-model="item.expiryDate"
                  type="date"
                  outlined
                  dense
                  label="ວັນໝົດອາຍຸ"
                ></v-text-field>
              </template>

              <template #[`item.costPrice`]="{ item }">
                <v-text-field
                  v-model.number="item.costPrice"
                  type="number"
                  outlined
                  dense
                  label="ລາຄາ"
                  :rules="[
                    v => !!v || 'ກະລຸນາໃສ່ລາຄາ',
                    v => (v > 0) || 'ລາຄາຕ້ອງຫຼາຍກວ່າ 0'
                  ]"
                ></v-text-field>
              </template>
            </v-data-table>

            <v-card-actions class="pa-4">
              <v-spacer></v-spacer>
              <v-btn
                color="primary"
                @click="addSelectedLowStockItems"
                :disabled="selectedLowStockItems.length === 0"
              >
                <v-icon class="mr-2">mdi-plus</v-icon>
                ເພີ່ມລາຍການທີ່ເລືອກ
              </v-btn>
            </v-card-actions>
          </v-card>

          <!-- Order Items Section -->
          <v-divider class="my-6"></v-divider>
          <div class="d-flex justify-space-between align-center mb-4">
            <div class="section-title">
              <v-icon class="mr-2">mdi-package-variant</v-icon>
              ລາຍການສິນຄ້າ ({{ orderForm.orderItems.length }} ລາຍການ)
            </div>
            <v-btn color="primary" @click="addOrderItem">
              <v-icon class="mr-2">mdi-plus</v-icon>
              ເພີ່ມສິນຄ້າ
            </v-btn>
          </div>

          <div class="order-items-container">
            <div
              v-for="(item, index) in orderForm.orderItems"
              :key="index"
              class="mb-4"
            >
              <v-card outlined class="item-card">
                <v-card-title class="py-2 item-card-header">
                  <span class="text-body-1">ລາຍການທີ່ {{ index + 1 }}</span>
                  <v-spacer></v-spacer>
                  <v-btn
                    icon
                    small
                    color="red"
                    @click="removeOrderItem(index)"
                  >
                    <v-icon small>mdi-delete</v-icon>
                  </v-btn>
                </v-card-title>

                <v-card-text>
                  <v-row>
                    <v-col cols="12" md="4">
                      <v-autocomplete
                        v-model="item.productId"
                        :items="productOptions"
                        label="ສິນຄ້າ *"
                        outlined
                        dense
                        :rules="[(v) => !!v || 'ກະລຸນາເລືອກສິນຄ້າ']"
                        clearable
                      >
                        <template #item="{ item: product }">
                          <v-list-item-avatar>
                            <img
                              v-if="product.image"
                              :src="`http://localhost:8080/${product.image}`"
                            />
                            <v-icon v-else>mdi-package</v-icon>
                          </v-list-item-avatar>
                          <v-list-item-content>
                            <v-list-item-title>{{ product.text }}</v-list-item-title>
                            <v-list-item-subtitle>{{ product.subtitle }}</v-list-item-subtitle>
                          </v-list-item-content>
                        </template>
                      </v-autocomplete>
                    </v-col>

                    <v-col cols="12" md="2">
                      <v-text-field
                        v-model.number="item.quantityOrdered"
                        label="ຈຳນວນ *"
                        type="number"
                        outlined
                        dense
                        :rules="[(v) => (!!v && v > 0) || 'ກະລຸນາໃສ່ຈຳນວນ']"
                        @input="calculateItemTotal(item)"
                      ></v-text-field>
                    </v-col>

                    <v-col cols="12" md="2">
                      <v-text-field
                        v-model.number="item.unitPrice"
                        label="ລາຄາຕໍ່ຫນ່ວຍ *"
                        type="number"
                        outlined
                        dense
                        :rules="[(v) => (!!v && v > 0) || 'ກະລຸນາໃສ່ລາຄາ']"
                        @input="calculateItemTotal(item)"
                      ></v-text-field>
                    </v-col>

                    <v-col cols="12" md="2">
                      <v-text-field
                        v-model="item.expiryDate"
                        label="ວັນໝົດອາຍຸ"
                        type="date"
                        outlined
                        dense
                      ></v-text-field>
                    </v-col>

                    <v-col cols="12" md="2" class="d-flex align-center justify-center">
                      <div class="text-center">
                        <div class="text-caption">ລວມ</div>
                        <div class="text-h6 primary--text font-weight-bold">
                          {{ formatCurrency((item.quantityOrdered || 0) * (item.unitPrice || 0)) }}
                        </div>
                      </div>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </div>
          </div>

          <!-- Order Total -->
          <div v-if="orderForm.orderItems.length > 0" class="order-total-section">
            <v-card class="total-card" color="primary" dark>
              <v-card-text class="text-center">
                <div class="text-h4 font-weight-bold">
                  {{ formatCurrency(calculateTotal()) }}
                </div>
                <div class="text-subtitle-1">ລວມທັງໝົດ</div>
              </v-card-text>
            </v-card>
          </div>
        </v-form>
      </v-card-text>

      <v-divider></v-divider>
      <v-card-actions class="pa-4">
        <v-spacer></v-spacer>
        <v-btn color="grey" outlined large @click="goBack">
          <v-icon class="mr-2">mdi-close</v-icon>
          ຍົກເລີກ
        </v-btn>
        <v-btn
          color="primary"
          large
          @click="createOrder"
          :loading="loading"
          :disabled="!orderFormValid || orderForm.orderItems.length === 0"
        >
          <v-icon class="mr-2">mdi-content-save</v-icon>
          ບັນທຶກ
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  name: 'RestaurantOrderCreate',
  data() {
    return {
      loading: false,
      loadingSuppliers: false,
      loadingLowStock: false,
      supplierSearch: '',
      lastSupplierSearch: '',
      orderFormValid: false,
      orderForm: {
        supplierId: null,
        employeeId: null,
        expectedDeliveryDate: '',
        notes: '',
        orderItems: [],
      },
      lowStockItems: [],
      selectedLowStockItems: [],
      lowStockHeaders: [
        { text: '', value: 'data-table-select' },
        { text: 'ສິນຄ້າ', value: 'product' },
        { text: 'ສະຕັອກ', value: 'stock', align: 'center' },
        { text: 'ຈຳນວນທີ່ຕ້ອງສັ່ງ', value: 'suggestedQuantity', align: 'center' },
        { text: 'ລາຄາ', value: 'costPrice', align: 'center' },
        { text: 'ວັນໝົດອາຍຸ', value: 'expiryDate', align: 'center' },
      ],
    }
  },
  computed: {
    suppliers() {
      return this.$store.state.restaurantOrder?.suppliers || []
    },
    employees() {
      return this.$store.state.restaurantOrder?.employees || []
    },
    products() {
      return this.$store.state.restaurantOrder?.products || []
    },
    supplierOptions() {
      try {
        const suppliers = this.suppliers
        return suppliers.map((s) => ({
          text: s.companyName || s.company_name || s.name || `Supplier ${s.id}`,
          value: s.id,
          subtitle: this.getSupplierSubtitle(s),
          image: s.avatar || null,
        }))
      } catch (error) {
        console.warn('Error getting supplier options:', error)
        return []
      }
    },
    employeeOptions() {
      try {
        const employees = this.employees
        return employees.map((e) => ({
          text: e.username || e.name || `Employee ${e.id}`,
          value: e.id,
          subtitle: e.position || e.department || e.email || '',
          image: e.image || e.avatar || null,
        }))
      } catch (error) {
        console.warn('Error getting employee options:', error)
        return []
      }
    },
    productOptions() {
      try {
        const products = this.products
        return products.map((p) => ({
          text: p.title || p.name || `Product ${p.id}`,
          value: p.id,
          subtitle: p.description || p.category || `${this.formatCurrency(p.price || 0)}`,
          image: p.image || p.thumbnail || null,
        }))
      } catch (error) {
        console.warn('Error getting product options:', error)
        return []
      }
    },
  },
  created() {
    this.searchSuppliersDebounced = this.debounce(this.searchSuppliers, 800)
    this.lastSupplierSearch = ''
  },
  mounted() {
    this.loadInitialData()
    this.loadLowStockItems()
  },
  methods: {
    debounce(func, wait) {
      let timeout
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout)
          func.apply(this, args)
        }
        clearTimeout(timeout)
        timeout = setTimeout(later, wait)
      }
    },
    getSupplierSubtitle(supplier) {
      const parts = []
      if (supplier.contactPerson) parts.push(`ຜູ້ຕິດຕໍ່: ${supplier.contactPerson}`)
      if (supplier.phone) parts.push(`ໂທ: ${supplier.phone}`)
      if (supplier.email) parts.push(supplier.email)
      return parts.join(' | ')
    },
    getStockColor(item) {
      const percentage = (item.currentStock / item.minimumStock) * 100
      if (percentage <= 20) return 'red'
      if (percentage <= 50) return 'orange'
      return 'yellow darken-1'
    },
    async loadInitialData() {
      await Promise.all([
        this.$store.dispatch('restaurantOrder/loadEmployees'),
        this.$store.dispatch('restaurantOrder/loadProducts'),
      ])
      await this.loadDefaultSuppliers()
    },
    async loadLowStockItems() {
      try {
        this.loadingLowStock = true
        const response = await this.$axios.get('/inventory/reports/low-stock')
        this.lowStockItems = (response.data.lowStockItems || []).map(item => ({
          ...item,
          suggestedQuantity: item.minimumStock - item.currentStock,
          expiryDate: ''
        }))
      } catch (error) {
        console.error('Error loading low stock items:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການໂຫລດສິນຄ້າທີ່ເກືອບຈະໝົດ')
      } finally {
        this.loadingLowStock = false
      }
    },
    async searchSuppliers(searchText) {
      if (searchText === this.lastSupplierSearch) {
        return
      }
      this.lastSupplierSearch = searchText
      if (!searchText || searchText.length < 2) {
        if (this.suppliers.length === 0) {
          try {
            this.loadingSuppliers = true
            await this.$store.dispatch('restaurantOrder/loadSuppliers', {
              limit: 50,
            })
          } catch (error) {
            console.error('Error loading default suppliers:', error)
          } finally {
            this.loadingSuppliers = false
          }
        }
        return
      }
      try {
        this.loadingSuppliers = true
        const suppliers = await this.$store.dispatch(
          'restaurantOrder/searchSuppliers',
          searchText
        )
        this.$store.commit('restaurantOrder/SET_SUPPLIERS', suppliers)
      } catch (error) {
        console.error('Error searching suppliers:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການຄົ້ນຫາຜູ້ສະໜອງ')
      } finally {
        this.loadingSuppliers = false
      }
    },
    async loadDefaultSuppliers() {
      try {
        this.loadingSuppliers = true
        await this.$store.dispatch('restaurantOrder/loadSuppliers', {
          limit: 50,
        })
      } catch (error) {
        console.error('Error loading default suppliers:', error)
      } finally {
        this.loadingSuppliers = false
      }
    },
    handleSupplierSearch(searchText) {
      if (searchText !== null && searchText !== undefined) {
        this.searchSuppliersDebounced(searchText)
      }
    },
    clearSupplierSearch() {
      this.supplierSearch = ''
      this.lastSupplierSearch = ''
      if (this.suppliers.length === 0) {
        this.loadDefaultSuppliers()
      }
    },
    async createOrder() {
      if (!this.$refs.orderForm.validate()) return
      
      try {
        this.loading = true
        const orderData = {
          ...this.orderForm,
          orderItems: this.orderForm.orderItems.map((item) => ({
            productId: item.productId,
            quantityOrdered: item.quantityOrdered,
            unitPrice: parseFloat(item.unitPrice),
            expiryDate: item.expiryDate || null,
          })),
        }
        await this.$store.dispatch('restaurantOrder/createOrder', orderData)
        this.$toast.success('ສ້າງ Order ສຳເລັດແລ້ວ')
        this.$router.push({ name: 'restaurant-orders' })
      } catch (error) {
        console.error('Error creating order:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການສ້າງ Order')
      } finally {
        this.loading = false
      }
    },
    addOrderItem() {
      this.orderForm.orderItems.push({
        productId: null,
        quantityOrdered: 1,
        unitPrice: 0,
        expiryDate: '',
      })
    },
    removeOrderItem(index) {
      this.orderForm.orderItems.splice(index, 1)
    },
    addSelectedLowStockItems() {
      this.selectedLowStockItems.forEach(item => {
        const exists = this.orderForm.orderItems.some(
          i => i.productId === item.productId
        )
        if (!exists) {
          this.orderForm.orderItems.push({
            productId: item.productId,
            quantityOrdered: item.suggestedQuantity,
            unitPrice: parseFloat(item.costPrice) || 0,
            expiryDate: item.expiryDate || '',
          })
        }
      })
      this.selectedLowStockItems = []
    },
    calculateItemTotal(item) {
      this.$forceUpdate()
    },
    calculateTotal() {
      return this.orderForm.orderItems.reduce((total, item) => {
        return total + (item.quantityOrdered || 0) * (item.unitPrice || 0)
      }, 0)
    },
    formatCurrency(amount) {
      if (!amount) return '0 ກີບ'
      return new Intl.NumberFormat('lo-LA').format(amount) + ' ກີບ'
    },
    goBack() {
      this.$router.go(-1)
    },
  },
}
</script>

<style scoped>
.restaurant-order-create {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--v-primary-base);
  display: flex;
  align-items: center;
}

.item-card-header {
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.order-items-container {
  max-height: 500px;
  overflow-y: auto;
  padding-right: 8px;
}

.total-card {
  margin-top: 20px;
}

.sticky-summary {
  position: sticky;
  top: 20px;
}

.v-data-table .v-input--is-disabled .v-input__slot {
  background-color: #f5f5f5 !important;
}
</style>