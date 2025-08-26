<template>
  <div class="bill-fullscreen">
    <v-container fluid class="pa-0 fill-height">
      <v-row class="fill-height" no-gutters>
        <v-col cols="12" class="fill-height">
          <!-- Bill Card Fullscreen -->
          <v-card class="bill-card-fullscreen elevation-10 fill-height d-flex flex-column">
            <!-- Header -->
            <v-card-title class="primary white--text py-6">
              <v-icon class="mr-3" color="white" size="32">mdi-receipt</v-icon>
              <div>
                <h2 class="mb-1">ໃບບິນ</h2>
                <p class="mb-0 text-body-2 white--text">ລາຍລະອຽດການຊຳລະເງິນ</p>
              </div>
              <v-spacer></v-spacer>
              <v-btn icon color="white" @click="goBack">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>

            <v-card-text class="pa-8 bill-card-content-full flex-grow-1">
              <!-- Success Message -->
              <v-alert type="success" outlined class="mb-4">
                <div class="text-center">
                  <v-icon color="success" size="48" class="mb-2">mdi-check-circle</v-icon>
                  <h3 class="green--text mb-2">ຊຳລະເງິນສຳເລັດແລ້ວ!</h3>
                  <v-chip color="success" class="mb-2">
                    <v-icon small class="mr-1">mdi-receipt</v-icon>
                    ເລກໃບເສັດ: {{ receiptNumber }}
                  </v-chip>
                </div>
              </v-alert>

              <!-- Receipt Preview -->
              <v-card outlined class="receipt-preview-full">
                <v-card-text>
                  <div class="text-center mb-4">
                    <h3>ໃບເສັດຮັບເງິນ</h3>
                    <p class="font-weight-bold">{{ receiptNumber }}</p>
                  </div>
                  
                  <v-divider class="mb-4"></v-divider>
                  
                  <div class="receipt-details">
                    <div class="receipt-row">
                      <span>ວັນທີ່:</span>
                      <span>{{ formatDate(new Date()) }} {{ formatTime(new Date()) }}</span>
                    </div>
                    <div class="receipt-row">
                      <span>ຊື່ລູກຄ້າ:</span>
                      <span>{{ customerName }}</span>
                    </div>
                    <div class="receipt-row">
                      <span>ເບີໂທ:</span>
                      <span>{{ customerPhone }}</span>
                    </div>
                    <div class="receipt-row">
                      <span>ເລກອໍເດີ:</span>
                      <span>{{ orderNumber }}</span>
                    </div>
                    <div class="receipt-row">
                      <span>ໂຕະ:</span>
                      <span>ໂຕະ {{ tableNumber }}</span>
                    </div>
                    <div class="receipt-row">
                      <span>ພະນັກງານ:</span>
                      <span>{{ cashierName }}</span>
                    </div>
                    
                    <!-- Menu Items Section -->
                    <v-divider class="my-4"></v-divider>
                    <div class="text-center font-weight-bold mb-3">
                      <strong>ລາຍການອາຫານ</strong>
                    </div>
                    <v-divider class="mb-3"></v-divider>
                    
                    <!-- Order Items -->
                    <div v-if="orderItems && orderItems.length > 0">
                      <div class="order-item" v-for="item in orderItems" :key="item.id">
                        <div class="item-details">
                          <span class="item-name">{{ item.productName }}</span>
                          <span class="item-quantity">x{{ item.quantity }}</span>
                        </div>
                        <div class="item-details">
                          <span class="item-price">{{ formatCurrency(item.subtotal) }}</span>
                        </div>
                      </div>
                      
                      <!-- Order total -->
                      <v-divider class="my-3"></v-divider>
                      <div class="receipt-row font-weight-bold">
                        <span>ລວມອໍເດີ:</span>
                        <span>{{ formatCurrency(orderTotal) }}</span>
                      </div>
                    </div>
                    <div v-else class="text-center text--secondary py-4">
                      <v-icon>mdi-information</v-icon>
                      <p>ບໍ່ມີລາຍການອາຫານ</p>
                    </div>
                    
                    <v-divider class="my-4"></v-divider>
                    <div class="text-center font-weight-bold mb-3">
                      <strong>ລາຍລະອຽດການຊຳລະ</strong>
                    </div>
                    <v-divider class="mb-3"></v-divider>
                    
                    <div class="receipt-row">
                      <span>ວິທີການຊຳລະ:</span>
                      <span>{{ getPaymentMethodText(paymentMethod) }}</span>
                    </div>
                    <div v-if="transactionId" class="receipt-row">
                      <span>ເລກທີ່ລາຍການ:</span>
                      <span>{{ transactionId }}</span>
                    </div>
                    <v-divider class="my-3"></v-divider>
                    <div class="receipt-row">
                      <span>ຈຳນວນເງິນຊຳລະ:</span>
                      <span>{{ formatCurrency(paymentAmount) }}</span>
                    </div>
                    <div class="receipt-row">
                      <span>ທິບ:</span>
                      <span>{{ formatCurrency(tipAmount) }}</span>
                    </div>
                    <v-divider class="my-3"></v-divider>
                    <div class="receipt-row font-weight-bold text-h6">
                      <span>ລວມທັງໝົດ:</span>
                      <span>{{ formatCurrency(totalAmount) }}</span>
                    </div>
                    
                    <!-- Payment status -->
                    <v-divider class="my-3"></v-divider>
                    <div v-if="remainingAmount > 0" class="receipt-row error--text">
                      <span>ຍັງເຫຼືອຈ່າຍ:</span>
                      <span>{{ formatCurrency(remainingAmount) }}</span>
                    </div>
                    <div v-else class="text-center success--text font-weight-bold mt-3">
                      <v-icon color="success" class="mr-1">mdi-check-circle</v-icon>
                      ຊຳລະຄົບແລ້ວ
                    </div>
                    
                    <!-- Notes if any -->
                    <div v-if="notes" class="mt-3">
                      <v-divider class="my-3"></v-divider>
                      <div class="receipt-row">
                        <span>ໝາຍເຫດ:</span>
                        <span>{{ notes }}</span>
                      </div>
                    </div>
                  </div>
                  <v-divider class="my-4"></v-divider>
                  <div class="text-center">
                    <small>ຂອບໃຈທີ່ໃຊ້ບໍລິການ</small>
                  </div>
                </v-card-text>
              </v-card>
              
              <!-- Action Buttons -->
              <div class="text-center mt-6">
                <v-btn color="primary" large class="mr-3" @click="printBill">
                  <v-icon class="mr-2">mdi-printer</v-icon>
                  ພິມໃບບິນ
                </v-btn>
                <v-btn color="success" large @click="newPayment">
                  <v-icon class="mr-2">mdi-plus</v-icon>
                  ການຊຳລະໃໝ່
                </v-btn>
              </div>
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
          <h3>ກຳລັງດຳເນີນການ...</h3>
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
export default {
  name: "PaymentBillPage",
  layout: 'default',
  
  data() {
    return {
      loadingDialog: false,
      
      // Receipt data - with default values
      receiptNumber: 'R-' + Date.now(),
      customerName: 'ບໍ່ລະບຸ',
      customerPhone: 'ບໍ່ລະບຸ',
      orderNumber: 'ບໍ່ລະບຸ',
      tableNumber: 'ບໍ່ລະບຸ',
      cashierName: 'ບໍ່ລະບຸ',
      orderItems: [],
      orderTotal: 0,
      paymentMethod: 'CASH',
      transactionId: '',
      paymentAmount: 0,
      tipAmount: 0,
      totalAmount: 0,
      remainingAmount: 0,
      notes: '',
      
      // Payment methods mapping
      paymentMethods: [
        { value: 'CASH', text: 'ເງິນສົດ' },
        { value: 'CARD', text: 'ບັດເຄຣດິດ' },
        { value: 'BANK_TRANSFER', text: 'ໂອນເງິນ' },
        { value: 'MOBILE_PAYMENT', text: 'ມືຖື' },
        { value: 'QR_CODE', text: 'QR Code' }
      ],
      
      // Snackbar
      snackbar: {
        show: false,
        text: '',
        color: 'success'
      }
    }
  },
  
  mounted() {
    this.loadBillData();
  },
  
  methods: {
    // Load bill data from various sources
    loadBillData() {
      try {
        // Try to get data from route query parameters first
        if (this.$route.query.receiptId) {
          this.loadFromQuery();
          return;
        }

        // Try to get data from $nuxt context (if passed via navigation)
        if (this.$nuxt.context?.billData) {
          this.loadFromContext();
          return;
        }

        // Try to get data from route params
        if (this.$route.params?.billData) {
          this.loadFromParams();
          return;
        }

        // Try to get data from localStorage as fallback
        this.loadFromStorage();
        
      } catch (error) {
        console.error('Error loading bill data:', error);
        this.showSnackbar('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໃບບິນໄດ້', 'error');
      }
    },

    // Load from query parameters
    loadFromQuery() {
      const query = this.$route.query;
      
      this.receiptNumber = query.receiptNumber || this.receiptNumber;
      this.customerName = query.customerName || this.customerName;
      this.customerPhone = query.customerPhone || this.customerPhone;
      this.orderNumber = query.orderNumber || this.orderNumber;
      this.tableNumber = query.tableNumber || this.tableNumber;
      this.cashierName = query.cashierName || this.cashierName;
      this.paymentMethod = query.paymentMethod || this.paymentMethod;
      this.transactionId = query.transactionId || this.transactionId;
      this.paymentAmount = parseFloat(query.paymentAmount) || 0;
      this.tipAmount = parseFloat(query.tipAmount) || 0;
      this.totalAmount = parseFloat(query.totalAmount) || 0;
      this.remainingAmount = parseFloat(query.remainingAmount) || 0;
      this.orderTotal = parseFloat(query.orderTotal) || 0;
      this.notes = query.notes || this.notes;

      // Parse order items if available
      if (query.orderItems) {
        try {
          this.orderItems = JSON.parse(query.orderItems);
        } catch (e) {
          console.error('Error parsing order items:', e);
          this.orderItems = [];
        }
      }
    },

    // Load from context
    loadFromContext() {
      const data = this.$nuxt.context.billData;
      this.setBillData(data);
    },

    // Load from route params
    loadFromParams() {
      const data = this.$route.params.billData;
      this.setBillData(data);
    },

    // Load from localStorage
    loadFromStorage() {
      try {
        const storedData = localStorage.getItem('billData');
        if (storedData) {
          const data = JSON.parse(storedData);
          this.setBillData(data);
          // Clear the stored data after loading
          localStorage.removeItem('billData');
        } else {
          // No data found, show error and redirect
          this.showSnackbar('ບໍ່ມີຂໍ້ມູນໃບບິນ', 'error');
          setTimeout(() => {
            this.goBack();
          }, 2000);
        }
      } catch (error) {
        console.error('Error loading from storage:', error);
        this.showSnackbar('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໃບບິນໄດ້', 'error');
      }
    },

    // Set bill data from object
    setBillData(data) {
      if (!data) return;

      this.receiptNumber = data.receiptNumber || this.receiptNumber;
      this.customerName = data.orderData?.customer?.username || this.customerName;
      this.customerPhone = data.orderData?.customer?.phone || this.customerPhone;
      this.orderNumber = data.orderData?.orderNumber || this.orderNumber;
      this.tableNumber = data.orderData?.table?.tableNumber || this.tableNumber;
      this.cashierName = data.cashierData?.username || data.cashierData?.name || this.cashierName;
      this.orderItems = data.orderItems || [];
      this.orderTotal = data.orderTotal || 0;
      this.paymentMethod = data.paymentMethod || this.paymentMethod;
      this.transactionId = data.transactionId || this.transactionId;
      this.paymentAmount = data.paymentAmount || 0;
      this.tipAmount = data.tipAmount || 0;
      this.totalAmount = data.totalAmount || 0;
      this.remainingAmount = data.remainingAmount || 0;
      this.notes = data.notes || this.notes;
    },

    // Print bill
    printBill() {
      const printWindow = window.open('', '_blank');
      const billHTML = this.generateBillHTML();
      
      printWindow.document.write(billHTML);
      printWindow.document.close();
      printWindow.print();
      printWindow.close();
      
      this.showSnackbar('ສົ່ງໃບບິນໄປຫາເຄື່ອງພິມແລ້ວ', 'info');
    },

    // Generate bill HTML
    generateBillHTML() {
      let productListHTML = '';
      if (this.orderItems && this.orderItems.length > 0) {
        productListHTML = `
          <hr>
          <div class="center bold">ລາຍການອາຫານ</div>
          <hr>
          <table class="items-table">
            <thead>
              <tr>
                <th>ລາຍການ</th>
                <th>ຈຳນວນ</th>
                <th>ລາຄາ</th>
                <th>ລວມ</th>
              </tr>
            </thead>
            <tbody>
        `;
        
        this.orderItems.forEach(item => {
          const unitPrice = item.unitPrice || (item.subtotal / item.quantity);
          
          productListHTML += `
            <tr>
              <td class="item-name">
                ${item.productName}
                ${item.notes ? `<br><small style="color: #666; font-style: italic;">${item.notes}</small>` : ''}
              </td>
              <td class="center">${item.quantity}</td>
              <td class="right">${this.formatCurrency(unitPrice)}</td>
              <td class="right bold">${this.formatCurrency(item.subtotal)}</td>
            </tr>
          `;
        });
        
        productListHTML += `
            </tbody>
          </table>
          <hr>
          <div class="row bold">
            <span>ລວມອໍເດີ:</span>
            <span>${this.formatCurrency(this.orderTotal)}</span>
          </div>
        `;
      }
      
      return `
        <!DOCTYPE html>
        <html>
        <head>
          <title>ໃບບິນ - ${this.receiptNumber}</title>
          <style>
            body { 
              font-family: 'Courier New', monospace; 
              padding: 20px; 
              max-width: 300px; 
              margin: 0 auto;
              line-height: 1.4;
              font-size: 12px;
            }
            .center { text-align: center; }
            .right { text-align: right; }
            .header { border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px; }
            .footer { border-top: 2px solid #000; padding-top: 10px; margin-top: 15px; }
            .row { display: flex; justify-content: space-between; margin: 5px 0; }
            .bold { font-weight: bold; }
            hr { border: 1px dashed #000; margin: 10px 0; }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin: 10px 0;
              font-size: 11px;
            }
            .items-table th {
              border-bottom: 1px solid #000;
              padding: 5px 2px;
              text-align: left;
              font-weight: bold;
            }
            .items-table td {
              padding: 3px 2px;
              border-bottom: 1px dotted #ccc;
            }
            .items-table .item-name {
              max-width: 120px;
              word-wrap: break-word;
            }
          </style>
        </head>
        <body>
          <div class="header center">
            <h2>ຮ້ານອາຫານ</h2>
            <h3>ໃບເສັດຮັບເງິນ</h3>
            <p class="bold">${this.receiptNumber}</p>
          </div>
          
          <div class="row">
            <span>ວັນທີ່:</span>
            <span>${this.formatDate(new Date())} ${this.formatTime(new Date())}</span>
          </div>
          <div class="row">
            <span>ຊື່ລູກຄ້າ:</span>
            <span>${this.customerName}</span>
          </div>
          <div class="row">
            <span>ເບີໂທ:</span>
            <span>${this.customerPhone}</span>
          </div>
          <div class="row">
            <span>ເລກອໍເດີ:</span>
            <span>${this.orderNumber}</span>
          </div>
          <div class="row">
            <span>ໂຕະ:</span>
            <span>ໂຕະ ${this.tableNumber}</span>
          </div>
          <div class="row">
            <span>ພະນັກງານ:</span>
            <span>${this.cashierName}</span>
          </div>
          
          ${productListHTML}
          
          <hr>
          <div class="center bold">ລາຍລະອຽດການຊຳລະ</div>
          
          <div class="row">
            <span>ວິທີການຊຳລະ:</span>
            <span>${this.getPaymentMethodText(this.paymentMethod)}</span>
          </div>
          ${this.transactionId ? `
          <div class="row">
            <span>ເລກທີ່ລາຍການ:</span>
            <span>${this.transactionId}</span>
          </div>
          ` : ''}
          
          <hr>
          
          <div class="row">
            <span>ຈຳນວນເງິນຊຳລະ:</span>
            <span>${this.formatCurrency(this.paymentAmount)}</span>
          </div>
          <div class="row">
            <span>ທິບ:</span>
            <span>${this.formatCurrency(this.tipAmount)}</span>
          </div>
          
          <hr>
          
          <div class="row bold" style="font-size: 14px;">
            <span>ລວມທັງໝົດ:</span>
            <span>${this.formatCurrency(this.totalAmount)}</span>
          </div>
          
          ${this.remainingAmount > 0 ? `
          <div class="row" style="color: #ff6b6b;">
            <span>ຍັງເຫຼືອຈ່າຍ:</span>
            <span>${this.formatCurrency(this.remainingAmount)}</span>
          </div>
          ` : `
          <div class="center" style="color: green; font-weight: bold; margin: 10px 0;">
            ✓ ຊຳລະຄົບແລ້ວ
          </div>
          `}
          
          ${this.notes ? `
          <hr>
          <div class="row">
            <span>ໝາຍເຫດ:</span>
            <span>${this.notes}</span>
          </div>
          ` : ''}
          
          <div class="footer center">
            <p>ຂອບໃຈທີ່ໃຊ້ບໍລິການ</p>
            <p>ກະລຸນາມາໃໝ່ອີກ</p>
            <br>
            <small>ພິມເມື່ອ: ${new Date().toLocaleString('lo-LA')}</small>
          </div>
        </body>
        </html>
      `;
    },

    // Get payment method text in Lao
    getPaymentMethodText(method) {
      const methodObj = this.paymentMethods.find(m => m.value === method);
      return methodObj ? methodObj.text : method;
    },

    // Go back to payment page
    goBack() {
      this.$router.push('/payment');
    },

    // Start new payment
    newPayment() {
      this.$router.push('/payment');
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

<style scoped>
.bill-container {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding: 20px 0;
  /* Remove min-height if you want to allow the content to shrink */
}

.bill-card {
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
  border-radius: 15px;
  /* Limit the max height and make it scrollable if content is too tall */
  max-height: 95vh;
  display: flex;
  flex-direction: column;
}

.bill-card-content {
  /* Make the content scrollable if it overflows */
  overflow-y: auto;
  max-height: 80vh;
  padding-bottom: 24px !important;
}

.receipt-preview {
  background-color: #fafafa;
  border-radius: 10px;
  /* Reduce max-height to fit better on screen */
  max-height: 55vh;
  overflow-y: auto;
}

.receipt-details {
  font-family: 'Courier New', monospace;
  font-size: 14px;
}

.receipt-row {
  display: flex;
  justify-content: space-between;
  margin: 8px 0;
  align-items: flex-start;
}

.receipt-row span:first-child {
  font-weight: 500;
  min-width: 120px;
}

.receipt-row span:last-child {
  font-weight: bold;
  text-align: right;
}

.order-item {
  display: flex;
  justify-content: space-between;
  margin: 8px 0;
  padding: 4px 0;
  border-bottom: 1px dotted #ddd;
}

.item-details {
  display: flex;
  flex-direction: column;
}

.item-name {
  font-weight: 500;
  color: #333;
}

.item-quantity {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.item-price {
  font-weight: bold;
  color: #2196f3;
  text-align: right;
}

.v-btn {
  text-transform: none;
  font-weight: 500;
}
</style>