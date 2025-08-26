<template>
  <div class="restaurant-order-container ma-0 pa-0">
    <!-- Header Section -->
    <div class="header-section mb-n1">
      <div class="page-title">
        <v-icon large color="primary" class="mr-3">mdi-clipboard-list</v-icon>
        <h2 class="primary--text">ການຈັດການສັ່ງຊື້ອາຫານ</h2>
      </div>
      <!-- Print Dialog -->
      <v-dialog
        v-model="printDialog"
        fullscreen
        style="background-color: gainsboro"
      >
        <restaurant-order-bill-print
          v-if="orderToPrint"
          :order="orderToPrint"
          @close="printDialog = false"
        />
      </v-dialog>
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

    <!-- Search and Filter Section -->
    <v-card class="filter-card mb-4" elevation="1">
      <v-card-text>
        <v-row align="center">
          <v-col cols="12" md="3">
            <v-text-field
              v-model="searchText"
              label="ຄົ້ນຫາ Order, ຜູ້ສະໜອງ, ພະນັກງານ..."
              prepend-inner-icon="mdi-magnify"
              outlined
              dense
              clearable
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="3">
            <v-autocomplete
              v-model="supplierFilter"
              :items="supplierOptions"
              :loading="loadingSuppliers"
              :search-input.sync="supplierSearch"
              label="ຜູ້ສະໜອງ"
              prepend-inner-icon="mdi-store"
              outlined
              dense
              clearable
              hide-details
              @update:search-input="handleSupplierSearch"
              @click:clear="clearSupplierSearch"
            >
              <template #item="{ item }">
                <v-list-item-avatar v-if="item.image">
                  <v-img :src="item.image" :alt="item.text"></v-img>
                </v-list-item-avatar>
                <v-list-item-avatar v-else color="grey lighten-2">
                  <v-icon>mdi-store</v-icon>
                </v-list-item-avatar>
                <v-list-item-content>
                  <v-list-item-title>{{ item.text }}</v-list-item-title>
                  <v-list-item-subtitle>{{
                    item.subtitle
                  }}</v-list-item-subtitle>
                </v-list-item-content>
              </template>
            </v-autocomplete>
          </v-col>
          <v-col cols="12" md="2">
            <v-text-field
              v-model="orderDateFilter"
              label="ວັນທີສັ່ງ"
              type="date"
              outlined
              dense
              clearable
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="2">
            <div class="d-flex gap-2">
              <v-btn
                color="primary"
                @click="searchOrders"
                :loading="loading"
                class="flex-grow-1"
              >
                <v-icon small class="mr-1">mdi-magnify</v-icon>
                ຄົ້ນຫາ
              </v-btn>
              <v-btn
                color="success"
                to="restaurant-orders/create"
                class="flex-grow-1"
              >
                <v-icon small class="mr-1">mdi-plus</v-icon>
                ສັ່ງຊື້ອາຫານ
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- View Toggle -->
    <div class="d-flex justify-space-between align-center mb-4">
      <div class="d-flex align-center">
        <v-icon class="mr-2">mdi-view-list</v-icon>
        <span class="text-h6">{{ getCurrentTabLabel() }}</span>
      </div>
      <div class="d-flex align-center">
        <span class="text-caption mr-2"
          >ທັງໝົດ: {{ filteredOrders.length }} Order</span
        >
        <v-select
          v-model="pageSize"
          :items="[10, 25, 50, 100]"
          label="ຈຳນວນຕໍ່ໜ້າ"
          dense
          outlined
          hide-details
          style="max-width: 120px"
          @change="changePage(1)"
        ></v-select>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center my-10">
      <v-progress-circular
        indeterminate
        color="primary"
        size="64"
      ></v-progress-circular>
      <div class="mt-3 text-h6">ກຳລັງໂຫລດຂໍ້ມູນ...</div>
    </div>

    <!-- List View -->
    <div v-if="!loading">
      <v-data-table
        :headers="tableHeaders"
        :items="paginatedOrders"
        :loading="loading"
        hide-default-footer
        class="elevation-2"
      >
        <template #[`item.id`]="{ item }">
          <div class="font-weight-bold">#{{ item.id }}</div>
        </template>

        <template #[`item.supplier`]="{ item }">
          <div class="d-flex align-center">
            <v-avatar size="32" class="mr-2">
              <img
                v-if="getSupplierImage(item.supplierId)"
                :src="`http://localhost:8080/${getSupplierImage(
                  item.supplierId
                )}`"
                alt="Supplier Image"
              />
              <v-icon v-else>mdi-store</v-icon>
            </v-avatar>
            <div>
              <div class="font-weight-medium">
                {{ getSupplierName(item.supplierId) }}
              </div>
              <div class="text-caption text--secondary">
                {{ getSupplierContact(item.supplierId) }}
              </div>
            </div>
          </div>
        </template>

        <template #[`item.employee`]="{ item }">
          <div class="d-flex align-center">
            <v-avatar size="32" class="mr-2">
              <v-img
                v-if="getEmployeeImage(item.employeeId)"
                :src="`http://localhost:8080/${getEmployeeImage(
                  item.employeeId
                )}`"
                alt="Employee Image"
              >
                <template #placeholder>
                  <v-row
                    class="fill-height ma-0"
                    align="center"
                    justify="center"
                  >
                    <v-progress-circular
                      indeterminate
                      color="grey lighten-5"
                    ></v-progress-circular>
                  </v-row>
                </template>
              </v-img>
              <v-icon v-else>mdi-account</v-icon>
            </v-avatar>
            <span>{{ getEmployeeName(item.employeeId) }}</span>
          </div>
        </template>

        <template #[`item.status`]="{ item }">
          <v-chip
            :color="getStatusColor(item.status)"
            text-color="white"
            small
            label
          >
            {{ getStatusText(item.status) }}
          </v-chip>
        </template>

        <template #[`item.items`]="{ item }">
          <div class="text-center">
            <v-chip small outlined>
              {{ (item.restaurantOrderItems || item.orderItems || []).length }}
              ລາຍການ
            </v-chip>
          </div>
        </template>

        <template #[`item.total`]="{ item }">
          <div class="text-right font-weight-bold primary--text">
            {{ formatCurrency(calculateOrderTotal(item)) }}
          </div>
        </template>

        <template #[`item.deliveryDate`]="{ item }">
          {{ formatDate(item.expectedDeliveryDate) }}
        </template>

        <template #[`item.actions`]="{ item }">
          <div class="d-flex">
            <v-btn small icon color="info" @click="openViewDialog(item)">
              <v-icon small>mdi-eye</v-icon>
            </v-btn>
            <v-btn
              v-if="item?.status == 'PENDING'"
              small
              icon
              color="primary"
              @click="openEditDialog(item)"
            >
              <v-icon small>mdi-pencil</v-icon>
            </v-btn>
            <v-btn
              v-if="item.status !== 'SHIPPED' && item.status !== 'COMPLETED'"
              small
              icon
              :color="getStatusActionColor(item.status)"
              @click="openStatusDialog(item)"
            >
              <v-icon small>{{ getStatusActionIcon(item.status) }}</v-icon>
            </v-btn>
            <v-btn
              v-if="item.status === 'SHIPPED'"
              small
              icon
              color="green"
              @click="openReceiveDialog(item)"
            >
              <v-icon small>mdi-package-down</v-icon>
            </v-btn>
            <v-btn small icon color="grey" @click="openPrintDialog(item)">
              <v-icon small>mdi-printer</v-icon>
            </v-btn>
            <v-btn
              v-if="item.status === 'CANCELLED'"
              small
              icon
              color="red"
              @click="openDeleteDialog(item)"
            >
              <v-icon small>mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>
      </v-data-table>

      <!-- Empty State -->
      <div
        v-if="!loading && filteredOrders.length === 0"
        class="text-center my-10"
      >
        <v-icon size="120" color="grey lighten-2"
          >mdi-clipboard-text-off</v-icon
        >
        <h3 class="grey--text mt-4 mb-2">
          ບໍ່ມີຂໍ້ມູນ Order ໃນ{{ getCurrentTabLabel() }}
        </h3>
        <p class="grey--text mb-4">ເລີ່ມຕົ້ນໂດຍການສ້າງ Order ໃໝ່</p>
        <v-btn color="primary" large @click="openCreateDialog">
          <v-icon class="mr-2">mdi-plus</v-icon>
          ສ້າງ Order ໃໝ່
        </v-btn>
      </div>

      <!-- Pagination -->
      <div v-if="totalPaginationPages > 1" class="d-flex justify-center mt-6">
        <v-pagination
          v-model="currentPage"
          :length="totalPaginationPages"
          @input="changePage"
          circle
          :total-visible="7"
        ></v-pagination>
      </div>

      <!-- View Order Dialog -->
      <v-dialog v-model="viewDialog" max-width="1000px" scrollable>
        <v-card v-if="selectedOrder">
          <v-card-title class="primary white--text">
            <v-icon class="mr-2" color="white">mdi-eye</v-icon>
            ລາຍລະອຽດ Order #{{ selectedOrder.id }}
            <v-spacer></v-spacer>
            <v-chip
              :color="getStatusColor(selectedOrder.status)"
              text-color="white"
              label
            >
              {{ getStatusText(selectedOrder.status) }}
            </v-chip>
          </v-card-title>

          <v-card-text class="py-4">
            <v-row>
              <v-col cols="12" md="8">
                <!-- Order Information -->
                <v-card outlined class="mb-4">
                  <v-card-title class="pb-2">
                    <v-icon class="mr-2">mdi-information</v-icon>
                    ຂໍ້ມູນ Order
                  </v-card-title>
                  <v-card-text>
                    <v-row>
                      <v-col cols="12" md="6">
                        <div class="info-group">
                          <div class="info-label">ຜູ້ສະໜອງ</div>
                          <div class="d-flex align-center">
                            <v-avatar size="50" class="mr-2">
                              <v-img
                                v-if="selectedOrder?.supplierId"
                                :src="`http://localhost:8080/${selectedOrder?.supplier?.avatar}`"
                              ></v-img>
                              <v-icon v-else>mdi-store</v-icon>
                            </v-avatar>
                            <div>
                              <div class="font-weight-medium">
                                {{ getSupplierName(selectedOrder.supplierId) }}
                              </div>
                              <div class="text-caption">
                                {{
                                  getSupplierContact(selectedOrder.supplierId)
                                }}
                              </div>
                            </div>
                          </div>
                        </div>
                      </v-col>

                      <v-col cols="12" md="6">
                        <div class="info-group">
                          <div class="info-label">ພະນັກງານ</div>
                          <div class="d-flex align-center">
                            <v-avatar size="50" class="mr-2">
                              <v-img
                                v-if="
                                  getEmployeeImage(selectedOrder.employeeId)
                                "
                                :src="`http://localhost:8080/${getEmployeeImage(
                                  selectedOrder.employeeId
                                )}`"
                                alt="Employee Image"
                              ></v-img>
                              <v-icon v-else>mdi-account</v-icon>
                            </v-avatar>
                            <span class="font-weight-medium">{{
                              getEmployeeName(selectedOrder.employeeId)
                            }}</span>
                          </div>
                        </div>
                      </v-col>

                      <v-col cols="12" md="6">
                        <div class="info-group">
                          <div class="info-label">ວັນທີສັ່ງ</div>
                          <div class="info-value">
                            {{ formatDate(selectedOrder.orderDate) }}
                          </div>
                        </div>
                      </v-col>

                      <v-col cols="12" md="6">
                        <div class="info-group">
                          <div class="info-label">ວັນທີຄາດວ່າຈະໄດ້ຮັບ</div>
                          <div class="info-value">
                            {{ formatDate(selectedOrder.expectedDeliveryDate) }}
                          </div>
                        </div>
                      </v-col>

                      <v-col v-if="selectedOrder?.notes" cols="12">
                        <div class="info-group">
                          <div class="info-label">ໝາຍເຫດ</div>
                          <div class="info-value">
                            {{ selectedOrder?.notes }}
                          </div>
                        </div>
                      </v-col>
                    </v-row>
                  </v-card-text>
                </v-card>

                <!-- Order Items -->
                <v-card outlined>
                  <v-card-title class="pb-2">
                    <v-icon class="mr-2">mdi-package-variant</v-icon>
                    ລາຍການສິນຄ້າ ({{
                      (
                        selectedOrder.restaurantOrderItems ||
                        selectedOrder.orderItems ||
                        []
                      ).length
                    }}
                    ລາຍການ)
                  </v-card-title>
                  <v-card-text>
                    <div
                      v-for="(
                        item, index
                      ) in selectedOrder.restaurantOrderItems ||
                      selectedOrder.orderItems ||
                      []"
                      :key="index"
                      class="mb-3"
                    >
                      <v-card outlined>
                        <v-card-text>
                          <v-row align="center">
                            <v-col cols="12" md="6">
                              <div class="d-flex align-center">
                                <v-avatar size="50" class="mr-2">
                                  <img
                                    v-if="item?.image"
                                    :src="`http://localhost:8080/${item.image}`"
                                  />
                                  <v-icon v-else>mdi-package</v-icon>
                                </v-avatar>
                                <div>
                                  <div class="font-weight-medium">
                                    {{ getProductName(item.productId) }}
                                  </div>
                                  <div class="text-caption text--secondary">
                                    {{ getProductDescription(item.productId) }}
                                  </div>
                                </div>
                              </div>
                            </v-col>
                            <v-col cols="6" md="2" class="text-center">
                              <div class="text-caption">ຈຳນວນ</div>
                              <div class="text-h6">
                                {{ item.quantityOrdered }}
                              </div>
                            </v-col>
                            <v-col cols="6" md="2" class="text-center">
                              <div class="text-caption">ລາຄາ/ຫນ່ວຍ</div>
                              <div class="text-body-1">
                                {{ formatCurrency(item.unitPrice) }}
                              </div>
                            </v-col>
                            <v-col cols="12" md="2" class="text-center">
                              <div class="text-caption">ລວມ</div>
                              <div
                                class="text-h6 primary--text font-weight-bold"
                              >
                                {{
                                  formatCurrency(
                                    item.quantityOrdered * item.unitPrice
                                  )
                                }}
                              </div>
                            </v-col>
                          </v-row>
                          <v-row v-if="item.expiryDate">
                            <v-col cols="12">
                              <div class="text-caption">
                                <v-icon small class="mr-1"
                                  >mdi-calendar-clock</v-icon
                                >
                                ວັນໝົດອາຍຸ: {{ formatDate(item.expiryDate) }}
                              </div>
                            </v-col>
                          </v-row>
                        </v-card-text>
                      </v-card>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>

              <!-- Order Summary -->
              <v-col cols="12" md="4">
                <v-card outlined class="sticky-summary">
                  <v-card-title class="pb-2">
                    <v-icon class="mr-2">mdi-calculator</v-icon>
                    ສະຫຼຸບ Order
                  </v-card-title>
                  <v-card-text>
                    <div class="summary-item">
                      <span>ຈຳນວນລາຍການ:</span>
                      <span class="font-weight-bold">{{
                        (
                          selectedOrder.restaurantOrderItems ||
                          selectedOrder.orderItems ||
                          []
                        ).length
                      }}</span>
                    </div>
                    <div class="summary-item">
                      <span>ຈຳນວນສິນຄ້າລວມ:</span>
                      <span class="font-weight-bold">{{
                        getTotalQuantity(selectedOrder)
                      }}</span>
                    </div>
                    <v-divider class="my-3"></v-divider>
                    <div class="summary-total">
                      <div class="text-h5 primary--text font-weight-bold">
                        {{ formatCurrency(calculateOrderTotal(selectedOrder)) }}
                      </div>
                      <div class="text-caption">ລວມທັງໝົດ</div>
                    </div>

                    <!-- Quick Actions -->
                    <v-divider class="my-4"></v-divider>
                    <div class="quick-actions">
                      <v-btn
                        block
                        color="primary"
                        class="mb-2"
                        :disabled="selectedOrder.status !== 'PENDING'"
                        @click="openEditDialog(selectedOrder)"
                      >
                        <v-icon class="mr-2">mdi-pencil</v-icon>
                        ແກ້ໄຂ Order
                      </v-btn>
                      <v-btn
                        v-if="selectedOrder.status !== 'SHIPPED'"
                        block
                        :color="getStatusActionColor(selectedOrder.status)"
                        class="mb-2 white--text"
                        @click="openStatusDialog(selectedOrder)"
                      >
                        <v-icon class="mr-2">{{
                          getStatusActionIcon(selectedOrder.status)
                        }}</v-icon>
                        ປ່ຽນສະຖານະ
                      </v-btn>
                      <v-btn
                        v-if="selectedOrder.status === 'SHIPPED'"
                        block
                        color="green"
                        class="mb-2 white--text"
                        @click="openReceiveDialog(selectedOrder)"
                      >
                        <v-icon class="mr-2">mdi-package-down</v-icon>
                        ຮັບເຂົ້າສິນຄ້າ
                      </v-btn>
                      <v-btn
                        block
                        color="grey"
                        class="mb-2 white--text"
                        @click="openPrintDialog(selectedOrder)"
                      >
                        <v-icon class="mr-2">mdi-printer</v-icon>
                        ພິມບິນ
                      </v-btn>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>

          <v-divider></v-divider>
          <v-card-actions class="pa-4">
            <v-spacer></v-spacer>
            <v-btn color="grey" outlined @click="viewDialog = false">
              <v-icon class="mr-2">mdi-close</v-icon>
              ປິດ
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Status Dialog -->
      <v-dialog v-model="statusDialog" max-width="500px">
        <v-card>
          <v-card-title class="primary white--text">
            <v-icon class="mr-2" color="white">mdi-swap-horizontal</v-icon>
            ປ່ຽນສະຖານະ Order
          </v-card-title>

          <v-card-text class="py-4">
            <div class="text-center mb-4">
              <div class="text-h6 font-weight-bold">
                Order #{{ selectedOrder?.id }}
              </div>
              <div class="text-body-2 grey--text">
                ສະຖານະປັດຈຸບັນ: {{ getStatusText(selectedOrder?.status) }}
              </div>
            </div>
            <v-select
              v-model="newStatus"
              :items="getAvailableStatusOptions(selectedOrder?.status)"
              label="ເລືອກສະຖານະໃໝ່"
              outlined
              dense
            >
              <template #item="{ item }">
                <v-list-item-content>
                  <v-list-item-title>
                    <v-chip
                      :color="getStatusColor(item.value)"
                      text-color="white"
                      small
                      class="mr-2"
                    >
                      {{ item.text }}
                    </v-chip>
                  </v-list-item-title>
                </v-list-item-content>
              </template>
            </v-select>
          </v-card-text>

          <v-divider></v-divider>
          <v-card-actions class="pa-4">
            <v-spacer></v-spacer>
            <v-btn color="grey" outlined @click="statusDialog = false">
              ຍົກເລີກ
            </v-btn>
            <v-btn
              color="primary"
              @click="updateOrderStatus"
              :loading="loading"
              :disabled="!newStatus"
            >
              <v-icon class="mr-2">mdi-check</v-icon>
              ບັນທຶກ
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Receive Dialog -->
      <v-dialog v-model="receiveDialog" max-width="800px" scrollable>
        <v-card>
          <v-card-title class="green white--text">
            <v-icon class="mr-2" color="white">mdi-package-down</v-icon>
            ຮັບເຂົ້າສິນຄ້າ - Order #{{ selectedOrder?.id }}
          </v-card-title>

          <v-card-text class="py-4">
            <div class="text-body-1 mb-4 grey--text">
              ກະລຸນາກວດສອບແລະຢືນຍັນຈຳນວນສິນຄ້າທີ່ໄດ້ຮັບ
            </div>

            <div
              v-for="(item, index) in receiveItems"
              :key="index"
              class="mb-4"
            >
              <v-card outlined :class="{ 'green lighten-5': item.isReceived }">
                <v-card-text>
                  <v-row align="center">
                    <v-col cols="12" md="6">
                      <div class="d-flex align-center">
                        <v-avatar size="40" class="mr-3">
                          <v-img
                            v-if="getProductImage(item.productId)"
                            :src="getProductImage(item.productId)"
                          ></v-img>
                          <v-icon v-else>mdi-package</v-icon>
                        </v-avatar>
                        <div>
                          <div class="font-weight-medium">
                            {{ getProductName(item.productId) }}
                          </div>
                          <div class="text-caption">
                            ສັ່ງ: {{ item.quantityOrdered }} ຫນ່ວຍ
                          </div>
                        </div>
                      </div>
                    </v-col>

                    <v-col cols="12" md="3">
                      <v-text-field
                        v-model.number="item.quantityReceived"
                        label="ຈຳນວນທີ່ຮັບ"
                        type="number"
                        :max="item.quantityOrdered"
                        :min="0"
                        outlined
                        dense
                        :disabled="!item.isReceived"
                      ></v-text-field>
                    </v-col>

                    <v-col cols="12" md="3">
                      <v-checkbox
                        v-model="item.isReceived"
                        label="ຮັບແລ້ວ"
                        @change="toggleReceiveItem(item)"
                        color="green"
                      ></v-checkbox>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </div>

            <v-alert
              v-if="getReceivedItemsCount() === 0"
              type="warning"
              outlined
            >
              ກະລຸນາເລືອກລາຍການທີ່ຕ້ອງການຮັບເຂົ້າ
            </v-alert>
          </v-card-text>

          <v-divider></v-divider>
          <v-card-actions class="pa-4">
            <div class="text-body-2 grey--text">
              ຮັບແລ້ວ: {{ getReceivedItemsCount() }}/{{ receiveItems.length }}
              ລາຍການ
            </div>
            <v-spacer></v-spacer>
            <v-btn color="grey" outlined @click="receiveDialog = false">
              ຍົກເລີກ
            </v-btn>
            <v-btn
              color="green"
              @click="receiveDelivery"
              :loading="loading"
              :disabled="getReceivedItemsCount() === 0"
            >
              <v-icon class="mr-2">mdi-check</v-icon>
              ຢືນຍັນການຮັບ
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Delete Dialog -->
      <v-dialog v-model="deleteDialog" max-width="500px">
        <v-card>
          <v-card-title class="red white--text">
            <v-icon class="mr-2" color="white">mdi-delete</v-icon>
            ລົບ Order
          </v-card-title>

          <v-card-text class="py-6 text-center">
            <v-icon size="80" color="red lighten-2" class="mb-4"
              >mdi-delete-alert</v-icon
            >
            <div class="text-h6 mb-2">
              ທ່ານຕ້ອງການລົບ Order #{{ selectedOrder?.id }} ບໍ?
            </div>
            <div class="text-body-2 grey--text">
              ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້!
            </div>
          </v-card-text>

          <v-divider></v-divider>
          <v-card-actions class="pa-4">
            <v-spacer></v-spacer>
            <v-btn color="grey" outlined @click="deleteDialog = false">
              ຍົກເລີກ
            </v-btn>
            <v-btn color="red" :loading="loading" @click="deleteOrder">
              <v-icon class="mr-2">mdi-delete</v-icon>
              ລົບ
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
  </div>
