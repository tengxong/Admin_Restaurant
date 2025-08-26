<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານການສັ່ງຊື້</h4>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-cart</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalOrders }}</div>
                        <div class="text-subtitle-1">ຄຳສັ່ງທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-check-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ completedOrders }}</div>
                        <div class="text-subtitle-1">ສຳເລັດແລ້ວ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="orange lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="orange">mdi-clock</v-icon>
                        <div class="text-h4 font-weight-bold">{{ pendingOrders }}</div>
                        <div class="text-subtitle-1">ລໍຖ້າ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="purple lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="purple">mdi-currency-usd</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalValue | currency }}</div>
                        <div class="text-subtitle-1">ມູນຄ່າລວມ</div>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <!-- Filters and Actions -->
        <div class="my-2">
            <v-row>
                <v-col cols="12" sm="6" md="3">
                    <v-dialog v-model="dialog" width="350">
                        <template v-slot:activator="{ on, attrs }">
                            <v-text-field
                                v-bind="attrs"
                                v-on="on"
                                :value="formatDate(startDate)"
                                label="ວັນທີ່ເລີ່ມຕົ້ນ"
                                outlined
                                dense
                                hide-details
                                prepend-inner-icon="mdi-calendar"
                            ></v-text-field>
                        </template>
                        <v-card>
                            <v-card-title class="headline">
                                <h4>ເລືອກວັນທີ່ເລີ່ມຕົ້ນ</h4>
                            </v-card-title>
                            <v-card-text>
                                <v-date-picker v-model="startDate"></v-date-picker>
                            </v-card-text>
                            <v-card-actions>
                                <v-spacer></v-spacer>
                                <v-btn color="primary" text @click="dialog = false">ປິດ</v-btn>
                            </v-card-actions>
                        </v-card>
                    </v-dialog>
                </v-col>
                <v-col cols="12" sm="6" md="3">
                    <v-dialog v-model="endDialog" width="350">
                        <template v-slot:activator="{ on, attrs }">
                            <v-text-field
                                v-bind="attrs"
                                v-on="on"
                                :value="formatDate(endDate)"
                                label="ວັນທີ່ສິ້ນສຸດ"
                                outlined
                                dense
                                hide-details
                                prepend-inner-icon="mdi-calendar"
                            ></v-text-field>
                        </template>
                        <v-card>
                            <v-card-title class="headline">
                                <h4>ເລືອກວັນທີ່ສິ້ນສຸດ</h4>
                            </v-card-title>
                            <v-card-text>
                                <v-date-picker v-model="endDate"></v-date-picker>
                            </v-card-text>
                            <v-card-actions>
                                <v-spacer></v-spacer>
                                <v-btn color="primary" text @click="endDialog = false">ປິດ</v-btn>
                            </v-card-actions>
                        </v-card>
                    </v-dialog>
                </v-col>
                <v-col cols="12" sm="6" md="3">
                    <v-select
                        v-model="selectedStatus"
                        :items="statusOptions"
                        label="ສະຖານະ"
                        outlined
                        dense
                        hide-details
                        clearable
                    ></v-select>
                </v-col>
                <v-col cols="12" sm="6" md="3" class="text-right">
                    <v-btn 
                        color="green" 
                        dark 
                        elevation="0" 
                        @click="exportToExcel"
                        :loading="exportLoading"
                    >
                        <v-icon left>mdi-download</v-icon>
                        Export Excel
                    </v-btn>
                </v-col>
            </v-row>
        </div>

        <!-- Orders Data Table -->
        <v-data-table
            :headers="headers"
            :items="filteredOrders"
            class="elevation-1"
            :loading="loading"
            loading-text="ກຳລັງໂຫຼດຂໍ້ມູນ..."
            no-data-text="ບໍ່ມີຂໍ້ມູນ"
            :items-per-page="10"
            :footer-props="{
                'items-per-page-text': 'ຈຳນວນແຖວຕໍ່ໜ້າ:',
                'items-per-page-options': [5, 10, 25, 50]
            }"
        >
            <!-- Order Number Column -->
            <template #[`item.orderNumber`]="{ item }">
                <span class="font-weight-bold text-primary">{{ item.orderNumber }}</span>
            </template>

            <!-- Supplier Column -->
            <template #[`item.supplier`]="{ item }">
                <div class="d-flex align-center">
                    <v-icon small color="blue" class="mr-2">mdi-domain</v-icon>
                    {{ item.supplier.companyName }}
                </div>
            </template>

            <!-- Employee Column -->
            <template #[`item.employee`]="{ item }">
                <div class="d-flex align-center">
                    <v-icon small color="green" class="mr-2">mdi-account</v-icon>
                    {{ item.employee.username }}
                </div>
            </template>

            <!-- Total Amount Column -->
            <template #[`item.totalAmount`]="{ item }">
                <span class="font-weight-bold">{{ formatCurrency(item.totalAmount) }}</span>
            </template>

            <!-- Status Column -->
            <template #[`item.status`]="{ item }">
                <v-chip 
                    :color="getStatusColor(item.status)" 
                    text-color="white" 
                    small
                >
                    {{ getStatusText(item.status) }}
                </v-chip>
            </template>

            <!-- Order Date Column -->
            <template #[`item.orderDate`]="{ item }">
                {{ formatDate(item.orderDate) }}
            </template>

            <!-- Expected Delivery Date Column -->
            <template #[`item.expectedDeliveryDate`]="{ item }">
                {{ formatDate(item.expectedDeliveryDate) }}
            </template>

            <!-- Received Date Column -->
            <template #[`item.receivedDate`]="{ item }">
                <span v-if="item.receivedDate">{{ formatDate(item.receivedDate) }}</span>
                <span v-else class="text--secondary">-</span>
            </template>

            <!-- Items Count Column -->
            <template #[`item.itemsCount`]="{ item }">
                <v-chip small color="blue lighten-2">
                    {{ item.restaurantOrderItems.length }} ລາຍການ
                </v-chip>
            </template>

            <!-- Actions Column -->
            <template #[`item.actions`]="{ item }">
                <v-tooltip bottom>
                    <template v-slot:activator="{ on, attrs }">
                        <v-btn
                            v-bind="attrs"
                            v-on="on"
                            icon
                            small
                            color="blue"
                            @click="viewOrderDetails(item)"
                        >
                            <v-icon small>mdi-eye</v-icon>
                        </v-btn>
                    </template>
                    <span>ເບິ່ງລາຍລະອຽດ</span>
                </v-tooltip>
            </template>
        </v-data-table>

        <!-- Order Details Dialog -->
        <v-dialog v-model="detailsDialog" max-width="800">
            <v-card v-if="selectedOrder">
                <v-card-title>
                    <span class="headline">ລາຍລະອຽດຄຳສັ່ງ: {{ selectedOrder.orderNumber }}</span>
                    <v-spacer></v-spacer>
                    <v-btn icon @click="detailsDialog = false">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>
                <v-card-text>
                    <v-row>
                        <v-col cols="6">
                            <strong>ບໍລິສັດສະໜອງ:</strong> {{ selectedOrder.supplier.companyName }}
                        </v-col>
                        <v-col cols="6">
                            <strong>ພະນັກງານ:</strong> {{ selectedOrder.employee.username }}
                        </v-col>
                        <v-col cols="6">
                            <strong>ວັນທີ່ສັ່ງ:</strong> {{ formatDate(selectedOrder.orderDate) }}
                        </v-col>
                        <v-col cols="6">
                            <strong>ກຳນົດສົ່ງ:</strong> {{ formatDate(selectedOrder.expectedDeliveryDate) }}
                        </v-col>
                    </v-row>
                    
                    <v-divider class="my-4"></v-divider>
                    
                    <h4>ລາຍການສິນຄ້າ</h4>
                    <v-data-table
                        :headers="itemHeaders"
                        :items="selectedOrder.restaurantOrderItems"
                        hide-default-footer
                        class="elevation-1 mt-2"
                    >
                        <template #[`item.unitPrice`]="{ item }">
                            {{ formatCurrency(item.unitPrice) }}
                        </template>
                        <template #[`item.totalPrice`]="{ item }">
                            <strong>{{ formatCurrency(item.totalPrice) }}</strong>
                        </template>
                        <template #[`item.expiryDate`]="{ item }">
                            {{ formatDate(item.expiryDate) }}
                        </template>
                    </v-data-table>
                    
                    <v-row class="mt-4">
                        <v-col cols="12" class="text-right">
                            <h3>ລວມທັງໝົດ: {{ formatCurrency(selectedOrder.totalAmount) }}</h3>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-dialog>

    </div>
