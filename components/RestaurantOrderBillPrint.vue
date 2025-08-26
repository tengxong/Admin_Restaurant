<template>
  <div class="print-bill-container">
    <!-- Official Header -->
    <div class="official-header">
      <div class="header-content">
        <div class="company-logo">
          <div class="logo-placeholder">
            <v-icon size="48" color="primary">mdi-silverware-fork-knife</v-icon>
          </div>
        </div>
        <div class="company-info">
          <h1 class="company-name">ຮ້ານອາຫານລາວ</h1>
          <h2 class="company-name-en">Lao Restaurant</h2>
          <div class="company-details">
            <div class="detail-line">
              <v-icon small class="mr-1">mdi-map-marker</v-icon>
              ທ້ອງ ໜອງຈັນ, ເມືອງ ສີສັດຕະນາກ, ນະຄອນຫຼວງວຽງຈັນ, ລາວ
            </div>
            <div class="detail-line">
              <v-icon small class="mr-1">mdi-phone</v-icon>
              +856 21 123 456 | 
              <v-icon small class="ml-2 mr-1">mdi-email</v-icon>
              info@laorestaurant.la
            </div>
            <div class="detail-line">
              <v-icon small class="mr-1">mdi-certificate</v-icon>
              ໃບທະບຽນ: REG-2024-001234 | 
              <v-icon small class="ml-2 mr-1">mdi-shield-check</v-icon>
              ເລກທີອາກອນ: TAX-567890
            </div>
          </div>
        </div>
      </div>
      <div class="header-divider"></div>
    </div>

    <!-- Document Title -->
    <div class="document-title">
      <h2 class="title-lao">ໃບສັ່ງຊື້ອາຫານ</h2>
      <h3 class="title-en">RESTAURANT ORDER BILL</h3>
      <div class="document-number">ເລກທີ: #{{ String(order.id).padStart(6, '0') }}</div>
    </div>

    <!-- Order Information Grid -->
    <div class="order-info-grid">
      <div class="info-section">
        <div class="section-header">
          <v-icon small class="mr-1">mdi-information</v-icon>
          <span class="section-title">ຂໍ້ມູນການສັ່ງຊື້</span>
        </div>
        <table class="info-table">
          <tr>
            <td class="label">ວັນທີສັ່ງຊື້:</td>
            <td class="value">{{ formatDateLao(order.orderDate) }}</td>
          </tr>
          <tr>
            <td class="label">ວັນທີຄາດວ່າຈະໄດ້ຮັບ:</td>
            <td class="value">{{ formatDateLao(order.expectedDeliveryDate) }}</td>
          </tr>
          <tr>
            <td class="label">ສະຖານະ:</td>
            <td class="value">
              <span class="status-badge" :class="getStatusClass(order.status)">
                {{ getStatusText(order.status) }}
              </span>
            </td>
          </tr>
        </table>
      </div>

      <div class="info-section">
        <div class="section-header">
          <v-icon small class="mr-1">mdi-store</v-icon>
          <span class="section-title">ຂໍ້ມູນຜູ້ສະໜອງ</span>
        </div>
        <table class="info-table">
          <tr>
            <td class="label">ບໍລິສັດ:</td>
            <td class="value">{{ getSupplierName(order.supplierId) }}</td>
          </tr>
          <tr>
            <td class="label">ຜູ້ຕິດຕໍ່:</td>
            <td class="value">{{ getSupplierContact(order.supplierId) || '-' }}</td>
          </tr>
          <tr>
            <td class="label">ພະນັກງານຮັບຜິດຊອບ:</td>
            <td class="value">{{ getEmployeeName(order.employeeId) }}</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Order Items Table -->
    <div class="items-section">
      <div class="section-header">
        <v-icon small class="mr-1">mdi-package-variant</v-icon>
        <span class="section-title">ລາຍການສິນຄ້າ</span>
        <span class="items-count">({{ (order.restaurantOrderItems || order.orderItems || []).length }} ລາຍການ)</span>
      </div>
      
      <table class="items-table">
        <thead>
          <tr>
            <th class="text-center" width="5%">ລຳດັບ</th>
            <th width="35%">ລາຍການສິນຄ້າ</th>
            <th class="text-center" width="10%">ຈຳນວນ</th>
            <th class="text-center" width="15%">ລາຄາ/ຫນ່ວຍ</th>
            <th class="text-center" width="15%">ລວມເງິນ</th>
            <th class="text-center" width="20%">ວັນໝົດອາຍຸ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in (order.restaurantOrderItems || order.orderItems || [])" :key="index">
            <td class="text-center">{{ index + 1 }}</td>
            <td>
              <div class="product-info">
                <div class="product-name">{{ getProductName(item.productId) }}</div>
                <div class="product-desc">{{ getProductDescription(item.productId) }}</div>
              </div>
            </td>
            <td class="text-center">{{ formatNumber(item.quantityOrdered) }}</td>
            <td class="text-right">{{ formatCurrency(item.unitPrice) }}</td>
            <td class="text-right amount">{{ formatCurrency(item.quantityOrdered * item.unitPrice) }}</td>
            <td class="text-center">{{ item.expiryDate ? formatDateLao(item.expiryDate) : '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Summary Section -->
    <div class="summary-section">
      <div class="summary-grid">
        <div class="summary-details">
          <table class="summary-table">
            <tr>
              <td>ຈຳນວນລາຍການທັງໝົດ:</td>
              <td class="text-right">{{ (order.restaurantOrderItems || order.orderItems || []).length }} ລາຍການ</td>
            </tr>
            <tr>
              <td>ຈຳນວນສິນຄ້າລວມ:</td>
              <td class="text-right">{{ formatNumber(getTotalQuantity(order)) }} ຫນ່ວຍ</td>
            </tr>
            <tr class="subtotal-row">
              <td>ລວມຍ່ອຍ:</td>
              <td class="text-right">{{ formatCurrency(calculateOrderTotal(order)) }}</td>
            </tr>
            <tr class="total-row">
              <td><strong>ລວມທັງໝົດ:</strong></td>
              <td class="text-right"><strong>{{ formatCurrency(calculateOrderTotal(order)) }}</strong></td>
            </tr>
          </table>
        </div>
        
        <div class="total-box">
          <div class="total-label">ລວມທັງໝົດ</div>
          <div class="total-amount">{{ formatCurrency(calculateOrderTotal(order)) }}</div>
          <div class="total-words">{{ convertNumberToLaoWords(calculateOrderTotal(order)) }}</div>
        </div>
      </div>
    </div>

    <!-- Notes Section -->
    <div v-if="order.notes" class="notes-section">
      <div class="section-header">
        <v-icon small class="mr-1">mdi-note-text</v-icon>
        <span class="section-title">ໝາຍເຫດ</span>
      </div>
      <div class="notes-content">{{ order.notes }}</div>
    </div>

    <!-- Signature Section -->
    <div class="signature-section">
      <div class="signature-grid">
        <div class="signature-box">
          <div class="signature-title">ຜູ້ສັ່ງຊື້</div>
          <div class="signature-name">{{ getEmployeeName(order.employeeId) }}</div>
          <div class="signature-line"></div>
          <div class="signature-date">ວັນທີ: {{ formatDateLao(order.orderDate) }}</div>
        </div>
        
        <div class="signature-box">
          <div class="signature-title">ຜູ້ອະນຸມັດ</div>
          <div class="signature-name">_________________</div>
          <div class="signature-line"></div>
          <div class="signature-date">ວັນທີ: _____________</div>
        </div>
        
        <div class="signature-box">
          <div class="signature-title">ຜູ້ຮັບ</div>
          <div class="signature-name">_________________</div>
          <div class="signature-line"></div>
          <div class="signature-date">ວັນທີ: _____________</div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="document-footer">
      <div class="footer-line">
        <span>ໃບສັ່ງຊື້ນີ້ສ້າງຂື້ນໂດຍລະບົບຄອມພິວເຕີ ວັນທີ {{ formatDateTimeLao(new Date()) }}</span>
      </div>
      <div class="footer-line">
        <span>ສຳລັບຂໍ້ມູນເພີ່ມເຕີມ ກະລຸນາຕິດຕໍ່ພະແນກຈັດຊື້ ໂທ: +856 21 123 456</span>
      </div>
    </div>

    <!-- Print Actions -->
    <v-card-actions class="print-actions no-print">
      <v-spacer></v-spacer>
      <v-btn color="grey" outlined large @click="$emit('close')">
        <v-icon class="mr-2">mdi-close</v-icon>
        ປິດ
      </v-btn>
      <v-btn color="primary" large @click="printBill">
        <v-icon class="mr-2">mdi-printer</v-icon>
        ພິມ
      </v-btn>
    </v-card-actions>
  </div>
</template>

<script>
export default {
  name: 'RestaurantOrderBillPrint',
  props: {
    order: {
      type: Object,
      required: true
    }
  },
  methods: {
    formatDateLao(date) {
      if (!date) return '-'
      const d = new Date(date)
      const day = d.getDate().toString().padStart(2, '0')
      const month = d.getMonth() + 1
      const year = d.getFullYear()
      
      const monthsLao = [
        'ມັງກອນ', 'ກຸມພາ', 'ມີນາ', 'ເມສາ', 'ພຶດສະພາ', 'ມິຖຸນາ',
        'ກໍລະກົດ', 'ສິງຫາ', 'ກັນຍາ', 'ຕຸລາ', 'ພະຈິກ', 'ທັນວາ'
      ]
      
      return `${day} ${monthsLao[month - 1]} ${year}`
    },
    
    formatDateTimeLao(date) {
      if (!date) return '-'
      const d = new Date(date)
      const time = d.toLocaleTimeString('lo-LA', { hour: '2-digit', minute: '2-digit' })
      return `${this.formatDateLao(date)} ເວລາ ${time}`
    },
    
    formatCurrency(amount) {
      if (!amount) return '0 ກີບ'
      return new Intl.NumberFormat('lo-LA').format(Math.round(amount)) + ' ກີບ'
    },
    
    formatNumber(number) {
      if (!number) return '0'
      return new Intl.NumberFormat('lo-LA').format(number)
    },
    
    getStatusClass(status) {
      const classes = {
        'PENDING': 'status-pending',
        'CONFIRMED': 'status-confirmed',
        'SHIPPED': 'status-shipped',
        'DELIVERED': 'status-delivered',
        'COMPLETED': 'status-completed',
        'CANCELLED': 'status-cancelled'
      }
      return classes[status] || 'status-default'
    },
    
    getStatusText(status) {
      const statusTexts = {
        'PENDING': 'ລໍຖ້າ',
        'CONFIRMED': 'ຢືນຍັນແລ້ວ',
        'SHIPPED': 'ສົ່ງແລ້ວ',
        'DELIVERED': 'ໄດ້ຮັບແລ້ວ',
        'COMPLETED': 'ສຳເລັດ',
        'CANCELLED': 'ຍົກເລີກ'
      }
      return statusTexts[status] || status
    },
    
    convertNumberToLaoWords(amount) {
      // Simplified version - you can expand this for full Lao number conversion
      if (amount < 1000) return 'ນ້ອຍກວ່າໜຶ່ງພັນກີບ'
      if (amount < 1000000) return `${Math.floor(amount / 1000)} ພັນກີບ`
      return `${Math.floor(amount / 1000000)} ລ້ານກີບ`
    },
    
    getSupplierName(supplierId) {
      try {
        return this.$store.getters['restaurantOrder/getSupplierName'](supplierId)
      } catch (error) {
        return `ຜູ້ສະໜອງ #${supplierId}`
      }
    },
    
    getEmployeeName(employeeId) {
      try {
        return this.$store.getters['restaurantOrder/getEmployeeName'](employeeId)
      } catch (error) {
        return `ພະນັກງານ #${employeeId}`
      }
    },
    
    getProductName(productId) {
      try {
        return this.$store.getters['restaurantOrder/getProductName'](productId)
      } catch (error) {
        return `ສິນຄ້າ #${productId}`
      }
    },
    
    getProductDescription(productId) {
      const product = this.$store.state.restaurantOrder?.products?.find(p => p.id === productId)
      return product?.description || product?.category || ''
    },
    
    getSupplierContact(supplierId) {
      const supplier = this.$store.state.restaurantOrder?.suppliers?.find(s => s.id === supplierId)
      return supplier?.phone || supplier?.email || ''
    },
    
    getTotalQuantity(order) {
      const items = order.restaurantOrderItems || order.orderItems || []
      return items.reduce((total, item) => total + (item.quantityOrdered || 0), 0)
    },
    
    calculateOrderTotal(order) {
      if (!order) return 0
      const items = order.restaurantOrderItems || order.orderItems || []
      return items.reduce((total, item) => {
        return total + ((item.quantityOrdered || 0) * (parseFloat(item.unitPrice) || 0))
      }, 0)
    },
    
    printBill() {
      window.print()
    }
  }
}
</script>

<style scoped>
.print-bill-container {
  max-width: 210mm;
  margin: 0 auto;
  padding: 20mm;
  background: white;
  font-family: 'Noto Sans Lao', 'Phetsarath OT', Arial, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
}

/* Official Header */
.official-header {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.company-logo .logo-placeholder {
  width: 80px;
  height: 80px;
  border: 2px solid #1976d2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
}

.company-info {
  flex: 1;
}

.company-name {
  font-size: 24px;
  font-weight: bold;
  color: #1976d2;
  margin: 0 0 4px 0;
}

.company-name-en {
  font-size: 18px;
  font-weight: 600;
  color: #666;
  margin: 0 0 10px 0;
}

.company-details {
  font-size: 12px;
  color: #666;
}

.detail-line {
  margin-bottom: 4px;
  display: flex;
  align-items: center;
}

.header-divider {
  height: 3px;
  background: linear-gradient(90deg, #1976d2 0%, #42a5f5 100%);
  margin-top: 15px;
}

/* Document Title */
.document-title {
  text-align: center;
  margin: 30px 0;
  padding: 20px;
  border: 2px solid #1976d2;
  border-radius: 8px;
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
}

.title-lao {
  font-size: 22px;
  font-weight: bold;
  color: #1976d2;
  margin: 0 0 5px 0;
}

.title-en {
  font-size: 16px;
  font-weight: 600;
  color: #666;
  margin: 0 0 10px 0;
}

.document-number {
  font-size: 18px;
  font-weight: bold;
  color: #d32f2f;
  background: #ffebee;
  padding: 5px 15px;
  border-radius: 20px;
  display: inline-block;
}

/* Order Information Grid */
.order-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.info-section {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.section-header {
  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
  color: white;
  padding: 10px 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.section-title {
  font-size: 14px;
}

.items-count {
  margin-left: auto;
  font-size: 12px;
  opacity: 0.9;
}

.info-table {
  width: 100%;
  border-collapse: collapse;
}

.info-table td {
  padding: 8px 15px;
  border-bottom: 1px solid #eee;
}

.info-table .label {
  font-weight: 600;
  color: #666;
  width: 40%;
}

.info-table .value {
  color: #333;
}

/* Status Badge */
.status-badge {
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-pending { background: #fff3e0; color: #f57c00; }
.status-confirmed { background: #e3f2fd; color: #1976d2; }
.status-shipped { background: #f3e5f5; color: #7b1fa2; }
.status-delivered { background: #e8f5e8; color: #388e3c; }
.status-completed { background: #e8f5e8; color: #2e7d32; }
.status-cancelled { background: #ffebee; color: #d32f2f; }

/* Items Section */
.items-section {
  margin-bottom: 30px;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  margin-top: 10px;
}

.items-table thead {
  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
  color: white;
}

.items-table th,
.items-table td {
  padding: 12px 8px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.items-table th {
  font-weight: 600;
  font-size: 13px;
}

.items-table tbody tr:nth-child(even) {
  background: #fafafa;
}

.items-table tbody tr:hover {
  background: #f0f8ff;
}

.product-info {
  line-height: 1.4;
}

.product-name {
  font-weight: 600;
  color: #333;
}

.product-desc {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.text-center {
  text-align: center !important;
}

.text-right {
  text-align: right !important;
}

.amount {
  font-weight: 600;
  color: #1976d2;
}

/* Summary Section */
.summary-section {
  margin-bottom: 30px;
}

.summary-grid {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 20px;
  align-items: start;
}

.summary-table {
  width: 100%;
  border-collapse: collapse;
}

.summary-table td {
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.summary-table .subtotal-row {
  border-top: 2px solid #ddd;
  font-weight: 600;
}

.summary-table .total-row {
  border-top: 3px double #1976d2;
  font-size: 16px;
  color: #1976d2;
}

.total-box {
  border: 2px solid #1976d2;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
}

.total-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.total-amount {
  font-size: 24px;
  font-weight: bold;
  color: #1976d2;
  margin-bottom: 8px;
}

.total-words {
  font-size: 12px;
  color: #666;
  font-style: italic;
}

/* Notes Section */
.notes-section {
  margin-bottom: 30px;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.notes-content {
  padding: 15px;
  background: #fafafa;
  font-style: italic;
  color: #666;
}

/* Signature Section */
.signature-section {
  margin-bottom: 30px;
}

.signature-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
}

.signature-box {
  text-align: center;
  padding: 20px 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #fafafa;
}

.signature-title {
  font-weight: 600;
  color: #1976d2;
  margin-bottom: 40px;
}

.signature-name {
  font-weight: 600;
  margin-bottom: 10px;
  min-height: 20px;
}

.signature-line {
  height: 1px;
  background: #ccc;
  margin: 40px 20px 10px 20px;
}

.signature-date {
  font-size: 12px;
  color: #666;
}

/* Footer */
.document-footer {
  border-top: 2px solid #ddd;
  padding-top: 15px;
  text-align: center;
  font-size: 11px;
  color: #666;
}

.footer-line {
  margin-bottom: 5px;
}

/* Print Actions */
.print-actions {
  margin-top: 30px;
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
}

/* Print Styles */
@media print {
  .no-print,
  .print-actions {
    display: none !important;
  }
  
  .print-bill-container {
    margin: 0;
    padding: 15mm;
    font-size: 12px;
  }
  
  .document-title {
    margin: 20px 0;
    padding: 15px;
  }
  
  .title-lao {
    font-size: 20px;
  }
  
  .title-en {
    font-size: 14px;
  }
  
  .company-name {
    font-size: 20px;
  }
  
  .company-name-en {
    font-size: 16px;
  }
  
  .items-table {
    break-inside: avoid;
  }
  
  .signature-section {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  
  .summary-section {
    break-inside: avoid;
  }
  
  .order-info-grid {
    grid-template-columns: 1fr 1fr;
    gap: 15px;
  }
  
  .summary-grid {
    grid-template-columns: 1fr 250px;
    gap: 15px;
  }
  
  .signature-grid {
    gap: 20px;
  }
  
  .total-amount {
    font-size: 20px;
  }
}

/* Responsive Design */
@media (max-width: 768px) {
  .order-info-grid {
    grid-template-columns: 1fr;
  }
  
  .summary-grid {
    grid-template-columns: 1fr;
  }
  
  .signature-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .header-content {
    flex-direction: column;
    text-align: center;
  }
  
  .items-table {
    font-size: 12px;
  }
  
  .items-table th,
  .items-table td {
    padding: 8px 4px;
  }
}
</style>