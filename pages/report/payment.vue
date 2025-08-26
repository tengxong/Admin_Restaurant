<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານລາຍຈ່າຍລາຍຮັບ ແລະ ກຳໄລ</h4>
        </v-card-title>
        
        <div class="my-2">
            <v-row>
                <v-col cols="6">
                    <!-- Start Date Dialog -->
                    <v-dialog v-model="startDateDialog" width="350">
                        <template v-slot:activator="{ on, attrs }">
                            <v-text-field
                                v-bind="attrs"
                                v-on="on"
                                :value="startDate"
                                label="ວັນທີເລີ່ມຕົ້ນ"
                                outlined
                                dense
                                hide-details
                                readonly
                            ></v-text-field>
                        </template>
                        <v-card>
                            <v-card-title class="headline">
                                <h4>ເລືອກວັນທີເລີ່ມຕົ້ນ</h4>
                            </v-card-title>
                            <v-card-text>
                                <v-date-picker v-model="startDate"></v-date-picker>
                            </v-card-text>
                            <v-card-actions>
                                <v-spacer></v-spacer>
                                <v-btn color="primary" text @click="startDateDialog = false">ປິດ</v-btn>
                            </v-card-actions>
                        </v-card>
                    </v-dialog>
                </v-col>
                
                <v-col cols="6">
                    <!-- End Date Dialog -->
                    <v-dialog v-model="endDateDialog" width="350">
                        <template v-slot:activator="{ on, attrs }">
                            <v-text-field
                                v-bind="attrs"
                                v-on="on"
                                :value="endDate"
                                label="ວັນທີສິ້ນສຸດ"
                                outlined
                                dense
                                hide-details
                                readonly
                            ></v-text-field>
                        </template>
                        <v-card>
                            <v-card-title class="headline">
                                <h4>ເລືອກວັນທີສິ້ນສຸດ</h4>
                            </v-card-title>
                            <v-card-text>
                                <v-date-picker v-model="endDate"></v-date-picker>
                            </v-card-text>
                            <v-card-actions>
                                <v-spacer></v-spacer>
                                <v-btn color="primary" text @click="endDateDialog = false">ປິດ</v-btn>
                            </v-card-actions>
                        </v-card>
                    </v-dialog>
                </v-col>
            </v-row>
            
            <v-row class="mt-2">
                <v-col cols="6">
                    <v-btn 
                        color="primary" 
                        elevation="0" 
                        @click="loadFinancialReport"
                        :loading="loading"
                    >
                        <v-icon left>mdi-magnify</v-icon>
                        ຄົ້ນຫາ
                    </v-btn>
                </v-col>
                <v-col cols="6" class="text-right">
                    <v-btn 
                        color="green" 
                        dark 
                        elevation="0" 
                        @click="downloadExcel"
                        :loading="downloadLoading"
                        :disabled="items.length === 0"
                    >
                        <v-icon left>mdi-download</v-icon> 
                        Download Excel
                    </v-btn>
                </v-col>
            </v-row>
        </div>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" md="4">
                <v-card class="text-center success white--text">
                    <v-card-text>
                        <v-icon size="40" class="mb-2">mdi-cash-plus</v-icon>
                        <h2>{{ formatCurrency(summary.revenue) }}</h2>
                        <h4>ລາຍຮັບ (Revenue)</h4>
                        <p>{{ summary.transactions }} ລາຍການ</p>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" md="4">
                <v-card class="text-center warning white--text">
                    <v-card-text>
                        <v-icon size="40" class="mb-2">mdi-cash-minus</v-icon>
                        <h2>{{ formatCurrency(summary.expenses) }}</h2>
                        <h4>ລາຍຈ່າຍ (Expenses)</h4>
                        <p>{{ summary.purchaseOrders }} ໃບສັ່ງຊື້</p>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" md="4">
                <v-card class="text-center" :class="summary.profit >= 0 ? 'primary' : 'error'" style="color: white;">
                    <v-card-text>
                        <v-icon size="40" class="mb-2">
                            {{ summary.profit >= 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}
                        </v-icon>
                        <h2>{{ formatCurrency(summary.profit) }}</h2>
                        <h4>ກຳໄລ (Profit)</h4>
                        <p>{{ summary.profitMargin }}%</p>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <v-data-table
            :headers="headers"
            :items="items"
            class="elevation-1"
            :loading="loading"
            :items-per-page="15"
            :sort-by="['idx']"
            :sort-desc="[false]"
        >
            <template #[`item.type`]="{ item }">
                <v-chip 
                    :color="getTypeColor(item.type)" 
                    dark 
                    small
                >
                    {{ item.type }}
                </v-chip>
            </template>
            
            <template #[`item.amount`]="{ item }">
                <strong 
                    :class="item.type === 'ລາຍຮັບ' ? 'green--text' : item.type === 'ລາຍຈ່າຍ' ? 'red--text' : 'primary--text'"
                >
                    {{ formatCurrency(item.amount) }}
                </strong>
            </template>
        </v-data-table>
    </div>
</template>

<script>
export default {
    data() {
        return {
            startDateDialog: false,
            endDateDialog: false,
            startDate: new Date().toISOString().substr(0, 8) + '01',
            endDate: new Date().toISOString().substr(0, 10),
            loading: false,
            downloadLoading: false,
            
            headers: [
                {
                    text: "ລຳດັບ",
                    value: "idx",
                    width: "80px"
                },
                {
                    text: "ປະເພດ",
                    value: "type",
                    sortable: true
                },
                {
                    text: "ລາຍລະອຽດ",
                    value: "description",
                    sortable: true
                },
                {
                    text: "ຈຳນວນເງິນ",
                    value: "amount",
                    sortable: true
                },
                {
                    text: "ວັນທີ",
                    value: "date",
                    sortable: true
                },
                {
                    text: "ໝາຍເຫດ",
                    value: "notes",
                    sortable: false
                }
            ],
            
            items: [],
            summary: {
                revenue: 0,
                expenses: 0,
                profit: 0,
                profitMargin: 0,
                transactions: 0,
                purchaseOrders: 0
            }
        }
    },
    
    mounted() {
        this.loadFinancialReport()
    },
    
    methods: {
        async loadFinancialReport() {
            this.loading = true
            try {
                const params = {
                    startDate: this.startDate,
                    endDate: this.endDate
                }
                
                const summaryResponse = await this.$axios.get('/reports/financial-summary', { params })
                this.processSummaryData(summaryResponse.data)
                
                await this.loadDetailedData(params)
                
            } catch (error) {
                console.error('Error loading financial report:', error)
                this.$toast.error('ບໍ່ສາມາດໂຫຼດລາຍງານໄດ້')
            } finally {
                this.loading = false
            }
        },
        
        processSummaryData(data) {
            if (data.summary) {
                const revenues = data.summary.revenue?.total || 0
                const expensess = data.summary.expenses?.total || 0
                const profits = revenues - expensess
                const profitMargins = revenues > 0 ? ((profits / revenues) * 100).toFixed(2) : 0
                
                this.summary = {
                    revenue: revenues,
                    expenses: expensess,
                    profit: profits,
                    profitMargin: profitMargins,
                    transactions: data.summary.revenue?.transactions || 0,
                    purchaseOrders: data.summary.expenses?.purchaseOrders || 0
                }
            }
        },
        
        async loadDetailedData(params) {
            try {
                const detailedItems = []
                let index = 1
                
                // Add console.log to debug response
                const paymentsResponse = await this.$axios.get('/payments', { 
                    params: { ...params, status: 'COMPLETED' } 
                })
                console.log('Payments Response:', paymentsResponse.data)
                
                if (paymentsResponse.data.payments) {
                    paymentsResponse.data.payments.forEach(payment => {
                        detailedItems.push({
                            idx: index++,
                            type: 'ລາຍຮັບ',
                            description: `ການຊຳລະ ${payment.paymentNumber}`,
                            amount: parseFloat(payment.amounts?.total || payment.totalAmount || 0),
                            date: payment.payment?.date || payment.paymentDate,
                            notes: `ລູກຄ້າ: ${payment.customer?.username || 'ບໍ່ຮູ້ຈັກ'}`
                        })
                    })
                }
                
                const ordersResponse = await this.$axios.get('/restaurant-orders', { 
                    params: { ...params, status: 'COMPLETED' } 
                })
                
                if (ordersResponse.data.orders) {
                    ordersResponse.data.orders.forEach(order => {
                        detailedItems.push({
                            idx: index++,
                            type: 'ລາຍຈ່າຍ',
                            description: `ການຊື້ ${order.orderNumber}`,
                            amount: parseFloat(order.totalAmount || 0),
                            date: order.orderDate,
                            notes: `ຜູ້ສະໜອງ: ${order.supplier?.companyName || 'ບໍ່ຮູ້ຈັກ'}`
                        })
                    })
                }
                
                detailedItems.push({
                    idx: index++,
                    type: 'ກຳໄລ',
                    description: 'ກຳໄລສຸດທິ (ລາຍຮັບ - ລາຍຈ່າຍ)',
                    amount: this.summary.profit,
                    date: this.endDate,
                    notes: `ເປີເຊັນກຳໄລ: ${this.summary.profitMargin}%`
                })
                
                this.items = detailedItems.sort((a, b) => new Date(b.date) - new Date(a.date))
                
            } catch (error) {
                console.error('Error loading detailed data:', error)
            }
        },
        
        getTypeColor(type) {
            const colorMap = {
                'ລາຍຮັບ': 'green',
                'ລາຍຈ່າຍ': 'red',
                'ກຳໄລ': 'primary'
            }
            return colorMap[type] || 'grey'
        },
        
        formatCurrency(amount) {
            return new Intl.NumberFormat('lo-LA', {
                style: 'decimal',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount || 0)
        },
        
        // Real Excel Download Function
        downloadExcel() {
            this.downloadLoading = true
            try {
                // Create Excel content using HTML table method
                const htmlContent = this.generateExcelHTML()
                
                // Create blob and download
                const blob = new Blob([htmlContent], {
                    type: 'application/vnd.ms-excel;charset=utf-8'
                })
                
                // Create download link
                const link = document.createElement('a')
                const url = URL.createObjectURL(blob)
                link.setAttribute('href', url)
                
                // Generate filename with current date
                const today = new Date().toISOString().slice(0, 10)
                const filename = `ລາຍງານທາງການເງິນ_${this.startDate}_${this.endDate}_${today}.xls`
                link.setAttribute('download', filename)
                
                // Trigger download
                link.style.visibility = 'hidden'
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
                URL.revokeObjectURL(url)
                
                this.$toast.success('ດາວໂຫຼດ Excel ສຳເລັດ!')
                
            } catch (error) {
                console.error('Error downloading Excel:', error)
                this.$toast.error('ບໍ່ສາມາດດາວໂຫຼດ Excel ໄດ້')
            } finally {
                this.downloadLoading = false
            }
        },
        
        generateExcelHTML() {
            const styles = `
                <style>
                    table { border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; }
                    th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; font-weight: bold; }
                    .header { font-size: 18px; font-weight: bold; text-align: center; margin-bottom: 20px; }
                    .summary { margin-bottom: 20px; }
                    .summary-row { background-color: #e8f5e8; }
                    .revenue { color: #2e7d32; }
                    .expense { color: #c62828; }
                    .profit { color: #1976d2; }
                    .number { text-align: right; }
                </style>
            `
            
            const header = `
                <div class="header">ລາຍງານທາງການເງິນ - ກຳໄລ ລາຍຈ່າຍ ລາຍຮັບ</div>
                <div class="summary">
                    <p><strong>ໄລຍະເວລາ:</strong> ${this.startDate} ຫາ ${this.endDate}</p>
                    <p><strong>ວັນທີສ້າງລາຍງານ:</strong> ${new Date().toLocaleDateString('lo-LA')}</p>
                </div>
            `
            
            const summaryTable = `
                <h3>ສະຫຼຸບລາຍງານ</h3>
                <table>
                    <tr class="summary-row">
                        <td><strong>ລາຍຮັບທັງໝົດ</strong></td>
                        <td class="number revenue"><strong>${this.formatCurrency(this.summary.revenue)}</strong></td>
                        <td>${this.summary.transactions} ລາຍການ</td>
                    </tr>
                    <tr class="summary-row">
                        <td><strong>ລາຍຈ່າຍທັງໝົດ</strong></td>
                        <td class="number expense"><strong>${this.formatCurrency(this.summary.expenses)}</strong></td>
                        <td>${this.summary.purchaseOrders} ໃບສັ່ງຊື້</td>
                    </tr>
                    <tr class="summary-row">
                        <td><strong>ກຳໄລສຸດທິ</strong></td>
                        <td class="number profit"><strong>${this.formatCurrency(this.summary.profit)}</strong></td>
                        <td>${this.summary.profitMargin}%</td>
                    </tr>
                </table>
                <br>
            `
            
            const detailTable = `
                <h3>ລາຍລະອຽດທຸລະກຳ</h3>
                <table>
                    <thead>
                        <tr>
                            <th>ລຳດັບ</th>
                            <th>ປະເພດ</th>
                            <th>ລາຍລະອຽດ</th>
                            <th>ຈຳນວນເງິນ</th>
                            <th>ວັນທີ</th>
                            <th>ໝາຍເຫດ</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.items.map(item => `
                            <tr class="${item.type === 'ລາຍຮັບ' ? 'revenue' : item.type === 'ລາຍຈ່າຍ' ? 'expense' : 'profit'}">
                                <td>${item.idx}</td>
                                <td><strong>${item.type}</strong></td>
                                <td>${item.description}</td>
                                <td class="number"><strong>${this.formatCurrency(item.amount)}</strong></td>
                                <td>${item.date}</td>
                                <td>${item.notes}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `
            
            return `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    ${styles}
                </head>
                <body>
                    ${header}
                    ${summaryTable}
                    ${detailTable}
                </body>
                </html>
            `
        }
    }
}
</script>

<style scoped>
.v-card-title h4 {
    font-weight: 500;
}

.elevation-1 {
    box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
}

.v-card-text h2 {
    font-size: 1.8rem !important;
    font-weight: 600;
}

.v-card-text h4 {
    font-size: 1.2rem !important;
    margin-top: 8px;
}
</style>