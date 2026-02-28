import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  Dimensions, Platform, FlatList,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, FadeIn, FadeInDown,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { CATEGORIES, FEATURED_PRODUCTS, PRODUCTS, Product, Category } from '@/constants/products';
import { useCart } from '@/context/CartContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.58;
const SMALL_CARD_WIDTH = (SCREEN_WIDTH - 48 - 12) / 2;

function AddButton({ product }: { product: Product }) {
  const { addToCart, isInCart, getQuantity, updateQuantity } = useCart();
  const scale = useSharedValue(1);
  const inCart = isInCart(product.id);
  const qty = getQuantity(product.id);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleAdd = () => {
    scale.value = withSpring(0.85, {}, () => { scale.value = withSpring(1); });
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addToCart(product);
  };

  if (inCart) {
    return (
      <View style={styles.qtyRow}>
        <Pressable onPress={() => { updateQuantity(product.id, qty - 1); }} style={styles.qtyMinus}>
          <Ionicons name="remove" size={13} color={Colors.primary} />
        </Pressable>
        <Text style={styles.qtyNum}>{qty}</Text>
        <Pressable onPress={() => { addToCart(product); }} style={styles.qtyPlus}>
          <Ionicons name="add" size={13} color={Colors.white} />
        </Pressable>
      </View>
    );
  }

  return (
    <Animated.View style={animStyle}>
      <Pressable onPress={handleAdd} style={styles.addBtn} testID={`add-${product.id}`}>
        <Ionicons name="add" size={18} color={Colors.white} />
      </Pressable>
    </Animated.View>
  );
}

function FeaturedCard({ product, index }: { product: Product; index: number }) {
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()} style={[styles.featCard, { width: CARD_WIDTH }]}>
      <View style={[styles.featImageArea, { backgroundColor: product.bgColor }]}>
        {product.image ? (
          <Image source={product.image} style={styles.featImage} contentFit="contain" />
        ) : (
          <View style={[styles.featIconBox, { backgroundColor: product.color + '22' }]}>
            <Ionicons name={product.icon as any} size={52} color={product.color} />
          </View>
        )}
        {discount && (
          <View style={[styles.badge, { backgroundColor: Colors.error }]}>
            <Text style={styles.badgeText}>{discount}% OFF</Text>
          </View>
        )}
        {product.isOrganic && (
          <View style={[styles.organicBadge, { backgroundColor: Colors.primary }]}>
            <Ionicons name="leaf" size={10} color={Colors.white} />
            <Text style={styles.organicText}>Organic</Text>
          </View>
        )}
      </View>
      <View style={styles.featInfo}>
        <Text style={styles.featBrand} numberOfLines={1}>{product.brand}</Text>
        <Text style={styles.featName} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.featUnit}>{product.unit}</Text>
        <View style={styles.featBottom}>
          <View>
            <Text style={styles.featPrice}>${product.price.toFixed(2)}</Text>
            {product.originalPrice && (
              <Text style={styles.featOld}>${product.originalPrice.toFixed(2)}</Text>
            )}
          </View>
          <AddButton product={product} />
        </View>
      </View>
    </Animated.View>
  );
}

function CategoryPill({ cat, selected, onPress }: { cat: Category; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); onPress(); }}
      style={[styles.pill, selected && { backgroundColor: cat.color, borderColor: cat.color }]}
    >
      <Ionicons name={cat.icon as any} size={13} color={selected ? Colors.white : Colors.textSecondary} />
      <Text style={[styles.pillText, selected && { color: Colors.white, fontFamily: 'Poppins_600SemiBold' }]}>
        {cat.name}
      </Text>
    </Pressable>
  );
}

