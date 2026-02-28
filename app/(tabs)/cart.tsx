import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  Platform, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, FadeInDown, FadeIn, SlideInRight, Layout,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useCart, CartItem } from '@/context/CartContext';

function CartItemRow({ item, index }: { item: CartItem; index: number }) {
  const { addToCart, updateQuantity, removeFromCart } = useCart();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const discount = item.product.originalPrice
    ? Math.round((1 - item.product.price / item.product.originalPrice) * 100)
    : null;

  const onRemove = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    removeFromCart(item.product.id);
  };

  return (
    <Animated.View
      entering={SlideInRight.delay(index * 60).springify()}
      layout={Layout.springify()}
      style={styles.cartItem}
    >
      <View style={[styles.itemIcon, { backgroundColor: item.product.color + '1A' }]}>
        <Ionicons name={item.product.icon as any} size={28} color={item.product.color} />
      </View>
      <View style={styles.itemInfo}>
        <Text style={styles.itemBrand}>{item.product.brand}</Text>
        <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
        <Text style={styles.itemUnit}>{item.product.unit}</Text>
        {discount && (
          <View style={styles.savingTag}>
            <Text style={styles.savingText}>Saving ${((item.product.originalPrice! - item.product.price) * item.quantity).toFixed(2)}</Text>
          </View>
        )}
      </View>
      <View style={styles.itemRight}>
        <Pressable onPress={onRemove} style={styles.removeBtn} hitSlop={8}>
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
        </Pressable>
        <Text style={styles.itemTotal}>${(item.product.price * item.quantity).toFixed(2)}</Text>
        <Animated.View style={[styles.qtyControl, animStyle]}>
          <Pressable
            onPress={() => {
              scale.value = withSpring(0.9, {}, () => { scale.value = withSpring(1); });
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              updateQuantity(item.product.id, item.quantity - 1);
            }}
            style={styles.qtyBtn}
          >
            <Ionicons name={item.quantity === 1 ? "trash-outline" : "remove"} size={14} color={item.quantity === 1 ? Colors.error : Colors.text} />
          </Pressable>
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <Pressable
            onPress={() => {
              scale.value = withSpring(0.9, {}, () => { scale.value = withSpring(1); });
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              addToCart(item.product);
            }}
            style={[styles.qtyBtn, { backgroundColor: Colors.primary }]}
          >
            <Ionicons name="add" size={14} color={Colors.white} />
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

function SummaryRow({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, bold && { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.text }]}>
        {label}
      </Text>
      <Text style={[styles.summaryValue, bold && { fontFamily: 'Poppins_700Bold', fontSize: 20 }, color && { color }]}>
        {value}
      </Text>
    </View>
  );
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const [ordered, setOrdered] = useState(false);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const deliveryFee = totalPrice >= 35 ? 0 : 3.99;
  const tax = totalPrice * 0.08;
  const grandTotal = totalPrice + deliveryFee + tax;

  const handleCheckout = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setOrdered(true);
    setTimeout(() => {
      clearCart();
      setOrdered(false);
    }, 2500);
  };

  if (ordered) {
    return (
      <View style={[styles.container, { paddingTop: topPad, justifyContent: 'center', alignItems: 'center' }]}>
        <Animated.View entering={FadeIn.springify()} style={styles.successContainer}>
          <LinearGradient
            colors={[Colors.primary + '22', Colors.primary + '11']}
            style={styles.successIcon}
          >
            <Ionicons name="checkmark-circle" size={64} color={Colors.primary} />
          </LinearGradient>
          <Text style={styles.successTitle}>Order Placed!</Text>
          <Text style={styles.successText}>Your groceries are on their way</Text>
        </Animated.View>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Cart</Text>
        </View>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cart-outline" size={52} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Add items from the shop to get started</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Cart</Text>
          <Text style={styles.headerSub}>{totalItems} items</Text>
        </View>
        <Pressable
          onPress={() => {
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Alert.alert('Clear Cart', 'Remove all items?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: clearCart },
            ]);
          }}
          style={styles.clearBtn}
        >
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      </Animated.View>

      <FlatList
        data={items}
        keyExtractor={i => i.product.id}
        renderItem={({ item, index }) => <CartItemRow item={item} index={index} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: 260 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          totalPrice > 0 && totalPrice < 35 ? (
            <Animated.View entering={FadeInDown.springify()} style={styles.freeDeliveryBar}>
              <Ionicons name="bicycle-outline" size={16} color={Colors.accent} />
              <Text style={styles.freeDeliveryText}>
                Add ${(35 - totalPrice).toFixed(2)} more for free delivery
              </Text>
            </Animated.View>
          ) : totalPrice >= 35 ? (
            <Animated.View entering={FadeInDown.springify()} style={[styles.freeDeliveryBar, { borderColor: Colors.primary + '40', backgroundColor: Colors.primary + '11' }]}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.primary} />
              <Text style={[styles.freeDeliveryText, { color: Colors.primary }]}>Free delivery unlocked!</Text>
            </Animated.View>
          ) : null
        }
      />

      {/* Order Summary */}
      <Animated.View entering={FadeInDown.springify()} style={[styles.summaryCard, { paddingBottom: bottomPad + 16 }]}>
        <Text style={styles.summaryTitle}>Order Summary</Text>
        <SummaryRow label="Subtotal" value={`$${totalPrice.toFixed(2)}`} />
        <SummaryRow
          label="Delivery"
          value={deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
          color={deliveryFee === 0 ? Colors.primary : undefined}
        />
        <SummaryRow label="Tax (8%)" value={`$${tax.toFixed(2)}`} />
        <View style={styles.divider} />
        <SummaryRow label="Total" value={`$${grandTotal.toFixed(2)}`} bold color={Colors.primary} />
        <Pressable
          onPress={handleCheckout}
          style={({ pressed }) => [styles.checkoutBtn, { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
        >
          <LinearGradient
            colors={[Colors.primaryDark, Colors.primary, '#4ADE80']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.checkoutGradient}
          >
            <Text style={styles.checkoutText}>Place Order</Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} />
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingBottom: 14,
    paddingTop: 8,
  },
  headerTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: Colors.text,
  },
  headerSub: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: -4,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
  },
  clearText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: Colors.error,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 10,
    paddingTop: 4,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 12,
  },
  itemIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemBrand: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: Colors.textSecondary,
  },
  itemName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.text,
    lineHeight: 18,
  },
  itemUnit: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },
  savingTag: {
    backgroundColor: Colors.primary + '22',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  savingText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
    color: Colors.primary,
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  removeBtn: {
    padding: 4,
  },
  itemTotal: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.text,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: Colors.text,
    minWidth: 16,
    textAlign: 'center',
  },
  freeDeliveryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.accent + '11',
    borderWidth: 1,
    borderColor: Colors.accent + '30',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  freeDeliveryText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: Colors.accent,
  },
  summaryCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 10,
  },
  summaryTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.text,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.cardBorder,
    marginVertical: 4,
  },
  checkoutBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 4,
  },
  checkoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  checkoutText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.white,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  emptyTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 20,
    color: Colors.text,
  },
  emptyText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  successContainer: {
    alignItems: 'center',
    gap: 16,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: Colors.text,
  },
  successText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
