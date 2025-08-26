<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານການຈອງ</h4>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-calendar-check</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalBookings }}</div>
                        <div class="text-subtitle-1">ການຈອງທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-check-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ confirmedBookings }}</div>
                        <div class="text-subtitle-1">ຢືນຢັນແລ້ວ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="orange lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="orange">mdi-clock</v-icon>
                        <div class="text-h4 font-weight-bold">{{ pendingBookings }}</div>
                        <div class="text-subtitle-1">ລໍຖ້າຢືນຢັນ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="purple lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="purple">mdi-currency-usd</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalDeposit | currency }}</div>
                        <div class="text-subtitle-1">ເງິນມັດຈຳລວມ</div>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <!-- Search and Export -->
        <div class="my-2">
            <v-row>
                <v-col cols="6">
                    <v-text-field
                        v-model="search"
                        append-icon="mdi-magnify"
                        label="ຄົ້ນຫາ"
                        outlined
                        dense
                        hide-details
                        clearable
                    ></v-text-field>
                </v-col>
                <v-col cols="6" class="text-right">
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

        <!-- Data Table -->
        <v-data-table
            :headers="headers"
            :items="filteredBookings"
            :search="search"
            class="elevation-1"
            :loading="loading"
            loading-text="ກຳລັງໂຫຼດຂໍ້ມູນ..."
            no-data-text="ບໍ່ມີຂໍ້ມູນ"
            :items-per-page="10"
            :sort-by="['id']"
            :sort-desc="[false]"
            :footer-props="{
                'items-per-page-text': 'ຈຳນວນແຖວຕໍ່ໜ້າ:',
                'items-per-page-options': [5, 10, 25, 50]
            }"
        >
            <!-- Booking Number Column -->
            <template #[`item.bookingNumber`]="{ item }">
                <div class="d-flex align-center">
                    <v-icon class="mr-2" color="primary">mdi-ticket-confirmation</v-icon>
                    <span class="font-weight-bold">{{ item.bookingNumber }}</span>
                </div>
            </template>

            <!-- Customer Info Column -->
            <template #[`item.customer`]="{ item }">
                <div>
                    <div class="font-weight-bold">{{ item.customer?.username || '-' }}</div>
                    <small class="text--secondary">{{ item.customer?.phone || '-' }}</small>
                </div>
            </template>

            <!-- Table Info Column -->
            <template #[`item.table`]="{ item }">
                <v-chip color="blue" text-color="white" small>
                    <v-icon small left>mdi-table-furniture</v-icon>
                    {{ item.table?.tableNumber || '-' }}
                </v-chip>
            </template>

            <!-- Date & Time Column -->
            <template #[`item.dateTime`]="{ item }">
                <div>
                    <div>{{ formatDate(item.bookingDate) }}</div>
                    <small class="text--secondary">{{ formatTime(item.bookingTime) }} - {{ formatTime(item.endTime) }}</small>
                </div>
            </template>

            <!-- Party Size Column -->
            <template #[`item.partySize`]="{ item }">
                <v-chip color="purple" text-color="white" small>
                    <v-icon small left>mdi-account-group</v-icon>
                    {{ item.partySize }} ຄົນ
                </v-chip>
            </template>

            <!-- Deposit Column -->
            <template #[`item.depositAmount`]="{ item }">
                <span class="font-weight-bold">{{ formatCurrency(item.depositAmount) }}</span>
            </template>

            <!-- Status Column -->
            <template #[`item.status`]="{ item }">
                <v-chip 
                    :color="getStatusColor(item.status)" 
                    text-color="white" 
                    small
                >
                    <v-icon small left>{{ getStatusIcon(item.status) }}</v-icon>
                    {{ getStatusText(item.status) }}
                </v-chip>
            </template>

            <!-- Employee Column -->
            <template #[`item.employee`]="{ item }">
                <div class="d-flex align-center">
                    <v-avatar size="30" color="grey lighten-2" class="mr-2">
                        <v-icon>mdi-account</v-icon>
                    </v-avatar>
                    {{ item.employee?.username || 'ບໍ່ມີຂໍ້ມູນ' }}
                </div>
            </template>

            <!-- Special Requests Column -->
            <template #[`item.specialRequests`]="{ item }">
                <div v-if="item.specialRequests" class="special-requests">
                    <v-tooltip bottom>
                        <template v-slot:activator="{ on, attrs }">
                            <v-icon 
                                color="orange" 
                                v-bind="attrs" 
                                v-on="on"
                            >
                                mdi-message-text
                            </v-icon>
                        </template>
                        <span>{{ item.specialRequests }}</span>
                    </v-tooltip>
                </div>
                <span v-else class="text--secondary">-</span>
            </template>

            <!-- Created Date Column -->
            <template #[`item.createdAt`]="{ item }">
                {{ formatDateTime(item.createdAt) }}
            </template>
        </v-data-table>
    </div>
