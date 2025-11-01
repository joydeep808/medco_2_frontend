/**
 * Notifications Screen
 * Displays user notifications with filtering and actions
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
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
import {
  NotificationService,
  Notification,
} from '@services/NotificationService';
import { navigate } from '@utils/NavigationUtils';

export const NotificationsScreen: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, [unreadOnly]);

  const loadNotifications = async (pageNum: number = 0) => {
    try {
      setLoading(pageNum === 0);
      const response = await NotificationService.getNotifications(
        pageNum,
        20,
        unreadOnly,
      );

      if (response.success && response.data) {
        const newNotifications = response.data.content;
        setNotifications(
          pageNum === 0
            ? newNotifications
            : [...notifications, ...newNotifications],
        );
        setHasMore(
          response.data.pagination.page <
            response.data.pagination.totalPages - 1,
        );
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadNotifications(0);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadNotifications(page + 1);
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await NotificationService.markAsRead([notificationId]);
      setNotifications(
        notifications.map(n =>
          n.id === notificationId ? { ...n, isRead: true } : n,
        ),
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await NotificationService.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleNotificationPress = (notification: Notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }

    // Navigate based on notification type
    if (notification.type === 'ORDER_UPDATE' && notification.data?.orderId) {
      navigate('OrderDetailedScreen', { orderId: notification.data.orderId });
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'ORDER_UPDATE':
        return '📦';
      case 'DELIVERY_UPDATE':
        return '🚚';
      case 'PROMOTION':
        return '🎉';
      case 'PAYMENT':
        return '💳';
      default:
        return '🔔';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return colors.error[500];
      case 'HIGH':
        return colors.warning[500];
      case 'MEDIUM':
        return colors.info[500];
      default:
        return colors.light.textSecondary;
    }
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      onPress={() => handleNotificationPress(item)}
      style={styles.notificationItem}
    >
      <Card style={[styles.card, !item.isRead && styles.unreadCard]}>
        <Row gap="md" align="flex-start">
          <View style={styles.iconContainer}>
            <BodyText style={styles.icon}>
              {getNotificationIcon(item.type)}
            </BodyText>
          </View>

          <Column style={styles.content}>
            <Row justify="space-between" align="flex-start">
              <BodyText weight="bold" style={styles.title}>
                {item.title}
              </BodyText>
              {item.priority !== 'LOW' && (
                <View
                  style={[
                    styles.priorityBadge,
                    { backgroundColor: getPriorityColor(item.priority) },
                  ]}
                >
                  <BodyText color="white" size="xs">
                    {item.priority}
                  </BodyText>
                </View>
              )}
            </Row>

            <BodyText color="secondary" size="sm" style={styles.message}>
              {item.message}
            </BodyText>

            <BodyText color="secondary" size="xs" style={styles.time}>
              {new Date(item.createdAt).toLocaleString()}
            </BodyText>
          </Column>

          {!item.isRead && <View style={styles.unreadDot} />}
        </Row>
      </Card>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <BodyText style={styles.emptyIcon}>🔔</BodyText>
      <BodyText color="secondary" align="center">
        {unreadOnly ? 'No unread notifications' : 'No notifications yet'}
      </BodyText>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Row justify="space-between" align="center">
          <Heading2 color="primary">Notifications</Heading2>
          <Button
            title="Mark All Read"
            variant="ghost"
            size="sm"
            onPress={handleMarkAllAsRead}
          />
        </Row>
      </View>

      <View style={styles.filterContainer}>
        <Row gap="sm">
          <Button
            title="All"
            variant={!unreadOnly ? 'primary' : 'outline'}
            size="sm"
            onPress={() => setUnreadOnly(false)}
          />
          <Button
            title="Unread"
            variant={unreadOnly ? 'primary' : 'outline'}
            size="sm"
            onPress={() => setUnreadOnly(true)}
          />
        </Row>
      </View>

      {loading && page === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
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
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  filterContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  listContent: {
    padding: spacing.lg,
  },
  notificationItem: {
    marginBottom: spacing.md,
  },
  card: {
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  unreadCard: {
    backgroundColor: colors.primary[50],
    borderLeftWidth: 3,
    borderLeftColor: colors.primary[500],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  title: {
    flex: 1,
    marginBottom: spacing.xs,
  },
  message: {
    marginBottom: spacing.xs,
  },
  time: {
    marginTop: spacing.xs,
  },
  priorityBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginLeft: spacing.sm,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary[500],
    marginTop: spacing.xs,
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
    fontSize: 48,
    marginBottom: spacing.md,
  },
  footerLoader: {
    marginVertical: spacing.md,
  },
});

export default NotificationsScreen;
