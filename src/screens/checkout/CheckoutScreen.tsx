/**
 * Checkout Screen
 * Enhanced checkout flow with detailed breakdown and beautiful UI
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ScrollView,
  Alert,
  Image,
  TouchableOpacity,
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
} from '@components';
import useCartStore from '@store/CartStore.new';
import { postRequest } from '@utils/AxiosUtil';
import { navigate, goBack } from '@utils/NavigationUtils';

// Razorpay integration
import RazorpayCheckout from 'react-native-razorpay';

interface CheckoutResponse {
  orderId: string;
  orderNumber: string;
  pharmacyId: number;
  pharmacyName: string;
  totalAmount: number;
  razorpayOrderId: string;
  paymentStatus: string;
}

type CheckoutScreenRouteProp = RouteProp<
  { CheckoutScreen: { pharmacyId: string } },
  'CheckoutScreen'
>;

export const CheckoutScreen: React.FC = () => {
  const route = useRoute<CheckoutScreenRouteProp>();
  const { pharmacyId } = route.params;

  const { carts } = useCartStore();
  const cart = carts[parseInt(pharmacyId)];

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    'RAZORPAY' | 'COD'
  >('RAZORPAY');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!cart || cart.items.length === 0) {
      Alert.alert(
        'Empty Cart',
        'Your cart is empty. Please add items to proceed.',
        [{ text: 'OK', onPress: () => goBack() }],
      );
      return;
    }
  }, [cart]);

  const handlePlaceOrder = async () => {
    try {
      setPlacing(true);

      // Simplified checkout data - only cartId and deliveryAddressId required
      const checkoutData = {
        deliveryAddressId: 'd14cedb8-b9f9-4df7-b0e1-109a4aefc0e4',
        cartId: cart.id,
      };

      const response = await postRequest<CheckoutResponse>(
        '/orders/checkout',
        checkoutData,
      );

      if (response.data) {
        if (selectedPaymentMethod === 'RAZORPAY') {
          await handleRazorpayPayment(response.data);
        } else {
          // COD order placed successfully
          Alert.alert(
            'Order Placed!',
            `Your order ${response.data.orderNumber} has been placed successfully.`,
            [
              {
                text: 'View Order',
                onPress: () =>
                  navigate('OrderDetailedScreen', {
                    orderId: response.data.orderNumber,
                  }),
              },
            ],
          );
        }
      }
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  const handleRazorpayPayment = async (orderData: CheckoutResponse) => {
    const options = {
      description: `Order ${orderData.orderNumber}`,
      currency: 'INR',
      key: 'rzp_test_hzM4YnSc7B4d2b', // Your Razorpay key
      amount: orderData.totalAmount * 100, // Amount in paise
      order_id: orderData.razorpayOrderId,
      name: 'MedCo',
      prefill: {
        email: 'customer@example.com',
        contact: '+919999999999',
        name: 'Customer Name',
      },
      theme: {
        color: '#3399cc',
      },
    };

    try {
      const data = await RazorpayCheckout.open(options);

      // Payment successful
      Alert.alert(
        'Payment Successful!',
        `Your order ${orderData.orderNumber} has been placed successfully.`,
        [
          {
            text: 'View Order',
            onPress: () =>
              navigate('OrderDetailedScreen', {
                orderId: orderData.orderNumber,
              }),
          },
        ],
      );
    } catch (error: any) {
      console.error('Razorpay payment error:', error);

      if (error.code === 'payment_cancelled') {
        Alert.alert(
          'Payment Cancelled',
          'You cancelled the payment. Your order is still pending.',
        );
      } else {
        Alert.alert(
          'Payment Failed',
          'Payment failed. Please try again or choose a different payment method.',
        );
      }
    }
  };

  if (!cart) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.errorContainer}>
          <BodyText color="secondary">Cart not found</BodyText>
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
          <Heading2 color="primary">Checkout</Heading2>
          <View style={styles.headerSpacer} />
        </Row>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pharmacy Info */}
        <Card style={styles.section}>
          <Row style={styles.pharmacyHeader}>
            <View style={styles.pharmacyIcon}>
              <BodyText style={styles.pharmacyIconText}>🏥</BodyText>
            </View>
            <View style={styles.pharmacyInfo}>
              <Heading3 color="primary">
                {cart.items[0]?.pharmacyName || 'Pharmacy'}
              </Heading3>
              <BodyText color="secondary" size="sm">
                Delivering to your location
              </BodyText>
            </View>
          </Row>
        </Card>

        {/* Order Items */}
        <Card style={styles.section}>
          <Heading2 style={styles.sectionTitle}>
            Order Items ({cart.totalQuantity})
          </Heading2>
          {cart.items.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <Row style={styles.itemRow}>
                <View style={styles.itemImageContainer}>
                  <Image
                    source={{
                      uri:
                        item.medicineImage || 'https://via.placeholder.com/50',
                    }}
                    style={styles.itemImage}
                    defaultSource={{ uri: 'https://via.placeholder.com/50' }}
                  />
                </View>
                <View style={styles.itemDetails}>
                  <BodyText weight="medium">{item.medicineName}</BodyText>
                  <BodyText color="secondary" size="sm">
                    {item.variantName}
                  </BodyText>
                  <Row style={styles.itemPricing}>
                    <BodyText size="sm" color="secondary">
                      Qty: {item.quantity}
                    </BodyText>
                    <BodyText weight="medium">
                      ₹{item.totalPrice.toFixed(0)}
                    </BodyText>
                  </Row>
                </View>
              </Row>
            </View>
          ))}
        </Card>

        {/* Delivery Address */}
        <Card style={styles.section}>
          <Row style={styles.addressHeader}>
            <View style={styles.addressIcon}>
              <BodyText style={styles.addressIconText}>📍</BodyText>
            </View>
            <View style={styles.addressInfo}>
              <Heading3 color="primary">Delivery Address</Heading3>
              <BodyText color="secondary" size="sm">
                123 Main Street, Downtown
              </BodyText>
              <BodyText color="secondary" size="sm">
                City, State - 12345
              </BodyText>
              <BodyText color="secondary" size="sm">
                Landmark: Near Central Park
              </BodyText>
            </View>
          </Row>
          <TouchableOpacity style={styles.changeAddressButton}>
            <BodyText color="primary" size="sm" weight="medium">
              Change Address
            </BodyText>
          </TouchableOpacity>
        </Card>

        {/* Bill Details */}
        <Card style={styles.section}>
          <Heading2 style={styles.sectionTitle}>Bill Details</Heading2>

          <View style={styles.billRow}>
            <BodyText>Item Total</BodyText>
            <BodyText>₹{cart.subtotal.toFixed(0)}</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>MRP Total</BodyText>
            <BodyText color="secondary" style={styles.strikethrough}>
              ₹{(cart.subtotal * 1.2).toFixed(0)}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText color="success">You Save</BodyText>
            <BodyText color="success">
              -₹{(cart.subtotal * 0.2).toFixed(0)}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>Delivery Fee</BodyText>
            <BodyText>
              {cart.isFreeDeliveryEligible ? (
                <BodyText color="success">FREE</BodyText>
              ) : (
                `₹${cart.deliveryCharge.toFixed(0)}`
              )}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>Packaging Fee</BodyText>
            <BodyText>₹5</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>CGST (6%)</BodyText>
            <BodyText>₹{(cart.subtotal * 0.06).toFixed(0)}</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>SGST (6%)</BodyText>
            <BodyText>₹{(cart.subtotal * 0.06).toFixed(0)}</BodyText>
          </View>

          <View style={[styles.billRow, styles.totalRow]}>
            <Heading2 color="primary">Total Amount</Heading2>
            <Heading2 color="primary">
              ₹{(cart.finalAmount + 5 + cart.subtotal * 0.12).toFixed(0)}
            </Heading2>
          </View>

          <View style={styles.savingsHighlight}>
            <BodyText color="success" weight="medium" size="sm">
              🎉 You're saving ₹{(cart.subtotal * 0.2).toFixed(0)} on this
              order!
            </BodyText>
          </View>
        </Card>

        {/* Payment Methods */}
        <Card style={styles.section}>
          <Heading2 style={styles.sectionTitle}>Payment Method</Heading2>

          <TouchableOpacity
            style={[
              styles.paymentOption,
              selectedPaymentMethod === 'RAZORPAY' &&
                styles.selectedPaymentOption,
            ]}
            onPress={() => setSelectedPaymentMethod('RAZORPAY')}
          >
            <Row style={styles.paymentRow}>
              <View style={styles.paymentIcon}>
                <BodyText style={styles.paymentIconText}>💳</BodyText>
              </View>
              <View style={styles.paymentDetails}>
                <BodyText weight="medium">Online Payment</BodyText>
                <BodyText color="secondary" size="sm">
                  Pay using UPI, Cards, Net Banking
                </BodyText>
              </View>
              <View style={styles.radioButton}>
                {selectedPaymentMethod === 'RAZORPAY' && (
                  <View style={styles.radioSelected} />
                )}
              </View>
            </Row>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentOption,
              selectedPaymentMethod === 'COD' && styles.selectedPaymentOption,
            ]}
            onPress={() => setSelectedPaymentMethod('COD')}
          >
            <Row style={styles.paymentRow}>
              <View style={styles.paymentIcon}>
                <BodyText style={styles.paymentIconText}>💰</BodyText>
              </View>
              <View style={styles.paymentDetails}>
                <BodyText weight="medium">Cash on Delivery</BodyText>
                <BodyText color="secondary" size="sm">
                  Pay when your order arrives
                </BodyText>
              </View>
              <View style={styles.radioButton}>
                {selectedPaymentMethod === 'COD' && (
                  <View style={styles.radioSelected} />
                )}
              </View>
            </Row>
          </TouchableOpacity>
        </Card>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.checkoutContainer}>
        <Button
          title={
            placing
              ? 'Placing Order...'
              : `Place Order • ₹${cart.finalAmount.toFixed(0)}`
          }
          variant="primary"
          size="lg"
          style={styles.placeOrderButton}
          onPress={handlePlaceOrder}
          disabled={placing}
          loading={placing}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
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

  // Pharmacy Header
  pharmacyHeader: {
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
  pharmacyInfo: {
    flex: 1,
  },

  // Order Items
  orderItem: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  itemRow: {
    alignItems: 'center',
  },
  itemImageContainer: {
    width: 50,
    height: 50,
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
    marginTop: spacing.xs,
  },

  // Address Section
  addressHeader: {
    alignItems: 'flex-start',
    marginBottom: spacing.md,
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
  addressInfo: {
    flex: 1,
  },
  changeAddressButton: {
    alignSelf: 'flex-end',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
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
    backgroundColor: colors.primary[25],
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
  },
  savingsHighlight: {
    backgroundColor: colors.success[50],
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },

  // Payment Methods
  paymentOption: {
    borderWidth: 2,
    borderColor: colors.light.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.white,
  },
  selectedPaymentOption: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[25],
  },
  paymentRow: {
    alignItems: 'center',
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  paymentIconText: {
    fontSize: 20,
  },
  paymentDetails: {
    flex: 1,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary[500],
  },

  bottomSpacing: {
    height: 100,
  },
  checkoutContainer: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
    ...shadows.lg,
  },
  placeOrderButton: {
    backgroundColor: colors.primary[500],
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
});

export default CheckoutScreen;
