import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  Dimensions, Platform, FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming, FadeIn, FadeInDown,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { CATEGORIES, FEATURED_PRODUCTS, PRODUCTS, Product, Category } from '@/constants/products';
import { useCart } from '@/context/CartContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.62;
const SMALL_CARD_WIDTH = (SCREEN_WIDTH - 48 - 12) / 2;

function AddButton({ product }: { product: Product }) {
  const { addToCart, isInCart, getQuantity, removeFromCart, updateQuantity } = useCart();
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
        <Pressable
          onPress={() => { updateQuantity(product.id, qty - 1); if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
          style={styles.qtyBtn}
        >
          <Ionicons name="remove" size={14} color={Colors.text} />
        </Pressable>
        <Text style={styles.qtyText}>{qty}</Text>
        <Pressable
          onPress={() => { addToCart(product); if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
          style={[styles.qtyBtn, { backgroundColor: Colors.primary }]}
        >
          <Ionicons name="add" size={14} color={Colors.white} />
        </Pressable>
      </View>
    );
  }

  return (
    <Animated.View style={animStyle}>
      <Pressable onPress={handleAdd} style={styles.addBtn}>
        <Ionicons name="add" size={16} color={Colors.white} />
      </Pressable>
    </Animated.View>
  );
}

function FeaturedCard({ product, index }: { product: Product; index: number }) {
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()} style={[styles.featuredCard, { width: CARD_WIDTH }]}>
      <LinearGradient
        colors={[product.color + '33', product.color + '11']}
        style={styles.featuredGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={[styles.iconCircle, { backgroundColor: product.color + '22' }]}>
          <Ionicons name={product.icon as any} size={42} color={product.color} />
        </View>
        {discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>
        )}
        {product.isOrganic && (
          <View style={styles.organicBadge}>
            <Ionicons name="leaf" size={10} color={Colors.white} />
            <Text style={styles.organicText}>Organic</Text>
          </View>
        )}
        <Text style={styles.featuredBrand}>{product.brand}</Text>
        <Text style={styles.featuredName}>{product.name}</Text>
        <Text style={styles.featuredUnit}>{product.unit}</Text>
        <View style={styles.featuredBottom}>
          <View>
            <Text style={styles.featuredPrice}>${product.price.toFixed(2)}</Text>
            {product.originalPrice && (
              <Text style={styles.featuredOriginal}>${product.originalPrice.toFixed(2)}</Text>
            )}
          </View>
          <AddButton product={product} />
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

function CategoryPill({ category, isSelected, onPress }: { category: Category; isSelected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animStyle}>
      <Pressable
        onPress={() => {
          scale.value = withSpring(0.9, {}, () => { scale.value = withSpring(1); });
          if (Platform.OS !== 'web') Haptics.selectionAsync();
          onPress();
        }}
        style={[
          styles.categoryPill,
          isSelected && { backgroundColor: category.color, borderColor: category.color }
        ]}
      >
        <Ionicons name={category.icon as any} size={14} color={isSelected ? Colors.white : Colors.textSecondary} />
        <Text style={[styles.categoryPillText, isSelected && { color: Colors.white }]}>
          {category.name}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function QuickProductCard({ product }: { product: Product }) {
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <Animated.View entering={FadeInDown.springify()} style={[styles.quickCard, { width: SMALL_CARD_WIDTH }]}>
      <View style={[styles.quickIconCircle, { backgroundColor: product.color + '1A' }]}>
        <Ionicons name={product.icon as any} size={32} color={product.color} />
        {discount && (
          <View style={[styles.quickDiscount, { backgroundColor: Colors.error }]}>
            <Text style={styles.quickDiscountText}>{discount}%</Text>
          </View>
        )}
      </View>
      <Text style={styles.quickBrand} numberOfLines={1}>{product.brand}</Text>
      <Text style={styles.quickName} numberOfLines={2}>{product.name}</Text>
      <Text style={styles.quickUnit}>{product.unit}</Text>
      <View style={styles.quickBottom}>
        <Text style={styles.quickPrice}>${product.price.toFixed(2)}</Text>
        <AddButton product={product} />
      </View>
    </Animated.View>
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
          <Text style={styles.headerTitle}>FreshCart</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(tabs)/cart')}
          style={styles.cartBtn}
        >
          <Ionicons name="cart-outline" size={24} color={Colors.text} />
          {totalItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalItems}</Text>
            </View>
          )}
        </Pressable>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
      >
        {/* Hero Banner */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.heroBanner}>
          <LinearGradient
            colors={['#15803D', '#16A34A', '#22C55E']}
            style={styles.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.heroContent}>
              <Text style={styles.heroTag}>TODAY'S DEAL</Text>
              <Text style={styles.heroTitle}>Fresh & Healthy{'\n'}Delivered Fast</Text>
              <Text style={styles.heroSub}>Free delivery on orders over $35</Text>
              <Pressable
                onPress={() => router.push('/(tabs)/shop')}
                style={styles.heroBtn}
              >
                <Text style={styles.heroBtnText}>Shop Now</Text>
                <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
              </Pressable>
            </View>
            <View style={styles.heroIconGroup}>
              <Ionicons name="leaf" size={64} color="rgba(255,255,255,0.15)" style={{ position: 'absolute', top: -8, right: 16 }} />
              <Ionicons name="cart" size={48} color="rgba(255,255,255,0.2)" style={{ position: 'absolute', bottom: 8, right: 60 }} />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Stats */}
        {totalItems > 0 && (
          <Animated.View entering={FadeInDown.springify()} style={styles.cartSummary}>
            <Pressable
              onPress={() => router.push('/(tabs)/cart')}
              style={styles.cartSummaryInner}
            >
              <View style={styles.cartSummaryLeft}>
                <Ionicons name="cart" size={20} color={Colors.primary} />
                <Text style={styles.cartSummaryText}>{totalItems} items in cart</Text>
              </View>
              <View style={styles.cartSummaryRight}>
                <Text style={styles.cartSummaryPrice}>${totalPrice.toFixed(2)}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
              </View>
            </Pressable>
          </Animated.View>
        )}

        {/* Featured Products */}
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
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            renderItem={({ item, index }) => <FeaturedCard product={item} index={index} />}
            scrollEnabled={!!FEATURED_PRODUCTS.length}
          />
        </View>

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
                category={cat}
                isSelected={selectedCat === cat.id}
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
          <View style={styles.productsGrid}>
            {filteredProducts.map(product => (
              <QuickProductCard key={product.id} product={product} />
            ))}
          </View>
        </View>
      </ScrollView>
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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    paddingTop: 8,
  },
  greeting: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  headerTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 26,
    color: Colors.text,
    marginTop: -4,
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  cartBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9,
    color: Colors.white,
  },
  heroBanner: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  heroGradient: {
    padding: 24,
    minHeight: 160,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroContent: {
    flex: 1,
  },
  heroTag: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  heroTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 22,
    color: Colors.white,
    lineHeight: 28,
    marginBottom: 6,
  },
  heroSub: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 16,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  heroBtnText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: Colors.primary,
  },
  heroIconGroup: {
    width: 80,
    height: 120,
    position: 'relative',
  },
  cartSummary: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary + '40',
  },
  cartSummaryInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  cartSummaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cartSummaryText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: Colors.text,
  },
  cartSummaryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cartSummaryPrice: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.primary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: Colors.text,
  },
  seeAll: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: Colors.primary,
  },
  featuredCard: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  featuredGradient: {
    padding: 18,
    minHeight: 220,
    position: 'relative',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  discountBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: Colors.error,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  discountText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    color: Colors.white,
  },
  organicBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  organicText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 9,
    color: Colors.white,
  },
  featuredBrand: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  featuredName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.text,
    marginBottom: 4,
  },
  featuredUnit: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 14,
  },
  featuredBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  featuredPrice: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: Colors.text,
  },
  featuredOriginal: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  categoryPillText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  quickCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  quickIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  quickDiscount: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickDiscountText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 8,
    color: Colors.white,
  },
  quickBrand: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  quickName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 2,
    lineHeight: 18,
  },
  quickUnit: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 10,
  },
  quickBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickPrice: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.text,
  },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: Colors.text,
    minWidth: 18,
    textAlign: 'center',
  },
});
