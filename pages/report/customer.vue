<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານລູກຄ້າ</h4>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-account-group</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalCustomers }}</div>
                        <div class="text-subtitle-1">ລູກຄ້າທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-account-check</v-icon>
                        <div class="text-h4 font-weight-bold">{{ activeCustomers }}</div>
                        <div class="text-subtitle-1">ລູກຄ້າທີ່ໃຊ້ງານ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="pink lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="pink">mdi-gender-male</v-icon>
                        <div class="text-h4 font-weight-bold">{{ maleCustomers }}</div>
                        <div class="text-subtitle-1">ລູກຄ້າຜູ້ຊາຍ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="purple lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="purple">mdi-gender-female</v-icon>
                        <div class="text-h4 font-weight-bold">{{ femaleCustomers }}</div>
                        <div class="text-subtitle-1">ລູກຄ້າຜູ້ຍິງ</div>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <!-- Search and Export -->
        <div class="my-2">
            <v-row>
                <!-- <v-col cols="6">
                    <v-text-field
                        v-model="search"
                        append-icon="mdi-magnify"
                        label="ຄົ້ນຫາ"
                        outlined
                        dense
                        hide-details
                        clearable
                    ></v-text-field>
                </v-col> -->
                <v-col cols="12" class="text-right">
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
        <!-- :search="search" -->
        <v-data-table
            :headers="headers"
            :items="filteredCustomers"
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
                    <v-img :src="item.avatar" :alt="item.username"></v-img>
                </v-avatar>
            </template>

            <!-- Gender Column -->
            <template #[`item.gender`]="{ item }">
                <v-chip 
                    :color="item.gender === 'MALE' ? 'blue' : 'pink'" 
                    text-color="white" 
                    small
                >
                    {{ item.gender === 'MALE' ? 'ຜູ້ຊາຍ' : 'ຜູ້ຍິງ' }}
                </v-chip>
            </template>

            <!-- Status Column -->
            <template #[`item.status`]="{ item }">
                <v-chip 
                    :color="item.status === 'ACTIVE' ? 'green' : 'red'" 
                    text-color="white" 
                    small
                >
                    {{ item.status === 'ACTIVE' ? 'ໃຊ້ງານ' : 'ບໍ່ໃຊ້ງານ' }}
                </v-chip>
            </template>

            <!-- Date Column -->
            <template #[`item.dateOfBirth`]="{ item }">
                {{ formatDate(item.dateOfBirth) }}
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
    name: "customer",
    data() {
        return {
            search: '',
            loading: false,
            exportLoading: false,
            customers: [],
            headers: [
                {
                    text: "ລຳດັບ",
                    value: "id",
                    sortable: true,
                    width: "80px"
                },
                {
                    text: "ຮູບ",
                    value: "avatar",
                    sortable: false,
                    width: "80px"
                },
                {
                    text: "ຊື່ລູກຄ້າ",
                    value: "username",
                    sortable: true
                },
                {
                    text: "ເບີໂທ",
                    value: "phone",
                    sortable: true
                },
                {
                    text: "ອີເມວ",
                    value: "email",
                    sortable: true
                },
                {
                    text: "ທີ່ຢູ່",
                    value: "address",
                    sortable: false
                },
                {
                    text: "ເພດ",
                    value: "gender",
                    sortable: true,
                    width: "100px"
                },
                {
                    text: "ວັນເກີດ",
                    value: "dateOfBirth",
                    sortable: true
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: true,
                    width: "100px"
                },
                {
                    text: "ວັນທີ່ສ້າງ",
                    value: "createdAt",
                    sortable: true
                }
            ]
        };
    },
    computed: {
        totalCustomers() {
            return this.customers.length;
        },
        activeCustomers() {
            return this.customers.filter(customer => customer.status === 'ACTIVE').length;
        },
        maleCustomers() {
            return this.customers.filter(customer => customer.gender === 'MALE').length;
        },
        femaleCustomers() {
            return this.customers.filter(customer => customer.gender === 'FEMALE').length;
        },
        filteredCustomers() {
            // if (!this.search) return this.customers;
            
            return this.customers.filter(customer => {
                const searchLower = this.search.toLowerCase();
                return (
                    customer.username.toLowerCase().includes(searchLower) ||
                    customer.phone.includes(searchLower) ||
                    customer.email.toLowerCase().includes(searchLower) ||
                    customer.address.toLowerCase().includes(searchLower)
                );
            });
        }
    },
    async mounted() {
        await this.fetchCustomers();
    },
    methods: {
        async fetchCustomers() {
            try {
                this.loading = true;
                const response = await fetch('http://localhost:8080/api/v1/customers');
                const data = await response.json();
                this.customers = data.customers || [];
            } catch (error) {
                console.error('Error fetching customers:', error);
                this.$toast.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນລູກຄ້າໄດ້');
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
         exportToExcel() {
            try {
                this.exportLoading = true;
                
                // Prepare data for export
                const exportData = this.customers.map((customer, index) => ({
                    'ລຳດັບ': index + 1,
                    'ຊື່ລູກຄ້າ': customer.username,
                    'ເບີໂທ': customer.phone,
                    'ອີເມວ': customer.email,
                    'ທີ່ຢູ່': customer.address,
                    'ເພດ': customer.gender === 'MALE' ? 'ຜູ້ຊາຍ' : 'ຂູ້ຍິງ',
                    'ວັນເກີດ': this.formatDate(customer.dateOfBirth),
                    'ສະຖານະ': customer.status === 'ACTIVE' ? 'ໃຊ້ງານ' : 'ບໍ່ໃຊ້ງານ',
                    'ວັນທີ່ສ້າງ': this.formatDateTime(customer.createdAt)
                }));

                // Create workbook and worksheet
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportData);

                // Set column widths
                const colWidths = [
                    { wch: 8 },  // ລຳດັບ
                    { wch: 20 }, // ຊື່ລູກຄ້າ
                    { wch: 15 }, // ເບີໂທ
                    { wch: 25 }, // ອີເມວ
                    { wch: 30 }, // ທີ່ຢູ່
                    { wch: 10 }, // ເພດ
                    { wch: 12 }, // ວັນເກີດ
                    { wch: 10 }, // ສະຖານະ
                    { wch: 18 }  // ວັນທີ່ສ້າງ
                ];
                ws['!cols'] = colWidths;

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, 'ລາຍງານລູກຄ້າ');

                // Generate filename with current date
                const now = new Date();
                const filename = `ລາຍງານລູກຄ້າ_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

                // Save file
                XLSX.writeFile(wb, filename);
                
                this.$toast.success('ສົ່ງອອກຂໍ້ມູນສຳເລັດແລ້ວ');
            } catch (error) {
                console.error('Export error:', error);
                this.$toast.error('ບໍ່ສາມາດສົ່ງອອກຂໍ້ມູນໄດ້');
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