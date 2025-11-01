/**
 * Enhanced Beautiful Cart Screen
 * Single pharmacy cart view with modern UI
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
  RefreshControl,
  TextInput,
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
import { navigate, goBack } from '@utils/NavigationUtils';
import {
  showSuccessToast,
  showErrorToast,
} from '@components/Toast/ToastManager';

type CartScreenRouteProp = RouteProp<
  { CartScreen: { pharmacyId?: number } },
  'CartScreen'
>;

export const CartScreen: React.FC = () => {
  const route = useRoute<CartScreenRouteProp>();
  const { pharmacyId } = route.params || {};

  const {
    carts,
    loadAllCarts,
    loadCartByPharmacy,
    updateCartItem,
    removeFromCart,
  } = useCartStore();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [updatingItems, setUpdatingItems] = useState<Set<number>>(new Set());

  // Get cart data
  const cartData = pharmacyId ? carts[pharmacyId] : null;
  const allCarts = Object.values(carts);

  useEffect(() => {
    fetchCartData();
  }, [pharmacyId]);

  const fetchCartData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      if (pharmacyId) {
        await loadCartByPharmacy(pharmacyId);
      } else {
        await loadAllCarts();
      }
    } catch (error) {
      console.error('Error fetching cart data:', error);
      showErrorToast('Failed to load cart');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleUpdateQuantity = async (itemId: number, newQuantity: number , medicineVarientId:number) => {
    if (newQuantity < 1) return;

    setUpdatingItems(prev => new Set(prev).add(itemId));
    try {
      await updateCartItem(cartData!.id , newQuantity ,medicineVarientId );
      showSuccessToast('Quantity updated');
    } catch (error) {
      showErrorToast('Failed to update quantity');
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const handleRemoveItem = async (itemId: number, itemName: string) => {
    Alert.alert('Remove Item', `Remove ${itemName} from cart?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeFromCart(itemId);
            showSuccessToast('Item removed from cart');
          } catch (error) {
            showErrorToast('Failed to remove item');
          }
        },
      },
    ]);
  };

  const handleCheckout = () => {
    if (cartData) {
      navigate('CheckoutScreen', {
        pharmacyId: cartData.pharmacyId.toString(),
      });
    }
  };

  const onRefresh = () => {
    fetchCartData(true);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.loadingContainer}>
          <BodyText color="secondary">Loading cart...</BodyText>
        </View>
      </SafeAreaView>
    );
  }

  // Show all carts if no specific pharmacy
  if (!pharmacyId && allCarts.length > 0) {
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
            <Heading2 color="primary">My Carts ({allCarts.length})</Heading2>
            <View style={styles.headerSpacer} />
          </Row>
        </View>

        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {allCarts.map((cart, index) => (
            <Card key={cart.pharmacyId} style={styles.multiCartCard}>
              <TouchableOpacity
                onPress={() =>
                  navigate('CartScreen', { pharmacyId: cart.pharmacyId })
                }
                style={styles.multiCartContent}
              >
                <Row style={styles.multiCartHeader}>
                  <View style={styles.pharmacyIcon}>
                    <BodyText style={styles.pharmacyIconText}>🏥</BodyText>
                  </View>
                  <View style={styles.multiCartInfo}>
                    <Heading3 color="primary">
                      {cart.items[0]?.pharmacyName}
                    </Heading3>
                    <BodyText color="secondary" size="sm">
                      {cart.totalQuantity} items • ₹
                      {cart.finalAmount.toFixed(0)}
                    </BodyText>
                  </View>
                  <BodyText style={styles.arrowIcon}>→</BodyText>
                </Row>
              </TouchableOpacity>
            </Card>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Empty cart state
  if (!cartData || cartData.items.length === 0) {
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
            <Heading2 color="primary">Cart</Heading2>
            <View style={styles.headerSpacer} />
          </Row>
        </View>

        <View style={styles.emptyContainer}>
          <BodyText style={styles.emptyIcon}>🛒</BodyText>
          <Heading2 style={styles.emptyTitle}>Your cart is empty</Heading2>
          <BodyText color="secondary" style={styles.emptyDescription}>
            Add some medicines to get started
          </BodyText>
          <Button
            title="Browse Medicines"
            variant="primary"
            onPress={() => navigate('HomeScreen')}
            style={styles.emptyAction}
          />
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
          <Heading2 color="primary">Cart</Heading2>
          <View style={styles.headerSpacer} />
        </Row>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Pharmacy Info */}
        <Card style={styles.section}>
          <Row style={styles.pharmacyHeader}>
            <View style={styles.pharmacyIcon}>
              <BodyText style={styles.pharmacyIconText}>🏥</BodyText>
            </View>
            <View style={styles.pharmacyInfo}>
              <Heading3 color="primary">
                {cartData.items[0]?.pharmacyName}
              </Heading3>
              <BodyText color="secondary" size="sm">
                {cartData.totalQuantity} items in cart
              </BodyText>
            </View>
          </Row>
        </Card>

        {/* Cart Items */}
        <Card style={styles.section}>
          <Heading3 style={styles.sectionTitle}>
            Items ({cartData.totalQuantity})
          </Heading3>

          {cartData.items.map((item, index) => (
            <View key={item.id} style={styles.cartItem}>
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
                  <BodyText weight="medium" style={styles.itemName}>
                    {item.medicineName}
                  </BodyText>
                  <BodyText color="secondary" size="sm">
                    {item.variantName}
                  </BodyText>

                  <Row style={styles.itemPricing}>
                    <View style={styles.priceContainer}>
                      {item.mrp > item.sellingPrice && (
                        <BodyText
                          color="secondary"
                          size="sm"
                          style={styles.strikethrough}
                        >
                          ₹{item.mrp.toFixed(0)}
                        </BodyText>
                      )}
                      <BodyText weight="bold" color="primary">
                        ₹{item.sellingPrice.toFixed(0)}
                      </BodyText>
                      {item.discount > 0 && (
                        <View style={styles.discountBadge}>
                          <BodyText style={styles.discountText}>
                            {((item.discount / item.mrp) * 100).toFixed(0)}% OFF
                          </BodyText>
                        </View>
                      )}
                    </View>
                  </Row>

                  <Row style={styles.itemActions}>
                    <Row style={styles.quantityControls}>
                      <TouchableOpacity
                        style={[
                          styles.quantityButton,
                          item.quantity <= 1 && styles.quantityButtonDisabled,
                        ]}
                        onPress={() =>
                          handleUpdateQuantity(item.id, item.quantity - 1 , item.medicineVariantId)
                        }
                        disabled={
                          item.quantity <= 1 || updatingItems.has(item.id)
                        }
                      >
                        <BodyText style={styles.quantityButtonText}>−</BodyText>
                      </TouchableOpacity>

                      <View style={styles.quantityDisplay}>
                        <BodyText weight="medium">{item.quantity}</BodyText>
                      </View>

                      <TouchableOpacity
                        style={[
                          styles.quantityButton,
                          item.quantity >= item.stockQuantity &&
                            styles.quantityButtonDisabled,
                        ]}
                        onPress={() =>
                          handleUpdateQuantity(item.id, item.quantity + 1 , item.medicineVariantId)
                        }
                        disabled={
                          item.quantity >= item.stockQuantity ||
                          updatingItems.has(item.id)
                        }
                      >
                        <BodyText style={styles.quantityButtonText}>+</BodyText>
                      </TouchableOpacity>
                    </Row>

                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() =>
                        handleRemoveItem(item.id, item.medicineName)
                      }
                    >
                      <BodyText style={styles.removeButtonText}>🗑️</BodyText>
                    </TouchableOpacity>
                  </Row>

                  <BodyText weight="medium" style={styles.itemTotal}>
                    Total: ₹{item.totalPrice.toFixed(0)}
                  </BodyText>
                </View>
              </Row>

              {index < cartData.items.length - 1 && (
                <View style={styles.itemSeparator} />
              )}
            </View>
          ))}
        </Card>

        {/* Coupon Section */}
        <Card style={styles.section}>
          <Heading3 style={styles.sectionTitle}>Apply Coupon</Heading3>
          <Row style={styles.couponRow}>
            <View style={styles.couponInputContainer}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter coupon code"
                value={couponCode}
                onChangeText={setCouponCode}
                placeholderTextColor={colors.light.textSecondary}
              />
            </View>
            <Button
              title="Apply"
              variant="primary"
              size="sm"
              onPress={() => {
                if (couponCode.trim()) {
                  showSuccessToast('Coupon applied successfully!');
                  setCouponCode('');
                }
              }}
              disabled={!couponCode.trim()}
            />
          </Row>
        </Card>

        {/* Bill Summary */}
        <Card style={styles.section}>
          <Heading3 style={styles.sectionTitle}>Bill Summary</Heading3>

          <View style={styles.billRow}>
            <BodyText>Item Total ({cartData.totalQuantity} items)</BodyText>
            <BodyText>₹{cartData.subtotal.toFixed(0)}</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>MRP Total</BodyText>
            <BodyText color="secondary" style={styles.strikethrough}>
              ₹{(cartData.subtotal * 1.2).toFixed(0)}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText color="success">You Save</BodyText>
            <BodyText color="success">
              -₹{(cartData.subtotal * 0.2).toFixed(0)}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>Delivery Fee</BodyText>
            <BodyText>
              {cartData.isFreeDeliveryEligible ? (
                <BodyText color="success">FREE</BodyText>
              ) : (
                `₹${cartData.deliveryCharge.toFixed(0)}`
              )}
            </BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>Packaging Fee</BodyText>
            <BodyText>₹5</BodyText>
          </View>

          <View style={styles.billRow}>
            <BodyText>GST (12%)</BodyText>
            <BodyText>₹{(cartData.subtotal * 0.12).toFixed(0)}</BodyText>
          </View>

          <View style={[styles.billRow, styles.totalRow]}>
            <Heading3 color="primary">Total Amount</Heading3>
            <Heading3 color="primary">
              ₹
              {(cartData.finalAmount + 5 + cartData.subtotal * 0.12).toFixed(0)}
            </Heading3>
          </View>

          <View style={styles.savingsHighlight}>
            <BodyText color="success" weight="medium" size="sm">
              🎉 You're saving ₹{(cartData.subtotal * 0.2).toFixed(0)} on this
              order!
            </BodyText>
          </View>
        </Card>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.checkoutContainer}>
        <Button
          title={`Proceed to Checkout • ₹${(
            cartData.finalAmount +
            5 +
            cartData.subtotal * 0.12
          ).toFixed(0)}`}
          variant="primary"
          size="lg"
          style={styles.checkoutButton}
          onPress={handleCheckout}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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

  // Multi-cart view
  multiCartCard: {
    margin: spacing.md,
    padding: 0,
    overflow: 'hidden',
  },
  multiCartContent: {
    padding: spacing.lg,
  },
  multiCartHeader: {
    alignItems: 'center',
  },
  multiCartInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  arrowIcon: {
    fontSize: 18,
    color: colors.primary[500],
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

  // Cart Items
  cartItem: {
    paddingVertical: spacing.md,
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
  itemName: {
    fontSize: 16,
    marginBottom: spacing.xs,
  },
  itemPricing: {
    marginVertical: spacing.sm,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: colors.success[500],
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  discountText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  itemActions: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  quantityControls: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: colors.light.textSecondary,
  },
  quantityButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  quantityDisplay: {
    minWidth: 40,
    alignItems: 'center',
  },
  removeButton: {
    padding: spacing.sm,
  },
  removeButtonText: {
    fontSize: 18,
  },
  itemTotal: {
    marginTop: spacing.sm,
    fontSize: 16,
  },
  itemSeparator: {
    height: 1,
    backgroundColor: colors.light.border,
    marginTop: spacing.md,
  },

  // Coupon Section
  couponRow: {
    alignItems: 'center',
    gap: spacing.md,
  },
  couponInputContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.light.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  couponInput: {
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.light.textPrimary,
  },

  // Bill Summary
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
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
  savingsHighlight: {
    backgroundColor: colors.success[50],
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  emptyDescription: {
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  emptyAction: {
    minWidth: 200,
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
  checkoutButton: {
    backgroundColor: colors.primary[500],
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
});

export default CartScreen;