</template>

<script>
import './restaurant-orders.css'

export default {
  name: 'RestaurantOrderModern',
  data() {
    return {
      tab: 0, // Current active tab
      printDialog: false,
      orderToPrint: null,
      loading: false,
      loadingSuppliers: false,
      supplierSearch: '',
      lastSupplierSearch: '',
      viewDialog: false,
      statusDialog: false,
      receiveDialog: false,
      deleteDialog: false,
      selectedOrder: null,
      newStatus: '',
      searchText: '',
      supplierFilter: '',
      orderDateFilter: '',
      currentPage: 1,
      pageSize: 12,
      receiveItems: [],
      // Tab items for status filtering
      tabItems: [
        { key: 'PENDING', label: 'ລໍຖ້າ' },
        { key: 'CONFIRMED', label: 'ຢືນຍັນແລ້ວ' },
        { key: 'SHIPPED', label: 'ສົ່ງຮອດສາງແລ້ວ' },
        { key: 'DELIVERED', label: 'ໄດ້ຮັບແລ້ວ' },
        { key: 'COMPLETED', label: 'ສຳເລັດ' },
        { key: 'CANCELLED', label: 'ຍົກເລີກ' },
        // { key: 'ALL', label: 'ທັງໝົດ' },
      ],
      statusOptions: [
        { text: 'ລໍຖ້າ', value: 'PENDING' },
        { text: 'ຢືນຍັນແລ້ວ', value: 'CONFIRMED' },
        { text: 'ສົ່ງແລ້ວ', value: 'SHIPPED' },
        { text: 'ໄດ້ຮັບແລ້ວ', value: 'DELIVERED' },
        { text: 'ສຳເລັດ', value: 'COMPLETED' },
        { text: 'ຍົກເລີກ', value: 'CANCELLED' },
      ],
      tableHeaders: [
        { text: 'Order ID', value: 'id', width: '100px' },
        { text: 'ຜູ້ສະໜອງ', value: 'supplier', width: '200px' },
        { text: 'ພະນັກງານ', value: 'employee', width: '150px' },
        { text: 'ສະຖານະ', value: 'status', width: '120px' },
        { text: 'ລາຍການ', value: 'items', width: '100px' },
        { text: 'ລວມເງິນ', value: 'total', width: '120px' },
        { text: 'ກຳນົດສົ່ງ', value: 'deliveryDate', width: '120px' },
        {
          text: 'ການດຳເນີນການ',
          value: 'actions',
          width: '200px',
          sortable: false,
        },
      ],
    }
  },
  computed: {
    orders() {
      return this.$store.state.restaurantOrder?.orders || []
    },
    totalPages() {
      return this.$store.state.restaurantOrder?.totalPages || 1
    },
    totalCount() {
      return this.$store.state.restaurantOrder?.totalCount || 0
    },
    suppliers() {
      return this.$store.state.restaurantOrder?.suppliers || []
    },
    employees() {
      return this.$store.state.restaurantOrder?.employees || []
    },
    products() {
      return this.$store.state.restaurantOrder?.products || []
    },
    // Filter orders based on active tab
    filteredOrders() {
      const currentTab = this.tabItems[this.tab]
      if (!currentTab || currentTab.key === 'ALL') {
        return this.orders
      }
      return this.orders.filter((order) => order.status === currentTab.key)
    },
    // Pagination for filtered orders
    paginatedOrders() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.filteredOrders.slice(start, end)
    },
    // Calculate total pages for pagination
    totalPaginationPages() {
      return Math.ceil(this.filteredOrders.length / this.pageSize)
    },
    quickStats() {
      const orders = this.orders
      return [
        {
          title: 'ລໍຖ້າ',
          value: orders.filter((o) => o.status === 'PENDING').length,
          icon: 'mdi-clock-outline',
          color: 'orange',
        },
        {
          title: 'ຢືນຍັນແລ້ວ',
          value: orders.filter((o) => o.status === 'CONFIRMED').length,
          icon: 'mdi-check-circle',
          color: 'blue',
        },
        {
          title: 'ສົ່ງແລ້ວ',
          value: orders.filter((o) => o.status === 'SHIPPED').length,
          icon: 'mdi-truck',
          color: 'purple',
        },
        {
          title: 'ສຳເລັດ',
          value: orders.filter((o) => o.status === 'COMPLETED').length,
          icon: 'mdi-check-all',
          color: 'green',
        },
      ]
    },
    supplierOptions() {
      try {
        const suppliers = this.suppliers
        return suppliers.map((s) => ({
          text: s.companyName || s.company_name || s.name || `Supplier ${s.id}`,
          value: s.id,
          subtitle: this.getSupplierSubtitle(s),
          image: s.avatar || null,
        }))
      } catch (error) {
        console.warn('Error getting supplier options:', error)
        return []
      }
    },
  },
  watch: {
    '$store.state.restaurantOrder.loading': {
      handler(newVal) {
        this.loading = newVal || false
      },
      immediate: true,
    },
    // Reset pagination when tab changes
    tab() {
      this.currentPage = 1
    },
  },
  created() {
    this.searchSuppliersDebounced = this.debounce(this.searchSuppliers, 800)
    this.lastSupplierSearch = ''
  },
  mounted() {
    this.loadInitialData()
  },
  methods: {
    // Get count for each tab
    getTabCount(tabKey) {
      if (tabKey === 'ALL') {
        return this.orders.length
      }
      return this.orders.filter((order) => order.status === tabKey).length
    },
    // Get current tab label
    getCurrentTabLabel() {
      const currentTab = this.tabItems[this.tab]
      return currentTab ? currentTab.label : 'ທັງໝົດ'
    },
    // All your existing methods from the original file
    debounce(func, wait) {
      let timeout
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout)
          func.apply(this, args)
        }
        clearTimeout(timeout)
        timeout = setTimeout(later, wait)
      }
    },
    getSupplierSubtitle(supplier) {
      const parts = []
      if (supplier.contactPerson)
        parts.push(`ຜູ້ຕິດຕໍ່: ${supplier.contactPerson}`)
      if (supplier.phone) parts.push(`ໂທ: ${supplier.phone}`)
      if (supplier.email) parts.push(supplier.email)
      return parts.join(' | ')
    },
    getSupplierImage(supplierId) {
      const supplier = this.suppliers.find((s) => s.id === supplierId)
      return supplier?.avatar || supplier?.logo || null
    },
    getEmployeeImage(employeeId) {
      const employee = this.employees.find((e) => e.id === employeeId)
      return employee?.image || employee?.avatar || null
    },
    getProductImage(productId) {
      const product = this.products.find((p) => p.id === productId)
      return product?.image || product?.thumbnail || null
    },
    getSupplierContact(supplierId) {
      const supplier = this.suppliers.find((s) => s.id === supplierId)
      return supplier?.phone || supplier?.email || ''
    },
    getProductDescription(productId) {
      const product = this.products.find((p) => p.id === productId)
      return product?.description || product?.category || ''
    },
    getTotalQuantity(order) {
      const items = order.restaurantOrderItems || order.orderItems || []
      return items.reduce(
        (total, item) => total + (item.quantityOrdered || 0),
        0
      )
    },
    getReceivedItemsCount() {
      return this.receiveItems.filter((item) => item.isReceived).length
    },
    getAvailableStatusOptions(currentStatus) {
      const statusFlow = {
        PENDING: ['CONFIRMED', 'CANCELLED'],
        CONFIRMED: ['SHIPPED', 'CANCELLED'],
        SHIPPED: ['DELIVERED', 'CANCELLED'],
        DELIVERED: ['COMPLETED'],
        COMPLETED: [],
        CANCELLED: ['PENDING'],
      }
      const availableStatuses = statusFlow[currentStatus] || []
      return this.statusOptions.filter((option) =>
        availableStatuses.includes(option.value)
      )
    },
    async loadInitialData() {
      await Promise.all([
        this.$store.dispatch('restaurantOrder/getAllOrders'),
        this.$store.dispatch('restaurantOrder/loadEmployees'),
        this.$store.dispatch('restaurantOrder/loadProducts'),
      ])
      await this.loadDefaultSuppliers()
    },
    formatDate(date) {
      if (!date) return '-'
      return new Date(date).toLocaleDateString('lo-LA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
    },
    formatCurrency(amount) {
      if (!amount) return '0 ກີບ'
      return new Intl.NumberFormat('lo-LA').format(amount) + ' ກີບ'
    },
    getStatusColor(status) {
      const colors = {
        PENDING: 'orange',
        CONFIRMED: 'blue',
        SHIPPED: 'purple',
        DELIVERED: 'green',
        COMPLETED: 'success',
        CANCELLED: 'red',
      }
      return colors[status] || 'grey'
    },
    getStatusText(status) {
      const statusTexts = {
        PENDING: 'ລໍຖ້າ',
        CONFIRMED: 'ຢືນຍັນແລ້ວ',
        SHIPPED: 'ສົ່ງແລ້ວ',
        DELIVERED: 'ໄດ້ຮັບແລ້ວ',
        COMPLETED: 'ສຳເລັດ',
        CANCELLED: 'ຍົກເລີກ',
      }
      return statusTexts[status] || status
    },
    getStatusActionColor(status) {
      return status === 'PENDING' ? 'blue' : 'orange'
    },
    getStatusActionIcon(status) {
      const icons = {
        PENDING: 'mdi-check',
        CONFIRMED: 'mdi-truck',
        SHIPPED: 'mdi-package-down',
        DELIVERED: 'mdi-check-all',
        COMPLETED: 'mdi-archive',
        CANCELLED: 'mdi-restore',
      }
      return icons[status] || 'mdi-pencil'
    },
    async searchSuppliers(searchText) {
      if (searchText === this.lastSupplierSearch) {
        return
      }
      this.lastSupplierSearch = searchText
      if (!searchText || searchText.length < 2) {
        if (this.suppliers.length === 0) {
          try {
            this.loadingSuppliers = true
            await this.$store.dispatch('restaurantOrder/loadSuppliers', {
              limit: 50,
            })
          } catch (error) {
            console.error('Error loading default suppliers:', error)
          } finally {
            this.loadingSuppliers = false
          }
        }
        return
      }
      try {
        this.loadingSuppliers = true
        const suppliers = await this.$store.dispatch(
          'restaurantOrder/searchSuppliers',
          searchText
        )
        this.$store.commit('restaurantOrder/SET_SUPPLIERS', suppliers)
      } catch (error) {
        console.error('Error searching suppliers:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການຄົ້ນຫາຜູ້ສະໜອງ')
      } finally {
        this.loadingSuppliers = false
      }
    },
    async getAllOrders() {
      const params = {}
      // Remove statusFilter from search params since we're using tabs
      if (this.supplierFilter) params.supplierId = this.supplierFilter
      if (this.orderDateFilter) params.orderDate = this.orderDateFilter
      if (this.searchText) params.search = this.searchText
      params.page = 1 // Always get all data for client-side filtering
      params.limit = 1000 // Get more data for filtering
      await this.$store.dispatch('restaurantOrder/getAllOrders', params)
    },
    searchOrders() {
      this.currentPage = 1
      this.getAllOrders()
    },
    changePage(page) {
      this.currentPage = page
    },
    handleSupplierSearch(searchText) {
      if (searchText !== null && searchText !== undefined) {
        this.searchSuppliersDebounced(searchText)
      }
    },
    clearSupplierSearch() {
      this.supplierSearch = ''
      this.lastSupplierSearch = ''
      if (this.suppliers.length === 0) {
        this.loadDefaultSuppliers()
      }
    },
    async loadDefaultSuppliers() {
      try {
        this.loadingSuppliers = true
        await this.$store.dispatch('restaurantOrder/loadSuppliers', {
          limit: 50,
        })
      } catch (error) {
        console.error('Error loading default suppliers:', error)
      } finally {
        this.loadingSuppliers = false
      }
    },
    async updateOrderStatus() {
      try {
        await this.$store.dispatch('restaurantOrder/updateOrderStatus', {
          id: this.selectedOrder.id,
          status: this.newStatus,
        })
        this.statusDialog = false
        this.getAllOrders()
      } catch (error) {
        // Error handling is done in the store
      }
    },
    async receiveDelivery() {
      try {
        const receivedItems = this.receiveItems
          .filter((item) => item.isReceived && item.quantityReceived > 0)
          .map((item) => ({
            itemId: item.id,
            quantityReceived: parseInt(item.quantityReceived),
          }))
        await this.$store.dispatch('restaurantOrder/receiveDelivery', {
          id: this.selectedOrder.id,
          receivedItems,
        })
        this.receiveDialog = false
        this.getAllOrders()
      } catch (error) {
        // Error handling is done in the store
      }
    },
    async deleteOrder() {
      try {
        await this.$store.dispatch(
          'restaurantOrder/deleteOrder',
          this.selectedOrder.id
        )
        this.deleteDialog = false
        this.getAllOrders()
      } catch (error) {
        // Error handling is done in the store
      }
    },
    openCreateDialog() {
      this.$router.push('/restaurant-orders/create')
    },
    openEditDialog(order) {
      this.$router.push(`/restaurant-orders/update/${order.id}`)
    },
    openViewDialog(order) {
      this.selectedOrder = order
      this.viewDialog = true
    },
    openStatusDialog(order) {
      this.selectedOrder = order
      this.newStatus = ''
      this.statusDialog = true
    },
    openReceiveDialog(order) {
      this.selectedOrder = order
      const items = order.restaurantOrderItems || order.orderItems || []
      this.receiveItems = items.map((item) => ({
        ...item,
        quantityReceived: item.quantityOrdered,
        isReceived: false,
      }))
      this.receiveDialog = true
    },
    openDeleteDialog(order) {
      this.selectedOrder = order
      this.deleteDialog = true
    },
    openPrintDialog(order) {
      this.orderToPrint = order
      this.printDialog = true
      this.viewDialog = false
    },
    toggleReceiveItem(item) {
      if (!item.isReceived) {
        item.quantityReceived = 0
      } else {
        item.quantityReceived = item.quantityOrdered
      }
    },
    calculateOrderTotal(order) {
      if (!order) return 0
      const items = order.restaurantOrderItems || order.orderItems || []
      if (order.totalAmount) {
        return parseFloat(order.totalAmount)
      }
      return items.reduce((total, item) => {
        if (item.totalPrice) {
          return total + parseFloat(item.totalPrice)
        }
        return (
          total +
          (item.quantityOrdered || 0) * (parseFloat(item.unitPrice) || 0)
        )
      }, 0)
    },
    getSupplierName(supplierId) {
      try {
        return this.$store.getters['restaurantOrder/getSupplierName'](
          supplierId
        )
      } catch (error) {
        console.warn('Error getting supplier name:', error)
        return `ຜູ້ສະໜອງ #${supplierId}`
      }
    },
    getEmployeeName(employeeId) {
      try {
        return this.$store.getters['restaurantOrder/getEmployeeName'](
          employeeId
        )
      } catch (error) {
        console.warn('Error getting employee name:', error)
        return `ພະນັກງານ #${employeeId}`
      }
    },
    getProductName(productId) {
      try {
        return this.$store.getters['restaurantOrder/getProductName'](productId)
      } catch (error) {
        console.warn('Error getting product name:', error)
        return `ສິນຄ້າ #${productId}`
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.restaurant-order-container {
  .header-section {
    margin-bottom: 24px;

    .page-title {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
    }

    .stats-row {
      .stat-card {
        .stat-number {
          font-size: 2rem;
          font-weight: bold;
          color: #1976d2;
        }

        .stat-title {
          font-size: 0.875rem;
          color: #666;
        }
      }
    }
  }

  .filter-card {
    .v-card-text {
      padding: 16px;
    }
  }

  // Custom tab styling
  .v-tabs {
    .v-tab {
      text-transform: none !important;
      font-weight: 500;

      .v-chip {
        font-size: 10px;
        height: 18px;
        min-width: 20px;
      }
    }
  }
}

// Sticky summary for order details
.sticky-summary {
  position: sticky;
  top: 20px;
}

// Info group styling
.info-group {
  margin-bottom: 16px;

  .info-label {
    font-size: 0.875rem;
    color: #666;
    margin-bottom: 4px;
  }

  .info-value {
    font-weight: 500;
  }
}

// Summary item styling
.summary-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.summary-total {
  text-align: center;
  padding: 16px 0;
}

// Quick actions
.quick-actions {
  .v-btn {
    margin-bottom: 8px;
  }
}
</style>
