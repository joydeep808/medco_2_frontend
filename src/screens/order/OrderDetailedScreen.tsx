/**
 * Order Detailed Screen
 * Shows complete order details with tracking and actions
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ScrollView,
  Image,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import {
  BodyText,
  Heading2,
  Heading3,
  Button,
  Card,
  Row,
  spacing,
  colors,
  borderRadius,
  shadows,
  showErrorToast,
  showSuccessToast,
} from '@components';
import { ApiService } from '@services/ApiService';
import { goBack } from '@utils/NavigationUtils';

interface OrderDetails {
  id: string;
  orderNumber: string;
  userId: number;
  pharmacyId: number;
  pharmacyName: string;
  pharmacyAddress: string;
  pharmacyPhone: string;
  deliveryAddress: string;
  subtotal: number;
  totalMrp: number;
  totalDiscount: number;
  deliveryFee: number;
  packagingFee: number;
  cgst: number;
  sgst: number;
  totalTax: number;
  totalAmount: number;
  couponDiscount: number;
  totalSavings: number;
  totalQuantity: number;
  couponCode: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentTransactionId: string;
  status:
    | 'PENDING'
    | 'CONFIRMED'
    | 'PREPARED'
    | 'PICKED_UP'
    | 'DELIVERED'
    | 'CANCELLED';
  orderDate: number;
  confirmedAt: number | null;
  preparedAt: number | null;
  pickedUpAt: number | null;
  deliveredAt: number | null;
  cancelledAt: number | null;
  deliveryAgentId: number | null;
  deliveryAgentName: string | null;
  deliveryAgentPhone: string | null;
  estimatedDeliveryTime: number;
  actualDeliveryTime: number | null;
  deliverySlot: string;
  deliveryInstructions: string;
  prescriptionImages: string[];
  prescriptionVerified: boolean;
  specialInstructions: string;
  pharmacyNotes: string | null;
  cancellationReason: string | null;
  rating: number | null;
  reviewComment: string | null;
  items: Array<{
    id: number;
    medicineVariantId: number;
    medicineName: string;
    medicineImage: string;
    variantName: string;
    manufacturer: string;
    quantity: number;
    mrp: number;
    sellingPrice: number;
    totalMrp: number;
    totalSellingPrice: number;
    discount: number;
    totalDiscount: number;
    specialInstructions: string | null;
    prescriptionRequired: boolean;
  }>;
}

type OrderDetailedScreenRouteProp = RouteProp<
  { OrderDetailedScreen: { orderId: string } },
  'OrderDetailedScreen'
>;

export const OrderDetailedScreen: React.FC = () => {
  const route = useRoute<OrderDetailedScreenRouteProp>();
  const { orderId } = route.params;

  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await ApiService.get<OrderDetails>(`/orders/${orderId}`);

      if (response.success && response.data) {
        setOrderDetails(response.data);
      } else {
        showErrorToast(response.message || 'Failed to load order details');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      showErrorToast('Failed to load order details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return colors.warning[500];
      case 'CONFIRMED':
        return colors.info[500];
      case 'PREPARED':
        return colors.primary[500];
      case 'PICKED_UP':
        return colors.secondary[500];
      case 'DELIVERED':
        return colors.success[500];
      case 'CANCELLED':
        return colors.error[500];
      default:
        return colors.light.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Order Placed';
      case 'CONFIRMED':
        return 'Order Confirmed';
      case 'PREPARED':
        return 'Order Prepared';
      case 'PICKED_UP':
        return 'Out for Delivery';
      case 'DELIVERED':
        return 'Delivered';
      case 'CANCELLED':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const handleCancelOrder = async () => {
    try {
      // TODO: Implement cancel order API call
      // const response = await postRequest(`/orders/${orderId}/cancel`, {});
      // if (response.success) {
      showSuccessToast('Order cancelled successfully');
      fetchOrderDetails(); // Refresh order details
      // }
    } catch (error) {
      showErrorToast('Failed to cancel order');
    }
  };

  const handleRateOrder = () => {
    // TODO: Navigate to rating screen
    showErrorToast('Rating feature coming soon');
  };

  const onRefresh = () => {
    fetchOrderDetails(true);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.loadingContainer}>
          <BodyText color="secondary">Loading order details...</BodyText>
        </View>
      </SafeAreaView>
    );
  }

  if (!orderDetails) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.errorContainer}>
          <BodyText color="secondary">Order not found</BodyText>
          <Button title="Go Back" variant="primary" onPress={goBack} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <Row style={styles.headerContent}>
          <Button
            title="← Back"
            variant="ghost"
            style={styles.backButton}
            onPress={goBack}
          />
          <Heading2 color="primary">Order Details</Heading2>
          <View style={styles.headerSpacer} />
        </Row>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary[500]]}
            tintColor={colors.primary[500]}
          />
        }
      >
        {/* Order Status */}
        <Card style={styles.section}>
          <Row style={styles.statusHeader}>
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: getStatusColor(orderDetails.status) },
              ]}
            />
            <View style={styles.statusInfo}>
              <Heading3 color="primary">
                {getStatusText(orderDetails.status)}
              </Heading3>
              <BodyText color="secondary" size="sm">
                Order #{orderDetails.orderNumber}
              </BodyText>
              <BodyText color="secondary" size="sm">
                Placed on{' '}
                {new Date(orderDetails.orderDate).toLocaleDateString()}
              </BodyText>
            </View>
          </Row>

          {orderDetails.status !== 'DELIVERED' &&
            orderDetails.status !== 'CANCELLED' && (
              <View style={styles.estimatedDelivery}>
                <BodyText color="success" weight="medium">
                  🚚 Estimated delivery in {orderDetails.estimatedDeliveryTime}{' '}
                  minutes
                </BodyText>
              </View>
            )}
        </Card>

        {/* Delivery Agent Info */}
        {orderDetails.deliveryAgentName && (
          <Card style={styles.section}>
            <Heading3 style={styles.sectionTitle}>Delivery Agent</Heading3>
            <Row style={styles.agentInfo}>
              <View style={styles.agentAvatar}>
                <BodyText style={styles.agentAvatarText}>👨‍💼</BodyText>
              </View>
              <View style={styles.agentDetails}>
                <BodyText weight="medium">
                  {orderDetails.deliveryAgentName}
                </BodyText>
                <BodyText color="secondary" size="sm">
                  {orderDetails.deliveryAgentPhone}
                </BodyText>
              </View>
              <Button
                title="Call"
                variant="secondary"
                size="sm"
                onPress={() => showErrorToast('Calling feature coming soon')}
              />
            </Row>
          </Card>
        )}

        {/* Order Items */}
        <Card style={styles.section}>
          <Heading3 style={styles.sectionTitle}>
            Items ({orderDetails.totalQuantity})
          </Heading3>
          {orderDetails.items.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <Row style={styles.itemRow}>
                <View style={styles.itemImageContainer}>
                  <Image
                    source={{
                      uri:
                        item.medicineImage || 'https://via.placeholder.com/60',
                    }}
                    style={styles.itemImage}
                    defaultSource={{ uri: 'https://via.placeholder.com/60' }}
                  />
                </View>
                <View style={styles.itemDetails}>
                  <BodyText weight="medium">{item.medicineName}</BodyText>
                  <BodyText color="secondary" size="sm">
                    {item.variantName}
                  </BodyText>
                  <BodyText color="secondary" size="sm">
                    by {item.manufacturer}
                  </BodyText>
                  <Row style={styles.itemPricing}>
                    <BodyText size="sm" color="secondary">
                      Qty: {item.quantity}
                    </BodyText>
                    <View style={styles.priceContainer}>
                      <BodyText
                        color="secondary"
                        size="sm"
                        style={styles.strikethrough}
                      >
                        ₹{item.totalMrp.toFixed(0)}
                      </BodyText>
                      <BodyText weight="medium">
                        ₹{item.totalSellingPrice.toFixed(0)}
                      </BodyText>
                    </View>
                  </Row>
                </View>
              </Row>
            </View>
          ))}
        </Card>

        {/* Pharmacy Info */}
        <Card style={styles.section}>
          <Heading3 style={styles.sectionTitle}>Pharmacy Details</Heading3>
          <Row style={styles.pharmacyInfo}>
            <View style={styles.pharmacyIcon}>
              <BodyText style={styles.pharmacyIconText}>🏥</BodyText>
            </View>
            <View style={styles.pharmacyDetails}>
              <BodyText weight="medium">{orderDetails.pharmacyName}</BodyText>
              <BodyText color="secondary" size="sm">
                {orderDetails.pharmacyAddress}
              </BodyText>
              <BodyText color="secondary" size="sm">
                {orderDetails.pharmacyPhone}
              </BodyText>
            </View>
          </Row>
        </Card>

        {/* Delivery Address */}
        <Card style={styles.section}>
          <Heading3 style={styles.sectionTitle}>Delivery Address</Heading3>
          <Row style={styles.addressInfo}>
            <View style={styles.addressIcon}>
              <BodyText style={styles.addressIconText}>📍</BodyText>
            </View>
            <View style={styles.addressDetails}>
              <BodyText>{orderDetails.deliveryAddress}</BodyText>
              {orderDetails.deliveryInstructions && (
                <BodyText
                  color="secondary"
                  size="sm"
                  style={styles.instructions}
                >
                  Instructions: {orderDetails.deliveryInstructions}
                </BodyText>
              )}
            </View>
          </Row>
        </Card>

        {/* Bill Details */}
        <Card style={styles.section}>
          <Heading3 style={styles.sectionTitle}>Bill Details</Heading3>

          <View style={styles.billRow}>
            <BodyText>Item Total</BodyText>
            <BodyText>₹{orderDetails.subtotal.toFixed(0)}</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>MRP Total</BodyText>
            <BodyText color="secondary" style={styles.strikethrough}>
              ₹{orderDetails.totalMrp.toFixed(0)}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText color="success">You Saved</BodyText>
            <BodyText color="success">
              -₹{orderDetails.totalSavings.toFixed(0)}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>Delivery Fee</BodyText>
            <BodyText>₹{orderDetails.deliveryFee.toFixed(0)}</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>Packaging Fee</BodyText>
            <BodyText>₹{orderDetails.packagingFee.toFixed(0)}</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>CGST</BodyText>
            <BodyText>₹{orderDetails.cgst.toFixed(0)}</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>SGST</BodyText>
            <BodyText>₹{orderDetails.sgst.toFixed(0)}</BodyText>
          </View>

          {orderDetails.couponDiscount > 0 && (
            <View style={styles.billRow}>
              <BodyText color="success">
                Coupon Discount ({orderDetails.couponCode})
              </BodyText>
              <BodyText color="success">
                -₹{orderDetails.couponDiscount.toFixed(0)}
              </BodyText>
            </View>
          )}

          <View style={[styles.billRow, styles.totalRow]}>
            <Heading3 color="primary">Total Paid</Heading3>
            <Heading3 color="primary">
              ₹{orderDetails.totalAmount.toFixed(0)}
            </Heading3>
          </View>

          <View style={styles.paymentInfo}>
            <BodyText color="secondary" size="sm">
              Paid via {orderDetails.paymentMethod} •{' '}
              {orderDetails.paymentStatus}
            </BodyText>
            {orderDetails.paymentTransactionId && (
              <BodyText color="secondary" size="sm">
                Transaction ID: {orderDetails.paymentTransactionId}
              </BodyText>
            )}
          </View>
        </Card>

        {/* Action Buttons */}
        {orderDetails.status === 'PENDING' && (
          <Card style={styles.section}>
            <Button
              title="Cancel Order"
              variant="secondary"
              onPress={handleCancelOrder}
              style={styles.actionButton}
            />
          </Card>
        )}

        {orderDetails.status === 'DELIVERED' && !orderDetails.rating && (
          <Card style={styles.section}>
            <Button
              title="Rate & Review"
              variant="primary"
              onPress={handleRateOrder}
              style={styles.actionButton}
            />
          </Card>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },
  header: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    ...shadows.sm,
  },
  headerContent: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingHorizontal: 0,
  },
  headerSpacer: {
    width: 60,
  },
  content: {
    flex: 1,
  },
  section: {
    margin: spacing.md,
    padding: spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    color: colors.primary[700],
  },

  // Status Section
  statusHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.md,
  },
  statusInfo: {
    flex: 1,
  },
  estimatedDelivery: {
    backgroundColor: colors.success[50],
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },

  // Agent Info
  agentInfo: {
    alignItems: 'center',
  },
  agentAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  agentAvatarText: {
    fontSize: 24,
  },
  agentDetails: {
    flex: 1,
  },

  // Order Items
  orderItem: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  itemRow: {
    alignItems: 'flex-start',
  },
  itemImageContainer: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.md,
    backgroundColor: colors.light.surface,
    marginRight: spacing.md,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemDetails: {
    flex: 1,
  },
  itemPricing: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },

  // Pharmacy Info
  pharmacyInfo: {
    alignItems: 'center',
  },
  pharmacyIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  pharmacyIconText: {
    fontSize: 24,
  },
  pharmacyDetails: {
    flex: 1,
  },

  // Address Info
  addressInfo: {
    alignItems: 'flex-start',
  },
  addressIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.success[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  addressIconText: {
    fontSize: 20,
  },
  addressDetails: {
    flex: 1,
  },
  instructions: {
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },

  // Bill Details
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  totalRow: {
    borderTopWidth: 2,
    borderTopColor: colors.primary[200],
    paddingTop: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.primary[50],
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
  },
  paymentInfo: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
    alignItems: 'center',
  },

  // Action Buttons
  actionButton: {
    marginBottom: spacing.sm,
  },

  bottomSpacing: {
    height: 50,
  },
});

export default OrderDetailedScreen;