</template>

<script>
import * as XLSX from 'xlsx'

export default {
    name: "ReportOrder",
    data() {
        return {
            dialog: false,
            endDialog: false,
            detailsDialog: false,
            loading: false,
            exportLoading: false,
            startDate: new Date().toISOString().substr(0, 8) + '01',
            endDate: new Date().toISOString().substr(0, 10),
            selectedStatus: null,
            orders: [],
            selectedOrder: null,
            statusOptions: [
                { text: 'ທັງໝົດ', value: null },
                { text: 'ລໍຖ້າ', value: 'PENDING' },
                { text: 'ຢືນຢັນແລ້ວ', value: 'CONFIRMED' },
                { text: 'ສຳເລັດແລ້ວ', value: 'COMPLETED' },
                { text: 'ຍົກເລີກ', value: 'CANCELLED' }
            ],
            headers: [
                {
                    text: "ເລກທີ່ຄຳສັ່ງ",
                    value: "orderNumber",
                    sortable: true,
                    width: "180px"
                },
                {
                    text: "ບໍລິສັດສະໜອງ",
                    value: "supplier",
                    sortable: false
                },
                {
                    text: "ພະນັກງານ",
                    value: "employee",
                    sortable: false
                },
                {
                    text: "ວັນທີ່ສັ່ງ",
                    value: "orderDate",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ກຳນົດສົ່ງ",
                    value: "expectedDeliveryDate",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ວັນທີ່ຮັບ",
                    value: "receivedDate",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ຈຳນວນລາຍການ",
                    value: "itemsCount",
                    sortable: false,
                    width: "140px"
                },
                {
                    text: "ຍອດລວມ",
                    value: "totalAmount",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ການດຳເນີນງານ",
                    value: "actions",
                    sortable: false,
                    width: "100px"
                }
            ],
            itemHeaders: [
                {
                    text: "ID ສິນຄ້າ",
                    value: "productId"
                },
                {
                    text: "ຈຳນວນສັ່ງ",
                    value: "quantityOrdered"
                },
                {
                    text: "ຈຳນວນຮັບ",
                    value: "quantityReceived"
                },
                {
                    text: "ລາຄາຕໍ່ຫົວໜ່ວຍ",
                    value: "unitPrice"
                },
                {
                    text: "ລາຄາລວມ",
                    value: "totalPrice"
                },
                {
                    text: "ວັນໝົດອາຍຸ",
                    value: "expiryDate"
                }
            ]
        };
    },
    filters: {
        currency(value) {
            if (!value) return '0 ກີບ';
            return new Intl.NumberFormat('lo-LA').format(parseFloat(value)) + ' ກີບ';
        }
    },
    computed: {
        totalOrders() {
            return this.orders.length;
        },
        completedOrders() {
            return this.orders.filter(order => order.status === 'COMPLETED').length;
        },
        pendingOrders() {
            return this.orders.filter(order => order.status === 'PENDING').length;
        },
        totalValue() {
            return this.orders.reduce((total, order) => {
                return total + parseFloat(order.totalAmount);
            }, 0);
        },
        filteredOrders() {
            let filtered = this.orders;

            // Filter by status
            if (this.selectedStatus) {
                filtered = filtered.filter(order => order.status === this.selectedStatus);
            }

            // Filter by date range
            if (this.startDate && this.endDate) {
                filtered = filtered.filter(order => {
                    const orderDate = new Date(order.orderDate);
                    const start = new Date(this.startDate);
                    const end = new Date(this.endDate);
                    return orderDate >= start && orderDate <= end;
                });
            }

            return filtered;
        }
    },
    async mounted() {
        await this.fetchOrders();
    },
    methods: {
        async fetchOrders() {
            try {
                this.loading = true;
                const response = await fetch('http://localhost:8080/api/v1/restaurant-orders');
                const data = await response.json();
                this.orders = data.orders || [];
            } catch (error) {
                console.error('Error fetching orders:', error);
                this.$toast?.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນຄຳສັ່ງໄດ້');
            } finally {
                this.loading = false;
            }
        },
        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString('lo-LA', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            });
        },
        formatCurrency(price) {
            if (!price) return '0 ກີບ';
            return new Intl.NumberFormat('lo-LA').format(parseFloat(price)) + ' ກີບ';
        },
        getStatusColor(status) {
            switch (status) {
                case 'COMPLETED':
                    return 'green';
                case 'CONFIRMED':
                    return 'blue';
                case 'PENDING':
                    return 'orange';
                case 'CANCELLED':
                    return 'red';
                default:
                    return 'grey';
            }
        },
        getStatusText(status) {
            switch (status) {
                case 'COMPLETED':
                    return 'ສຳເລັດແລ້ວ';
                case 'CONFIRMED':
                    return 'ຢືນຢັນແລ້ວ';
                case 'PENDING':
                    return 'ລໍຖ້າ';
                case 'CANCELLED':
                    return 'ຍົກເລີກ';
                default:
                    return status;
            }
        },
        viewOrderDetails(order) {
            this.selectedOrder = order;
            this.detailsDialog = true;
        },
        exportToExcel() {
            try {
                this.exportLoading = true;
                
                // Prepare main orders data for export
                const exportData = this.filteredOrders.map((order, index) => ({
                    'ລຳດັບ': index + 1,
                    'ເລກທີ່ຄຳສັ່ງ': order.orderNumber,
                    'ບໍລິສັດສະໜອງ': order.supplier.companyName,
                    'ພະນັກງານສັ່ງ': order.employee.username,
                    'ວັນທີ່ສັ່ງ': this.formatDate(order.orderDate),
                    'ກຳນົດສົ່ງ': this.formatDate(order.expectedDeliveryDate),
                    'ວັນທີ່ຮັບ': order.receivedDate ? this.formatDate(order.receivedDate) : 'ຍັງບໍ່ຮັບ',
                    'ຈຳນວນລາຍການ': order.restaurantOrderItems.length,
                    'ຍອດລວມ': parseFloat(order.totalAmount),
                    'ສະຖານະ': this.getStatusText(order.status),
                    'ໝາຍເຫດ': order.notes || '',
                    'ວັນທີ່ສ້າງ': this.formatDate(order.createdAt),
                    'ວັນທີ່ອັບເດດ': this.formatDate(order.updatedAt)
                }));

                // Prepare detailed items data
                const itemsData = [];
                this.filteredOrders.forEach(order => {
                    order.restaurantOrderItems.forEach(item => {
                        itemsData.push({
                            'ເລກທີ່ຄຳສັ່ງ': order.orderNumber,
                            'ID ສິນຄ້າ': item.productId,
                            'ຈຳນວນສັ່ງ': item.quantityOrdered,
                            'ຈຳນວນຮັບ': item.quantityReceived,
                            'ລາຄາຕໍ່ຫົວໜ່ວຍ': parseFloat(item.unitPrice),
                            'ລາຄາລວມ': parseFloat(item.totalPrice),
                            'ວັນໝົດອາຍຸ': this.formatDate(item.expiryDate)
                        });
                    });
                });

                // Create workbook with multiple sheets
                const wb = XLSX.utils.book_new();
                
                // Orders summary sheet
                const ws1 = XLSX.utils.json_to_sheet(exportData);
                XLSX.utils.book_append_sheet(wb, ws1, 'ສະຫຼຸບຄຳສັ່ງ');
                
                // Items detail sheet
                const ws2 = XLSX.utils.json_to_sheet(itemsData);
                XLSX.utils.book_append_sheet(wb, ws2, 'ລາຍລະອຽດສິນຄ້າ');

                // Generate filename with current date
                const now = new Date();
                const filename = `ລາຍງານການສັ່ງຊື້_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

                // Save file
                XLSX.writeFile(wb, filename);
                
                this.$toast?.success('ສົ່ງອອກຂໍ້ມູນສຳເລັດແລ້ວ');
            } catch (error) {
                console.error('Export error:', error);
                this.$toast?.error('ບໍ່ສາມາດສົ່ງອອກຂໍ້ມູນໄດ້');
            } finally {
                this.exportLoading = false;
            }
        }
    }
}
</script>

<style scoped>
.v-data-table {
    background-color: white;
}

.v-card-text {
    padding: 16px !important;
}

.text-h4 {
    margin: 8px 0;
}

.text-primary {
    color: #1976d2 !important;
}
</style>