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
                      <h3>ສະຫຼຸບອໍເດີ - Order Summary</h3>
                    </div>
                    
                    <!-- Order Selection -->
                    <v-select
                      v-model="selectedOrder"
                      :items="customerOrders"
                      item-text="display"
                      item-value="id"
                      label="ເລືອກອໍເດີ - Select Order"
                      outlined
                      dense
                      prepend-inner-icon="mdi-format-list-numbered"
                      :loading="loadingOrders"
                      @change="loadOrderDetails"
                      clearable
                    ></v-select>

                    <v-divider class="my-4"></v-divider>
                    
                    <!-- Order Details -->
                    <div v-if="orderDetails" class="order-details">
                      <div class="detail-row">
                        <span class="detail-label">ເລກອໍເດີ:</span>
                        <strong class="primary--text">{{ orderDetails.orderNumber }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ຊື່ລູກຄ້າ:</span>
                        <strong>{{ orderDetails.customer?.username || 'N/A' }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ເບີໂທ:</span>
                        <strong>{{ orderDetails.customer?.phone || 'N/A' }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ໂຕະ:</span>
                        <strong>Table {{ orderDetails.table?.tableNumber || 'N/A' }}</strong>
                      </div>
                      
                      <div class="detail-row">
                        <span class="detail-label">ວັນທີ່:</span>
                        <strong>{{ formatDate(orderDetails.orderDate) }}</strong>
                      </div>

                      <div class="detail-row">
                        <span class="detail-label">ເວລາ:</span>
                        <strong>{{ formatTime(orderDetails.orderTime) }}</strong>
                      </div>

                      <v-divider class="my-4"></v-divider>
                      
                      <!-- Order Items -->
                      <h4 class="mb-3">ລາຍການອາຫານ - Items:</h4>
                      <div v-if="orderDetails.orderItems && orderDetails.orderItems.length > 0">
                        <div class="order-item" v-for="item in orderDetails.orderItems" :key="item.id">
                          <div class="item-details">
                            <span class="item-name">{{ item.productName }}</span>
                            <span class="item-quantity">x{{ item.quantity }}</span>
                          </div>
                          <div class="item-details">
                            <span class="item-price pt-7 pr-2">{{ formatCurrency(item.subtotal) }}</span>
                          </div>
                        </div>
                      </div>
                      <div v-else class="text-center text--secondary">
                        <v-icon>mdi-information</v-icon>
                        No items found
                      </div>

                      <v-divider class="my-4"></v-divider>
                      
                      <!-- Total Amount -->
                      <div class="amount-display py-1">
                        {{ formatCurrency(orderDetails.totalAmount) }}
                      </div>

                      <!-- Previous Payments -->
                      <v-card v-if="previousPayments.length > 0" outlined class="mt-4 pa-3 amber lighten-5">
                        <h5 class="mb-2">ການຊຳລະກ່ອນໜ້າ - Previous Payments:</h5>
                        <div v-for="payment in previousPayments" :key="payment.id" class="payment-item">
                            <v-row no-gutters>
                                <v-col cols="6"><div>
                              <span>{{ getPaymentMethodText(payment.paymentMethod) }}</span>
                              <br>
                              <small class="text--secondary">{{ payment.paymentDate }} {{ payment.paymentTime }}</small>
                            </div></v-col>
                                <v-col cols="6" class="d-flex justify-end">
                                    <span class="green--text font-weight-bold pt-6">-{{ formatCurrency(payment.totalAmount) }}</span>
                                </v-col>
                            </v-row>
                        </div>
                        <v-divider class="my-2"></v-divider>
                        <div class="payment-summary">
                          <strong>ຍັງເຫຼືອຈ່າຍ - Remaining:</strong>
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
                        <small class="text--secondary">{{ Math.round(paymentProgress) }}% paid</small>
                      </v-card>

                      <!-- No previous payments -->
                      <v-alert v-else type="info" outlined class="mt-4">
                        <v-icon class="mr-2">mdi-information</v-icon>
                        No previous payments for this order
                      </v-alert>
                    </div>

                    <!-- No order selected -->
                    <div v-else class="text-center py-8">
                      <v-icon size="64" color="grey lighten-2">mdi-receipt</v-icon>
                      <p class="text--secondary mt-2">Please select an order to view details</p>
                    </div>
                  </div>
                </v-col>

                <!-- Right Side - Payment Form -->
                <v-col cols="12" md="6">
                  <div class="d-flex align-center mb-4">
                    <v-icon class="mr-3" color="primary" size="28">mdi-wallet</v-icon>
                    <h3>ວິທີການຊຳລະ - Payment Method</h3>
                  </div>

                  <!-- Payment Methods -->
                  <div class="payment-methods mb-4">
                    <v-card 
                      v-for="method in paymentMethods" 
                      :key="method.value"
                      class="payment-method-card mb-3"
                      :class="{ 'selected-method': selectedPaymentMethod === method.value }"
                      outlined
                      @click="selectPaymentMethod(method.value)"
                      :disabled="!orderDetails"
                    >
                      <v-card-text class="py-3">
                        <div class="d-flex align-center">
                          <v-avatar :color="method.color" size="50" class="mr-4">
                            <v-icon color="white" size="24">{{ method.icon }}</v-icon>
                          </v-avatar>
                          <div class="flex-grow-1">
                            <div class="font-weight-bold text-h6"><span>{{ method.text }}</span></div>
                            <div class="text-caption text--secondary">{{ method.description }}</div>
                          </div>
                          <v-icon 
                            v-if="selectedPaymentMethod === method.value" 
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
                      label="ຈຳນວນເງິນຊຳລະ - Payment Amount"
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
                      label="ທິບ - Tip Amount (Optional)"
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
                      label="ເລກທີ່ລາຍການ - Transaction ID"
                      outlined
                      dense
                      class="mb-3"
                      prepend-inner-icon="mdi-identifier"
                      :rules="transactionIdRules"
                      :disabled="!orderDetails"
                      hint="Required for digital payment methods"
                    ></v-text-field>

                    <!-- Cashier Selection -->
                    <v-select
                      v-model="paymentForm.employeeId"
                      :items="employees"
                      item-text="name"
                      item-value="id"
                      label="ພະນັກງານຮັບຊຳລະ - Cashier"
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
                      label="ໝາຍເຫດ - Notes (Optional)"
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
                      <div class="text-subtitle-1 mb-2"><span>ລວມທັງໝົດ - Total Payment</span></div>
                      <div class="text-h3 font-weight-bold">
                        {{ formatCurrency(totalPaymentAmount) }}
                      </div>
                      <div v-if="remainingAmount && totalPaymentAmount > remainingAmount" class="error--text mt-2">
                        <v-icon color="error" class="mr-1">mdi-alert</v-icon>
                        Exceeds remaining balance!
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
                    ຊຳລະເງິນ - Process Payment
                  </v-btn>

                  <v-btn
                    outlined
                    large
                    block
                    @click="clearForm"
                    :disabled="processing"
                  >
                    <v-icon class="mr-2">mdi-refresh</v-icon>
                    ລ້າງຟອມ - Clear Form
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
          <h3>Processing Payment...</h3>
          <p>ກຳລັງດຳເນີນການຊຳລະເງິນ</p>
          <p class="text--secondary">Please wait...</p>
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
          text: 'ເງິນສົດ - Cash',
          description: 'Traditional cash payment',
          icon: 'mdi-cash',
          color: 'green'
        },
        {
          value: 'CARD',
          text: 'ບັດເຄຣດິດ - Card',
          description: 'Credit/Debit card payment',
          icon: 'mdi-credit-card',
          color: 'blue'
        },
        {
          value: 'BANK_TRANSFER',
          text: 'ໂອນເງິນ - Bank Transfer',
          description: 'Direct bank transfer',
          icon: 'mdi-bank-transfer',
          color: 'orange'
        },
        {
          value: 'MOBILE_PAYMENT',
          text: 'ມືຖື - Mobile Payment',
          description: 'Mobile app payment',
          icon: 'mdi-cellphone',
          color: 'purple'
        },
        {
          value: 'QR_CODE',
          text: 'QR Code',
          description: 'Scan QR code to pay',
          icon: 'mdi-qrcode',
          color: 'brown'
        }
      ],
      
      // Validation rules
      amountRules: [
        v => !!v || 'ກະລຸນາໃສ່ຈຳນວນເງິນ - Please enter amount',
        v => (v && parseFloat(v) > 0) || 'ຈຳນວນເງິນຕ້ອງຫຼາຍກວ່າ 0 - Amount must be greater than 0',
        v => !this.remainingAmount || parseFloat(v || 0) <= this.remainingAmount || `Amount cannot exceed ${this.formatCurrency(this.remainingAmount)}`
      ],
      
      cashierRules: [
        v => !!v || 'ກະລຸນາເລືອກພະນັກງານ - Please select cashier'
      ],
      
      transactionIdRules: [
        v => !this.needsTransactionId || !!v || 'Transaction ID is required for this payment method'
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
      const amount = parseFloat(this.paymentForm.amount) || 0;
      const tip = parseFloat(this.paymentForm.tipAmount) || 0;
      return amount + tip;
    },
    
    canProcessPayment() {
      return this.selectedOrder && 
             this.orderDetails &&
             this.paymentForm.amount && 
             parseFloat(this.paymentForm.amount) > 0 &&
             this.selectedPaymentMethod &&
             this.paymentForm.employeeId &&
             this.formValid &&
             (!this.needsTransactionId || this.paymentForm.transactionId) &&
             (!this.remainingAmount || this.totalPaymentAmount <= this.remainingAmount);
    },
    
    needsTransactionId() {
      return ['BANK_TRANSFER', 'MOBILE_PAYMENT', 'QR_CODE', 'CARD'].includes(this.selectedPaymentMethod);
    },
    
    paymentProgress() {
      if (!this.orderDetails || !this.orderDetails.totalAmount) return 0;
      
      const totalPaid = this.previousPayments.reduce((sum, payment) => 
        sum + parseFloat(payment.totalAmount), 0);
      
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
        this.showSnackbar('Failed to load initial data', 'error');
        console.error('Error loading initial data:', error);
      }
    },

    // Load pending orders
    async loadPendingOrders() {
      try {
        this.loadingOrders = true;
        const response = await this.$axios.get('/api/payments/pending-orders');
        
        if (response.data.success) {
          this.customerOrders = response.data.orders;
        }
      } catch (error) {
        this.showSnackbar('Failed to load orders', 'error');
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
        const response = await this.$axios.get(`/api/payments/order-details/${this.selectedOrder}`);
        
        if (response.data.success) {
          this.orderDetails = response.data.order;
          this.previousPayments = response.data.previousPayments || [];
          this.remainingAmount = response.data.remainingAmount || 0;
          
          // Set form data
          this.paymentForm.customerId = this.orderDetails.customerId;
          this.paymentForm.customerOrderId = this.orderDetails.id;
          this.paymentForm.amount = this.remainingAmount.toString();
        }
      } catch (error) {
        this.showSnackbar('Failed to load order details', 'error');
        console.error('Error loading order details:', error);
      } finally {
        this.loadingOrderDetails = false;
      }
    },

    // Load active cashiers
    async loadActiveCashiers() {
      try {
        this.loadingCashiers = true;
        const response = await this.$axios.get('/api/payments/active-cashiers');
        
        if (response.data.success) {
          this.employees = response.data.employees;
        }
      } catch (error) {
        console.error('Error loading cashiers:', error);
      } finally {
        this.loadingCashiers = false;
      }
    },

    // Select payment method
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
          `Total amount exceeds remaining balance of ${this.formatCurrency(this.remainingAmount)}`,
          'warning'
        );
      }
    },

    // Process payment
    async processPayment() {
      if (!this.canProcessPayment) {
        this.showSnackbar('Please fill in all required fields correctly', 'warning');
        return;
      }

      // Validate form
      if (!this.$refs.paymentForm.validate()) {
        this.showSnackbar('Please correct the form errors', 'error');
        return;
      }

      this.processing = true;
      this.loadingDialog = true;
      
      try {
        const paymentData = {
          customerId: this.paymentForm.customerId,
          customerOrderId: this.paymentForm.customerOrderId,
          amount: parseFloat(this.paymentForm.amount),
          tipAmount: parseFloat(this.paymentForm.tipAmount) || 0,
          paymentMethod: this.selectedPaymentMethod,
          transactionId: this.paymentForm.transactionId || null,
          employeeId: this.paymentForm.employeeId,
          notes: this.paymentForm.notes || null
        };

        const response = await this.$axios.post('/api/payments', paymentData);
        
        if (response.data.success) {
          this.loadingDialog = false;
          
          this.showSnackbar('ຊຳລະເງິນສຳເລັດແລ້ວ!', 'success');
          
          // Store bill data in localStorage for reliable transfer
          const billData = {
            receiptNumber: response.data.payment.receiptNumber,
            orderData: this.orderDetails,
            cashierData: this.employees.find(emp => emp.id === this.paymentForm.employeeId),
            orderItems: this.orderDetails.orderItems || [],
            orderTotal: this.orderDetails.totalAmount,
            paymentMethod: this.selectedPaymentMethod,
            transactionId: this.paymentForm.transactionId,
            paymentAmount: parseFloat(this.paymentForm.amount),
            tipAmount: parseFloat(this.paymentForm.tipAmount) || 0,
            totalAmount: this.totalPaymentAmount,
            remainingAmount: response.data.remainingAmount || 0,
            notes: this.paymentForm.notes
          };

          // Store data in localStorage
          localStorage.setItem('billData', JSON.stringify(billData));

          // Navigate to bill page
          this.$router.push('/payment/bill');
          
          // Refresh orders list
          await this.loadPendingOrders();
        }
      } catch (error) {
        this.loadingDialog = false;
        
        const errorMessage = error.response?.data?.message || 'Payment processing failed';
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
      this.orderDetails = null;
      this.previousPayments = [];
      this.remainingAmount = 0;
      this.selectedPaymentMethod = 'CASH';
      this.clearPaymentForm();
      
      if (this.$refs.paymentForm) {
        this.$refs.paymentForm.resetValidation();
      }
    },

    // Get payment method text
    getPaymentMethodText(method) {
      const methodObj = this.paymentMethods.find(m => m.value === method);
      return methodObj ? methodObj.text : method;
    },

    // Status helpers
    getStatusColor() {
      if (!this.orderDetails) return 'orange';
      if (this.remainingAmount === 0) return 'green';
      if (this.previousPayments.length > 0) return 'blue';
      return 'orange';
    },

    getStatusIcon() {
      if (!this.orderDetails) return 'mdi-clock-outline';
      if (this.remainingAmount === 0) return 'mdi-check-circle';
      if (this.previousPayments.length > 0) return 'mdi-progress-check';
      return 'mdi-clock-outline';
    },

    getStatusText() {
      if (!this.orderDetails) return 'ພ້ອມທີ່ຈະຈ່າຍ';
      if (this.remainingAmount === 0) return 'ຈ່າຍເຕັມ';
      if (this.previousPayments.length > 0) return 'ການຈ່າຍເງິນບາງສ່ວນ';
      return 'ການຈ່າຍເງິນທີ່ຍັງຄ້າງຢູ່';
    },

    // Utility methods
    formatCurrency(amount) {
      return new Intl.NumberFormat('lo-LA', {
        style: 'currency',
        currency: 'LAK',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount || 0);
    },

    formatDate(date) {
      if (!date) return '';
      return new Date(date).toLocaleDateString('lo-LA');
    },

    formatTime(time) {
      if (!time) return '';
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
    },

    showSnackbar(text, color = 'success') {
      this.snackbar = {
        show: true,
        text,
        color
      };
    }
  }
}
</script>