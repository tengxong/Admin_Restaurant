<template>
  <div class="admin-panel">
    <!-- Header Section -->
    <div class="d-flex align-center mb-4">
      <v-icon large color="primary" class="mr-3">mdi-clipboard-list</v-icon>
      <h2 class="primary--text">ການຈັດການການສັ່ງອາຫານ</h2>
    </div>

    <!-- Tabs -->
    <v-tabs
      v-model="tab"
      background-color="primary"
      color="white"
      slider-color="white"
      grow
      class="mb-4"
    >
      <v-tab v-for="item in tabItems" :key="item.key">
        {{ item.label }}
        <v-chip
          v-if="getTabCount(item.key) > 0"
          color="red"
          text-color="white"
          small
          class="ml-2"
        >
          {{ getTabCount(item.key) }}
        </v-chip>
      </v-tab>
    </v-tabs>

    <!-- Tab Content -->
    <v-tabs-items v-model="tab">
      <v-tab-item v-for="item in tabItems" :key="item.key">
        <!-- Filters and Actions -->
        <v-card class="mb-4" elevation="1">
          <v-card-text>
            <v-row align="center">
              <!-- Enhanced Search Field -->
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="search"
                  label="ຄົ້ນຫາ (ເລກທີການສັ່ງ, ຊື່ລູກຄ້າ, ເບີໂທ, ເລກໂຕະ)"
                  prepend-inner-icon="mdi-magnify"
                  outlined
                  dense
                  clearable
                  hide-details
                  :loading="searchLoading"
                  @input="debounceSearch"
                  @click:clear="clearSearch"
                >
                  <template v-slot:append-outer>
                    <v-btn
                      icon
                      color="primary"
                      @click="performSearch"
                      :loading="searchLoading"
                    >
                      <v-icon>mdi-magnify</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <!-- Table Search Field -->
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="tableSearch"
                  label="ຄົ້ນຫາໃນຕາຕະລາງ"
                  prepend-inner-icon="mdi-table-search"
                  outlined
                  dense
                  clearable
                  hide-details
                  @input="performTableSearch"
                  @click:clear="clearTableSearch"
                ></v-text-field>
              </v-col>

              <!-- Date Filter -->
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="filters.orderDate"
                  type="date"
                  label="ວັນທີ"
                  outlined
                  dense
                  hide-details
                  @change="fetchOrders"
                ></v-text-field>
              </v-col>

              <!-- Quick Actions -->
              <v-col cols="12" md="2">
                <v-btn
                  color="primary"
                  @click="fetchOrders"
                  :loading="loading"
                  outlined
                  block
                >
                  <v-icon left>mdi-refresh</v-icon>
                  ອັບເດດຂໍ້ມູນ
                </v-btn>
              </v-col>
            </v-row>

            <!-- Quick Filter Chips -->
            <v-row v-if="hasActiveFilters" class="mt-2">
              <v-col>
                <div class="d-flex align-center flex-wrap gap-2">
                  <span class="text-caption text--secondary">ກຳລັງກັ່ນຕອງ:</span>

                  <v-chip
                    v-if="tableSearch"
                    small
                    close
                    color="purple"
                    dark
                    @click:close="clearTableSearch"
                  >
                    <v-icon left small>mdi-table-search</v-icon>
                    {{ tableSearch }}
                  </v-chip>

                  <v-chip
                    v-if="filters.orderDate"
                    small
                    close
                    color="blue"
                    dark
                    @click:close="clearFilter('orderDate')"
                  >
                    {{ formatDate(filters.orderDate) }}
                  </v-chip>

                  <v-btn x-small text color="red" @click="clearAllFilters">
                    ລົບຕົວກັ່ນທັງໝົດ
                  </v-btn>
                </div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Main Data Table -->
        <v-card elevation="2">
          <!-- Table Toolbar -->
          <v-toolbar flat color="grey lighten-4">
            <v-toolbar-title class="text-h6">
              {{ item.label }}
              <v-chip small class="ml-2" color="primary" outlined>
                {{ tableSearch ? filteredOrders.length : getTabOrdersCount(item.key) }} ລາຍການ
              </v-chip>
              <v-chip
                v-if="tableSearch && filteredOrders.length !== getTabOrdersCount(item.key)"
                small
                class="ml-1"
                color="purple"
                outlined
              >
                ຈາກ {{ getTabOrdersCount(item.key) }}
              </v-chip>
            </v-toolbar-title>
            <v-spacer></v-spacer>

            <!-- Items per page selector -->
            <div class="d-flex align-center">
              <span class="text-caption mr-2">ສະແດງ:</span>
              <v-select
                v-model="options.itemsPerPage"
                :items="[10, 25, 50, 100]"
                dense
                outlined
                hide-details
                style="max-width: 80px"
                @change="fetchOrders"
              ></v-select>
            </div>
          </v-toolbar>

          <v-data-table
            :headers="headers"
            :items="filteredOrders"
            :loading="loading"
            :items-per-page="options.itemsPerPage"
            :page.sync="currentPage"
            :footer-props="{
              'items-per-page-options': [10, 25, 50, 100],
              'items-per-page-text': 'ລາຍການຕໍ່ໜ້າ:',
              'page-text': '{0}-{1} ຈາກ {2}',
            }"
            class="elevation-0"
            hide-default-header
          >
            <!-- Custom Header -->
            <template #header="{ props: { headers } }">
              <thead>
                <tr>
                  <th
                    v-for="header in headers"
                    :key="header.value"
                    class="text-start font-weight-bold text-subtitle-2 primary--text"
                    :style="{ width: header.width }"
                  >
                    {{ header.text }}
                  </th>
                </tr>
              </thead>
            </template>

            <!-- Customer Avatar and Info -->
            <template #[`item.customer`]="{ item }">
              <div class="d-flex align-center py-2">
                <v-avatar size="40" :color="item.color" class="mr-3">
                  <img
                    :src="`http://localhost:8080/${item?.avatar}`"
                    :alt="item.product?.title"
                  />
                </v-avatar>
                <div>
                  <div class="font-weight-medium text-subtitle-2">
                    {{ item.username }}
                  </div>
                  <div class="text-caption text--secondary">
                    <v-icon small class="mr-1">mdi-phone</v-icon>
                    {{ item.phone }}
                  </div>
                </div>
              </div>
            </template>

            <!-- Order Number -->
            <template #[`item.orderNumber`]="{ item }">
              <v-chip small color="primary" outlined class="font-weight-bold">
                {{ item.orderNumber }}
              </v-chip>
            </template>

            <!-- Table Info -->
            <template #[`item.table`]="{ item }">
              <div class="text-center">
                <v-chip small color="blue" dark>
                  <v-icon left small>mdi-table-furniture</v-icon>
                  {{ item.table }}
                </v-chip>
              </div>
            </template>

            <!-- Total Amount -->
            <template #[`item.total`]="{ item }">
              <div class="text-right">
                <div class="font-weight-bold text-h6 primary--text">
                  {{ item.total }}
                </div>
                <div class="text-caption">ກິບ</div>
              </div>
            </template>

            <!-- Status -->
            <template #[`item.status`]="{ item }">
              <v-chip
                small
                :color="getStatusColor(item.status)"
                dark
                class="font-weight-bold"
              >
                <v-icon left small>{{ getStatusIcon(item.status) }}</v-icon>
                {{ getStatusText(item.status) }}
              </v-chip>
            </template>

            <!-- DateTime -->
            <template #[`item.datetime`]="{ item }">
              <div class="text-center">
                <div class="font-weight-medium">
                  <v-icon small class="mr-1">mdi-calendar</v-icon>
                  {{ formatDate(item.orderDate) }}
                </div>
                <div class="text-caption text--secondary">
                  <v-icon small class="mr-1">mdi-clock</v-icon>
                  {{ item.orderTime }}
                </div>
              </div>
            </template>

            <!-- Employee -->
            <template #[`item.employee`]="{ item }">
              <div class="text-center">
                <v-chip
                  small
                  color="teal"
                  outlined
                  v-if="item.employee !== 'ບໍ່ລະບຸ'"
                >
                  <v-icon left small>mdi-account</v-icon>
                  {{ item.employee }}
                </v-chip>
                <span v-else class="text--secondary">{{ item.employee }}</span>
              </div>
            </template>

            <!-- Actions -->
            <template #[`item.actions`]="{ item }">
              <div class="d-flex justify-center">
                <v-tooltip bottom>
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                      icon
                      small
                      color="primary"
                      v-bind="attrs"
                      v-on="on"
                      @click="viewOrderDetails(item)"
                      class="mr-1"
                    >
                      <v-icon small>mdi-eye</v-icon>
                    </v-btn>
                  </template>
                  <span>ເບິ່ງລາຍລະອຽດ</span>
                </v-tooltip>

                <v-menu bottom left offset-y>
                  <template #activator="{ on, attrs }">
                    <v-btn
                      icon
                      small
                      color="orange"
                      v-bind="attrs"
                      :disabled="
                        item.status === 'COMPLETED' || item.status === 'CANCELLED'
                      "
                      class="mr-1"
                      v-on="on"
                    >
                      <v-icon small>mdi-cog</v-icon>
                    </v-btn>
                  </template>
                  <v-list dense>
                    <v-list-item
                      v-for="status in availableStatusUpdates(item.status)"
                      :key="status.value"
                      @click="updateOrderStatus(item.id, status.value)"
                    >
                      <v-list-item-icon>
                        <v-icon small :color="status.color">{{
                          status.icon
                        }}</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title class="text-caption">{{
                          status.text
                        }}</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-menu>

                <v-tooltip bottom>
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                      icon
                      small
                      color="red"
                      v-bind="attrs"
                      v-on="on"
                      @click="confirmDelete(item)"
                      :disabled="item.status === 'COMPLETED'"
                    >
                      <v-icon small>mdi-delete</v-icon>
                    </v-btn>
                  </template>
                  <span>ລົບ</span>
                </v-tooltip>
              </div>
            </template>

            <!-- Loading -->
            <template v-slot:loading>
              <div class="text-center pa-4">
                <v-progress-circular
                  indeterminate
                  color="primary"
                  size="64"
                ></v-progress-circular>
                <div class="text-h6 mt-2">ກຳລັງໂຫຼດຂໍ້ມູນ...</div>
              </div>
            </template>

            <!-- No data -->
            <template v-slot:no-data>
              <div class="text-center pa-8">
                <v-icon large color="grey lighten-1" class="mb-4">
                  {{
                    tableSearch
                      ? 'mdi-table-search'
                      : search
                      ? 'mdi-magnify-close'
                      : 'mdi-inbox-outline'
                  }}
                </v-icon>
                <div class="text-h6 grey--text mb-2">
                  {{
                    tableSearch
                      ? 'ບໍ່ພົບຂໍ້ມູນໃນຕາຕະລາງ'
                      : search
                      ? 'ບໍ່ພົບຂໍ້ມູນທີ່ຄົ້ນຫາ'
                      : 'ບໍ່ມີຂໍ້ມູນ'
                  }}
                </div>
                <div v-if="tableSearch || search" class="text-caption grey--text">
                  ລອງປ່ຽນຄຳຄົ້ນຫາ ຫຼື ລົບຕົວກັ່ນອອກ
                </div>
              </div>
            </template>
          </v-data-table>
        </v-card>
      </v-tab-item>
    </v-tabs-items>

    <!-- Order Details Dialog -->
    <v-dialog v-model="detailsDialog" max-width="1200px" scrollable>
      <v-card v-if="selectedOrder">
        <v-card-title class="primary white--text">
          <v-icon left class="white--text">mdi-receipt</v-icon>
          ລາຍລະອຽດການສັ່ງ: {{ selectedOrder.orderNumber }}
          <v-spacer></v-spacer>
          <v-chip color="white" text-color="primary" class="mr-2">
            {{ getStatusText(orderDetails.status) }}
          </v-chip>
          <v-btn icon dark @click="detailsDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text class="pa-0">
          <v-container>
            <!-- Order Information -->
            <v-row>
              <v-col cols="12" md="6">
                <v-card outlined class="h-100">
                  <v-card-subtitle class="primary--text font-weight-bold">
                    <v-icon left color="primary">mdi-information</v-icon>
                    ຂໍ້ມູນການສັ່ງ
                  </v-card-subtitle>
                  <v-card-text>
                    <v-simple-table dense>
                      <tbody>
                        <tr>
                          <td class="font-weight-bold" width="40%">
                            ເລກທີການສັ່ງ:
                          </td>
                          <td>
                            <v-chip small color="primary" outlined>
                              {{ orderDetails.orderNumber }}
                            </v-chip>
                          </td>
                        </tr>
                        <tr>
                          <td class="font-weight-bold">ລູກຄ້າ:</td>
                          <td>
                            {{ orderDetails.customer?.username || 'ບໍ່ລະບຸ' }}
                          </td>
                        </tr>
                        <tr>
                          <td class="font-weight-bold">ໂທລະສັບ:</td>
                          <td>
                            <a
                              :href="`tel:${orderDetails.customer?.phone}`"
                              class="text-decoration-none"
                            >
                              {{ orderDetails.customer?.phone || 'ບໍ່ລະບຸ' }}
                            </a>
                          </td>
                        </tr>
                        <tr>
                          <td class="font-weight-bold">ໂຕະ:</td>
                          <td>
                            <v-chip small color="blue" dark>
                              ໂຕະເລກ
                              {{ orderDetails.table?.tableNumber || 'ບໍ່ລະບຸ' }}
                            </v-chip>
                          </td>
                        </tr>
                        <tr>
                          <td class="font-weight-bold">ພະນັກງານ:</td>
                          <td>
                            {{ orderDetails.employee?.username || 'ບໍ່ລະບຸ' }}
                          </td>
                        </tr>
                        <tr>
                          <td class="font-weight-bold">ວັນທີ-ເວລາ:</td>
                          <td>
                            {{ formatDate(orderDetails.orderDate) }}
                            {{ orderDetails.orderTime }}
                          </td>
                        </tr>
                        <tr>
                          <td class="font-weight-bold">ສະຖານະ:</td>
                          <td>
                            <v-chip
                              small
                              :color="getStatusColor(orderDetails.status)"
                              dark
                            >
                              <v-icon left small>{{
                                getStatusIcon(orderDetails.status)
                              }}</v-icon>
                              {{ getStatusText(orderDetails.status) }}
                            </v-chip>
                          </td>
                        </tr>
                      </tbody>
                    </v-simple-table>
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="6">
                <v-card outlined class="h-100">
                  <v-card-subtitle class="success--text font-weight-bold">
                    <v-icon left color="success">mdi-food</v-icon>
                    ລາຍການອາຫານ ({{
                      orderDetails.orderItems?.length || 0
                    }}
                    ລາຍການ)
                  </v-card-subtitle>
                  <v-card-text style="max-height: 400px; overflow-y: auto">
                    <div
                      v-for="(item, index) in orderDetails?.orderItems"
                      :key="item.id"
                      class="mb-3"
                    >
                      <v-row align="center" no-gutters>
                        <v-col cols="2">
                          <v-avatar size="50" rounded>
                            <img
                              :src="`http://localhost:8080/${item.product?.image}`"
                              :alt="item.product?.title"
                            />
                          </v-avatar>
                        </v-col>
                        <v-col cols="10" class="pl-3">
                          <div class="font-weight-bold">
                            {{ item.product?.title || 'ບໍ່ລະບຸ' }}
                          </div>
                          <div class="text-caption text--secondary">
                            ຈຳນວນ:
                            <span class="font-weight-bold">{{
                              item.quantity
                            }}</span>
                            ×
                            <span class="font-weight-bold">{{
                              formatNumber(item.unitPrice)
                            }}</span>
                            ກິບ
                          </div>
                          <div class="font-weight-bold text-primary">
                            ລວມ: {{ formatNumber(item.totalPrice) }} ກິບ
                          </div>
                          <div
                            v-if="item.specialInstructions"
                            class="text-caption text--secondary mt-1"
                          >
                            <v-icon small color="orange">mdi-note-text</v-icon>
                            {{ item.specialInstructions }}
                          </div>
                        </v-col>
                      </v-row>
                      <v-divider
                        v-if="index < orderDetails.orderItems.length - 1"
                        class="mt-2"
                      ></v-divider>
                    </div>

                    <v-divider class="my-3"></v-divider>
                    <v-row class="mt-3">
                      <v-col>
                        <div class="text-h6 text-right font-weight-bold">
                          ລວມທັງໝົດ:
                          <span class="primary--text text-h5">
                            {{ formatNumber(orderDetails.totalAmount) }} ກິບ
                          </span>
                        </div>
                      </v-col>
                    </v-row>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>

            <!-- Notes -->
            <v-row v-if="orderDetails.notes">
              <v-col>
                <v-card outlined>
                  <v-card-subtitle class="orange--text font-weight-bold">
                    <v-icon left color="orange">mdi-note-text</v-icon>
                    ຫມາຍເຫດ
                  </v-card-subtitle>
                  <v-card-text>
                    <div class="text-body-1">{{ orderDetails.notes }}</div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>

        <!-- Dialog Actions -->
        <v-card-actions class="pa-4">
          <v-btn color="grey" text @click="detailsDialog = false"> ປິດ </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card>
        <v-card-title class="text-h5 red--text">
          <v-icon left color="red">mdi-alert-circle</v-icon>
          ຢືນຢັນການລົບ
        </v-card-title>
        <v-card-text>
          <div class="text-body-1 mb-3">
            ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລົບການສັ່ງເລກ
            <strong class="primary--text">{{
              orderToDelete?.orderNumber
            }}</strong
            >?
          </div>
          <v-alert type="warning" dense text>
            ການກະທຳນີ້ບໍ່ສາມາດຍົກເລີກໄດ້
          </v-alert>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="deleteDialog = false">ຍົກເລີກ</v-btn>
          <v-btn color="red" @click="deleteOrder" :loading="deleting">
            <v-icon left>mdi-delete</v-icon>
            ລົບ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Success/Error Snackbars -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      timeout="4000"
      top
      right
    >
      <div class="d-flex align-center">
        <v-icon class="mr-2" dark>
          {{
            snackbar.color === 'success'
              ? 'mdi-check-circle'
              : 'mdi-alert-circle'
          }}
        </v-icon>
        {{ snackbar.message }}
      </div>
      <template v-slot:action="{ attrs }">
        <v-btn dark text v-bind="attrs" @click="snackbar.show = false">
          ປິດ
        </v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
