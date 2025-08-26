<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານໂຕະ</h4>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-table-furniture</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalTables }}</div>
                        <div class="text-subtitle-1">ໂຕະທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-check-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ availableTables }}</div>
                        <div class="text-subtitle-1">ໂຕະວ່າງ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="orange lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="orange">mdi-clock</v-icon>
                        <div class="text-h4 font-weight-bold">{{ reservedTables }}</div>
                        <div class="text-subtitle-1">ໂຕະຈອງແລ້ວ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="purple lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="purple">mdi-account-group</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalCapacity }}</div>
                        <div class="text-subtitle-1">ຄວາມຈຸລວມ</div>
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
            :items="filteredTables"
            :search="search"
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
            <!-- Table Number Column -->
            <template #[`item.tableNumber`]="{ item }">
                <div class="d-flex align-center">
                    <v-icon class="mr-2" color="primary">mdi-table-furniture</v-icon>
                    <span class="font-weight-bold">{{ item.tableNumber }}</span>
                </div>
            </template>

            <!-- Title Column -->
            <template #[`item.title`]="{ item }">
                <span v-if="item.title">{{ item.title }}</span>
                <span v-else class="text--secondary">-</span>
            </template>

            <!-- Capacity Column -->
            <template #[`item.capacity`]="{ item }">
                <v-chip color="blue" text-color="white" small>
                    <v-icon small left>mdi-account-group</v-icon>
                    {{ item.capacity }} ຄົນ
                </v-chip>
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


        </v-data-table>
    </div>
</template>

<script>
import * as XLSX from 'xlsx'

export default {
    name: "tableReport",
    data() {
        return {
            search: '',
            loading: false,
            exportLoading: false,
            tables: [],
            headers: [
                {
                    text: "ລຳດັບ",
                    value: "id",
                    sortable: true,
                    width: "80px"
                },
                {
                    text: "ເລກໂຕະ",
                    value: "tableNumber",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ຊື່ໂຕະ",
                    value: "title",
                    sortable: true
                },
                {
                    text: "ຄວາມຈຸ",
                    value: "capacity",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: true,
                    width: "130px"
                },

            ]
        };
    },
    computed: {
        totalTables() {
            return this.tables.length;
        },
        availableTables() {
            return this.tables.filter(table => table.status === 'AVAILABLE').length;
        },
        reservedTables() {
            return this.tables.filter(table => table.status === 'RESERVED').length;
        },
        occupiedTables() {
            return this.tables.filter(table => table.status === 'OCCUPIED').length;
        },
        totalCapacity() {
            return this.tables.reduce((total, table) => total + table.capacity, 0);
        },
        filteredTables() {
            if (!this.search) return this.tables;
            
            return this.tables.filter(table => {
                const searchLower = this.search.toLowerCase();
                return (
                    table.tableNumber.toLowerCase().includes(searchLower) ||
                    (table.title && table.title.toLowerCase().includes(searchLower)) ||
                    table.capacity.toString().includes(searchLower)
                );
            });
        }
    },
    async mounted() {
        await this.fetchTables();
    },
    methods: {
        async fetchTables() {
            try {
                this.loading = true;
                const response = await fetch('http://localhost:8080/api/v1/tables');
                const data = await response.json();
                this.tables = data || [];
            } catch (error) {
                console.error('Error fetching tables:', error);
                this.$toast?.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໂຕະໄດ້');
            } finally {
                this.loading = false;
            }
        },
        getStatusColor(status) {
            switch (status) {
                case 'AVAILABLE':
                    return 'green';
                case 'RESERVED':
                    return 'orange';
                case 'OCCUPIED':
                    return 'red';
                case 'MAINTENANCE':
                    return 'grey';
                default:
                    return 'blue';
            }
        },
        getStatusIcon(status) {
            switch (status) {
                case 'AVAILABLE':
                    return 'mdi-check-circle';
                case 'RESERVED':
                    return 'mdi-clock';
                case 'OCCUPIED':
                    return 'mdi-account-group';
                case 'MAINTENANCE':
                    return 'mdi-wrench';
                default:
                    return 'mdi-help-circle';
            }
        },
        getStatusText(status) {
            switch (status) {
                case 'AVAILABLE':
                    return 'ວ່າງ';
                case 'RESERVED':
                    return 'ຈອງແລ້ວ';
                case 'OCCUPIED':
                    return 'ມີຄົນນັ່ງ';
                case 'MAINTENANCE':
                    return 'ບຳລຸງຮັກສາ';
                default:
                    return status;
            }
        },
        exportToExcel() {
            try {
                this.exportLoading = true;
                
                // Prepare data for export
                const exportData = this.tables.map((table, index) => ({
                    'ລຳດັບ': index + 1,
                    'ເລກໂຕະ': table.tableNumber,
                    'ຊື່ໂຕະ': table.title || '-',
                    'ຄວາມຈຸ': table.capacity,
                    'ສະຖານະ': this.getStatusText(table.status)
                }));

                // Create workbook and worksheet
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportData);

                // Set column widths
                const colWidths = [
                    { wch: 8 },  // ລຳດັບ
                    { wch: 12 }, // ເລກໂຕະ
                    { wch: 20 }, // ຊື່ໂຕະ
                    { wch: 10 }, // ຄວາມຈຸ
                    { wch: 12 }  // ສະຖານະ
                ];
                ws['!cols'] = colWidths;

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, 'ລາຍງານໂຕະ');

                // Generate filename with current date
                const now = new Date();
                const filename = `ລາຍງານໂຕະ_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

                // Save file
                XLSX.writeFile(wb, filename);
                
                this.$toast?.success('ສົ່ງອອກຂໍ້ມູນສຳເລັດແລ້ວ');
            } catch (error) {
                console.error('Export error:', error);
                this.$toast?.error('ບໍ່ສາມາດສົ່ງອອກຂໍ້ມູນໄດ້');
            } finally {
                this.exportLoading = false;
            }
        },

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
</style>