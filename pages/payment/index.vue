<template>
  <div class="payment-container">
    <v-container fluid>
      <v-row justify="center">
        <v-col cols="12" lg="10" xl="8">
          <!-- Main Payment Card -->
          <v-card class="payment-card elevation-10">
            <!-- Header -->
            <v-card-title class="primary white--text py-6">
              <v-icon class="mr-3" color="white" size="32">mdi-credit-card</v-icon>
              <div>
                <h2 class="mb-1">ຊຳລະເງິນ</h2>
                <p class="mb-0 text-body-2 white--text">ການປະມວນຜົນການຈ່າຍເງິນທີ່ປອດໄພ ແລະໄວ</p>
              </div>
              <v-spacer></v-spacer>
              <v-chip :color="getStatusColor()" text-color="white">
                <v-icon small class="mr-1">{{ getStatusIcon() }}</v-icon>
                {{ getStatusText() }}
              </v-chip>
            </v-card-title>

            <v-card-text class="pa-8">
              <v-row>
                <!-- Left Side - Order Summary -->
                <v-col cols="12" md="6">
                  <div class="order-summary">
                    <div class="d-flex align-center mb-4">
                      <v-icon class="mr-3" color="primary" size="28">mdi-receipt</v-icon>
                      <h3>ສະຫຼຸບອໍເດີ</h3>
                    </div>
                    
                    <!-- Order Selection -->
                    <v-autocomplete
                      v-model="selectedOrder"
                      :items="filteredOrders"
                      :search-input.sync="orderSearchText"
                      item-text="display"
                      item-value="id"
                      label="ເລືອກອໍເດີ"
                      placeholder="ພິມເພື່ອຄົ້ນຫາອໍເດີ..."
                      outlined
                      dense
                      prepend-inner-icon="mdi-format-list-numbered"
                      append-icon="mdi-magnify"
                      :loading="loadingOrders"
                      @change="loadOrderDetails"
                      @input="handleOrderInput"
                      clearable
                      no-data-text="ບໍ່ພົບອໍເດີ"
                      :rules="orderRules"
                      :error-messages="orderErrorMessage"
                      hide-details="auto"
                      class="order-search-field"
                    >
                      <template v-slot:item="{ item }">
                        <v-list-item-content>
                          <v-list-item-title>
                            <span class="font-weight-bold">{{ item?.orderNumber || '' }}</span>
                            <v-chip small class="ml-2" :color="getOrderStatusColor(item?.status)">
                              {{ item?.status || 'Unknown' }}
                            </v-chip>
                          </v-list-item-title>
                          <v-list-item-subtitle>
                            {{ item?.customerName || 'ບໍ່ລະບຸ' }} - ໂຕະ {{ item?.tableNumber || 'ບໍ່ລະບຸ' }} - {{ formatCurrency(item?.totalAmount) }}
                          </v-list-item-subtitle>
                        </v-list-item-content>
                      </template>
                      
                      <template v-slot:selection="{ item }">
                        <span class="font-weight-bold">{{ item?.orderNumber || '' }}</span>
                        <span class="text--secondary ml-2">- {{ item?.customerName || 'ບໍ່ລະບຸ' }}</span>
                      </template>
                    </v-autocomplete>

                    <v-divider class="my-4"></v-divider>
                    
                    <!-- Order Details -->
                    <div v-if="orderDetails" class="order-details">
                      <div class="detail-row">
                        <span class="detail-label">ເລກອໍເດີ:</span>
                        <strong class="primary--text">{{ orderDetails?.orderNumber || 'ບໍ່ລະບຸ' }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ຊື່ລູກຄ້າ:</span>
                        <strong>{{ orderDetails?.customer?.username || 'ບໍ່ລະບຸ' }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ເບີໂທ:</span>
                        <strong>{{ orderDetails?.customer?.phone || 'ບໍ່ລະບຸ' }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ໂຕະ:</span>
                        <strong>ໂຕະ {{ orderDetails?.table?.tableNumber || 'ບໍ່ລະບຸ' }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ວັນທີ່:</span>
                        <strong>{{ formatDate(orderDetails?.orderDate) }}</strong>
                      </div>

                      <div class="detail-row">
                        <span class="detail-label">ເວລາ:</span>
                        <strong>{{ formatTime(orderDetails?.orderTime) }}</strong>
                      </div>

                      <v-divider class="my-4"></v-divider>
                      
                      <!-- Order Items -->
                      <h4 class="mb-3">ລາຍການອາຫານ:</h4>
                      <div v-if="orderDetails?.orderItems?.length > 0">
                        <div class="order-item" v-for="item in orderDetails.orderItems" :key="item?.id || Math.random()">
                          <div class="item-details">
                            <span class="item-name">{{ item?.productName || 'ບໍ່ລະບຸ' }}</span>
                            <span class="item-quantity">x{{ item?.quantity || 0 }}</span>
                          </div>
                          <div class="item-details">
                            <span class="item-price pt-7 pr-2">{{ formatCurrency(item?.subtotal) }}</span>
                          </div>
                        </div>
                      </div>
                      <div v-else class="text-center text--secondary">
                        <v-icon>mdi-information</v-icon>
                        ບໍ່ມີລາຍການອາຫານ
                      </div>

                      <v-divider class="my-4"></v-divider>
                      
                      <!-- Total Amount -->
                      <div class="amount-display py-1">
                        {{ formatCurrency(orderDetails?.totalAmount) }}
                      </div>

                      <!-- Previous Payments -->
                      <v-card v-if="previousPayments?.length > 0" outlined class="mt-4 pa-3 amber lighten-5">
                        <h5 class="mb-2">ການຊຳລະກ່ອນໜ້າ:</h5>
                        <div v-for="payment in previousPayments" :key="payment?.id || Math.random()" class="payment-item">
                            <v-row no-gutters>
                                <v-col cols="6"><div>
                              <span>{{ getPaymentMethodText(payment?.paymentMethod) }}</span>
                              <br>
                              <small class="text--secondary">{{ payment?.paymentDate || '' }} {{ payment?.paymentTime || '' }}</small>
                            </div></v-col>
                                <v-col cols="6" class="d-flex justify-end">
                                    <span class="green--text font-weight-bold pt-6">-{{ formatCurrency(payment?.totalAmount) }}</span>
                                </v-col>
                            </v-row>
                        </div>
                        <v-divider class="my-2"></v-divider>
                        <div class="payment-summary">
                          <strong>ຍັງເຫຼືອຈ່າຍ:</strong>
                          <strong class="red--text">{{ formatCurrency(remainingAmount) }}</strong>
                        </div>
                        
                        <!-- Payment Progress -->
                        <v-progress-linear 
                          :value="paymentProgress" 
                          height="8" 
                          rounded 
                          color="success"
                          class="mt-2"
                        ></v-progress-linear>
                        <small class="text--secondary">{{ Math.round(paymentProgress) }}% ຊຳລະແລ້ວ</small>
                      </v-card>

                      <!-- No previous payments -->
                      <v-alert v-else type="info" outlined class="mt-4">
                        <v-icon class="mr-2">mdi-information</v-icon>
                        ຍັງບໍ່ມີການຊຳລະເງິນສຳລັບອໍເດີນີ້
                      </v-alert>
                    </div>

                    <!-- No order selected -->
                    <div v-else class="text-center py-8">
                      <v-icon size="64" color="grey lighten-2">mdi-receipt</v-icon>
                      <p class="text--secondary mt-2">ກະລຸນາເລືອກອໍເດີເພື່ອເບິ່ງລາຍລະອຽດ</p>
                    </div>
                  </div>
                </v-col>

                <!-- Right Side - Payment Form -->
                <v-col cols="12" md="6">
                  <div class="d-flex align-center mb-4">
                    <v-icon class="mr-3" color="primary" size="28">mdi-wallet</v-icon>
                    <h3>ວິທີການຊຳລະ</h3>
                  </div>

                  <!-- Payment Methods -->
                  <div class="payment-methods mb-4">
                    <v-card 
                      v-for="method in paymentMethods" 
                      :key="method?.value || Math.random()"
                      class="payment-method-card mb-3"
                      :class="{ 'selected-method': selectedPaymentMethod === method?.value }"
                      outlined
                      @click="selectPaymentMethod(method?.value)"
                      :disabled="!orderDetails"
                    >
                      <v-card-text class="py-3">
                        <div class="d-flex align-center">
                          <v-avatar :color="method?.color || 'grey'" size="50" class="mr-4">
                            <v-icon color="white" size="24">{{ method?.icon || 'mdi-help' }}</v-icon>
                          </v-avatar>
                          <div class="flex-grow-1">
                            <div class="font-weight-bold text-h6"><span>{{ method?.text || 'Unknown' }}</span></div>
                            <div class="text-caption text--secondary">{{ method?.description || '' }}</div>
                          </div>
                          <v-icon 
                            v-if="selectedPaymentMethod === method?.value" 
                            color="primary" 
                            size="24"
                          >
                            mdi-check-circle
                          </v-icon>
                        </div>
                      </v-card-text>
                    </v-card>
                  </div>

                  <!-- Payment Form Fields -->
                  <v-form ref="paymentForm" v-model="formValid">
                    <!-- Payment Amount -->
                    <v-text-field
                      v-model="paymentForm.amount"
                      label="ຈຳນວນເງິນຊຳລະ"
                      outlined
                      dense
                      type="number"
                      prefix="₭"
                      class="mb-3"
                      prepend-inner-icon="mdi-cash"
                      :rules="amountRules"
                      :disabled="!orderDetails"
                      @input="validatePaymentAmount"
                    ></v-text-field>

                    <!-- Tip Amount -->
                    <v-text-field
                      v-model="paymentForm.tipAmount"
                      label="ທິບ (ບໍ່ບັງຄັບ)"
                      outlined
                      dense
                      type="number"
                      prefix="₭"
                      class="mb-3"
                      prepend-inner-icon="mdi-heart"
                      :disabled="!orderDetails"
                    ></v-text-field>

                    <!-- Transaction ID (for digital payments) -->
                    <v-text-field
                      v-if="needsTransactionId"
                      v-model="paymentForm.transactionId"
                      label="ເລກທີ່ລາຍການ"
                      outlined
                      dense
                      class="mb-3"
                      prepend-inner-icon="mdi-identifier"
                      :rules="transactionIdRules"
                      :disabled="!orderDetails"
                      hint="ຈຳເປັນສຳລັບວິທີການຊຳລະດິຈິຕອນ"
                    ></v-text-field>

                    <!-- Cashier Selection -->
                    <v-select
                      v-model="paymentForm.employeeId"
                      :items="employees"
                      item-text="name"
                      item-value="id"
                      label="ພະນັກງານຮັບຊຳລະ"
                      outlined
                      dense
                      class="mb-4"
                      prepend-inner-icon="mdi-account"
                      :rules="cashierRules"
                      :loading="loadingCashiers"
                      :disabled="!orderDetails"
                    ></v-select>

                    <!-- Notes (Optional) -->
                    <v-textarea
                      v-model="paymentForm.notes"
                      label="ໝາຍເຫດ (ບໍ່ບັງຄັບ)"
                      outlined
                      dense
                      rows="2"
                      class="mb-4"
                      prepend-inner-icon="mdi-note-text"
                      :disabled="!orderDetails"
                    ></v-textarea>
                  </v-form>

                  <!-- Total Amount Display -->
                  <v-card class="total-amount-card mb-4 text-center" color="primary" dark>
                    <v-card-text>
                      <div class="text-subtitle-1 mb-2"><span>ລວມທັງໝົດ</span></div>
                      <div class="text-h3 font-weight-bold">
                        {{ formatCurrency(totalPaymentAmount) }}
                      </div>
                      <div v-if="remainingAmount && totalPaymentAmount > remainingAmount" class="error--text mt-2">
                        <v-icon color="error" class="mr-1">mdi-alert</v-icon>
                        ເກີນຈຳນວນເງິນທີ່ຍັງເຫຼືອ!
                      </div>
                    </v-card-text>
                  </v-card>

                  <!-- Payment Buttons -->
                  <v-btn
                    color="success"
                    large
                    block
                    class="payment-btn mb-3"
                    :disabled="!canProcessPayment || processing"
                    :loading="processing"
                    @click="processPayment"
                  >
                    <v-icon class="mr-2">mdi-check</v-icon>
                    ຊຳລະເງິນ
                  </v-btn>

                  <v-btn
                    outlined
                    large
                    block
                    @click="clearForm"
                    :disabled="processing"
                  >
                    <v-icon class="mr-2">mdi-refresh</v-icon>
                    ລ້າງຟອມ
                  </v-btn>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <!-- Loading Dialog -->
    <v-dialog v-model="loadingDialog" max-width="400" persistent>
      <v-card>
        <v-card-text class="text-center pa-6">
          <v-progress-circular
            :size="60"
            :width="6"
            color="primary"
            indeterminate
            class="mb-4"
          ></v-progress-circular>
          <h3>ກຳລັງດຳເນີນການຊຳລະ...</h3>
          <p>ກຳລັງດຳເນີນການຊຳລະເງິນ</p>
          <p class="text--secondary">ກະລຸນາລໍຖ້າ...</p>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Snackbar for notifications -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="4000">
      {{ snackbar.text }}
      <template v-slot:action="{ attrs }">
        <v-btn text v-bind="attrs" @click="snackbar.show = false">ປິດ</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import './payment-style.css';

export default {
  name: "PaymentProcessingPage",
  layout: 'default',
  
  data() {
    return {
      // Loading states
      loadingOrders: false,
      loadingOrderDetails: false,
      loadingCashiers: false,
      processing: false,
      
      // Dialog states
      loadingDialog: false,
      
      // Form validation
      formValid: false,
      
      // Search functionality
      orderSearchText: '',
      orderErrorMessage: '',
      
      // Selected values
      selectedOrder: null,
      selectedPaymentMethod: 'CASH',
      
      // API Data
      orderDetails: null,
      previousPayments: [],
      remainingAmount: 0,
      
      // Form data
      paymentForm: {
        customerId: null,
        customerOrderId: null,
        amount: '',
        tipAmount: '',
        transactionId: '',
        employeeId: null,
        notes: ''
      },
      
      // Data arrays
      customerOrders: [],
      employees: [],
      paymentMethods: [
        {
          value: 'CASH',
          text: 'ເງິນສົດ',
          description: 'ການຊຳລະດ້ວຍເງິນສົດແບບດັ້ງເດີມ',
          icon: 'mdi-cash',
          color: 'green'
        },
        {
          value: 'CARD',
          text: 'ບັດເຄຣດິດ',
          description: 'ການຊຳລະດ້ວຍບັດເຄຣດິດ/ເດບິດ',
          icon: 'mdi-credit-card',
          color: 'blue'
        },
        {
          value: 'BANK_TRANSFER',
          text: 'ໂອນເງິນ',
          description: 'ການໂອນເງິນຜ່ານທະນາຄານໂດຍກົງ',
          icon: 'mdi-bank-transfer',
          color: 'orange'
        },
        // {
        //   value: 'MOBILE_PAYMENT',
        //   text: 'ມືຖື',
        //   description: 'ການຊຳລະຜ່ານແອັບມືຖື',
        //   icon: 'mdi-cellphone',
        //   color: 'purple'
        // },
        {
          value: 'QR_CODE',
          text: 'QR Code',
          description: 'ສະແກນ QR ເພື່ອຊຳລະເງິນ',
          icon: 'mdi-qrcode',
          color: 'brown'
        }
      ],
      
      // Validation rules
      amountRules: [
        v => !!v || 'ກະລຸນາໃສ່ຈຳນວນເງິນ',
        v => (v && parseFloat(v) > 0) || 'ຈຳນວນເງິນຕ້ອງຫຼາຍກວ່າ 0',
        v => !this.remainingAmount || parseFloat(v || 0) <= this.remainingAmount || `ຈຳນວນເງິນບໍ່ສາມາດເກີນ ${this.formatCurrency(this.remainingAmount)}`
      ],
      
      orderRules: [
        v => !!v || 'ກະລຸນາເລືອກອໍເດີ',
        v => this.isValidOrder(v) || 'ອໍເດີນີ້ບໍ່ຖືກຕ້ອງ ຫຼື ບໍ່ພົບ'
      ],
      
      cashierRules: [
        v => !!v || 'ກະລຸນາເລືອກພະນັກງານ'
      ],
      
      transactionIdRules: [
        v => !this.needsTransactionId || !!v || 'ຈຳເປັນຕ້ອງມີເລກທີ່ລາຍການສຳລັບວິທີການຊຳລະນີ້'
      ],
      
      // Snackbar
      snackbar: {
        show: false,
        text: '',
        color: 'success'
      }
    }
  },
  
  computed: {
    totalPaymentAmount() {
      const amount = parseFloat(this.paymentForm?.amount) || 0;
      const tip = parseFloat(this.paymentForm?.tipAmount) || 0;
      return amount + tip;
    },
    
    // Filtered orders for search functionality
    filteredOrders() {
      if (!this.orderSearchText || this.orderSearchText.length < 1) {
        return this.customerOrders || [];
      }
      
      const searchTerm = String(this.orderSearchText).toLowerCase();
      return (this.customerOrders || []).filter(order => {
        const orderNumber = String(order?.orderNumber || '').toLowerCase();
        const customerName = String(order?.customerName || '').toLowerCase();
        const tableNumber = String(order?.tableNumber || '');
        const phone = String(order?.customer?.phone || '');
        const orderId = String(order?.id || '');
        
        return orderNumber.includes(searchTerm) ||
               customerName.includes(searchTerm) ||
               tableNumber.includes(searchTerm) ||
               phone.includes(searchTerm) ||
               orderId.includes(searchTerm);
      });
    },
    
    canProcessPayment() {
      return this.selectedOrder && 
             this.orderDetails &&
             this.paymentForm?.amount && 
             parseFloat(this.paymentForm?.amount) > 0 &&
             this.selectedPaymentMethod &&
             this.paymentForm?.employeeId &&
             this.formValid &&
             (!this.needsTransactionId || this.paymentForm?.transactionId) &&
             (!this.remainingAmount || this.totalPaymentAmount <= this.remainingAmount);
    },
    
    needsTransactionId() {
      return ['BANK_TRANSFER', 'MOBILE_PAYMENT', 'QR_CODE', 'CARD'].includes(this.selectedPaymentMethod);
    },
    
    paymentProgress() {
      if (!this.orderDetails?.totalAmount) return 0;
      
      const totalPaid = (this.previousPayments || []).reduce((sum, payment) => 
        sum + parseFloat(payment?.totalAmount || 0), 0);
      
      return (totalPaid / parseFloat(this.orderDetails.totalAmount)) * 100;
    }
  },

  watch: {
    selectedOrder: {
      handler: 'loadOrderDetails',
      immediate: false
    },

    selectedPaymentMethod: {
      handler(newMethod) {
        if (newMethod === 'CASH') {
          this.paymentForm.transactionId = '';
        }
      }
    }
  },
  
  async mounted() {
    await this.loadInitialData();
  },
  
  methods: {
    // Initialize data loading
    async loadInitialData() {
      try {
        await Promise.all([
          this.loadPendingOrders(),
          this.loadActiveCashiers()
        ]);
      } catch (error) {
        this.showSnackbar('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນເບື້ອງຕົ້ນໄດ້', 'error');
        console.error('Error loading initial data:', error);
      }
    },

    // Load pending orders
    async loadPendingOrders() {
      try {
        this.loadingOrders = true;
        const response = await this.$axios?.get('/api/payments/pending-orders');
        
        if (response?.data?.success) {
          this.customerOrders = response.data.orders || [];
        }
      } catch (error) {
        this.showSnackbar('ບໍ່ສາມາດໂຫຼດລາຍການອໍເດີໄດ້', 'error');
        console.error('Error loading orders:', error);
      } finally {
        this.loadingOrders = false;
      }
    },

    // Load order details
    async loadOrderDetails() {
      if (!this.selectedOrder) {
        this.orderDetails = null;
        this.previousPayments = [];
        this.remainingAmount = 0;
        this.clearPaymentForm();
        return;
      }

      try {
        this.loadingOrderDetails = true;
        const response = await this.$axios?.get(`/api/payments/order-details/${this.selectedOrder}`);
        
        if (response?.data?.success) {
          this.orderDetails = response.data.order || null;
          this.previousPayments = response.data.previousPayments || [];
          this.remainingAmount = response.data.remainingAmount || 0;
          
          // Set form data
          this.paymentForm.customerId = this.orderDetails?.customerId || null;
          this.paymentForm.customerOrderId = this.orderDetails?.id || null;
          this.paymentForm.amount = this.remainingAmount?.toString() || '';
        }
      } catch (error) {
        this.showSnackbar('ບໍ່ສາມາດໂຫຼດລາຍລະອຽດອໍເດີໄດ້', 'error');
        console.error('Error loading order details:', error);
      } finally {
        this.loadingOrderDetails = false;
      }
    },

    // Load active cashiers
    async loadActiveCashiers() {
      try {
        this.loadingCashiers = true;
        const response = await this.$axios?.get('/api/payments/active-cashiers');
        
        if (response?.data?.success) {
          this.employees = response.data.employees || [];
        }
      } catch (error) {
        console.error('Error loading cashiers:', error);
      } finally {
        this.loadingCashiers = false;
      }
    },

    // Handle order input and validation
    handleOrderInput(value) {
      this.orderErrorMessage = '';
      
      // If input is empty, clear selection
      if (!value) {
        this.selectedOrder = null;
        this.loadOrderDetails();
        return;
      }
      
      // Convert value to string for consistent comparison
      const searchValue = String(value);
      
      // Check if the input matches any order
      const foundOrder = (this.customerOrders || []).find(order => 
        order?.id === value || 
        String(order?.id) === searchValue ||
        order?.orderNumber === value ||
        String(order?.orderNumber) === searchValue ||
        order?.orderNumber?.toLowerCase() === searchValue.toLowerCase()
      );
      
      if (foundOrder) {
        this.selectedOrder = foundOrder.id;
        this.loadOrderDetails();
      } else {
        // If no exact match found, check if it's a partial match
        const partialMatches = this.filteredOrders?.length || 0;
        if (partialMatches === 0) {
          this.orderErrorMessage = 'ບໍ່ພົບອໍເດີນີ້ ກະລຸນາກວດສອບຄືນ';
        }
      }
    },

    // Validate if order exists
    isValidOrder(value) {
      if (!value) return false;
      
      // Convert value to string for consistent comparison
      const searchValue = String(value);
      
      return (this.customerOrders || []).some(order => 
        order?.id === value || 
        String(order?.id) === searchValue ||
        order?.orderNumber === value ||
        String(order?.orderNumber) === searchValue ||
        order?.orderNumber?.toLowerCase() === searchValue.toLowerCase()
      );
    },

    // Get order status color
    getOrderStatusColor(status) {
      switch (status?.toLowerCase()) {
        case 'pending': return 'orange';
        case 'confirmed': return 'blue';
        case 'preparing': return 'purple';
        case 'ready': return 'green';
        case 'completed': return 'success';
        case 'cancelled': return 'red';
        default: return 'grey';
      }
    },
    
    selectPaymentMethod(method) {
      this.selectedPaymentMethod = method;
      if (method === 'CASH') {
        this.paymentForm.transactionId = '';
      }
    },

    // Validate payment amount
    validatePaymentAmount() {
      if (this.remainingAmount && this.totalPaymentAmount > this.remainingAmount) {
        this.showSnackbar(
          `ຈຳນວນເງິນລວມເກີນຈຳນວນທີ່ຍັງເຫຼືອ ${this.formatCurrency(this.remainingAmount)}`,
          'warning'
        );
      }
    },

    // Process payment
    async processPayment() {
      if (!this.canProcessPayment) {
        this.showSnackbar('ກະລຸນາຕື່ມຂໍ້ມູນທີ່ຈຳເປັນໃຫ້ຄົບຖ້ວນ', 'warning');
        return;
      }

      // Validate form
      if (!this.$refs?.paymentForm?.validate()) {
        this.showSnackbar('ກະລຸນາແກ້ໄຂຂໍ້ຜິດພາດໃນຟອມ', 'error');
        return;
      }

      this.processing = true;
      this.loadingDialog = true;
      
      try {
        const paymentData = {
          customerId: this.paymentForm?.customerId || null,
          customerOrderId: this.paymentForm?.customerOrderId || null,
          amount: parseFloat(this.paymentForm?.amount || 0),
          tipAmount: parseFloat(this.paymentForm?.tipAmount || 0),
          paymentMethod: this.selectedPaymentMethod,
          transactionId: this.paymentForm?.transactionId || null,
          employeeId: this.paymentForm?.employeeId || null,
          notes: this.paymentForm?.notes || null
        };

        const response = await this.$axios?.post('/api/payments', paymentData);
        
        if (response?.data?.success) {
          this.loadingDialog = false;
          
          this.showSnackbar('ຊຳລະເງິນສຳເລັດແລ້ວ!', 'success');
          
          // Store bill data in localStorage for reliable transfer
          const billData = {
            receiptNumber: response.data.payment?.receiptNumber || '',
            orderData: this.orderDetails,
            cashierData: (this.employees || []).find(emp => emp?.id === this.paymentForm?.employeeId),
            orderItems: this.orderDetails?.orderItems || [],
            orderTotal: this.orderDetails?.totalAmount || 0,
            paymentMethod: this.selectedPaymentMethod,
            transactionId: this.paymentForm?.transactionId || '',
            paymentAmount: parseFloat(this.paymentForm?.amount || 0),
            tipAmount: parseFloat(this.paymentForm?.tipAmount || 0),
            totalAmount: this.totalPaymentAmount,
            remainingAmount: response.data.remainingAmount || 0,
            notes: this.paymentForm?.notes || ''
          };

          // Store data in localStorage
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('billData', JSON.stringify(billData));
          }

          // Navigate to bill page
          if (this.$router) {
            this.$router.push('/payment/bill');
          }
          
          // Refresh orders list
          await this.loadPendingOrders();
        }
      } catch (error) {
        this.loadingDialog = false;
        
        const errorMessage = error?.response?.data?.message || 'ການດຳເນີນການຊຳລະເງິນລົ້ມເຫຼວ';
        this.showSnackbar(errorMessage, 'error');
        console.error('Payment error:', error);
      } finally {
        this.processing = false;
      }
    },

    // Clear payment form
    clearPaymentForm() {
      this.paymentForm = {
        customerId: null,
        customerOrderId: null,
        amount: '',
        tipAmount: '',
        transactionId: '',
        employeeId: null,
        notes: ''
      };
    },

    // Clear entire form
    clearForm() {
      this.selectedOrder = null;
      this.orderSearchText = '';
      this.orderErrorMessage = '';
      this.orderDetails = null;
      this.previousPayments = [];
      this.remainingAmount = 0;
      this.selectedPaymentMethod = 'CASH';
      this.clearPaymentForm();
      
      if (this.$refs?.paymentForm) {
        this.$refs.paymentForm.resetValidation();
      }
    },

    // Get payment method text
    getPaymentMethodText(method) {
      const methodObj = (this.paymentMethods || []).find(m => m?.value === method);
      return methodObj?.text || method || 'Unknown';
    },

    // Status helpers
    getStatusColor() {
      if (!this.orderDetails) return 'orange';
      if (this.remainingAmount === 0) return 'green';
      if ((this.previousPayments || []).length > 0) return 'blue';
      return 'orange';
    },

    getStatusIcon() {
      if (!this.orderDetails) return 'mdi-clock-outline';
      if (this.remainingAmount === 0) return 'mdi-check-circle';
      if ((this.previousPayments || []).length > 0) return 'mdi-progress-check';
      return 'mdi-clock-outline';
    },

    getStatusText() {
      if (!this.orderDetails) return 'ພ້ອມທີ່ຈະຈ່າຍ';
      if (this.remainingAmount === 0) return 'ຈ່າຍເຕັມ';
      if ((this.previousPayments || []).length > 0) return 'ການຈ່າຍເງິນບາງສ່ວນ';
      return 'ການຈ່າຍເງິນທີ່ຍັງຄ້າງຢູ່';
    },

    // Utility methods
    formatCurrency(amount) {
      try {
        return new Intl.NumberFormat('lo-LA', {
          style: 'currency',
          currency: 'LAK',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(amount || 0);
      } catch (error) {
        // Fallback if Intl.NumberFormat fails
        return `₭${(amount || 0).toLocaleString()}`;
      }
    },

    formatDate(date) {
      if (!date) return '';
      try {
        return new Date(date).toLocaleDateString('lo-LA');
      } catch (error) {
        // Fallback formatting
        return date.toString();
      }
    },

    formatTime(time) {
      if (!time) return '';
      try {
        if (time instanceof Date) {
          return time.toLocaleTimeString('lo-LA', {
            hour: '2-digit',
            minute: '2-digit'
          });
        }
        return new Date(`1970-01-01T${time}`).toLocaleTimeString('lo-LA', {
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (error) {
        // Fallback formatting
        return time.toString();
      }
    },

    showSnackbar(text, color = 'success') {
      this.snackbar = {
        show: true,
        text: text || '',
        color: color || 'success'
      };
    }
  }
}
</script>