/**
 * Pharmacy Screen
 * Beautiful and comprehensive pharmacy details with enhanced UI
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import {
  BodyText,
  Heading2,
  Button,
  Card,
  Row,
  spacing,
  colors,
  borderRadius,
  shadows,
} from '@components';
import { getRequest } from '@utils/AxiosUtil';
import { ApiResponse } from '@interfaces/response/common';
import {
  showSuccessToast,
  showErrorToast,
} from '@components/Toast/ToastManager';
import { AddToCartRequest } from '@services/CartService';
import useCartStore from '@store/CartStore.new';
import FloatingCartButton from '@components/Cart/FloatingCartButton';

interface PharmacyData {
  pharmacy: {
    id: number;
    name: string;
    description: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    phoneNumber: string;
    email: string;
    isOpen: boolean;
    operatingHours: string;
    deliveryRadiusKm: number;
    minimumOrderAmount: number;
    deliveryFee: number;
    freeDeliveryAbove: number;
    averageDeliveryTime: number;
    isDeliveryAvailable: boolean;
    rating: number;
    totalRatings: number;
  };
  medicines: Array<{
    medicine: {
      id: number;
      name: string;
      genericName: string;
      brandName: string;
      manufacturer: string;
      description: string;
      requiresPrescription: boolean;
      imageUrl: string;
      categoryId: number;
    };
    variants: Array<{
      id: number;
      medicineId: number;
      variantName: string;
      strength: string;
      packSize: string;
      unit: string;
      sku: string;
      mrp: number;
      sellingPrice: number;
      discountedPrice: number;
      discountPercentage: number;
      stockQuantity: number;
      minQuantity: number;
      maxQuantity: number;
      expiryDate: number;
      isAvailable: boolean;
    }>;
  }>;
  offers: Array<{
    id: number;
    title: string;
    description: string;
    offerType: string;
    discountValue: number;
    maxDiscountAmount: number;
    minOrderValue: number;
    startDate: number;
    endDate: number;
    isActive: boolean;
    bannerImageUrl: string;
    backgroundColor: string;
    textColor: string;
  }>;
}

type PharmacyScreenRouteProp = RouteProp<
  { PharmacyScreen: { pharmacyId: number } },
  'PharmacyScreen'
>;

export const PharmacyScreen: React.FC = () => {
  const route = useRoute<PharmacyScreenRouteProp>();
  const navigation = useNavigation();
  const { pharmacyId } = route.params;

  const [pharmacyData, setPharmacyData] = useState<PharmacyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'offers'>('products');
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredMedicines, setFilteredMedicines] = useState<any[]>([]);

  // Use cart store
  const {
    addToCart,
    loadCartByPharmacy,
    updateCartItem,
    hasItemInCart,
    getItemQuantity,
    carts,
  } = useCartStore();

  useEffect(() => {
    fetchPharmacyData();
    fetchCartData();
  }, [pharmacyId]);

  useEffect(() => {
    if (pharmacyData?.medicines) {
      const filtered = pharmacyData.medicines.filter(
        item =>
          item.medicine.name
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          item.medicine.genericName
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          item.medicine.brandName
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      );
      setFilteredMedicines(filtered);
    }
  }, [searchQuery, pharmacyData?.medicines]);

  const fetchPharmacyData = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await getRequest<ApiResponse<PharmacyData>>(
          `/pharmacies/${pharmacyId}/products-and-offers`,
        );

        if (response.data) {
          setPharmacyData(response.data);
        } else {
          showErrorToast('Failed to load pharmacy data');
        }
      } catch (error) {
        console.error('Error fetching pharmacy data:', error);
        showErrorToast('Failed to load pharmacy data');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [pharmacyId],
  );

  const fetchCartData = useCallback(async () => {
    try {
      await loadCartByPharmacy(pharmacyId);
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  }, [loadCartByPharmacy, pharmacyId]);

  const handleAddToCart = async (medicine: any, variant: any) => {
    if (!pharmacyData) return;

    const variantKey = `${medicine.id}_${variant.id}`;
    setAddingToCart(variantKey);

    try {
      const addToCartRequest: AddToCartRequest = {
        pharmacyId,
        medicineVariantId: variant.id,
        quantity: 1,
      };

      const success = await addToCart(addToCartRequest);

      if (success) {
        showSuccessToast(`${medicine.name} added to cart`);
      } else {
        showErrorToast('Failed to add item to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      showErrorToast('Failed to add item to cart');
    } finally {
      setAddingToCart(null);
    }
  };

  const handleUpdateQuantity = async (
    medicine: any,
    variant: any,
    newQuantity: number,
  ) => {
    if (!pharmacyData) return;

    const cart = carts[pharmacyId];
    if (!cart) return;

    const cartItem = cart.items.find(
      item => item.medicineVariantId === variant.id,
    );
    if (!cartItem) return;

    const variantKey = `${medicine.id}_${variant.id}`;
    setAddingToCart(variantKey);

    try {
      const success = await updateCartItem(cartItem.id, newQuantity , variant);

      if (success) {
        showSuccessToast(
          newQuantity > cartItem.quantity
            ? 'Item added to cart'
            : 'Quantity updated',
        );
      } else {
        showErrorToast('Failed to update quantity');
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      showErrorToast('Failed to update quantity');
    } finally {
      setAddingToCart(null);
    }
  };

  const renderQuantityControls = (medicine: any, variant: any) => {
    const isInCart = hasItemInCart(pharmacyId, variant.id);
    const currentQuantity = getItemQuantity(pharmacyId, variant.id);
    const isLoading = addingToCart === `${medicine.id}_${variant.id}`;
    const isOutOfStock = variant.stockQuantity === 0;

    if (isOutOfStock) {
      return (
        <View style={styles.outOfStockContainer}>
          <BodyText style={styles.outOfStockText}>Out of Stock</BodyText>
        </View>
      );
    }

    if (!isInCart) {
      return (
        <TouchableOpacity
          style={[
            styles.addToCartButton,
            isLoading && styles.addToCartButtonLoading,
          ]}
          onPress={() => handleAddToCart(medicine, variant)}
          disabled={isLoading}
        >
          <BodyText style={styles.addToCartButtonText}>
            {isLoading ? 'Adding...' : 'Add'}
          </BodyText>
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.quantityControlsContainer}>
        <TouchableOpacity
          style={[
            styles.quantityButton,
            currentQuantity <= 1 && styles.quantityButtonDisabled,
          ]}
          onPress={() =>
            handleUpdateQuantity(medicine, variant, currentQuantity - 1 )
          }
          disabled={currentQuantity <= 1 || isLoading}
        >
          <BodyText style={styles.quantityButtonText}>−</BodyText>
        </TouchableOpacity>

        <View style={styles.quantityDisplay}>
          <BodyText style={styles.quantityText}>{currentQuantity}</BodyText>
        </View>

        <TouchableOpacity
          style={[
            styles.quantityButton,
            currentQuantity >= variant.stockQuantity &&
              styles.quantityButtonDisabled,
          ]}
          onPress={() =>
            handleUpdateQuantity(medicine, variant, currentQuantity + 1)
          }
          disabled={currentQuantity >= variant.stockQuantity || isLoading}
        >
          <BodyText style={styles.quantityButtonText}>+</BodyText>
        </TouchableOpacity>
      </View>
    );
  };

  const onRefresh = useCallback(() => {
    fetchPharmacyData(true);
    fetchCartData();
  }, [fetchPharmacyData, fetchCartData]);

  const getListData = () => {
    const data = [];

    // Add header
    data.push({ type: 'header', data: pharmacyData?.pharmacy });

    // Add search
    data.push({ type: 'search' });

    // Add tabs
    data.push({ type: 'tabs' });

    if (activeTab === 'products') {
      const medicines = searchQuery
        ? filteredMedicines
        : pharmacyData?.medicines || [];
      if (medicines.length === 0) {
        data.push({
          type: 'empty',
          message: searchQuery ? 'No medicines found' : 'No products available',
        });
      } else {
        medicines.forEach((medicine, index) => {
          data.push({ type: 'product', data: medicine, index });
        });
      }
    } else {
      const offers = pharmacyData?.offers || [];
      if (offers.length === 0) {
        data.push({ type: 'empty', message: 'No offers available' });
      } else {
        offers.forEach((offer, index) => {
          data.push({ type: 'offer', data: offer, index });
        });
      }
    }

    // Add bottom spacing
    data.push({ type: 'spacing' });

    return data;
  };

  const renderPharmacyHeader = () => (
    <View style={styles.pharmacyHeaderContainer}>
      <View style={styles.pharmacyImageContainer}>
        <Image
          source={{ uri: 'https://via.placeholder.com/400x200' }}
          style={styles.pharmacyImage}
        />
        <View style={styles.pharmacyOverlay}>
          <View style={styles.pharmacyBadge}>
            <BodyText style={styles.badgeText}>
              {pharmacyData?.pharmacy.isOpen ? '🟢 Open' : '🔴 Closed'}
            </BodyText>
          </View>
        </View>
      </View>

      <View style={styles.pharmacyInfoContainer}>
        <Heading2 color="primary" style={styles.pharmacyName}>
          {pharmacyData?.pharmacy.name}
        </Heading2>
        <BodyText
          color="secondary"
          size="sm"
          style={styles.pharmacyDescription}
        >
          {pharmacyData?.pharmacy.description}
        </BodyText>

        <Row style={styles.pharmacyStats}>
          <View style={styles.statItem}>
            <BodyText style={styles.statIcon}>⭐</BodyText>
            <BodyText weight="medium">
              {pharmacyData?.pharmacy.rating.toFixed(1)}
            </BodyText>
            <BodyText color="secondary" size="sm">
              ({pharmacyData?.pharmacy.totalRatings})
            </BodyText>
          </View>

          <View style={styles.statItem}>
            <BodyText style={styles.statIcon}>🚚</BodyText>
            <BodyText weight="medium">
              {pharmacyData?.pharmacy.averageDeliveryTime}min
            </BodyText>
            <BodyText color="secondary" size="sm">
              delivery
            </BodyText>
          </View>

          <View style={styles.statItem}>
            <BodyText style={styles.statIcon}>💰</BodyText>
            <BodyText weight="medium">
              ₹{pharmacyData?.pharmacy.minimumOrderAmount}
            </BodyText>
            <BodyText color="secondary" size="sm">
              min order
            </BodyText>
          </View>
        </Row>

        <View style={styles.deliveryInfo}>
          <BodyText color="success" size="sm" weight="medium">
            🎉 Free delivery above ₹{pharmacyData?.pharmacy.freeDeliveryAbove}
          </BodyText>
        </View>
      </View>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <BodyText style={styles.searchIcon}>🔍</BodyText>
        <TextInput
          style={styles.searchInput}
          placeholder="Search medicines, brands, categories..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.light.textSecondary}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setSearchQuery('')}
          >
            <BodyText style={styles.clearIcon}>✕</BodyText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      <Row style={styles.tabRow}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'products' && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab('products')}
        >
          <BodyText
            style={[
              styles.tabText,
              activeTab === 'products' && styles.activeTabText,
            ]}
          >
            💊 Products (
            {searchQuery
              ? filteredMedicines.length
              : pharmacyData?.medicines.length || 0}
            )
          </BodyText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'offers' && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab('offers')}
        >
          <BodyText
            style={[
              styles.tabText,
              activeTab === 'offers' && styles.activeTabText,
            ]}
          >
            🎁 Offers ({pharmacyData?.offers.length || 0})
          </BodyText>
        </TouchableOpacity>
      </Row>
    </View>
  );

  const renderProductCard = ({ item }: { item: any }) => (
    <Card style={styles.productCard}>
      <View style={styles.productContent}>
        {/* Medicine Header */}
        <Row style={styles.medicineHeader}>
          <View style={styles.medicineImageContainer}>
            <Image
              source={{
                uri: item.medicine.imageUrl || 'https://via.placeholder.com/60',
              }}
              style={styles.medicineImage}
              defaultSource={{ uri: 'https://via.placeholder.com/60' }}
            />
            {item.medicine.requiresPrescription && (
              <View style={styles.prescriptionBadge}>
                <BodyText style={styles.prescriptionText}>Rx</BodyText>
              </View>
            )}
          </View>

          <View style={styles.medicineInfo}>
            <BodyText weight="bold" style={styles.medicineName}>
              {item.medicine.name}
            </BodyText>
            <BodyText color="secondary" size="sm" style={styles.genericName}>
              {item.medicine.genericName}
            </BodyText>
            <BodyText color="secondary" size="sm" style={styles.manufacturer}>
              by {item.medicine.manufacturer}
            </BodyText>
          </View>
        </Row>

        {/* Variants */}
        {item.variants.map((variant: any, index: number) => (
          <View key={index} style={styles.variantCard}>
            <Row style={styles.variantRow}>
              <View style={styles.variantDetails}>
                <BodyText weight="medium" style={styles.variantName}>
                  {variant.strength} • {variant.packSize} {variant.unit}
                </BodyText>

                <Row style={styles.priceSection}>
                  <View style={styles.priceContainer}>
                    <BodyText
                      weight="bold"
                      color="primary"
                      style={styles.currentPrice}
                    >
                      ₹{variant.sellingPrice.toFixed(0)}
                    </BodyText>
                    {variant.mrp > variant.sellingPrice && (
                      <BodyText
                        color="secondary"
                        size="sm"
                        style={styles.originalPrice}
                      >
                        ₹{variant.mrp.toFixed(0)}
                      </BodyText>
                    )}
                  </View>

                  {variant.discountPercentage > 0 && (
                    <View style={styles.discountBadge}>
                      <BodyText style={styles.discountText}>
                        {variant.discountPercentage.toFixed(0)}% OFF
                      </BodyText>
                    </View>
                  )}
                </Row>

                <BodyText color="secondary" size="sm" style={styles.stockInfo}>
                  {variant.stockQuantity > 0
                    ? `${variant.stockQuantity} units available`
                    : 'Out of stock'}
                </BodyText>
              </View>

              {renderQuantityControls(item.medicine, variant)}
            </Row>
          </View>
        ))}
      </View>
    </Card>
  );

  const renderOfferCard = (offer: any) => (
    <Card style={styles.offerCard}>
      <Row style={styles.offerContent}>
        <View style={styles.offerIcon}>
          <BodyText style={styles.offerIconText}>🎁</BodyText>
        </View>
        <View style={styles.offerInfo}>
          <BodyText weight="bold" style={styles.offerTitle}>
            {offer.title}
          </BodyText>
          <BodyText size="sm" style={styles.offerDescription}>
            {offer.description}
          </BodyText>
          <BodyText size="sm" color="secondary">
            Valid till {new Date(offer.endDate).toLocaleDateString()}
          </BodyText>
        </View>
      </Row>
    </Card>
  );

  const renderEmptyState = (message: string) => (
    <View style={styles.emptyContainer}>
      <BodyText style={styles.emptyIcon}>
        {activeTab === 'products' ? '💊' : '🎁'}
      </BodyText>
      <BodyText color="secondary" style={styles.emptyText}>
        {message}
      </BodyText>
      {searchQuery && (
        <Button
          title="Clear Search"
          variant="ghost"
          onPress={() => setSearchQuery('')}
          style={styles.clearSearchButton}
        />
      )}
    </View>
  );

  const renderListItem = ({ item }: { item: any }) => {
    switch (item.type) {
      case 'header':
        return renderPharmacyHeader();
      case 'search':
        return renderSearchBar();
      case 'tabs':
        return renderTabs();
      case 'product':
        return renderProductCard({ item: item.data });
      case 'offer':
        return renderOfferCard(item.data);
      case 'empty':
        return renderEmptyState(item.message);
      case 'spacing':
        return <View style={styles.bottomSpacing} />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

        {/* Custom Header */}
        <View style={styles.customHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <BodyText style={styles.backIcon}>←</BodyText>
          </TouchableOpacity>
          <BodyText style={styles.headerTitle}>Loading...</BodyText>
          <View style={styles.headerRight} />
        </View>

        <View style={styles.loadingContainer}>
          <BodyText color="secondary">Loading pharmacy details...</BodyText>
        </View>
      </SafeAreaView>
    );
  }

  if (!pharmacyData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
        <View style={styles.errorContainer}>
          <BodyText style={styles.errorIcon}>😞</BodyText>
          <BodyText color="secondary" style={styles.errorText}>
            Failed to load pharmacy details
          </BodyText>
          <Button
            title="Retry"
            variant="primary"
            onPress={() => fetchPharmacyData()}
            style={styles.retryButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      {/* Custom Header */}
      <View style={styles.customHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <BodyText style={styles.backIcon}>←</BodyText>
        </TouchableOpacity>
        <BodyText style={styles.headerTitle}>
          {pharmacyData.pharmacy.name}
        </BodyText>
        <View style={styles.headerRight} />
      </View>

      <FlashList
        data={getListData()}
        renderItem={renderListItem}
        keyExtractor={(item, index) => `${item.type}-${index}`}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary[500]]}
            tintColor={colors.primary[500]}
          />
        }
        contentContainerStyle={styles.listContainer}
      />

      <FloatingCartButton
        pharmacyId={pharmacyData.pharmacy.id.toString()}
        pharmacyName={pharmacyData.pharmacy.name}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    ...shadows.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary[600],
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary[700],
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing.md,
  },
  headerRight: {
    width: 40,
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
    paddingHorizontal: spacing.xl,
  },
  errorIcon: {
    fontSize: 48,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: spacing.xl,
  },

  // Pharmacy Header
  pharmacyHeaderContainer: {
    backgroundColor: colors.white,
    marginBottom: spacing.sm,
  },
  pharmacyImageContainer: {
    position: 'relative',
    height: 200,
  },
  pharmacyImage: {
    width: '100%',
    height: '100%',
  },
  pharmacyOverlay: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  pharmacyBadge: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pharmacyInfoContainer: {
    padding: spacing.lg,
  },
  pharmacyName: {
    marginBottom: spacing.sm,
  },
  pharmacyDescription: {
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  pharmacyStats: {
    justifyContent: 'space-around',
    marginBottom: spacing.md,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: spacing.xs,
  },
  deliveryInfo: {
    backgroundColor: colors.success[50],
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },

  // Search Bar
  searchContainer: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.light.surface,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  searchIcon: {
    fontSize: 16,
    color: colors.light.textSecondary,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.light.textPrimary,
  },
  clearButton: {
    padding: spacing.xs,
  },
  clearIcon: {
    fontSize: 14,
    color: colors.light.textSecondary,
    fontWeight: '600',
  },

  // Tabs
  tabContainer: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
  },
  tabRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tabButton: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.light.surface,
    borderWidth: 2,
    borderColor: colors.light.border,
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
    ...shadows.md,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.light.textSecondary,
    textAlign: 'center',
  },
  activeTabText: {
    color: colors.white,
  },

  // List Container
  listContainer: {
    paddingBottom: 120, // Space for floating cart button
  },

  // Products
  productCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  productContent: {
    gap: spacing.md,
  },

  // Medicine Header
  medicineHeader: {
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  medicineImageContainer: {
    position: 'relative',
    width: 60,
    height: 60,
    borderRadius: borderRadius.md,
    backgroundColor: colors.light.surface,
    overflow: 'hidden',
  },
  medicineImage: {
    width: '100%',
    height: '100%',
  },
  prescriptionBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: colors.error[500],
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prescriptionText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: 'bold',
  },
  medicineInfo: {
    flex: 1,
  },
  medicineName: {
    fontSize: 16,
    marginBottom: spacing.xs,
    color: colors.primary[700],
  },
  genericName: {
    marginBottom: spacing.xs,
  },
  manufacturer: {
    fontSize: 12,
  },

  // Variant Cards
  variantCard: {
    backgroundColor: colors.light.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  variantRow: {
    alignItems: 'center',
    gap: spacing.md,
  },
  variantDetails: {
    flex: 1,
    gap: spacing.xs,
  },
  variantName: {
    fontSize: 14,
    color: colors.primary[600],
  },
  priceSection: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  currentPrice: {
    fontSize: 16,
  },
  originalPrice: {
    textDecorationLine: 'line-through',
    fontSize: 12,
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
  stockInfo: {
    fontSize: 12,
  },

  // Add to Cart Button
  addToCartButton: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    minWidth: 100,
    alignItems: 'center',
    ...shadows.sm,
  },
  addToCartButtonLoading: {
    backgroundColor: colors.primary[300],
  },
  addToCartButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },

  // Out of Stock
  outOfStockContainer: {
    backgroundColor: colors.light.textSecondary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    minWidth: 100,
    alignItems: 'center',
  },
  outOfStockText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },

  // Quantity Controls
  quantityControlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.light.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.light.border,
    ...shadows.sm,
  },
  quantityButton: {
    backgroundColor: colors.primary[500],
    width: 32,
    height: 32,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 2,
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
    paddingHorizontal: spacing.sm,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary[700],
  },

  // Offers
  offerCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary[50],
  },
  offerContent: {
    alignItems: 'center',
  },
  offerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  offerIconText: {
    fontSize: 24,
  },
  offerInfo: {
    flex: 1,
  },
  offerTitle: {
    fontSize: 16,
    marginBottom: spacing.xs,
    color: colors.primary[700],
  },
  offerDescription: {
    marginBottom: spacing.xs,
    lineHeight: 18,
    color: colors.primary[600],
  },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  clearSearchButton: {
    paddingHorizontal: spacing.xl,
  },

  bottomSpacing: {
    height: 120, // Space for floating cart button
  },
});

export default PharmacyScreen;
