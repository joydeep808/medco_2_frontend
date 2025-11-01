/**
 * Enhanced Floating Cart Button Component
 * Handles single pharmacy cart and multiple carts with stacking effect
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import {
  BodyText,
  Caption,
  Row,
  Column,
  spacing,
  borderRadius,
  colors,
  shadows,
} from '@components';
import useCartStore from '@store/CartStore.new';
import { navigate } from '@utils/NavigationUtils';

interface FloatingCartButtonProps {
  pharmacyId?: string;
  pharmacyName?: string;
}

export const FloatingCartButton: React.FC<FloatingCartButtonProps> = ({
  pharmacyId,
  pharmacyName,
}) => {
  const { carts } = useCartStore();

  // Get cart data
  const allCarts = Object.values(carts).filter(cart => cart.items.length > 0);
  const currentCart = pharmacyId ? carts[parseInt(pharmacyId)] : null;

  // If we're on a specific pharmacy page, show only that cart
  const relevantCart =
    currentCart || (allCarts.length === 1 ? allCarts[0] : null);
  const showMultipleCarts = !pharmacyId && allCarts.length > 1;

  // Don't show if no items in any cart
  if (allCarts.length === 0) {
    return null;
  }

  // If we're on a specific pharmacy page and that pharmacy has no items, don't show
  if (pharmacyId && (!currentCart || currentCart.items.length === 0)) {
    return null;
  }

  const handlePress = () => {
    if (pharmacyId) {
      navigate('CartScreen', { pharmacyId: parseInt(pharmacyId) });
    } else if (allCarts.length === 1) {
      navigate('CartScreen', { pharmacyId: allCarts[0].pharmacyId });
    } else {
      navigate('CartScreen', {});
    }
  };

  const getTotalItems = () => {
    if (relevantCart) return relevantCart.totalQuantity;
    return allCarts.reduce((sum, cart) => sum + cart.totalQuantity, 0);
  };

  const getTotalAmount = () => {
    if (relevantCart) return relevantCart.finalAmount;
    return allCarts.reduce((sum, cart) => sum + cart.finalAmount, 0);
  };

  const getDisplayText = () => {
    if (relevantCart) {
      return pharmacyName || relevantCart.items[0]?.pharmacyName || 'Pharmacy';
    }
    return `${allCarts.length} pharmacies`;
  };

  return (
    <View style={styles.container}>
      {/* Multiple cart background layers for stacking effect */}
      {showMultipleCarts && allCarts.length > 1 && (
        <>
          <View style={[styles.backgroundCard, styles.backgroundCard3]} />
          <View style={[styles.backgroundCard, styles.backgroundCard2]} />
        </>
      )}

      {/* Main cart button */}
      <TouchableOpacity
        style={styles.button}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <Row style={styles.content}>
          {/* Cart Icon and Count */}
          <View style={styles.iconSection}>
            <View style={styles.cartIcon}>
              <BodyText style={styles.cartEmoji}>🛒</BodyText>
              <View style={styles.badge}>
                <Caption style={styles.badgeText}>
                  {getTotalItems() > 99 ? '99+' : getTotalItems()}
                </Caption>
              </View>
            </View>
          </View>

          {/* Cart Details */}
          <Column style={styles.detailsSection}>
            <BodyText style={styles.itemCount}>
              {getTotalItems()} item{getTotalItems() !== 1 ? 's' : ''}
            </BodyText>
            <Caption style={styles.pharmacyName}>{getDisplayText()}</Caption>
          </Column>

          {/* Total and Action */}
          <Column style={styles.actionSection}>
            <BodyText style={styles.total}>
              ₹{getTotalAmount().toFixed(0)}
            </BodyText>
            <Caption style={styles.actionText}>View Cart</Caption>
          </Column>

          {/* Arrow Icon */}
          <View style={styles.arrowSection}>
            <BodyText style={styles.arrow}>→</BodyText>
          </View>
        </Row>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 1000,
  },
  backgroundCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: colors.primary[400],
    borderRadius: borderRadius.xl,
    ...shadows.md,
  },
  backgroundCard2: {
    bottom: 4,
    transform: [{ scale: 0.95 }],
    opacity: 0.7,
  },
  backgroundCard3: {
    bottom: 8,
    transform: [{ scale: 0.9 }],
    opacity: 0.4,
  },
  button: {
    backgroundColor: colors.primary[500],
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadows.lg,
    elevation: 8,
  },
  content: {
    alignItems: 'center',
    gap: spacing.md,
  },
  iconSection: {
    position: 'relative',
  },
  cartIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  cartEmoji: {
    fontSize: 18,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.error[500],
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary[500],
    ...shadows.sm,
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
  },
  detailsSection: {
    flex: 1,
    gap: spacing.xs,
  },
  itemCount: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  pharmacyName: {
    color: colors.white,
    fontSize: 12,
    opacity: 0.9,
  },
  actionSection: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  total: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.white,
  },
  actionText: {
    color: colors.white,
    fontSize: 12,
    opacity: 0.9,
  },
  arrowSection: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    ...shadows.sm,
  },
  arrow: {
    fontSize: 16,
    color: colors.primary[500],
    fontWeight: '600',
  },
});

export default FloatingCartButton;