</template>

<script>
import * as XLSX from 'xlsx'

export default {
    name: "bookingReport",
    data() {
        return {
            search: '',
            loading: false,
            exportLoading: false,
            bookings: [],
            headers: [
                {
                    text: "ລຳດັບ",
                    value: "id",
                    sortable: true,
                    width: "80px"
                },
                {
                    text: "ເລກທີຈອງ",
                    value: "bookingNumber",
                    sortable: true,
                    width: "200px"
                },
                {
                    text: "ລູກຄ້າ",
                    value: "customer",
                    sortable: false,
                    width: "150px"
                },
                {
                    text: "ໂຕະ",
                    value: "table",
                    sortable: false,
                    width: "100px"
                },
                {
                    text: "ວັນເວລາ",
                    value: "dateTime",
                    sortable: true,
                    width: "150px"
                },
                {
                    text: "ຈຳນວນຄົນ",
                    value: "partySize",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ເງິນມັດຈຳ",
                    value: "depositAmount",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: true,
                    width: "130px"
                },
                {
                    text: "ພະນັກງານ",
                    value: "employee",
                    sortable: false,
                    width: "140px"
                },
                {
                    text: "ຄຳຂໍພິເສດ",
                    value: "specialRequests",
                    sortable: false,
                    width: "120px"
                },
                {
                    text: "ວັນທີ່ສ້າງ",
                    value: "createdAt",
                    sortable: true,
                    width: "150px"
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
        totalBookings() {
            return this.bookings.length;
        },
        confirmedBookings() {
            return this.bookings.filter(booking => booking.status === 'CONFIRMED').length;
        },
        pendingBookings() {
            return this.bookings.filter(booking => booking.status === 'PENDING').length;
        },
        completedBookings() {
            return this.bookings.filter(booking => booking.status === 'COMPLETED').length;
        },
        cancelledBookings() {
            return this.bookings.filter(booking => booking.status === 'CANCELLED').length;
        },
        totalDeposit() {
            return this.bookings.reduce((total, booking) => {
                return total + parseFloat(booking.depositAmount || 0);
            }, 0);
        },
        filteredBookings() {
            if (!this.search) return this.bookings;
            
            return this.bookings.filter(booking => {
                const searchLower = this.search.toLowerCase();
                return (
                    booking.bookingNumber?.toLowerCase().includes(searchLower) ||
                    booking.customer?.username?.toLowerCase().includes(searchLower) ||
                    booking.customer?.phone?.includes(searchLower) ||
                    booking.table?.tableNumber?.toLowerCase().includes(searchLower) ||
                    booking.employee?.username?.toLowerCase().includes(searchLower)
                );
            });
        }
    },
    async mounted() {
        await this.fetchBookings();
    },
    methods: {
        async fetchBookings() {
            try {
                this.loading = true;
                const response = await fetch('http://localhost:8080/api/v1/bookings');
                const data = await response.json();
                this.bookings = data.bookings || [];
            } catch (error) {
                console.error('Error fetching bookings:', error);
                this.$toast?.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນການຈອງໄດ້');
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
        formatTime(timeString) {
            if (!timeString) return '';
            return timeString.substring(0, 5); // Extract HH:MM from HH:MM:SS
        },
        formatDateTime(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString('lo-LA', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        },
        formatCurrency(amount) {
            if (!amount) return '0 ກີບ';
            return new Intl.NumberFormat('lo-LA').format(parseFloat(amount)) + ' ກີບ';
        },
        getStatusColor(status) {
            switch (status) {
                case 'CONFIRMED':
                    return 'green';
                case 'PENDING':
                    return 'orange';
                case 'COMPLETED':
                    return 'blue';
                case 'CANCELLED':
                    return 'red';
                default:
                    return 'grey';
            }
        },
        getStatusIcon(status) {
            switch (status) {
                case 'CONFIRMED':
                    return 'mdi-check-circle';
                case 'PENDING':
                    return 'mdi-clock';
                case 'COMPLETED':
                    return 'mdi-check-all';
                case 'CANCELLED':
                    return 'mdi-cancel';
                default:
                    return 'mdi-help-circle';
            }
        },
        getStatusText(status) {
            switch (status) {
                case 'CONFIRMED':
                    return 'ຢືນຢັນແລ້ວ';
                case 'PENDING':
                    return 'ລໍຖ້າຢືນຢັນ';
                case 'COMPLETED':
                    return 'ສຳເລັດແລ້ວ';
                case 'CANCELLED':
                    return 'ຍົກເລີກແລ້ວ';
                default:
                    return status;
            }
        },
        exportToExcel() {
            try {
                this.exportLoading = true;
                
                // Prepare data for export
                const exportData = this.bookings.map((booking, index) => ({
                    'ລຳດັບ': index + 1,
                    'ເລກທີຈອງ': booking.bookingNumber,
                    'ຊື່ລູກຄ້າ': booking.customer?.username || '-',
                    'ເບີໂທລູກຄ້າ': booking.customer?.phone || '-',
                    'ອີເມວລູກຄ້າ': booking.customer?.email || '-',
                    'ເລກໂຕະ': booking.table?.tableNumber || '-',
                    'ຄວາມຈຸໂຕະ': booking.table?.capacity || '-',
                    'ວັນທີຈອງ': this.formatDate(booking.bookingDate),
                    'ເວລາເລີ່ມ': this.formatTime(booking.bookingTime),
                    'ເວລາສິ້ນສຸດ': this.formatTime(booking.endTime),
                    'ຈຳນວນຄົນ': booking.partySize,
                    'ເງິນມັດຈຳ': parseFloat(booking.depositAmount),
                    'ສະຖານະ': this.getStatusText(booking.status),
                    'ພະນັກງານ': booking.employee?.username || 'ບໍ່ມີຂໍ້ມູນ',
                    'ຄຳຂໍພິເສດ': booking.specialRequests || '-',
                    'ວັນທີ່ສ້າງ': this.formatDateTime(booking.createdAt),
                    'ວັນທີ່ອັບເດດ': this.formatDateTime(booking.updatedAt)
                }));

                // Create workbook and worksheet
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportData);

                // Set column widths
                const colWidths = [
                    { wch: 8 },  // ລຳດັບ
                    { wch: 20 }, // ເລກທີຈອງ
                    { wch: 15 }, // ຊື່ລູກຄ້າ
                    { wch: 15 }, // ເບີໂທລູກຄ້າ
                    { wch: 25 }, // ອີເມວລູກຄ້າ
                    { wch: 12 }, // ເລກໂຕະ
                    { wch: 10 }, // ຄວາມຈຸໂຕະ
                    { wch: 12 }, // ວັນທີຈອງ
                    { wch: 10 }, // ເວລາເລີ່ມ
                    { wch: 10 }, // ເວລາສິ້ນສຸດ
                    { wch: 10 }, // ຈຳນວນຄົນ
                    { wch: 12 }, // ເງິນມັດຈຳ
                    { wch: 12 }, // ສະຖານະ
                    { wch: 15 }, // ພະນັກງານ
                    { wch: 40 }, // ຄຳຂໍພິເສດ
                    { wch: 18 }, // ວັນທີ່ສ້າງ
                    { wch: 18 }  // ວັນທີ່ອັບເດດ
                ];
                ws['!cols'] = colWidths;

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, 'ລາຍງານການຈອງ');

                // Generate filename with current date
                const now = new Date();
                const filename = `ລາຍງານການຈອງ_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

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

.special-requests {
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>