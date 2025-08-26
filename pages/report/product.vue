<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານສິນຄ້າ</h4>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-package-variant</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalProducts }}</div>
                        <div class="text-subtitle-1">ສິນຄ້າທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-check-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ activeProducts }}</div>
                        <div class="text-subtitle-1">ສິນຄ້າພ້ອມຂາຍ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="orange lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="orange">mdi-alert-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ outOfStockProducts }}</div>
                        <div class="text-subtitle-1">ສິນຄ້າໝົດສະຕ໊ອກ</div>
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
            :items="filteredProducts"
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
            <!-- Product Image Column -->
            <template #[`item.image`]="{ item }">
                <v-avatar size="50" class="my-2" tile>
                    <v-img 
                        :src="getImageUrl(item.image)" 
                        :alt="item.title"
                        aspect-ratio="1"
                    >
                        <template v-slot:placeholder>
                            <v-row class="fill-height ma-0" align="center" justify="center">
                                <v-icon>mdi-image</v-icon>
                            </v-row>
                        </template>
                    </v-img>
                </v-avatar>
            </template>

            <!-- Price Column -->
            <template #[`item.price`]="{ item }">
                <span class="font-weight-bold">{{ formatCurrency(item.price) }}</span>
            </template>

            <!-- Stock Column -->
            <template #[`item.stock`]="{ item }">
                <div>
                    <div>{{ item.inventory.currentStock }} {{ item.unit }}</div>
                    <small class="text--secondary">ຕ່ຳສຸດ: {{ item.inventory.minimumStock }}</small>
                </div>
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

            <!-- Product Type Column -->
            <template #[`item.productType`]="{ item }">
                <div class="d-flex align-center">
                    <v-avatar size="30" class="mr-2">
                        <v-img :src="getImageUrl(item.productType.image)">
                            <template #placeholder>
                                <v-icon small>mdi-tag</v-icon>
                            </template>
                        </v-img>
                    </v-avatar>
                    {{ item.productType.title }}
                </div>
            </template>

            <!-- Cooking Time Column -->
            <template #[`item.cookingTime`]="{ item }">
                <div v-if="item.cookingTime">
                    <v-icon small color="orange">mdi-clock</v-icon>
                    {{ item.cookingTime }} ນາທີ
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
    name: "product",
    data() {
        return {
            search: '',
            loading: false,
            exportLoading: false,
            products: [],
            headers: [
                {
                    text: "ລຳດັບ",
                    value: "id",
                    sortable: true,
                    width: "80px"
                },
                {
                    text: "ຮູບ",
                    value: "image",
                    sortable: false,
                    width: "80px"
                },
                {
                    text: "ຊື່ສິນຄ້າ",
                    value: "title",
                    sortable: true
                },
                {
                    text: "ປະເພດ",
                    value: "productType",
                    sortable: false
                },
                {
                    text: "ລາຄາ",
                    value: "price",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ສະຕ໊ອກ",
                    value: "stock",
                    sortable: false,
                    width: "120px"
                },
                {
                    text: "ເວລາປຸງ",
                    value: "cookingTime",
                    sortable: true,
                    width: "100px"
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ວັນທີ່ສ້າງ",
                    value: "createdAt",
                    sortable: true
                },
                
            ]
        };
    },
    filters: {
        currency(value) {
            if (!value) return '0 ກີບ';
            return new Intl.NumberFormat('lo-LA').format(value) + ' ກີບ';
        }
    },
    computed: {
        totalProducts() {
            return this.products.length;
        },
        activeProducts() {
            return this.products.filter(product => product.status === 'ACTIVE').length;
        },
        outOfStockProducts() {
            return this.products.filter(product => product.status === 'OUT_OF_STOCK').length;
        },
        totalValue() {
            return this.products.reduce((total, product) => {
                return total + (parseFloat(product.price) * product.inventory.currentStock);
            }, 0);
        },
        filteredProducts() {
            if (!this.search) return this.products;
            
            return this.products.filter(product => {
                const searchLower = this.search.toLowerCase();
                return (
                    product.title.toLowerCase().includes(searchLower) ||
                    product.description.toLowerCase().includes(searchLower) ||
                    product.productType.title.toLowerCase().includes(searchLower) ||
                    product.price.toString().includes(searchLower)
                );
            });
        }
    },
    async mounted() {
        await this.fetchProducts();
    },
    methods: {
        async fetchProducts() {
            try {
                this.loading = true;
                const response = await fetch('http://localhost:8080/api/v1/products');
                const data = await response.json();
                this.products = data.products || [];
            } catch (error) {
                console.error('Error fetching products:', error);
                this.$toast?.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນສິນຄ້າໄດ້');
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
        formatCurrency(price) {
            if (!price) return '0 ກີບ';
            return new Intl.NumberFormat('lo-LA').format(parseFloat(price)) + ' ກີບ';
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
                case 'OUT_OF_STOCK':
                    return 'red';
                case 'INACTIVE':
                    return 'grey';
                default:
                    return 'blue';
            }
        },
        getStatusText(status) {
            switch (status) {
                case 'ACTIVE':
                    return 'ພ້ອມຂາຍ';
                case 'OUT_OF_STOCK':
                    return 'ໝົດສະຕ໊ອກ';
                case 'INACTIVE':
                    return 'ບໍ່ໃຊ້ງານ';
                default:
                    return status;
            }
        },
       exportToExcel() {
            try {
                this.exportLoading = true;
                
                // Prepare data for export
                const exportData = this.products.map((product, index) => ({
                    'ລຳດັບ': index + 1,
                    'ຊື່ສິນຄ້າ': product.title,
                    'ປະເພດສິນຄ້າ': product.productType.title,
                    'ລາຄາ': parseFloat(product.price),
                    'ຈຳນວນສະຕ໊ອກ': product.inventory.currentStock,
                    'ຫົວໜ່ວຍ': product.unit,
                    'ສະຕ໊ອກຕ່ຳສຸດ': product.inventory.minimumStock,
                    'ເວລາປຸງອາຫານ (ນາທີ)': product.cookingTime || 0,
                    'ສະຖານະ': this.getStatusText(product.status),
                    'ລາຍລະອຽດ': product.description,
                    'ມູນຄ່າລວມ': parseFloat(product.price) * product.inventory.currentStock,
                    'ວັນທີ່ສ້າງ': this.formatDateTime(product.createdAt),
                    'ວັນທີ່ອັບເດດ': this.formatDateTime(product.updatedAt)
                }));

                // Create workbook and worksheet
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportData);

                // Set column widths
                const colWidths = [
                    { wch: 8 },  // ລຳດັບ
                    { wch: 25 }, // ຊື່ສິນຄ້າ
                    { wch: 15 }, // ປະເພດສິນຄ້າ
                    { wch: 12 }, // ລາຄາ
                    { wch: 12 }, // ຈຳນວນສະຕ໊ອກ
                    { wch: 10 }, // ຫົວໜ່ວຍ
                    { wch: 12 }, // ສະຕ໊ອກຕ່ຳສຸດ
                    { wch: 15 }, // ເວລາປຸງອາຫານ
                    { wch: 12 }, // ສະຖານະ
                    { wch: 40 }, // ລາຍລະອຽດ
                    { wch: 15 }, // ມູນຄ່າລວມ
                    { wch: 18 }, // ວັນທີ່ສ້າງ
                    { wch: 18 }  // ວັນທີ່ອັບເດດ
                ];
                ws['!cols'] = colWidths;

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, 'ລາຍງານສິນຄ້າ');

                // Generate filename with current date
                const now = new Date();
                const filename = `ລາຍງານສິນຄ້າ_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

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

.v-avatar.v-avatar--tile {
    border-radius: 8px;
}
</style>