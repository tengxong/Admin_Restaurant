<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານຜູ້ສະໜອງ</h4>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-truck-delivery</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalSuppliers }}</div>
                        <div class="text-subtitle-1">ຜູ້ສະໜອງທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-check-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ activeSuppliers }}</div>
                        <div class="text-subtitle-1">ຜູ້ສະໜອງທີ່ໃຊ້ງານ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="orange lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="orange">mdi-pause-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ inactiveSuppliers }}</div>
                        <div class="text-subtitle-1">ຜູ້ສະໜອງບໍ່ໃຊ້ງານ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="purple lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="purple">mdi-handshake</v-icon>
                        <div class="text-h4 font-weight-bold">{{ net30Suppliers }}</div>
                        <div class="text-subtitle-1">ເງື່อນໄຂ NET 30</div>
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
            :items="filteredSuppliers"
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
            <!-- Avatar Column -->
            <template #[`item.avatar`]="{ item }">
                <v-avatar size="40" class="my-2">
                    <v-img 
                        :src="getImageUrl(item.avatar)" 
                        :alt="item.companyName"
                    >
                        <template v-slot:placeholder>
                            <v-row class="fill-height ma-0" align="center" justify="center">
                                <v-icon>mdi-domain</v-icon>
                            </v-row>
                        </template>
                    </v-img>
                </v-avatar>
            </template>

            <!-- Company Info Column -->
            <template #[`item.companyName`]="{ item }">
                <div class="font-weight-bold">{{ item.companyName }}</div>
            </template>

            <!-- Username Column -->
            <template #[`item.username`]="{ item }">
                <span>{{ item.username }}</span>
            </template>

            <!-- Contact Person Column -->
            <template #[`item.contactPerson`]="{ item }">
                <div>
                    <div>{{ item.contactPerson }}</div>
                    <small class="text--secondary">{{ item.contactPhone }}</small>
                </div>
            </template>

            <!-- Phone Column -->
            <template #[`item.phone`]="{ item }">
                <div class="d-flex align-center">
                    <v-icon small color="blue" class="mr-1">mdi-phone</v-icon>
                    {{ item.phone }}
                </div>
            </template>

            <!-- Email Column -->
            <template #[`item.email`]="{ item }">
                <div class="d-flex align-center">
                    <v-icon small color="green" class="mr-1">mdi-email</v-icon>
                    {{ item.email }}
                </div>
            </template>

            <!-- Payment Terms Column -->
            <template #[`item.paymentTerms`]="{ item }">
                <v-chip 
                    :color="getPaymentTermsColor(item.paymentTerms)" 
                    text-color="white" 
                    small
                >
                    <v-icon small left>mdi-credit-card</v-icon>
                    {{ getPaymentTermsText(item.paymentTerms) }}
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
    name: "ReportSupplier",
    data() {
        return {
            search: '',
            loading: false,
            exportLoading: false,
            suppliers: [],
            headers: [
                {
                    text: "ລຳດັບ",
                    value: "id",
                    sortable: true,
                    width: "80px"
                },
                {
                    text: "ໂລໂກ້",
                    value: "avatar",
                    sortable: false,
                    width: "80px"
                },
                {
                    text: "ຊື່ບໍລິສັດ",
                    value: "companyName",
                    sortable: true
                },
                {
                    text: "ຊື່ຜູ້ໃຊ້",
                    value: "username",
                    sortable: true
                },
                {
                    text: "ຜູ້ຕິດຕໍ່",
                    value: "contactPerson",
                    sortable: false
                },
                {
                    text: "ເບີໂທ",
                    value: "phone",
                    sortable: false
                },
                {
                    text: "ອີເມວ",
                    value: "email",
                    sortable: false
                },
                {
                    text: "ເງື່ອນໄຂການຈ່າຍ",
                    value: "paymentTerms",
                    sortable: true,
                    width: "150px"
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: true,
                    width: "120px"
                }
            ]
        };
    },
    computed: {
        totalSuppliers() {
            return this.suppliers.length;
        },
        activeSuppliers() {
            return this.suppliers.filter(supplier => supplier.status === 'ACTIVE').length;
        },
        inactiveSuppliers() {
            return this.suppliers.filter(supplier => supplier.status === 'INACTIVE').length;
        },
        net7Suppliers() {
            return this.suppliers.filter(supplier => supplier.paymentTerms === 'NET_7').length;
        },
        filteredSuppliers() {
            if (!this.search) return this.suppliers;
            
            return this.suppliers.filter(supplier => {
                const searchLower = this.search.toLowerCase();
                return (
                    supplier.companyName.toLowerCase().includes(searchLower) ||
                    supplier.username.toLowerCase().includes(searchLower) ||
                    supplier.email.toLowerCase().includes(searchLower) ||
                    supplier.phone.includes(searchLower) ||
                    supplier.contactPerson.toLowerCase().includes(searchLower) ||
                    supplier.address.toLowerCase().includes(searchLower)
                );
            });
        }
    },
    async mounted() {
        await this.fetchSuppliers();
    },
    methods: {
        async fetchSuppliers() {
            try {
                this.loading = true;
                const response = await fetch('http://localhost:8080/api/v1/suppliers');
                const data = await response.json();
                this.suppliers = data.suppliers || [];
            } catch (error) {
                console.error('Error fetching suppliers:', error);
                this.$toast?.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນຜູ້ສະໜອງໄດ້');
            } finally {
                this.loading = false;
            }
        },
        getImageUrl(imagePath) {
            if (!imagePath) return '';
            // Convert backslashes to forward slashes and add base URL
            const cleanPath = imagePath.replace(/\\/g, '/');
            return `http://localhost:8080/${cleanPath}`;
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
        getStatusColor(status) {
            switch (status) {
                case 'ACTIVE':
                    return 'green';
                case 'INACTIVE':
                    return 'red';
                case 'SUSPENDED':
                    return 'orange';
                default:
                    return 'grey';
            }
        },
        getStatusIcon(status) {
            switch (status) {
                case 'ACTIVE':
                    return 'mdi-check-circle';
                case 'INACTIVE':
                    return 'mdi-close-circle';
                case 'SUSPENDED':
                    return 'mdi-pause-circle';
                default:
                    return 'mdi-help-circle';
            }
        },
        getStatusText(status) {
            switch (status) {
                case 'ACTIVE':
                    return 'ໃຊ້ງານ';
                case 'INACTIVE':
                    return 'ບໍ່ໃຊ້ງານ';
                case 'SUSPENDED':
                    return 'ຢຸດຊົ່ວຄາວ';
                default:
                    return status;
            }
        },
        getPaymentTermsColor(terms) {
            switch (terms) {
                case 'NET_7':
                    return 'purple';
                case 'NET_15':
                    return 'green';
                case 'NET_30':
                    return 'blue';
                case 'NET_60':
                    return 'orange';
                case 'COD':
                    return 'red';
                default:
                    return 'grey';
            }
        },
        getPaymentTermsText(terms) {
            switch (terms) {
                case 'NET_7':
                    return 'NET 7 ວັນ';
                case 'NET_15':
                    return 'NET 15 ວັນ';
                case 'NET_30':
                    return 'NET 30 ວັນ';
                case 'NET_60':
                    return 'NET 60 ວັນ';
                case 'COD':
                    return 'ຈ່າຍທັນທີ';
                case 'PREPAID':
                    return 'ຈ່າຍລ່ວງໜ້າ';
                default:
                    return terms;
            }
        },
        exportToExcel() {
            try {
                this.exportLoading = true;
                
                // Prepare data for export
                const exportData = this.suppliers.map((supplier, index) => ({
                    'ລຳດັບ': index + 1,
                    'ຊື່ບໍລິສັດ': supplier.companyName,
                    'ຊື່ຜູ້ໃຊ້': supplier.username,
                    'ຜູ້ຕິດຕໍ່': supplier.contactPerson,
                    'ເບີໂທຜູ້ຕິດຕໍ່': supplier.contactPhone,
                    'ເບີໂທບໍລິສັດ': supplier.phone,
                    'ອີເມວ': supplier.email,
                    'ທີ່ຢູ່': supplier.address,
                    'ເງື່ອນໄຂການຈ່າຍ': this.getPaymentTermsText(supplier.paymentTerms),
                    'ສະຖານະ': this.getStatusText(supplier.status)
                }));

                // Create workbook and worksheet
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportData);

                // Set column widths
                const colWidths = [
                    { wch: 8 },  // ລຳດັບ
                    { wch: 25 }, // ຊື່ບໍລິສັດ
                    { wch: 20 }, // ຊື່ຜູ້ໃຊ້
                    { wch: 20 }, // ຜູ້ຕິດຕໍ່
                    { wch: 15 }, // ເບີໂທຜູ້ຕິດຕໍ່
                    { wch: 15 }, // ເບີໂທບໍລິສັດ
                    { wch: 30 }, // ອີເມວ
                    { wch: 50 }, // ທີ່ຢູ່
                    { wch: 15 }, // ເງື່ອນໄຂການຈ່າຍ
                    { wch: 12 }  // ສະຖານະ
                ];
                ws['!cols'] = colWidths;

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, 'ລາຍງານຜູ້ສະໜອງ');

                // Generate filename with current date
                const now = new Date();
                const filename = `ລາຍງານຜູ້ສະໜອງ_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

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

.address-cell {
    max-width: 200px;
}

.text-truncate {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
</style>