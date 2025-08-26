<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານສິນຄ້າ (Inventory Report)</h4>
            <v-spacer></v-spacer>
            <!-- User Info Display -->
            <v-chip 
                :color="userRole === 'ADMIN' ? 'success' : 'info'" 
                text-color="white"
                small
            >
                <v-icon left small>{{ userRole === 'ADMIN' ? 'mdi-shield-check' : 'mdi-account' }}</v-icon>
                {{ currentUser.username }} ({{ getRoleText(userRole) }})
            </v-chip>
        </v-card-title>

        <!-- Summary Cards -->
        <v-row class="mb-4">
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="blue lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="blue">mdi-package-variant</v-icon>
                        <div class="text-h4 font-weight-bold">{{ inventorySummary.totalItems }}</div>
                        <div class="text-subtitle-1">ສິນຄ້າທັງໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="green lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="green">mdi-check-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ inventorySummary.totalStock }}</div>
                        <div class="text-subtitle-1">ສະຕ໊ອກລວມ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="orange lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="orange">mdi-alert-circle</v-icon>
                        <div class="text-h4 font-weight-bold">{{ inventorySummary.lowStockCount }}</div>
                        <div class="text-subtitle-1">ສິນຄ້າໃກ້ໝົດ</div>
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" sm="6" md="3">
                <v-card class="text-center" color="purple lighten-4">
                    <v-card-text>
                        <v-icon size="40" color="purple">mdi-currency-usd</v-icon>
                        <div class="text-h4 font-weight-bold">
                            {{ isAdmin ? formatCurrency(inventorySummary.totalValue) : '***' }}
                        </div>
                        <div class="text-subtitle-1">
                            ມູນຄ່າລວມ
                            <v-tooltip v-if="!isAdmin" bottom>
                                <template v-slot:activator="{ on, attrs }">
                                    <v-icon small color="grey" v-bind="attrs" v-on="on">mdi-lock</v-icon>
                                </template>
                                <span>ພຽງແຕ່ ADMIN ເທົ່ານັ້ນທີ່ເບິ່ງໄດ້</span>
                            </v-tooltip>
                        </div>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <!-- Quick Actions -->
        <v-row class="mb-4">
            <v-col cols="12" md="6">
                <v-card outlined>
                    <v-card-title class="red lighten-4">
                        <v-icon color="red" class="mr-2">mdi-alert-circle</v-icon>
                        ສິນຄ້າໃກ້ໝົດ ({{ lowStockItems.length }})
                    </v-card-title>
                    <v-card-text v-if="lowStockItems.length > 0">
                        <v-list dense>
                            <v-list-item 
                                v-for="item in lowStockItems.slice(0, 5)" 
                                :key="item.id"
                                class="px-0"
                            >
                                <v-list-item-content>
                                    <v-list-item-title>{{ item.product ? item.product.title : 'ບໍ່ມີຊື່' }}</v-list-item-title>
                                    <v-list-item-subtitle>
                                        ປັດຈຸບັນ: {{ item.currentStock || 0 }}, ຕ່ຳສຸດ: {{ item.minimumStock || 0 }}
                                    </v-list-item-subtitle>
                                </v-list-item-content>
                                <v-list-item-action v-if="isAdmin">
                                    <v-btn 
                                        small 
                                        color="orange" 
                                        outlined
                                        to="/restaurant-orders/create"
                                        >
                                        <!-- @click="openStockAdjustDialog(item)" -->
                                        ເພີ່ມ
                                    </v-btn>
                                </v-list-item-action>
                                <v-list-item-action v-else>
                                    <v-tooltip bottom>
                                        <template v-slot:activator="{ on, attrs }">
                                            <v-btn 
                                                small 
                                                color="grey" 
                                                outlined
                                                disabled
                                                v-bind="attrs" 
                                                v-on="on"
                                            >
                                                <v-icon small>mdi-lock</v-icon>
                                            </v-btn>
                                        </template>
                                        <span>ພຽງແຕ່ ADMIN ເທົ່ານັ້ນທີ່ແກ້ໄຂໄດ້</span>
                                    </v-tooltip>
                                </v-list-item-action>
                            </v-list-item>
                        </v-list>
                        <v-btn 
                            v-if="lowStockItems.length > 5"
                            text 
                            color="primary"
                            @click="showAllLowStock = !showAllLowStock"
                        >
                            {{ showAllLowStock ? 'ເບິ່ງນ້ອຍລົງ' : `ເບິ່ງທັງໝົດ (${lowStockItems.length})` }}
                        </v-btn>
                    </v-card-text>
                    <v-card-text v-else class="text-center text--secondary">
                        ບໍ່ມີສິນຄ້າໃກ້ໝົດ
                    </v-card-text>
                </v-card>
            </v-col>
            <v-col cols="12" md="6">
                <v-card outlined>
                    <v-card-title class="blue lighten-4">
                        <v-icon color="blue" class="mr-2">mdi-chart-line</v-icon>
                        ການດຳເນີນງານດ່ວນ
                    </v-card-title>
                    <v-card-text>
                        <v-btn 
                            block 
                            color="primary" 
                            class="mb-2"
                            :loading="loading"
                            @click="refreshData"
                        >
                            <v-icon left>mdi-refresh</v-icon>
                            ໂຫຼດຂໍ້ມູນໃໝ່
                        </v-btn>
                        <v-btn 
                            block 
                            color="green" 
                            class="mb-2 white--text"
                            :loading="exportLoading"
                            :disabled="!isAdmin"
                            @click="exportToExcel"
                        >
                            <v-icon left>mdi-download</v-icon>
                            Export Excel
                            <v-icon v-if="!isAdmin" small class="ml-1">mdi-lock</v-icon>
                        </v-btn>
                        <v-btn 
                            block 
                            color="orange" 
                            @click="showLowStockOnly = !showLowStockOnly"
                        >
                            <v-icon left>mdi-filter</v-icon>
                            {{ showLowStockOnly ? 'ສະແດງທັງໝົດ' : 'ສະແດງແຕ່ໃກ້ໝົດ' }}
                        </v-btn>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <!-- Search and Filters -->
        <v-row class="mb-4">
            <v-col cols="12" md="6">
                <v-text-field
                    v-model="search"
                    append-icon="mdi-magnify"
                    label="ຄົ້ນຫາສິນຄ້າ"
                    outlined
                    dense
                    hide-details
                    clearable
                ></v-text-field>
            </v-col>
            <v-col cols="12" md="3">
                <v-select
                    v-model="stockFilter"
                    :items="stockFilterOptions"
                    label="ຟິນເຕີສະຕ໊ອກ"
                    outlined
                    dense
                    hide-details
                ></v-select>
            </v-col>
            <v-col cols="12" md="3">
                <v-select
                    v-model="pageSize"
                    :items="pageSizeOptions"
                    label="ຈຳນວນແຖວ"
                    outlined
                    dense
                    hide-details
                ></v-select>
            </v-col>
        </v-row>

        <!-- Data Table -->
        <v-data-table
            :headers="tableHeaders"
            :items="filteredInventory"
            :search="search"
            class="elevation-1"
            :loading="loading"
            loading-text="ກຳລັງໂຫຼດຂໍ້ມູນ..."
            no-data-text="ບໍ່ມີຂໍ້ມູນ"
            :items-per-page="parseInt(pageSize)"
            :footer-props="{
                'items-per-page-text': 'ຈຳນວນແຖວຕໍ່ໜ້າ:',
                'items-per-page-options': [5, 10, 25, 50, -1]
            }"
        >
            <!-- Product Info Column -->
            <template #[`item.product`]="{ item }">
                <div class="d-flex align-center">
                    <v-avatar size="40" class="mr-3" tile>
                        <v-img 
                            :src="getImageUrl(item.product ? item.product.image : '')" 
                            :alt="item.product ? item.product.title : ''"
                        >
                            <template v-slot:placeholder>
                                <v-row class="fill-height ma-0" align="center" justify="center">
                                    <v-icon>mdi-image</v-icon>
                                </v-row>
                            </template>
                        </v-img>
                    </v-avatar>
                    <div>
                        <div class="font-weight-bold">{{ item.product ? item.product.title : '-' }}</div>
                        <div class="caption text--secondary">
                            {{ item.product && item.product.productType ? item.product.productType.title : '-' }}
                        </div>
                    </div>
                </div>
            </template>

            <!-- Price Column -->
            <template #[`item.product.price`]="{ item }">
                <span class="font-weight-bold">
                    {{ item.product && item.product.price ? formatCurrency(item.product.price) : '0 ກີບ' }}
                </span>
            </template>

            <!-- Current Stock Column -->
            <template #[`item.currentStock`]="{ item }">
                <div>
                    <v-chip 
                        small
                        :color="getStockStatusColor(item)"
                        text-color="white"
                    >
                        {{ item.currentStock || 0 }} {{ item.product ? item.product.unit : '' }}
                    </v-chip>
                </div>
            </template>

            <!-- Stock Levels Column -->
            <template #[`item.stockLevels`]="{ item }">
                <div>
                    <div class="caption">ຕ່ຳສຸດ: {{ item.minimumStock || 0 }}</div>
                    <div class="caption">ສູງສຸດ: {{ item.maximumStock || 0 }}</div>
                </div>
            </template>

            <!-- Cost Price Column - Admin Only -->
            <template #[`item.costPrice`]="{ item }">
                <span v-if="isAdmin && item.costPrice && parseFloat(item.costPrice) > 0">
                    {{ formatCurrency(item.costPrice) }}
                </span>
                <span v-else-if="isAdmin" class="text--secondary">-</span>
                <span v-else class="text--secondary">
                    ***
                    <v-tooltip bottom>
                        <template v-slot:activator="{ on, attrs }">
                            <v-icon small color="grey" v-bind="attrs" v-on="on">mdi-lock</v-icon>
                        </template>
                        <span>ພຽງແຕ່ ADMIN ເທົ່ານັ້ນທີ່ເບິ່ງໄດ້</span>
                    </v-tooltip>
                </span>
            </template>

            <!-- Total Value Column - Admin Only -->
            <template #[`item.totalValue`]="{ item }">
                <span v-if="isAdmin" class="font-weight-bold">
                    {{ formatCurrency((item.currentStock || 0) * (parseFloat(item.costPrice) || 0)) }}
                </span>
                <span v-else class="text--secondary">
                    ***
                    <v-tooltip bottom>
                        <template v-slot:activator="{ on, attrs }">
                            <v-icon small color="grey" v-bind="attrs" v-on="on">mdi-lock</v-icon>
                        </template>
                        <span>ພຽງແຕ່ ADMIN ເທົ່ານັ້ນທີ່ເບິ່ງໄດ້</span>
                    </v-tooltip>
                </span>
            </template>

            <!-- Status Column -->
            <template #[`item.status`]="{ item }">
                <v-chip 
                    small
                    :color="getOverallStatusColor(item)"
                    text-color="white"
                >
                    {{ getOverallStatusText(item) }}
                </v-chip>
            </template>

            <!-- Last Updated Column -->
            <template #[`item.lastUpdated`]="{ item }">
                <div>
                    <div>{{ formatDateTime(item.lastUpdated) }}</div>
                    <div class="caption text--secondary" v-if="item.updatedByEmployee">
                        ໂດຍ: {{ item.updatedByEmployee.username }}
                    </div>
                </div>
            </template>

            <!-- Actions Column -->
            <template #[`item.actions`]="{ item }">
                <div class="d-flex">
                    <v-tooltip bottom>
                        <template v-slot:activator="{ on, attrs }">
                            <v-btn 
                                small 
                                :color="isAdmin ? 'primary' : 'grey'" 
                                icon
                                :disabled="!isAdmin"
                                @click="isAdmin ? openStockAdjustDialog(item) : null"
                                v-bind="attrs" 
                                v-on="on"
                            >
                                <v-icon small>{{ isAdmin ? 'mdi-pencil' : 'mdi-lock' }}</v-icon>
                            </v-btn>
                        </template>
                        <span>{{ isAdmin ? 'ແກ້ໄຂສິນຄ້າ' : 'ພຽງແຕ່ ADMIN ເທົ່ານັ້ນທີ່ແກ້ໄຂໄດ້' }}</span>
                    </v-tooltip>
                    
                    <v-btn 
                        small 
                        color="green" 
                        icon
                        @click="openDetailsDialog(item)"
                    >
                        <v-icon small>mdi-eye</v-icon>
                    </v-btn>
                </div>
            </template>
        </v-data-table>

        <!-- Stock Adjustment Dialog - Admin Only -->
        <v-dialog v-model="stockAdjustDialog" max-width="600px" v-if="isAdmin">
            <v-card>
                <v-card-title>
                    <span class="headline">ແກ້ໄຂສິນຄ້າ: {{ selectedItem?.product?.title }}</span>
                    <v-spacer></v-spacer>
                    <v-chip color="success" text-color="white" small>
                        <v-icon left small>mdi-shield-check</v-icon>
                        ADMIN
                    </v-chip>
                </v-card-title>
                <v-card-text>
                    <v-form ref="adjustForm" v-model="adjustFormValid">
                        <v-row>
                            <!-- Current Information Display -->
                            <v-col cols="12">
                                <v-card outlined class="mb-4">
                                    <v-card-subtitle>ຂໍ້ມູນປັດຈຸບັນ</v-card-subtitle>
                                    <v-card-text>
                                        <v-row>
                                            <v-col cols="6">
                                                <div class="caption">ສະຕ໊ອກປັດຈຸບັນ:</div>
                                                <div class="font-weight-bold">
                                                    {{ selectedItem ? (selectedItem.currentStock || 0) : 0 }} 
                                                    {{ selectedItem && selectedItem.product ? selectedItem.product.unit : '' }}
                                                </div>
                                            </v-col>
                                            <v-col cols="6">
                                                <div class="caption">ລາຄາຂາຍ:</div>
                                                <div class="font-weight-bold">
                                                    {{ selectedItem && selectedItem.product && selectedItem.product.price ? formatCurrency(selectedItem.product.price) : '0 ກີບ' }}
                                                </div>
                                            </v-col>
                                        </v-row>
                                    </v-card-text>
                                </v-card>
                            </v-col>

                            <!-- Minimum Stock -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model.number="stockAdjustment.minimumStock"
                                    label="ສະຕ໊ອກຕ່ຳສຸດ *"
                                    type="number"
                                    outlined
                                    min="0"
                                    :rules="minimumStockRules"
                                    hint="ກຳນົດລະດັບສະຕ໊ອກຕ່ຳສຸດທີ່ຕ້ອງການແຈ້ງເຕືອນ"
                                    persistent-hint
                                >
                                    <template v-slot:prepend-inner>
                                        <v-icon color="orange">mdi-alert-circle-outline</v-icon>
                                    </template>
                                </v-text-field>
                            </v-col>

                            <!-- Maximum Stock -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model.number="stockAdjustment.maximumStock"
                                    label="ສະຕ໊ອກສູງສຸດ *"
                                    type="number"
                                    outlined
                                    min="0"
                                    :rules="maximumStockRules"
                                    hint="ກຳນົດລະດັບສະຕ໊ອກສູງສຸດທີ່ສາມາດເກັບໄດ້"
                                    persistent-hint
                                >
                                    <template v-slot:prepend-inner>
                                        <v-icon color="green">mdi-check-circle-outline</v-icon>
                                    </template>
                                </v-text-field>
                            </v-col>

                            <!-- Cost Price -->
                            <v-col cols="12">
                                <v-text-field
                                    v-model.number="stockAdjustment.costPrice"
                                    label="ລາຄາຊື້/ຕົ້ນທຶນ *"
                                    type="number"
                                    outlined
                                    min="0"
                                    step="0.01"
                                    :rules="costPriceRules"
                                    hint="ລາຄາຊື້ຫຼືຕົ້ນທຶນຂອງສິນຄ້າ (ກີບ)"
                                    persistent-hint
                                >
                                    <template v-slot:prepend-inner>
                                        <v-icon color="purple">mdi-currency-usd</v-icon>
                                    </template>
                                    <template v-slot:append-outer>
                                        <span class="text-caption">ກີບ</span>
                                    </template>
                                </v-text-field>
                            </v-col>

                            <!-- Validation Preview -->
                            <v-col cols="12" v-if="stockAdjustment.minimumStock && stockAdjustment.maximumStock">
                                <v-alert
                                    :color="getValidationColor()"
                                    :icon="getValidationIcon()"
                                    dense
                                    text
                                >
                                    {{ getValidationMessage() }}
                                </v-alert>
                            </v-col>

                            <!-- Profit Calculation Preview -->
                            <v-col cols="12" v-if="stockAdjustment.costPrice && selectedItem && selectedItem.product && selectedItem.product.price">
                                <v-card outlined color="blue lighten-5">
                                    <v-card-text>
                                        <div class="text-subtitle-2 mb-2">ການຄິດໄລ່ກຳໄລ:</div>
                                        <v-row dense>
                                            <v-col cols="4">
                                                <div class="caption">ລາຄາຂາຍ:</div>
                                                <div class="font-weight-bold">{{ formatCurrency(selectedItem.product.price) }}</div>
                                            </v-col>
                                            <v-col cols="4">
                                                <div class="caption">ລາຄາຊື້:</div>
                                                <div class="font-weight-bold">{{ formatCurrency(stockAdjustment.costPrice) }}</div>
                                            </v-col>
                                            <v-col cols="4">
                                                <div class="caption">ກຳໄລຕໍ່ຫົວໜ່ວຍ:</div>
                                                <div class="font-weight-bold" :class="getProfitClass()">
                                                    {{ calculateProfitPreview() }}
                                                </div>
                                            </v-col>
                                        </v-row>
                                    </v-card-text>
                                </v-card>
                            </v-col>
                        </v-row>
                    </v-form>
                </v-card-text>
                <v-card-actions>
                    <v-spacer></v-spacer>
                    <v-btn color="grey darken-1" text @click="closeStockAdjustDialog">
                        ຍົກເລີກ
                    </v-btn>
                    <v-btn 
                        color="primary" 
                        text 
                        @click="updateInventoryItem"
                        :disabled="!adjustFormValid || !isValidStockLevels()"
                        :loading="adjustLoading"
                    >
                        <v-icon left>mdi-content-save</v-icon>
                        ບັນທຶກການປ່ຽນແປງ
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <!-- Item Details Dialog -->
        <v-dialog v-model="detailsDialog" max-width="600px">
            <v-card v-if="selectedItem">
                <v-card-title>
                    <span class="headline">{{ selectedItem.product ? selectedItem.product.title : 'ຂໍ້ມູນສິນຄ້າ' }}</span>
                </v-card-title>
                <v-card-text>
                    <v-row>
                        <v-col cols="12" md="4">
                            <v-img 
                                :src="getImageUrl(selectedItem.product ? selectedItem.product.image : '')"
                                aspect-ratio="1"
                                class="rounded"
                            >
                                <template v-slot:placeholder>
                                    <v-row class="fill-height ma-0" align="center" justify="center">
                                        <v-icon size="64">mdi-image</v-icon>
                                    </v-row>
                                </template>
                            </v-img>
                        </v-col>
                        <v-col cols="12" md="8">
                            <v-simple-table dense>
                                <tbody>
                                    <tr>
                                        <td><strong>ລາຄາຂາຍ:</strong></td>
                                        <td>{{ selectedItem.product && selectedItem.product.price ? formatCurrency(selectedItem.product.price) : '0 ກີບ' }}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>ລາຄາຊື້:</strong></td>
                                        <td>
                                            <span v-if="isAdmin">
                                                {{ selectedItem.costPrice && parseFloat(selectedItem.costPrice) > 0 ? formatCurrency(selectedItem.costPrice) : '-' }}
                                            </span>
                                            <span v-else class="text--secondary">
                                                ***
                                                <v-icon small color="grey">mdi-lock</v-icon>
                                            </span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td><strong>ສະຕ໊ອກປັດຈຸບັນ:</strong></td>
                                        <td>{{ selectedItem.currentStock || 0 }} {{ selectedItem.product ? selectedItem.product.unit : '' }}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>ສະຕ໊ອກຕ່ຳສຸດ:</strong></td>
                                        <td>{{ selectedItem.minimumStock || 0 }}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>ສະຕ໊ອກສູງສຸດ:</strong></td>
                                        <td>{{ selectedItem.maximumStock || 0 }}</td>
                                    </tr>
                                    <tr v-if="isAdmin">
                                        <td><strong>ມູນຄ່າລວມ:</strong></td>
                                        <td>{{ formatCurrency((selectedItem.currentStock || 0) * (parseFloat(selectedItem.costPrice) || 0)) }}</td>
                                    </tr>
                                    <tr v-if="isAdmin">
                                        <td><strong>ກຳໄລຕໍ່ຫົວໜ່ວຍ:</strong></td>
                                        <td>
                                            {{ calculateProfitPerUnit(selectedItem) }}
                                        </td>
                                    </tr>
                                    <tr>
                                        <td><strong>ອັບເດດລ່າສຸດ:</strong></td>
                                        <td>{{ formatDateTime(selectedItem.lastUpdated) }}</td>
                                    </tr>
                                </tbody>
                            </v-simple-table>
                        </v-col>
                    </v-row>
                </v-card-text>
                <v-card-actions>
                    <v-spacer></v-spacer>
                    <v-btn color="primary" text @click="detailsDialog = false">
                        ປິດ
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <!-- Permission Denied Snackbar -->
        <v-snackbar v-model="permissionDenied" color="error" timeout="3000">
            <v-icon left>mdi-lock</v-icon>
            ທ່ານບໍ່ມີສິດໃນການດຳເນີນການນີ້ (ຕ້ອງການສິດ ADMIN)
            <template #action="{ attrs }">
                <v-btn color="white" text v-bind="attrs" @click="permissionDenied = false">
                    ປິດ
                </v-btn>
            </template>
        </v-snackbar>
    </div>
