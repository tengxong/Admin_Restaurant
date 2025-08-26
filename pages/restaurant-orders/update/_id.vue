<template>
  <div class="restaurant-order-update">
    <v-card>
      <v-card-title class="primary white--text">
        <v-icon class="mr-2" color="white">mdi-pencil</v-icon>
        ແກ້ໄຂ Order #{{ orderId }}
        <v-spacer></v-spacer>
        <v-btn icon dark @click="goBack">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="py-4">
        <v-form ref="orderForm" v-model="orderFormValid">
          <!-- Basic Information -->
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
                        :disabled="!!item.id"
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
                          {{
                            formatCurrency(
                              (item.quantityOrdered || 0) *
                                (item.unitPrice || 0)
                            )
                          }}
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
          @click="updateOrder"
          :loading="loading"
          :disabled="!orderFormValid || orderForm.orderItems.length === 0"
        >
          <v-icon class="mr-2">mdi-content-save</v-icon>
          ອັບເດດ
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  name: 'RestaurantOrderUpdate',
  layout: 'default',
  middleware: 'auth',
  
  data() {
    return {
      loading: false,
      loadingSuppliers: false,
      supplierSearch: '',
      lastSupplierSearch: '',
    //   searchSuppliersDebounced:'',
      orderFormValid: false,
      orderForm: {
        supplierId: null,
        employeeId: null,
        expectedDeliveryDate: '',
        notes: '',
        orderItems: [],
      },
    }
  },

  computed: {
    orderId() {
      return this.$route.params.id
    },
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

  async mounted() {
    await this.loadInitialData()
    await this.loadOrderData()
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

    async loadInitialData() {
      await Promise.all([
        this.$store.dispatch('restaurantOrder/loadEmployees'),
        this.$store.dispatch('restaurantOrder/loadProducts'),
      ])
      await this.loadDefaultSuppliers()
    },

    async loadOrderData() {
      try {
        this.loading = true
        const order = await this.$store.dispatch('restaurantOrder/getOrderById', this.orderId)
        
        const orderItems = order.restaurantOrderItems || order.orderItems || []
        this.orderForm = {
          supplierId: order.supplierId,
          employeeId: order.employeeId,
          expectedDeliveryDate: order.expectedDeliveryDate,
          notes: order.notes || '',
          orderItems: orderItems.map((item) => ({
            id: item.id,
            productId: item.productId,
            quantityOrdered: item.quantityOrdered,
            unitPrice: item.unitPrice,
            expiryDate: item.expiryDate || '',
          })),
        }
      } catch (error) {
        console.error('Error loading order data:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການໂຫລດຂໍ້ມູນ Order')
      } finally {
        this.loading = false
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
        // this.searchSuppliersDebounced(searchText)
      }
    },

    clearSupplierSearch() {
      this.supplierSearch = ''
      this.lastSupplierSearch = ''
      if (this.suppliers.length === 0) {
        this.loadDefaultSuppliers()
      }
    },

    async updateOrder() {
      if (!this.$refs.orderForm.validate()) return
      
      try {
        this.loading = true
        
        // Update main order details
        const orderData = {
          supplierId: this.orderForm.supplierId,
          employeeId: this.orderForm.employeeId,
          expectedDeliveryDate: this.orderForm.expectedDeliveryDate,
          notes: this.orderForm.notes
        }
        
        await this.$store.dispatch('restaurantOrder/updateOrder', {
          id: this.orderId,
          data: orderData
        })
        
        // Update order items
        for (const item of this.orderForm.orderItems) {
          if (item.id) {
            // Update existing item
            await this.$axios.put(
              `/restaurant-orders/${this.orderId}/items/${item.id}`,
              {
                quantityOrdered: item.quantityOrdered,
                unitPrice: item.unitPrice,
                expiryDate: item.expiryDate || null
              }
            )
          } else {
            // Add new item
            await this.$axios.post(
              `/restaurant-orders/${this.orderId}/items`,
              {
                productId: item.productId,
                quantityOrdered: item.quantityOrdered,
                unitPrice: item.unitPrice,
                expiryDate: item.expiryDate || null
              }
            )
          }
        }
        
        this.$toast.success('ອັບເດດ Order ສຳເລັດແລ້ວ')
        this.$router.push({ name: 'restaurant-orders' })
      } catch (error) {
        console.error('Error updating order:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດ Order')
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

    async removeOrderItem(index) {
      const item = this.orderForm.orderItems[index]
      if (item.id) {
        try {
          this.loading = true
          await this.$axios.delete(
            `/restaurant-orders/${this.orderId}/items/${item.id}`
          )
          this.orderForm.orderItems.splice(index, 1)
          this.$toast.success('ລົບລາຍການສຳເລັດແລ້ວ')
        } catch (error) {
          console.error('Error deleting order item:', error)
          this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບລາຍການ')
        } finally {
          this.loading = false
        }
      } else {
        this.orderForm.orderItems.splice(index, 1)
      }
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
      this.$router.push({ name: 'restaurant-orders' })
    },
  }
}
</script>

<style scoped>
.restaurant-order-update {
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
</style>