function SmallProductCard({ product }: { product: Product }) {
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <View style={[styles.smallCard, { width: SMALL_CARD_WIDTH }]}>
      <View style={[styles.smallImageArea, { backgroundColor: product.bgColor }]}>
        {product.image ? (
          <Image source={product.image} style={styles.smallImage} contentFit="contain" />
        ) : (
          <Ionicons name={product.icon as any} size={32} color={product.color} />
        )}
        {discount && (
          <View style={[styles.smallDiscount, { backgroundColor: Colors.error }]}>
            <Text style={styles.smallDiscountText}>{discount}%</Text>
          </View>
        )}
      </View>
      <View style={styles.smallInfo}>
        <Text style={styles.smallBrand} numberOfLines={1}>{product.brand}</Text>
        <Text style={styles.smallName} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.smallUnit} numberOfLines={1}>{product.unit}</Text>
        <View style={styles.smallBottom}>
          <Text style={styles.smallPrice}>${product.price.toFixed(2)}</Text>
          <AddButton product={product} />
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const { totalItems, totalPrice } = useCart();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const filteredProducts = selectedCat
    ? PRODUCTS.filter(p => p.categoryId === selectedCat)
    : PRODUCTS.slice(0, 10);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning</Text>
          <Text style={styles.brand}>FreshCart</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/cart')} style={styles.cartBtn}>
          <Ionicons name="cart-outline" size={22} color={Colors.text} />
          {totalItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeNum}>{totalItems}</Text>
            </View>
          )}
        </Pressable>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 100 }}>

        {/* Hero */}
        <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.hero}>
          <LinearGradient colors={['#16A34A', '#22C55E', '#4ADE80']} style={styles.heroGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <View style={styles.heroLeft}>
              <View style={styles.heroPill}>
                <Ionicons name="flash" size={12} color={Colors.primary} />
                <Text style={styles.heroPillText}>Today's Deal</Text>
              </View>
              <Text style={styles.heroTitle}>Fresh & Healthy{'\n'}Delivered Fast</Text>
              <Text style={styles.heroSub}>Free delivery on orders over $35</Text>
              <Pressable onPress={() => router.push('/(tabs)/shop')} style={styles.heroBtn}>
                <Text style={styles.heroBtnText}>Shop Now</Text>
                <Ionicons name="arrow-forward" size={13} color={Colors.primary} />
              </Pressable>
            </View>
            <View style={styles.heroRight}>
              <Image
                source={require('../../assets/products/avocados.png')}
                style={styles.heroImage}
                contentFit="contain"
              />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Cart bar */}
        {totalItems > 0 && (
          <Animated.View entering={FadeInDown.springify()} style={styles.cartBar}>
            <Pressable onPress={() => router.push('/(tabs)/cart')} style={styles.cartBarInner}>
              <View style={styles.cartBarLeft}>
                <View style={styles.cartBarIcon}>
                  <Ionicons name="cart" size={16} color={Colors.white} />
                </View>
                <Text style={styles.cartBarText}>{totalItems} items in cart</Text>
              </View>
              <View style={styles.cartBarRight}>
                <Text style={styles.cartBarPrice}>${totalPrice.toFixed(2)}</Text>
                <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
              </View>
            </Pressable>
          </Animated.View>
        )}

        {/* Featured */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured</Text>
            <Pressable onPress={() => router.push('/(tabs)/shop')}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>
          <FlatList
            data={FEATURED_PRODUCTS}
            keyExtractor={p => p.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
            renderItem={({ item, index }) => <FeaturedCard product={item} index={index} />}
            scrollEnabled={!!FEATURED_PRODUCTS.length}
          />
        </View>

        {/* Quick stats row */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="bicycle" size={22} color={Colors.primary} />
            <Text style={styles.statValue}>30 min</Text>
            <Text style={styles.statLabel}>Avg. delivery</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMid]}>
            <Ionicons name="shield-checkmark" size={22} color="#7C3AED" />
            <Text style={styles.statValue}>100%</Text>
            <Text style={styles.statLabel}>Fresh guarantee</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="star" size={22} color={Colors.accent} />
            <Text style={styles.statValue}>4.9</Text>
            <Text style={styles.statLabel}>App rating</Text>
          </View>
        </Animated.View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: 20 }]}>Categories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12 }}
          >
            {CATEGORIES.map(cat => (
              <CategoryPill
                key={cat.id}
                cat={cat}
                selected={selectedCat === cat.id}
                onPress={() => setSelectedCat(selectedCat === cat.id ? null : cat.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Products Grid */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {selectedCat ? CATEGORIES.find(c => c.id === selectedCat)?.name : 'Popular Items'}
            </Text>
            {selectedCat && (
              <Pressable onPress={() => setSelectedCat(null)}>
                <Text style={styles.seeAll}>Clear</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.grid}>
            {filteredProducts.map(product => (
              <SmallProductCard key={product.id} product={product} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 12, paddingTop: 8,
  },
  greeting: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: Colors.textSecondary },
  brand: { fontFamily: 'Poppins_700Bold', fontSize: 26, color: Colors.text, marginTop: -3 },
  cartBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.cardBorder,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6, elevation: 2,
  },
  cartBadge: {
    position: 'absolute', top: 5, right: 5, width: 17, height: 17,
    borderRadius: 9, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.white,
  },
  cartBadgeNum: { fontFamily: 'Poppins_700Bold', fontSize: 9, color: Colors.white },

  hero: { marginHorizontal: 20, marginBottom: 16, borderRadius: 24, overflow: 'hidden' },
  heroGrad: { padding: 20, flexDirection: 'row', alignItems: 'center', minHeight: 165 },
  heroLeft: { flex: 1 },
  heroPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: Colors.white, paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 12, alignSelf: 'flex-start', marginBottom: 10,
  },
  heroPillText: { fontFamily: 'Poppins_600SemiBold', fontSize: 11, color: Colors.primary },
  heroTitle: { fontFamily: 'Poppins_700Bold', fontSize: 20, color: Colors.white, lineHeight: 26, marginBottom: 6 },
  heroSub: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.85)', marginBottom: 14 },
  heroBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: Colors.white, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, alignSelf: 'flex-start',
  },
  heroBtnText: { fontFamily: 'Poppins_600SemiBold', fontSize: 13, color: Colors.primary },
  heroRight: { width: 110, alignItems: 'center', justifyContent: 'center' },
  heroImage: { width: 110, height: 110 },

  cartBar: { marginHorizontal: 20, marginBottom: 20, borderRadius: 14, overflow: 'hidden', backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.primaryLight },
  cartBarInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  cartBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cartBarIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  cartBarText: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: Colors.text },
  cartBarRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cartBarPrice: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.primary },

  statsRow: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 24, gap: 10,
  },
  statCard: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 16, padding: 14, alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: Colors.cardBorder,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2,
  },
  statCardMid: { borderColor: '#EDE9FE' },
  statValue: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.text },
  statLabel: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: Colors.textSecondary, textAlign: 'center' },

  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: { fontFamily: 'Poppins_700Bold', fontSize: 18, color: Colors.text },
  seeAll: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: Colors.primary },

  featCard: {
    backgroundColor: Colors.white, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.cardBorder,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3,
  },
  featImageArea: { height: 160, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  featImage: { width: '85%', height: '85%' },
  featIconBox: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 12, right: 12, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontFamily: 'Poppins_700Bold', fontSize: 10, color: Colors.white },
  organicBadge: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  organicText: { fontFamily: 'Poppins_600SemiBold', fontSize: 9, color: Colors.white },
  featInfo: { padding: 14 },
  featBrand: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textSecondary },
  featName: { fontFamily: 'Poppins_600SemiBold', fontSize: 15, color: Colors.text, marginBottom: 2 },
  featUnit: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textMuted, marginBottom: 10 },
  featBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  featPrice: { fontFamily: 'Poppins_700Bold', fontSize: 20, color: Colors.text },
  featOld: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textMuted, textDecorationLine: 'line-through' },

  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.cardBorder,
  },
  pillText: { fontFamily: 'Poppins_500Medium', fontSize: 12, color: Colors.textSecondary },

  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 12 },
  smallCard: {
    backgroundColor: Colors.white, borderRadius: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.cardBorder,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2,
  },
  smallImageArea: { height: 110, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  smallImage: { width: '80%', height: '80%' },
  smallDiscount: { position: 'absolute', top: 8, right: 8, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  smallDiscountText: { fontFamily: 'Poppins_700Bold', fontSize: 8, color: Colors.white },
  smallInfo: { padding: 10 },
  smallBrand: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: Colors.textSecondary },
  smallName: { fontFamily: 'Poppins_600SemiBold', fontSize: 13, color: Colors.text, lineHeight: 17 },
  smallUnit: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: Colors.textMuted, marginBottom: 8 },
  smallBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  smallPrice: { fontFamily: 'Poppins_700Bold', fontSize: 15, color: Colors.text },

  addBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyMinus: { width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  qtyPlus: { width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  qtyNum: { fontFamily: 'Poppins_700Bold', fontSize: 13, color: Colors.text, minWidth: 16, textAlign: 'center' },
});