</template>

<script>
import axios from 'axios'
import * as XLSX from 'xlsx'
import Cookies from 'js-cookie'

export default {
    name: "InventoryReport",
    data() {
        return {
            search: '',
            loading: false,
            exportLoading: false,
            adjustLoading: false,
            permissionDenied: false,
            inventory: [],
            lowStockItems: [],
            inventorySummary: {
                totalItems: 0,
                totalStock: 0,
                totalValue: 0,
                lowStockCount: 0,
                outOfStockCount: 0
            },
            showLowStockOnly: false,
            showAllLowStock: false,
            stockFilter: 'all',
            pageSize: '10',
            
            // User authentication
            currentUser: {
                id: null,
                username: 'Guest',
                role: 'EMPLOYEE'
            },
            userRole: 'EMPLOYEE',
            
            // Dialog states
            stockAdjustDialog: false,
            detailsDialog: false,
            selectedItem: null,
            adjustFormValid: false,
            
            // Updated stock adjustment form
            stockAdjustment: {
                minimumStock: 0,
                maximumStock: 0,
                costPrice: 0
            },
            
            // Updated form rules
            minimumStockRules: [
                v => v !== null && v !== undefined && v !== '' || 'ກະລຸນາໃສ່ສະຕ໊ອກຕ່ຳສຸດ',
                v => !isNaN(v) || 'ຕ້ອງເປັນຕົວເລກ',
                v => v >= 0 || 'ສະຕ໊ອກຕ່ຳສຸດຕ້ອງເປັນຄ່າບວກ'
            ],
            
            maximumStockRules: [
                v => v !== null && v !== undefined && v !== '' || 'ກະລຸນາໃສ່ສະຕ໊ອກສູງສຸດ',
                v => !isNaN(v) || 'ຕ້ອງເປັນຕົວເລກ',
                v => v >= 0 || 'ສະຕ໊ອກສູງສຸດຕ້ອງເປັນຄ່າບວກ'
            ],
            
            costPriceRules: [
                v => v !== null && v !== undefined && v !== '' || 'ກະລຸນາໃສ່ລາຄາຊື້',
                v => !isNaN(v) || 'ຕ້ອງເປັນຕົວເລກ',
                v => v >= 0 || 'ລາຄາຊື້ຕ້ອງເປັນຄ່າບວກ'
            ],
            
            stockFilterOptions: [
                { text: 'ທັງໝົດ', value: 'all' },
                { text: 'ພຽງພໍ', value: 'sufficient' },
                { text: 'ໃກ້ໝົດ', value: 'low' },
                { text: 'ໝົດສະຕ໊ອກ', value: 'out' }
            ],
            
            pageSizeOptions: [
                { text: '10', value: '10' },
                { text: '25', value: '25' },
                { text: '50', value: '50' },
                { text: '100', value: '100' }
            ],
            
            baseHeaders: [
                {
                    text: "ສິນຄ້າ",
                    value: "product",
                    sortable: false,
                    width: "250px"
                },
                {
                    text: "ລາຄາຂາຍ",
                    value: "product.price",
                    sortable: true,
                    width: "120px"
                },
                {
                    text: "ສະຕ໊ອກປັດຈຸບັນ",
                    value: "currentStock",
                    sortable: true,
                    width: "130px"
                },
                {
                    text: "ລະດັບສະຕ໊ອກ",
                    value: "stockLevels",
                    sortable: false,
                    width: "120px"
                },
                {
                    text: "ສະຖານະ",
                    value: "status",
                    sortable: false,
                    width: "120px"
                },
                {
                    text: "ອັບເດດລ່າສຸດ",
                    value: "lastUpdated",
                    sortable: true,
                    width: "150px"
                },
                {
                    text: "ການດຳເນີນງານ",
                    value: "actions",
                    sortable: false,
                    width: "120px"
                }
            ]
        };
    },
    computed: {
        isAdmin() {
            return this.userRole === 'ADMIN';
        },
        
        isEmployee() {
            return this.userRole === 'EMPLOYEE';
        },
        
        tableHeaders() {
            const headers = [...this.baseHeaders];
            
            // Add admin-only columns
            if (this.isAdmin) {
                // Insert cost price column after stock levels
                headers.splice(4, 0, {
                    text: "ລາຄາຊື້",
                    value: "costPrice", 
                    sortable: true,
                    width: "120px"
                });
                
                // Insert total value column after cost price
                headers.splice(5, 0, {
                    text: "ມູນຄ່າລວມ",
                    value: "totalValue",
                    sortable: false,
                    width: "130px"
                });
            }
            
            return headers;
        },
        
        filteredInventory() {
            let filtered = this.inventory;
            
            // Filter by stock status
            if (this.stockFilter !== 'all') {
                filtered = filtered.filter(item => {
                    switch (this.stockFilter) {
                        case 'sufficient':
                            return item.currentStock > item.minimumStock;
                        case 'low':
                            return item.currentStock <= item.minimumStock && item.currentStock > 0;
                        case 'out':
                            return item.currentStock === 0;
                        default:
                            return true;
                    }
                });
            }
            
            // Filter by low stock only
            if (this.showLowStockOnly) {
                filtered = filtered.filter(item => item.currentStock <= item.minimumStock);
            }
            
            return filtered;
        }
    },
    
    async mounted() {
        this.getUserFromCookies();
        await this.refreshData();
    },
    
    methods: {
        // Get user info from cookies
        getUserFromCookies() {
            try {
                // Get individual cookie values for cookie-universal-nuxt
                const userId = Cookies.get('id');
                const username = Cookies.get('username');
                const userRole = Cookies.get('roles');
                const token = Cookies.get('token');
                
                console.log('Raw cookies:', {
                    id: userId,
                    username,
                    roles: userRole,
                    token
                });
                
                // Set current user with proper ID conversion
                this.currentUser = {
                    id: userId ? parseInt(userId) : null,
                    username: username || 'Guest',
                    role: userRole || 'EMPLOYEE'
                };
                
                // Set user role
                this.userRole = userRole || 'EMPLOYEE';
                
                // Validate that we have a valid user ID
                if (!this.currentUser.id || isNaN(this.currentUser.id)) {
                    console.warn('Invalid or missing user ID in cookies');
                    this.setDefaultUser();
                    return;
                }
                
                console.log('User loaded from cookies:', {
                    user: this.currentUser,
                    role: this.userRole,
                    isAdmin: this.isAdmin
                });
                
            } catch (error) {
                console.error('Error loading user from cookies:', error);
                this.setDefaultUser();
            }
        },
        
        setDefaultUser() {
            this.currentUser = {
                id: 1, // Default fallback ID - change this to a valid employee ID in your system
                username: 'Guest',
                role: 'EMPLOYEE'
            };
            this.userRole = 'EMPLOYEE';
        },
        
        getRoleText(role) {
            const roleTexts = {
                'ADMIN': 'ຜູ້ບໍລິຫານ',
                'EMPLOYEE': 'ພະນັກງານ',
                'MANAGER': 'ຜູ້ຈັດການ',
                'CASHIER': 'ນັກເກັບເງິນ'
            };
            return roleTexts[role] || role;
        },
        
        // Check permission before actions
        checkAdminPermission() {
            if (!this.isAdmin) {
                this.permissionDenied = true;
                return false;
            }
            return true;
        },
        
        async refreshData() {
            await Promise.all([
                this.fetchInventory(),
                this.fetchLowStockItems(),
                this.fetchInventorySummary()
            ]);
        },
        
        async fetchInventory() {
            try {
                this.loading = true;
                const response = await axios.get('http://localhost:8080/api/v1/inventory');
                this.inventory = response.data.inventory || [];
            } catch (error) {
                console.error('Error fetching inventory:', error);
                this.$toast?.error('ບໍ່ສາມາດໂຫຼດຂໍ້ມູນສິນຄ້າໄດ້');
            } finally {
                this.loading = false;
            }
        },
        
        async fetchLowStockItems() {
            try {
                const response = await axios.get('http://localhost:8080/api/v1/inventory/reports/low-stock');
                this.lowStockItems = response.data.lowStockItems || [];
            } catch (error) {
                console.error('Error fetching low stock items:', error);
            }
        },
        
        async fetchInventorySummary() {
            try {
                const response = await axios.get('http://localhost:8080/api/v1/inventory/reports/summary');
                this.inventorySummary = response.data;
            } catch (error) {
                console.error('Error fetching inventory summary:', error);
            }
        },
        
        // Updated method to open stock adjustment dialog
        openStockAdjustDialog(item) {
            if (!this.checkAdminPermission()) return;
            
            this.selectedItem = item;
            // Pre-fill form with current values
            this.stockAdjustment = {
                minimumStock: item.minimumStock || 0,
                maximumStock: item.maximumStock || 0,
                costPrice: item.costPrice ? parseFloat(item.costPrice) : 0
            };
            this.stockAdjustDialog = true;
        },
        
        // Updated method to close dialog
        closeStockAdjustDialog() {
            this.stockAdjustDialog = false;
            this.selectedItem = null;
            this.stockAdjustment = {
                minimumStock: 0,
                maximumStock: 0,
                costPrice: 0
            };
            // Reset form validation
            if (this.$refs.adjustForm) {
                this.$refs.adjustForm.resetValidation();
            }
        },
        
        // New method to update inventory item using the specified API
        async updateInventoryItem() {
            if (!this.checkAdminPermission()) return;
            if (!this.$refs.adjustForm.validate()) return;
            if (!this.isValidStockLevels()) return;
            
            try {
                this.adjustLoading = true;
                
                // Ensure we have a valid user ID
                const updatedBy = this.currentUser.id;
                if (!updatedBy || isNaN(updatedBy)) {
                    this.$toast?.error('ບໍ່ສາມາດລະບຸຜູ້ອັບເດດໄດ້ - ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່');
                    return;
                }
                
                const updateData = {
                    minimumStock: parseInt(this.stockAdjustment.minimumStock),
                    maximumStock: parseInt(this.stockAdjustment.maximumStock),
                    costPrice: parseFloat(this.stockAdjustment.costPrice),
                    updatedBy: parseInt(updatedBy)
                };
                
                console.log('Updating inventory item:', {
                    id: this.selectedItem.id,
                    data: updateData
                });
                
                const response = await axios.put(
                    `http://localhost:8080/api/v1/inventory/${this.selectedItem.id}`, 
                    updateData
                );
                
                console.log('Update response:', response.data);
                
                this.$toast?.success('ອັບເດດຂໍ້ມູນສິນຄ້າສຳເລັດແລ້ວ');
                this.closeStockAdjustDialog();
                await this.refreshData();
                
            } catch (error) {
                console.error('Error updating inventory item:', error);
                
                // Handle different error types
                if (error.response) {
                    const status = error.response.status;
                    const message = error.response.data?.message || 'ເກີດຂໍ້ຜິດພາດ';
                    
                    switch (status) {
                        case 400:
                            this.$toast?.error(`ຂໍ້ມູນບໍ່ຖືກຕ້ອງ: ${message}`);
                            break;
                        case 401:
                            this.$toast?.error('ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່');
                            break;
                        case 403:
                            this.$toast?.error('ທ່ານບໍ່ມີສິດອັບເດດຂໍ້ມູນນີ້');
                            break;
                        case 404:
                            this.$toast?.error('ບໍ່ພົບສິນຄ້ານີ້ໃນລະບົບ');
                            break;
                        case 500:
                            if (message.includes('foreign key constraint')) {
                                this.$toast?.error('ຂໍ້ມູນຜູ້ໃຊ້ບໍ່ຖືກຕ້ອງ - ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່');
                            } else {
                                this.$toast?.error(`ຂໍ້ຜິດພາດເຊີເວີ: ${message}`);
                            }
                            break;
                        default:
                            this.$toast?.error(`ບໍ່ສາມາດອັບເດດຂໍ້ມູນໄດ້: ${message}`);
                    }
                } else {
                    this.$toast?.error('ບໍ່ສາມາດເຊື່ອມຕໍ່ກັບເຊີເວີໄດ້');
                }
            } finally {
                this.adjustLoading = false;
            }
        },
        
        // Validation method for stock levels
        isValidStockLevels() {
            const minStock = parseInt(this.stockAdjustment.minimumStock) || 0;
            const maxStock = parseInt(this.stockAdjustment.maximumStock) || 0;
            return maxStock >= minStock;
        },
        
        // Get validation color for stock level comparison
        getValidationColor() {
            return this.isValidStockLevels() ? 'success' : 'error';
        },
        
        // Get validation icon
        getValidationIcon() {
            return this.isValidStockLevels() ? 'mdi-check-circle' : 'mdi-alert-circle';
        },
        
        // Get validation message
        getValidationMessage() {
            const minStock = parseInt(this.stockAdjustment.minimumStock) || 0;
            const maxStock = parseInt(this.stockAdjustment.maximumStock) || 0;
            
            if (maxStock >= minStock) {
                return `ຖືກຕ້ອງ: ສະຕ໊ອກສູງສຸດ (${maxStock}) ≥ ສະຕ໊ອກຕ່ຳສຸດ (${minStock})`;
            } else {
                return `ຜິດພາດ: ສະຕ໊ອກສູງສຸດ (${maxStock}) ຕ້ອງໃຫຍ່ກວ່າຫຼືເທົ່າກັບສະຕ໊ອກຕ່ຳສຸດ (${minStock})`;
            }
        },
        
        // Calculate profit preview
        calculateProfitPreview() {
            if (!this.selectedItem || !this.selectedItem.product || !this.selectedItem.product.price) {
                return '0 ກີບ';
            }
            
            const sellingPrice = parseFloat(this.selectedItem.product.price);
            const costPrice = parseFloat(this.stockAdjustment.costPrice) || 0;
            const profit = sellingPrice - costPrice;
            
            if (profit > 0) {
                return `+${this.formatCurrency(profit)}`;
            } else if (profit < 0) {
                return `-${this.formatCurrency(Math.abs(profit))}`;
            } else {
                return '0 ກີບ';
            }
        },
        
        // Get profit class for styling
        getProfitClass() {
            if (!this.selectedItem || !this.selectedItem.product || !this.selectedItem.product.price) {
                return '';
            }
            
            const sellingPrice = parseFloat(this.selectedItem.product.price);
            const costPrice = parseFloat(this.stockAdjustment.costPrice) || 0;
            const profit = sellingPrice - costPrice;
            
            if (profit > 0) {
                return 'success--text';
            } else if (profit < 0) {
                return 'error--text';
            } else {
                return 'grey--text';
            }
        },
        
        openDetailsDialog(item) {
            this.selectedItem = item;
            this.detailsDialog = true;
        },
        
        calculateProfitPerUnit(item) {
            if (!this.isAdmin) return '***';
            
            const sellingPrice = item.product && item.product.price ? parseFloat(item.product.price) : 0;
            const costPrice = item.costPrice ? parseFloat(item.costPrice) : 0;
            const profit = sellingPrice - costPrice;
            
            if (profit > 0) {
                return `+${this.formatCurrency(profit)}`;
            } else if (profit < 0) {
                return `-${this.formatCurrency(Math.abs(profit))}`;
            } else {
                return '0 ກີບ';
            }
        },
        
        getImageUrl(imagePath) {
            if (!imagePath) return '';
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
        
        getStockStatusColor(item) {
            if (item.currentStock === 0) return 'red';
            if (item.currentStock <= item.minimumStock) return 'orange';
            return 'green';
        },
        
        getOverallStatusColor(item) {
            if (item.currentStock === 0) return 'red';
            if (item.currentStock <= item.minimumStock) return 'orange';
            if (item.product && item.product.status === 'INACTIVE') return 'grey';
            return 'green';
        },
        
        getOverallStatusText(item) {
            if (item.currentStock === 0) return 'ໝົດສະຕ໊ອກ';
            if (item.currentStock <= item.minimumStock) return 'ໃກ້ໝົດ';
            if (item.product && item.product.status === 'INACTIVE') return 'ບໍ່ໃຊ້ງານ';
            return 'ພຽງພໍ';
        },
        
        exportToExcel() {
            if (!this.checkAdminPermission()) return;
            
            try {
                this.exportLoading = true;
                
                const exportData = this.inventory.map((item, index) => ({
                    'ລຳດັບ': index + 1,
                    'ຊື່ສິນຄ້າ': item.product ? item.product.title : '-',
                    'ປະເພດສິນຄ້າ': item.product && item.product.productType ? item.product.productType.title : '-',
                    'ລາຄາຂາຍ': item.product && item.product.price ? parseFloat(item.product.price) : 0,
                    'ລາຄາຊື້': item.costPrice ? parseFloat(item.costPrice) : 0,
                    'ສະຕ໊ອກປັດຈຸບັນ': item.currentStock || 0,
                    'ຫົວໜ່ວຍ': item.product ? item.product.unit : '-',
                    'ສະຕ໊ອກຕ່ຳສຸດ': item.minimumStock || 0,
                    'ສະຕ໊ອກສູງສຸດ': item.maximumStock || 0,
                    'ມູນຄ່າລວມ': (item.currentStock || 0) * (parseFloat(item.costPrice) || 0),
                    'ກຳໄລຕໍ່ຫົວໜ່ວຍ': (item.product && item.product.price ? parseFloat(item.product.price) : 0) - (parseFloat(item.costPrice) || 0),
                    'ສະຖານະສະຕ໊ອກ': this.getOverallStatusText(item),
                    'ສະຖານະສິນຄ້າ': item.product ? item.product.status : '-',
                    'ອັບເດດລ່າສຸດ': this.formatDateTime(item.lastUpdated),
                    'ອັບເດດໂດຍ': item.updatedByEmployee ? item.updatedByEmployee.username : '-',
                    'ສົ່ງອອກໂດຍ': this.currentUser.username,
                    'ວັນທີສົ່ງອອກ': new Date().toLocaleString('lo-LA')
                }));

                // Create workbook and worksheet
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportData);

                // Set column widths
                const colWidths = [
                    { wch: 8 },  // ລຳດັບ
                    { wch: 25 }, // ຊື່ສິນຄ້າ
                    { wch: 15 }, // ປະເພດສິນຄ້າ
                    { wch: 12 }, // ລາຄາຂາຍ
                    { wch: 12 }, // ລາຄາຊື້
                    { wch: 12 }, // ສະຕ໊ອກປັດຈຸບັນ
                    { wch: 10 }, // ຫົວໜ່ວຍ
                    { wch: 12 }, // ສະຕ໊ອກຕ່ຳສຸດ
                    { wch: 12 }, // ສະຕ໊ອກສູງສຸດ
                    { wch: 15 }, // ມູນຄ່າລວມ
                    { wch: 15 }, // ກຳໄລຕໍ່ຫົວໜ່ວຍ
                    { wch: 12 }, // ສະຖານະສະຕ໊ອກ
                    { wch: 12 }, // ສະຖານະສິນຄ້າ
                    { wch: 18 }, // ອັບເດດລ່າສຸດ
                    { wch: 15 }, // ອັບເດດໂດຍ
                    { wch: 15 }, // ສົ່ງອອກໂດຍ
                    { wch: 18 }  // ວັນທີສົ່ງອອກ
                ];
                ws['!cols'] = colWidths;

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, 'ລາຍງານສິນຄ້າ');

                // Create summary sheet
                const summaryData = [
                    { 'ລາຍການ': 'ສິນຄ້າທັງໝົດ', 'ຈຳນວນ': this.inventorySummary.totalItems },
                    { 'ລາຍການ': 'ສະຕ໊ອກລວມ', 'ຈຳນວນ': this.inventorySummary.totalStock },
                    { 'ລາຍການ': 'ມູນຄ່າລວມ', 'ຈຳນວນ': this.inventorySummary.totalValue + ' ກີບ' },
                    { 'ລາຍການ': 'ສິນຄ້າໃກ້ໝົດ', 'ຈຳນວນ': this.inventorySummary.lowStockCount },
                    { 'ລາຍການ': 'ສິນຄ້າໝົດສະຕ໊ອກ', 'ຈຳນວນ': this.inventorySummary.outOfStockCount },
                    { 'ລາຍການ': '', 'ຈຳນວນ': '' },
                    { 'ລາຍການ': 'ສົ່ງອອກໂດຍ', 'ຈຳນວນ': this.currentUser.username },
                    { 'ລາຍການ': 'ສິດ', 'ຈຳນວນ': this.getRoleText(this.userRole) },
                    { 'ລາຍການ': 'ວັນທີສົ່ງອອກ', 'ຈຳນວນ': new Date().toLocaleString('lo-LA') }
                ];
                const summaryWs = XLSX.utils.json_to_sheet(summaryData);
                summaryWs['!cols'] = [{ wch: 20 }, { wch: 25 }];
                XLSX.utils.book_append_sheet(wb, summaryWs, 'ສະຫຼຸບ');

                // Generate filename with current date and user info
                const now = new Date();
                const filename = `ລາຍງານສິນຄ້າ_${this.currentUser.username}_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.xlsx`;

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

.v-avatar.v-avatar--tile {
    border-radius: 8px;
}

.caption {
    font-size: 0.75rem !important;
}

.v-chip.v-chip--small {
    height: 24px;
}

/* Custom styles for permission indicators */
.permission-locked {
    opacity: 0.6;
    pointer-events: none;
}

.admin-only-badge {
    position: absolute;
    top: -5px;
    right: -5px;
    background: #4CAF50;
    color: white;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
}

/* Custom styles for better mobile responsiveness */
@media (max-width: 768px) {
    .v-data-table {
        font-size: 0.875rem;
    }
    
    .v-avatar {
        width: 32px !important;
        height: 32px !important;
    }
    
    .user-info-chip {
        font-size: 0.75rem !important;
    }
}

/* Locked content styling */
.locked-content {
    filter: blur(3px);
    pointer-events: none;
    user-select: none;
}

.permission-tooltip {
    background: #f44336 !important;
}
</style>