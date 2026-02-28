import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  Platform, Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, FadeInDown, FadeIn, SlideInRight, Layout,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useCart, CartItem } from '@/context/CartContext';

function CartRow({ item, index }: { item: CartItem; index: number }) {
  const { addToCart, updateQuantity, removeFromCart } = useCart();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const saving = item.product.originalPrice
    ? ((item.product.originalPrice - item.product.price) * item.quantity).toFixed(2)
    : null;

  return (
    <Animated.View
      entering={SlideInRight.delay(index * 50).springify()}
      layout={Layout.springify()}
      style={styles.cartRow}
    >
      <View style={[styles.cartImageBox, { backgroundColor: item.product.bgColor }]}>
        {item.product.image ? (
          <Image source={item.product.image} style={styles.cartImage} contentFit="contain" />
        ) : (
          <Ionicons name={item.product.icon as any} size={28} color={item.product.color} />
        )}
      </View>
      <View style={styles.cartInfo}>
        <Text style={styles.cartBrand}>{item.product.brand}</Text>
        <Text style={styles.cartName} numberOfLines={2}>{item.product.name}</Text>
        <Text style={styles.cartUnit}>{item.product.unit}</Text>
        {saving && (
          <Text style={styles.savingText}>Saving ${saving}</Text>
        )}
        <Animated.View style={[styles.qtyControl, animStyle]}>
          <Pressable
            onPress={() => {
              scale.value = withSpring(0.9, {}, () => { scale.value = withSpring(1); });
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              updateQuantity(item.product.id, item.quantity - 1);
            }}
            style={styles.qtyMinus}
          >
            <Ionicons name={item.quantity === 1 ? "trash-outline" : "remove"} size={14} color={item.quantity === 1 ? Colors.error : Colors.primary} />
          </Pressable>
          <Text style={styles.qtyNum}>{item.quantity}</Text>
          <Pressable
            onPress={() => {
              scale.value = withSpring(0.9, {}, () => { scale.value = withSpring(1); });
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              addToCart(item.product);
            }}
            style={styles.qtyPlus}
          >
            <Ionicons name="add" size={14} color={Colors.white} />
          </Pressable>
        </Animated.View>
      </View>
      <View style={styles.cartRight}>
        <Pressable onPress={() => removeFromCart(item.product.id)} style={styles.trashBtn} hitSlop={10}>
          <Ionicons name="close" size={18} color={Colors.textMuted} />
        </Pressable>
        <Text style={styles.cartTotal}>${(item.product.price * item.quantity).toFixed(2)}</Text>
        <Text style={styles.cartEach}>${item.product.price.toFixed(2)} each</Text>
      </View>
    </Animated.View>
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
    setTimeout(() => { clearCart(); setOrdered(false); }, 2800);
  };

  if (ordered) {
    return (
      <View style={[styles.container, { paddingTop: topPad, justifyContent: 'center', alignItems: 'center' }]}>
        <Animated.View entering={FadeIn.springify()} style={styles.successWrap}>
          <LinearGradient colors={[Colors.primaryLight, '#BBFBCE']} style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={64} color={Colors.primary} />
          </LinearGradient>
          <Text style={styles.successTitle}>Order Placed!</Text>
          <Text style={styles.successSub}>Your groceries are on their way</Text>
          <View style={styles.successEta}>
            <Ionicons name="bicycle" size={16} color={Colors.primary} />
            <Text style={styles.successEtaText}>Arriving in ~30 minutes</Text>
          </View>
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
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cart-outline" size={52} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Add items from the shop to get started</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Cart</Text>
          <Text style={styles.headerSub}>{totalItems} {totalItems === 1 ? 'item' : 'items'}</Text>
        </View>
        <Pressable
          onPress={() => {
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Alert.alert('Clear Cart', 'Remove all items from your cart?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear All', style: 'destructive', onPress: clearCart },
            ]);
          }}
          style={styles.clearBtn}
        >
          <Text style={styles.clearText}>Clear all</Text>
        </Pressable>
      </Animated.View>

      <FlatList
        data={items}
        keyExtractor={i => i.product.id}
        renderItem={({ item, index }) => <CartRow item={item} index={index} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: 280 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <Animated.View entering={FadeInDown.springify()} style={[
            styles.deliveryBanner,
            totalPrice >= 35 && styles.deliveryBannerActive
          ]}>
            <Ionicons
              name={totalPrice >= 35 ? "checkmark-circle" : "bicycle-outline"}
              size={16}
              color={totalPrice >= 35 ? Colors.primary : Colors.accent}
            />
            <Text style={[styles.deliveryText, totalPrice >= 35 && { color: Colors.primary }]}>
              {totalPrice >= 35
                ? 'Free delivery unlocked!'
                : `Add $${(35 - totalPrice).toFixed(2)} more for free delivery`}
            </Text>
          </Animated.View>
        }
      />

      {/* Summary sheet */}
      <Animated.View entering={FadeInDown.springify()} style={[styles.sheet, { paddingBottom: bottomPad + 16 }]}>
        <View style={styles.sheetHandle} />
        <Text style={styles.sheetTitle}>Order Summary</Text>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Subtotal ({totalItems} items)</Text>
          <Text style={styles.sumVal}>${totalPrice.toFixed(2)}</Text>
        </View>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Delivery fee</Text>
          <Text style={[styles.sumVal, deliveryFee === 0 && { color: Colors.primary }]}>
            {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
          </Text>
        </View>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Estimated tax</Text>
          <Text style={styles.sumVal}>${tax.toFixed(2)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.sumRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalVal}>${grandTotal.toFixed(2)}</Text>
        </View>
        <Pressable
          onPress={handleCheckout}
          style={({ pressed }) => [styles.checkoutBtn, { opacity: pressed ? 0.92 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
        >
          <LinearGradient
            colors={[Colors.primaryDark, Colors.primary, Colors.primaryMid]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.checkoutGrad}
          >
            <Ionicons name="cart" size={18} color={Colors.white} />
            <Text style={styles.checkoutText}>Place Order  •  ${grandTotal.toFixed(2)}</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: 20, paddingBottom: 14, paddingTop: 8,
  },
  headerTitle: { fontFamily: 'Poppins_700Bold', fontSize: 28, color: Colors.text },
  headerSub: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: Colors.textSecondary, marginTop: -4 },
  clearBtn: { paddingTop: 10 },
  clearText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: Colors.error },
  listContent: { paddingHorizontal: 20, gap: 10, paddingTop: 4 },
  cartRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white, borderRadius: 18, padding: 14,
    borderWidth: 1, borderColor: Colors.cardBorder, gap: 12,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2,
  },
  cartImageBox: { width: 68, height: 68, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cartImage: { width: 52, height: 52 },
  cartInfo: { flex: 1, gap: 2 },
  cartBrand: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: Colors.textSecondary },
  cartName: { fontFamily: 'Poppins_600SemiBold', fontSize: 14, color: Colors.text, lineHeight: 18 },
  cartUnit: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textMuted, marginBottom: 2 },
  savingText: { fontFamily: 'Poppins_500Medium', fontSize: 10, color: Colors.primary, marginBottom: 6 },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start' },
  qtyMinus: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  qtyPlus: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  qtyNum: { fontFamily: 'Poppins_700Bold', fontSize: 15, color: Colors.text, minWidth: 20, textAlign: 'center' },
  cartRight: { alignItems: 'flex-end', gap: 4 },
  trashBtn: { padding: 2 },
  cartTotal: { fontFamily: 'Poppins_700Bold', fontSize: 17, color: Colors.text },
  cartEach: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: Colors.textSecondary },
  deliveryBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.accentLight, borderWidth: 1, borderColor: Colors.accent + '60',
    borderRadius: 12, padding: 12, marginTop: 8,
  },
  deliveryBannerActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary + '60' },
  deliveryText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: Colors.accent, flex: 1 },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 16,
    borderTopWidth: 1.5, borderColor: Colors.cardBorder,
    shadowColor: 'rgba(0,0,0,0.10)', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 1, shadowRadius: 16, elevation: 8,
    gap: 10,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.cardBorder, alignSelf: 'center', marginBottom: 6 },
  sheetTitle: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.text },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sumLabel: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: Colors.textSecondary },
  sumVal: { fontFamily: 'Poppins_600SemiBold', fontSize: 14, color: Colors.text },
  divider: { height: 1, backgroundColor: Colors.cardBorder, marginVertical: 2 },
  totalLabel: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.text },
  totalVal: { fontFamily: 'Poppins_700Bold', fontSize: 22, color: Colors.primary },
  checkoutBtn: { borderRadius: 18, overflow: 'hidden', marginTop: 4 },
  checkoutGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16 },
  checkoutText: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.white },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyIcon: {
    width: 96, height: 96, borderRadius: 48, backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: 20, color: Colors.text },
  emptySub: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: Colors.textSecondary },
  successWrap: { alignItems: 'center', gap: 16 },
  successIcon: { width: 108, height: 108, borderRadius: 54, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontFamily: 'Poppins_700Bold', fontSize: 28, color: Colors.text },
  successSub: { fontFamily: 'Poppins_400Regular', fontSize: 15, color: Colors.textSecondary },
  successEta: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primaryLight, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  successEtaText: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: Colors.primary },
});