export default {
  name: 'AdminCustomerOrders',
  data() {
    return {
      // API base URL
      apiUrl: 'http://localhost:8080/api/v1',

      // Tab management
      tab: 0,
      tabItems: [
        // { key: 'ALL', label: 'ທັງໝົດ' },
        { key: 'PENDING', label: 'ລໍຖ້າ' },
        { key: 'CONFIRMED', label: 'ຢືນຢັນ' },
        { key: 'PREPARING', label: 'ກຳລັງເຮັດ' },
        { key: 'READY', label: 'ພ້ອມເສີບ' },
        { key: 'SERVED', label: 'ເສີບແລ້ວ' },
        { key: 'COMPLETED', label: 'ສໍາເລັດ' },
        { key: 'CANCELLED', label: 'ຍົກເລີກ' },
      ],

      // Loading states
      loading: false,
      searchLoading: false,
      deleting: false,

      // Data
      customerOrders: [],
      allOrders: [], // Store all orders for counting
      totalCount: 0,

      // Filters and search
      search: '',
      tableSearch: '',
      filters: {
        orderDate: null,
        searchTerm: null,
      },

      // Table options
      options: {
        page: 1,
        itemsPerPage: 10,
        sortBy: [],
        sortDesc: [],
      },
      currentPage: 1,

      // Dialogs
      detailsDialog: false,
      deleteDialog: false,

      // Selected items
      selectedOrder: null,
      orderDetails: {},
      orderToDelete: null,

      // Snackbar
      snackbar: {
        show: false,
        message: '',
        color: 'success',
      },

      // Debounce timer
      searchTimeout: null,

      // Table headers
      headers: [
        { text: 'ລູກຄ້າ', value: 'customer', sortable: false, width: '250px' },
        {
          text: 'ເລກທີການສັ່ງ',
          value: 'orderNumber',
          sortable: false,
          width: '150px',
        },
        { text: 'ໂຕະ', value: 'table', sortable: false, width: '100px' },
        { text: 'ຍອດລວມ', value: 'total', sortable: false, width: '120px' },
        { text: 'ສະຖານະ', value: 'status', sortable: false, width: '140px' },
        {
          text: 'ວັນທີ-ເວລາ',
          value: 'datetime',
          sortable: false,
          width: '150px',
        },
        {
          text: 'ພະນັກງານ',
          value: 'employee',
          sortable: false,
          width: '120px',
        },
        {
          text: 'ການຈັດການ',
          value: 'actions',
          sortable: false,
          width: '150px',
        },
      ],
    }
  },

  computed: {
    hasActiveFilters() {
      return (
        this.filters.orderDate ||
        this.search ||
        this.tableSearch
      )
    },

    // Current tab status
    currentTabStatus() {
      return this.tabItems[this.tab]?.key
    },

    // Filtered orders for current tab
    tabOrders() {
      if (this.currentTabStatus === 'ALL') {
        return this.customerOrders
      }
      return this.customerOrders.filter(order => order.status === this.currentTabStatus)
    },

    // Filtered orders for table display (with table search)
    filteredOrders() {
      const orders = this.tabOrders

      if (!this.tableSearch || this.tableSearch.trim() === '') {
        return orders
      }

      const searchTerm = this.tableSearch.toLowerCase().trim()

      return orders.filter((order) => {
        // Search in order number
        if (
          order.orderNumber &&
          order.orderNumber.toLowerCase().includes(searchTerm)
        ) {
          return true
        }

        // Search in customer name
        if (
          order.username &&
          order.username.toLowerCase().includes(searchTerm)
        ) {
          return true
        }

        // Search in customer phone
        if (order.phone && order.phone.includes(searchTerm)) {
          return true
        }

        // Search in table number
        if (order.table && order.table.toLowerCase().includes(searchTerm)) {
          return true
        }

        // Search in employee name
        if (
          order.employee &&
          order.employee.toLowerCase().includes(searchTerm)
        ) {
          return true
        }

        // Search in status (Lao text)
        if (this.getStatusText(order.status).includes(searchTerm)) {
          return true
        }

        // Search in total amount
        if (order.total && order.total.includes(searchTerm)) {
          return true
        }

        return false
      })
    },
  },

  watch: {
    // Watch tab changes and fetch orders for the selected tab
    tab() {
      this.currentPage = 1
      this.options.page = 1
      this.fetchOrders()
    },
  },

  mounted() {
    this.fetchOrders()
    this.fetchAllOrdersForCounting()
  },

  methods: {
    // API calls
    async fetchOrders() {
      this.loading = true
      try {
        const params = new URLSearchParams({
          page: this.options.page,
          limit: this.options.itemsPerPage,
        })

        // Add status filter based on current tab
        if (this.currentTabStatus && this.currentTabStatus !== 'ALL') {
          params.append('status', this.currentTabStatus)
        }

        if (this.filters.orderDate)
          params.append('orderDate', this.filters.orderDate)
        if (this.search && this.search.trim())
          params.append('search', this.search.trim())

        const response = await fetch(
          `${this.apiUrl}/customer-orders-display?${params}`
        )
        const data = await response.json()

        this.customerOrders = data.customerOrders || []
        this.totalCount = data.totalCount || 0
        this.filters.searchTerm = data.searchTerm || null
      } catch (error) {
        this.showSnackbar('ເກີດຂໍ້ຜິດພາດໃນການໂຫຼດຂໍ້ມູນ', 'error')
        console.error('Error fetching orders:', error)
      } finally {
        this.loading = false
        this.searchLoading = false
      }
    },

    // Fetch all orders for counting purposes
    async fetchAllOrdersForCounting() {
      try {
        const response = await fetch(
          `${this.apiUrl}/customer-orders-display?page=1&limit=1000`
        )
        const data = await response.json()
        this.allOrders = data.customerOrders || []
      } catch (error) {
        console.error('Error fetching all orders for counting:', error)
      }
    },

    async fetchOrderDetails(orderId) {
      try {
        const response = await fetch(
          `${this.apiUrl}/customer-orders/${orderId}`
        )
        const data = await response.json()
        this.orderDetails = data
      } catch (error) {
        this.showSnackbar('ເກີດຂໍ້ຜິດພາດໃນການໂຫຼດລາຍລະອຽດ', 'error')
        console.error('Error fetching order details:', error)
      }
    },

    async updateOrderStatus(orderId, status) {
      try {
        // Get employee ID from cookies
        const employeeId =
          this.$cookies.get('userId') || this.$cookies.get('id')

        if (!employeeId) {
          this.showSnackbar('ບໍ່ພົບຂໍ້ມູນພະນັກງານ', 'error')
          return
        }

        // Update order status using axios
        const statusResponse = await this.$axios.patch(
          `/customer-orders/${orderId}/status`,
          {
            status,
          }
        )

        // Update employeeId to track who made the change
        const employeeResponse = await this.$axios.put(
          `/customer-orders/${orderId}`,
          {
            employeeId,
          }
        )

        if (statusResponse.status === 200 && employeeResponse.status === 200) {
          this.showSnackbar('ອັບເດດສະຖານະສຳເລັດ', 'success')

          // Refresh data
          await Promise.all([
            this.fetchOrders(),
            this.fetchAllOrdersForCounting(),
            this.$store.dispatch('foodOrder/fetchOrdersSummary'),
          ])
        } else {
          throw new Error('Failed to update order')
        }
      } catch (error) {
        this.showSnackbar('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະ', 'error')
        console.error('Error updating status:', error)
      }
    },

    async deleteOrder() {
      if (!this.orderToDelete) return

      this.deleting = true
      try {
        const response = await fetch(
          `${this.apiUrl}/customer-orders/${this.orderToDelete.id}`,
          {
            method: 'DELETE',
          }
        )

        if (response.ok) {
          this.showSnackbar('ລົບການສັ່ງສຳເລັດ', 'success')
          this.fetchOrders()
          this.fetchAllOrdersForCounting()
          this.deleteDialog = false
          this.orderToDelete = null
        } else {
          throw new Error('Failed to delete order')
        }
      } catch (error) {
        this.showSnackbar('ເກີດຂໍ້ຜິດພາດໃນການລົບ', 'error')
        console.error('Error deleting order:', error)
      } finally {
        this.deleting = false
      }
    },

    // Tab helper methods
    getTabCount(tabKey) {
      if (tabKey === 'ALL') {
        return this.allOrders.length
      }
      return this.allOrders.filter(order => order.status === tabKey).length
    },

    getTabOrdersCount(tabKey) {
      if (tabKey === 'ALL') {
        return this.customerOrders.length
      }
      return this.customerOrders.filter(order => order.status === tabKey).length
    },

    // UI methods
    async viewOrderDetails(order) {
      this.selectedOrder = order
      await this.fetchOrderDetails(order.id)
      this.detailsDialog = true
    },

    confirmDelete(order) {
      this.orderToDelete = order
      this.deleteDialog = true
    },

    performTableSearch() {
      // Reset to first page when searching in table
      this.currentPage = 1
    },

    clearTableSearch() {
      this.tableSearch = ''
      this.currentPage = 1
    },

    performSearch() {
      this.searchLoading = true
      this.options.page = 1
      this.fetchOrders()
    },

    debounceSearch() {
      this.searchLoading = true
      clearTimeout(this.searchTimeout)
      this.searchTimeout = setTimeout(() => {
        this.options.page = 1
        this.fetchOrders()
      }, 800)
    },

    clearSearch() {
      this.search = ''
      this.filters.searchTerm = null
      this.options.page = 1
      this.currentPage = 1
      this.fetchOrders()
    },

    clearFilter(filterType) {
      this.filters[filterType] = null
      this.options.page = 1
      this.fetchOrders()
    },

    clearAllFilters() {
      this.search = ''
      this.tableSearch = ''
      this.filters = {
        orderDate: null,
        searchTerm: null,
      }
      this.options.page = 1
      this.currentPage = 1
      this.fetchOrders()
    },

    showSnackbar(message, color = 'success') {
      this.snackbar = {
        show: true,
        message,
        color,
      }
    },

    // Helper methods
    getStatusColor(status) {
      const colors = {
        PENDING: 'orange',
        CONFIRMED: 'blue',
        PREPARING: 'purple',
        READY: 'indigo',
        SERVED: 'teal',
        COMPLETED: 'green',
        CANCELLED: 'red',
      }
      return colors[status] || 'grey'
    },

    getStatusIcon(status) {
      const icons = {
        PENDING: 'mdi-clock-outline',
        CONFIRMED: 'mdi-check-circle',
        PREPARING: 'mdi-chef-hat',
        READY: 'mdi-clock-check',
        SERVED: 'mdi-silverware',
        COMPLETED: 'mdi-check-all',
        CANCELLED: 'mdi-cancel',
      }
      return icons[status] || 'mdi-help-circle'
    },

    getStatusText(status) {
      const statusMap = {
        PENDING: 'ລໍຖ້າ',
        CONFIRMED: 'ຢືນຢັນ',
        PREPARING: 'ກຳລັງເຮັດ',
        READY: 'ພ້ອມເສີບ',
        SERVED: 'ເສີບແລ້ວ',
        COMPLETED: 'ສໍາເລັດ',
        CANCELLED: 'ຍົກເລີກ',
      }
      return statusMap[status] || status
    },

    availableStatusUpdates(currentStatus) {
      const statusFlow = {
        PENDING: [
          {
            value: 'CONFIRMED',
            text: 'ຢືນຢັນ',
            color: 'blue',
            icon: 'mdi-check',
          },
          {
            value: 'CANCELLED',
            text: 'ຍົກເລີກ',
            color: 'red',
            icon: 'mdi-cancel',
          },
        ],
        CONFIRMED: [
          {
            value: 'PREPARING',
            text: 'ເລີ່ມເຮັດ',
            color: 'purple',
            icon: 'mdi-chef-hat',
          },
          {
            value: 'CANCELLED',
            text: 'ຍົກເລີກ',
            color: 'red',
            icon: 'mdi-cancel',
          },
        ],
        PREPARING: [
          {
            value: 'READY',
            text: 'ພ້ອມເສີບ',
            color: 'indigo',
            icon: 'mdi-clock-check',
          },
        ],
        READY: [
          {
            value: 'SERVED',
            text: 'ເສີບແລ້ວ',
            color: 'teal',
            icon: 'mdi-silverware',
          },
        ],
      }
      return statusFlow[currentStatus] || []
    },

    formatNumber(number) {
      return new Intl.NumberFormat('en-US').format(parseFloat(number || 0))
    },

    formatDate(dateString) {
      if (!dateString) return 'ບໍ່ລະບຸ'
      const date = new Date(dateString)
      return date.toLocaleDateString('lo-LA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
    },
  },
}
</script>

