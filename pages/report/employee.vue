<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານພະນັກງານ</h4>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="2">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-account-group</v-icon>
                        <div class="text-h4 font-weight-bold">{{ totalEmployees }}</div>
                        <div class="text-subtitle-1">ພະນັກງານທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="2">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-check-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ activeEmployees }}</div>
                        <div class="text-subtitle-1">ພະນັກງານທີ່ເຮັດວຽກ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="2">
                <v-card class="text-center" color="orange lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="orange">mdi-pause-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ inactiveEmployees }}</div>
                        <div class="text-subtitle-1">ພະນັກງານບໍ່ເຮັດວຽກ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-3">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-gender-male</v-icon>
                        <div class="text-h4 font-weight-bold">{{ maleEmployees }}</div>
                        <div class="text-subtitle-1">ພະນັກງານຜູ້ຊາຍ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="pink lighten-3">
                    <v-card-text>
                        <v-icon size="40" color="pink">mdi-gender-female</v-icon>
                        <div class="text-h4 font-weight-bold">{{ femaleEmployees }}</div>
                        <div class="text-subtitle-1">ພະນັກງານຜູ້ຍິງ</div>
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
            :items="filteredEmployees"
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
            <!-- Employee Info Column -->
            <template #[`item.employeeInfo`]="{ item }">
                <div class="d-flex align-center">
                    <v-avatar size="40" color="grey lighten-2" class="mr-3">
                        <v-icon>mdi-account</v-icon>
                    </v-avatar>
                    <div>
                        <div class="font-weight-bold">{{ item.username }}</div>
                        <small class="text--secondary">ID: {{ item.id }}</small>
                    </div>
                </div>
            </template>

            <!-- Contact Info Column -->
            <template #[`item.contactInfo`]="{ item }">
                <div>
                    <div>
                        <v-icon small color="blue" class="mr-1">mdi-phone</v-icon>
                        {{ item.phone }}
                    </div>
                    <div>
                        <v-icon small color="green" class="mr-1">mdi-email</v-icon>
                        {{ item.email }}
                    </div>
                </div>
            </template>

            <!-- Role & Position Column -->
            <!-- <template #[`item.rolePosition`]="{ item }">
                <div>
                    <v-chip color="blue" text-color="white" small class="mb-1">
                        {{ getRoleText(item.role) }}
                    </v-chip>
                    <div class="text-caption">{{ item.position }}</div>
                </div>
            </template> -->

            <!-- Gender Column -->
            <template #[`item.gender`]="{ item }">
                <v-chip 
                    :color="item.gender === 'MALE' ? 'blue' : 'pink'" 
                    text-color="white" 
                    small
                >
                    <v-icon small left>{{ item.gender === 'MALE' ? 'mdi-gender-male' : 'mdi-gender-female' }}</v-icon>
                    {{ item.gender === 'MALE' ? 'ຜູ້ຊາຍ' : 'ຜູ້ຍິງ' }}
                </v-chip>
            </template>

            <!-- Date of Birth Column -->
            <template #[`item.dateOfBirth`]="{ item }">
                <div>
                    <div>{{ formatDate(item.dateOfBirth) }}</div>
                    <small class="text--secondary">ອາຍຸ: {{ calculateAge(item.dateOfBirth) }} ປີ</small>
                </div>
            </template>

            <!-- Employment Date Column -->
            <template #[`item.employmentDate`]="{ item }">
                <div>
                    <div>{{ formatDate(item.employmentDate) }}</div>
                    <small class="text--secondary">{{ calculateWorkingYears(item.employmentDate) }}</small>
                </div>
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

            <!-- Address Column -->
            <template #[`item.address`]="{ item }">
                <div class="address-cell">
                    <v-tooltip bottom>
                        <template v-slot:activator="{ on, attrs }">
                            <div 
                                class="text-truncate" 
                                style="max-width: 150px;"
                                v-bind="attrs" 
                                v-on="on"
                            >
                                <v-icon small>mdi-map-marker</v-icon>
                                {{ item.address }}
                            </div>
                        </template>
                        <span>{{ item.address }}</span>
                    </v-tooltip>
                </div>
            </template>
        </v-data-table>
    </div>
</template>

<script>
import * as XLSX from 'xlsx'

