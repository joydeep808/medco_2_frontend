/**
 * Coupons Screen
 * Displays available coupons and allows users to apply them
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BodyText,
  Heading2,
  Button,
  Card,
  Row,
  Column,
  colors,
  spacing,
  borderRadius,
  shadows,
} from '@components';
import { CouponService } from '@services/CouponService';
import { navigate } from '@utils/NavigationUtils';

interface Coupon {
  id: number;
  code: string;
  title: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  maxDiscount?: number;
  minOrderAmount: number;
  validFrom: number;
  validUntil: number;
  usageLimit: number;
  usageCount: number;
  userUsageLimit: number;
  isActive: boolean;
  applicablePharmacies?: number[];
  applicableCategories?: number[];
}

export const CouponsScreen: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async (pageNum: number = 0) => {
    try {
      setLoading(pageNum === 0);
      const response = await CouponService.getActiveCoupons(pageNum, 20);

      if (response.success && response.data) {
        const newCoupons = response.data.content;
        setCoupons(pageNum === 0 ? newCoupons : [...coupons, ...newCoupons]);
        setHasMore(
          response.data.pagination.page <
            response.data.pagination.totalPages - 1,
        );
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Failed to load coupons:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadCoupons(0);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadCoupons(page + 1);
    }
  };

  const handleCopyCoupon = (code: string) => {
    // In a real app, you'd use Clipboard API
    Alert.alert('Coupon Copied', `Code "${code}" copied to clipboard`);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDiscountText = (coupon: Coupon) => {
    if (coupon.discountType === 'PERCENTAGE') {
      return `${coupon.discountValue}% OFF`;
    } else {
      return `₹${coupon.discountValue} OFF`;
    }
  };

  const renderCoupon = ({ item }: { item: Coupon }) => {
    const isExpiringSoon =
      item.validUntil - Date.now() < 7 * 24 * 60 * 60 * 1000; // 7 days

    return (
      <Card style={styles.couponCard}>
        <Row gap="md" align="stretch">
          {/* Discount Badge */}
          <View style={styles.discountBadge}>
            <BodyText color="white" weight="bold" size="lg" align="center">
              {getDiscountText(item)}
            </BodyText>
            {item.maxDiscount && (
              <BodyText color="white" size="xs" align="center">
                Up to ₹{item.maxDiscount}
              </BodyText>
            )}
          </View>

          {/* Coupon Details */}
          <Column style={styles.couponDetails}>
            <BodyText weight="bold" size="md">
              {item.title}
            </BodyText>
            <BodyText color="secondary" size="sm" style={styles.description}>
              {item.description}
            </BodyText>

            {/* Coupon Code */}
            <View style={styles.codeContainer}>
              <View style={styles.codeBadge}>
                <BodyText weight="bold" color="primary">
                  {item.code}
                </BodyText>
              </View>
              <TouchableOpacity
                onPress={() => handleCopyCoupon(item.code)}
                style={styles.copyButton}
              >
                <BodyText color="primary" size="sm" weight="medium">
                  COPY
                </BodyText>
              </TouchableOpacity>
            </View>

            {/* Terms */}
            <Column gap="xs" style={styles.terms}>
              <BodyText color="secondary" size="xs">
                • Min order: ₹{item.minOrderAmount}
              </BodyText>
              <BodyText color="secondary" size="xs">
                • Valid till: {formatDate(item.validUntil)}
              </BodyText>
              {item.userUsageLimit > 0 && (
                <BodyText color="secondary" size="xs">
                  • Can be used {item.userUsageLimit} time(s)
                </BodyText>
              )}
            </Column>

            {isExpiringSoon && (
              <View style={styles.expiringBadge}>
                <BodyText color="white" size="xs" weight="medium">
                  ⏰ Expiring Soon
                </BodyText>
              </View>
            )}
          </Column>
        </Row>
      </Card>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <BodyText style={styles.emptyIcon}>🎟️</BodyText>
      <BodyText color="secondary" align="center" size="lg" weight="medium">
        No coupons available
      </BodyText>
      <BodyText color="secondary" align="center" size="sm">
        Check back later for exciting offers
      </BodyText>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Row justify="space-between" align="center">
          <Heading2 color="primary">Available Coupons</Heading2>
        </Row>
        <BodyText color="secondary" size="sm" style={styles.subtitle}>
          Save more on your orders with these coupons
        </BodyText>
      </View>

      {loading && page === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      ) : (
        <FlatList
          data={coupons}
          renderItem={renderCoupon}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary[500]]}
            />
          }
          ListEmptyComponent={renderEmpty}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading && page > 0 ? (
              <ActivityIndicator
                size="small"
                color={colors.primary[500]}
                style={styles.footerLoader}
              />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  listContent: {
    padding: spacing.lg,
  },
  couponCard: {
    marginBottom: spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  discountBadge: {
    width: 100,
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  couponDetails: {
    flex: 1,
    padding: spacing.md,
  },
  description: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  codeBadge: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.primary[200],
    borderStyle: 'dashed',
  },
  copyButton: {
    marginLeft: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  terms: {
    marginTop: spacing.sm,
  },
  expiringBadge: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.warning[500],
    borderRadius: borderRadius.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  footerLoader: {
    marginVertical: spacing.md,
  },
});

export default CouponsScreen;
