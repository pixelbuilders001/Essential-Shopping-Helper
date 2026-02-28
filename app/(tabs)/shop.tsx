import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  TextInput, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, FadeInDown,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { CATEGORIES, PRODUCTS, Product, Category } from '@/constants/products';
import { useCart } from '@/context/CartContext';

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
        <Pressable
          onPress={() => { updateQuantity(product.id, qty - 1); }}
          style={styles.qtyBtn}
        >
          <Ionicons name="remove" size={14} color={Colors.text} />
        </Pressable>
        <Text style={styles.qtyText}>{qty}</Text>
        <Pressable
          onPress={() => { addToCart(product); }}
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
        <Ionicons name="add" size={18} color={Colors.white} />
      </Pressable>
    </Animated.View>
  );
}

function ProductRow({ product, index }: { product: Product; index: number }) {
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <Animated.View entering={FadeInDown.delay(index * 40).springify()} style={styles.productRow}>
      <View style={[styles.productIcon, { backgroundColor: product.color + '1A' }]}>
        <Ionicons name={product.icon as any} size={28} color={product.color} />
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productBrand}>{product.brand}</Text>
        <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.productUnit}>{product.unit}</Text>
          {product.isOrganic && (
            <View style={styles.organicTag}>
              <Ionicons name="leaf" size={9} color={Colors.primary} />
              <Text style={styles.organicTagText}>Organic</Text>
            </View>
          )}
        </View>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={11} color="#F59E0B" />
          <Text style={styles.ratingText}>{product.rating}</Text>
          <Text style={styles.reviewText}>({product.reviews})</Text>
        </View>
      </View>
      <View style={styles.productRight}>
        <View style={styles.priceBlock}>
          {discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discount}%</Text>
            </View>
          )}
          <Text style={styles.productPrice}>${product.price.toFixed(2)}</Text>
          {product.originalPrice && (
            <Text style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</Text>
          )}
        </View>
        <AddButton product={product} />
      </View>
    </Animated.View>
  );
}

function CategoryChip({ category, isSelected, onPress }: { category: Category; isSelected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        isSelected && { backgroundColor: category.color, borderColor: category.color }
      ]}
    >
      <Ionicons name={category.icon as any} size={13} color={isSelected ? Colors.white : Colors.textSecondary} />
      <Text style={[styles.chipText, isSelected && { color: Colors.white }]}>
        {category.name}
      </Text>
    </Pressable>
  );
}

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const filtered = useMemo(() => {
    let list = PRODUCTS;
    if (selectedCat) list = list.filter(p => p.categoryId === selectedCat);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [query, selectedCat]);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shop</Text>
        <Text style={styles.headerSub}>{filtered.length} products</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={Colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search products, brands..."
          placeholderTextColor={Colors.textMuted}
          style={styles.searchInput}
          clearButtonMode="while-editing"
        />
        {query.length > 0 && Platform.OS !== 'ios' && (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
          </Pressable>
        )}
      </View>

      {/* Category chips */}
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.chipsRow}
        renderItem={({ item }) => (
          <CategoryChip
            category={item}
            isSelected={selectedCat === item.id}
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.selectionAsync();
              setSelectedCat(prev => prev === item.id ? null : item.id);
            }}
          />
        )}
        style={styles.chipsList}
      />

      {/* Products */}
      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        renderItem={({ item, index }) => <ProductRow product={item} index={index} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={styles.emptyText}>Try a different search or category</Text>
          </View>
        }
        scrollEnabled
      />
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
    alignItems: 'flex-end',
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
    marginBottom: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    height: 46,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: Colors.text,
    height: '100%',
  },
  chipsList: {
    maxHeight: 46,
    marginBottom: 8,
  },
  chipsRow: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  chipText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 12,
  },
  productIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
    gap: 2,
  },
  productBrand: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: Colors.textSecondary,
  },
  productName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productUnit: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },
  organicTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.primary + '22',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  organicTagText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 9,
    color: Colors.primary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: Colors.text,
  },
  reviewText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
  },
  productRight: {
    alignItems: 'flex-end',
    gap: 10,
  },
  priceBlock: {
    alignItems: 'flex-end',
    gap: 2,
  },
  discountBadge: {
    backgroundColor: Colors.error,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9,
    color: Colors.white,
  },
  productPrice: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.text,
  },
  originalPrice: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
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
    width: 28,
    height: 28,
    borderRadius: 14,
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
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptyTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: Colors.text,
  },
  emptyText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