export default {
    name: "employeeReport",
    data() {
        return {
            search: '',
            loading: false,
            exportLoading: false,
            employees: [],
            headers: [
                {
                    text: "ລຳດັບ",
                    value: "id",
                    sortable: true,
                    width: "80px"
                },
                {
                    text: "ຂໍ້ມູນພະນັກງານ",
                    value: "employeeInfo",
                    sortable: false,
                    width: "200px"
                },
                {
                    text: "ການຕິດຕໍ່",
                    value: "contactInfo",
                    sortable: false,
                    width: "200px"
                },
                // {
                //     text: "ຕຳແໜ່ງ",
                //     value: "rolePosition",
                //     sortable: false,
                //     width: "150px"
                // },
                {
                    text: "ເພດ",
                    value: "gender",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ວັນເກີດ",
                    value: "dateOfBirth",
                    sortable: true,
                    width: "150px"
                },
                {
                    text: "ວັນເລີ່ມວຽກ",
                    value: "employmentDate",
                    sortable: true,
                    width: "150px"
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ທີ່ຢູ່",
                    value: "address",
                    sortable: false,
                    width: "180px"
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
        totalEmployees() {
            return this.employees.length;
        },
        activeEmployees() {
            return this.employees.filter(employee => employee.status === 'ACTIVE').length;
        },
        inactiveEmployees() {
            return this.employees.filter(employee => employee.status === 'INACTIVE').length;
        },
        maleEmployees() {
            return this.employees.filter(employee => employee.gender === 'MALE').length;
        },
        femaleEmployees() {
            return this.employees.filter(employee => employee.gender === 'FEMALE').length;
        },
        filteredEmployees() {
            if (!this.search) return this.employees;
            
            return this.employees.filter(employee => {
                const searchLower = this.search.toLowerCase();
                return (
                    employee.username.toLowerCase().includes(searchLower) ||
                    employee.phone.includes(searchLower) ||
                    employee.email.toLowerCase().includes(searchLower) ||
                    employee.position.toLowerCase().includes(searchLower) ||
                    employee.address.toLowerCase().includes(searchLower)
                );
            });
        }
    },
    async mounted() {
        await this.fetchEmployees();
    },
    methods: {
        async fetchEmployees() {
            try {
                this.loading = true;
                const response = await fetch('http://localhost:8080/api/v1/employees');
                const data = await response.json();
                this.employees = data.employees || [];
            } catch (error) {
                console.error('Error fetching employees:', error);
                this.$toast?.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນພະນັກງານໄດ້');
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
        formatCurrency(amount) {
            if (!amount) return '0 ກີບ';
            return new Intl.NumberFormat('lo-LA').format(parseFloat(amount)) + ' ກີບ';
        },
        calculateAge(dateOfBirth) {
            if (!dateOfBirth) return 0;
            const today = new Date();
            const birthDate = new Date(dateOfBirth);
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            
            return age;
        },
        calculateWorkingYears(employmentDate) {
            if (!employmentDate) return '';
            const today = new Date();
            const startDate = new Date(employmentDate);
            const years = today.getFullYear() - startDate.getFullYear();
            const months = today.getMonth() - startDate.getMonth();
            
            let totalMonths = years * 12 + months;
            if (today.getDate() < startDate.getDate()) {
                totalMonths--;
            }
            
            if (totalMonths < 12) {
                return `${totalMonths} ເດືອນ`;
            } else {
                const workingYears = Math.floor(totalMonths / 12);
                const remainingMonths = totalMonths % 12;
                if (remainingMonths === 0) {
                    return `${workingYears} ປີ`;
                } else {
                    return `${workingYears} ປີ ${remainingMonths} ເດືອນ`;
                }
            }
        },
        getRoleText(role) {
            switch (role) {
                case 'WAITER':
                    return 'ພະນັກງານຮັບໃຊ້';
                case 'CHEF':
                    return 'ພໍ່ຄົວ';
                case 'MANAGER':
                    return 'ຜູ້ຈັດການ';
                case 'CASHIER':
                    return 'ແຄດເຊຍ';
                case 'CLEANER':
                    return 'ພະນັກງານທຳຄວາມສະອາດ';
                default:
                    return role;
            }
        },
        getStatusColor(status) {
            switch (status) {
                case 'ACTIVE':
                    return 'green';
                case 'INACTIVE':
                    return 'red';
                case 'ON_LEAVE':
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
                case 'ON_LEAVE':
                    return 'mdi-clock';
                default:
                    return 'mdi-help-circle';
            }
        },
        getStatusText(status) {
            switch (status) {
                case 'ACTIVE':
                    return 'ເຮັດວຽກ';
                case 'INACTIVE':
                    return 'ບໍ່ເຮັດວຽກ';
                case 'ON_LEAVE':
                    return 'ລາພັກ';
                default:
                    return status;
            }
        },
        exportToExcel() {
            try {
                this.exportLoading = true;
                
                // Prepare data for export
                const exportData = this.employees.map((employee, index) => ({
                    'ລຳດັບ': index + 1,
                    'ຊື່ພະນັກງານ': employee.username,
                    'ເບີໂທ': employee.phone,
                    'ອີເມວ': employee.email,
                    // 'ຕຳແໜ່ງ': this.getRoleText(employee.role),
                    'ໜ້າທີ່': employee.position,
                    'ເພດ': employee.gender === 'MALE' ? 'ຜູ້ຊາຍ' : 'ຜູ້ຍິງ',
                    'ວັນเກີດ': this.formatDate(employee.dateOfBirth),
                    'ອາຍຸ': this.calculateAge(employee.dateOfBirth),
                    'ວັນເລີ່ມວຽກ': this.formatDate(employee.employmentDate),
                    'ອາຍຸການເຮັດວຽກ': this.calculateWorkingYears(employee.employmentDate),
                    'ສະຖານະ': this.getStatusText(employee.status),
                    'ທີ່ຢູ່': employee.address
                }));

                // Create workbook and worksheet
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportData);

                // Set column widths
                const colWidths = [
                    { wch: 8 },  // ລຳດັບ
                    { wch: 20 }, // ຊື່ພະນັກງານ
                    { wch: 15 }, // ເບີໂທ
                    { wch: 25 }, // ອີເມວ
                    { wch: 15 }, // ຕຳແໜ່ງ
                    { wch: 15 }, // ໜ້າທີ່
                    { wch: 10 }, // ເພດ
                    { wch: 12 }, // ວັນເກີດ
                    { wch: 8 },  // ອາຍຸ
                    { wch: 15 }, // ວັນເລີ່ມວຽກ
                    { wch: 20 }, // ອາຍຸການເຮັດວຽກ
                    { wch: 12 }, // ສະຖານະ
                    { wch: 30 }  // ທີ່ຢູ່
                ];
                ws['!cols'] = colWidths;

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, 'ລາຍງານພະນັກງານ');

                // Generate filename with current date
                const now = new Date();
                const filename = `ລາຍງານພະນັກງານ_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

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
    max-width: 150px;
}

.text-truncate {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.success--text {
    color: #4CAF50 !important;
}
</style>