import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  TextInput, Platform,
} from 'react-native';
import { Image } from 'expo-image';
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
    <Animated.View entering={FadeInDown.delay(index * 30).springify()} style={styles.row}>
      <View style={[styles.rowImageBox, { backgroundColor: product.bgColor }]}>
        {product.image ? (
          <Image source={product.image} style={styles.rowImage} contentFit="contain" />
        ) : (
          <Ionicons name={product.icon as any} size={28} color={product.color} />
        )}
      </View>
      <View style={styles.rowInfo}>
        <Text style={styles.rowBrand}>{product.brand}</Text>
        <Text style={styles.rowName} numberOfLines={1}>{product.name}</Text>
        <View style={styles.rowMeta}>
          <Text style={styles.rowUnit}>{product.unit}</Text>
          {product.isOrganic && (
            <View style={styles.organicTag}>
              <Ionicons name="leaf" size={9} color={Colors.primary} />
              <Text style={styles.organicTagText}>Organic</Text>
            </View>
          )}
        </View>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={11} color={Colors.accent} />
          <Text style={styles.ratingNum}>{product.rating}</Text>
          <Text style={styles.reviewCount}>({product.reviews})</Text>
        </View>
      </View>
      <View style={styles.rowRight}>
        {discount ? (
          <View style={styles.discountTag}>
            <Text style={styles.discountTagText}>{discount}% OFF</Text>
          </View>
        ) : null}
        <Text style={styles.rowPrice}>${product.price.toFixed(2)}</Text>
        {product.originalPrice && (
          <Text style={styles.oldPrice}>${product.originalPrice.toFixed(2)}</Text>
        )}
        <AddButton product={product} />
      </View>
    </Animated.View>
  );
}

function CategoryChip({ cat, selected, onPress }: { cat: Category; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && { backgroundColor: cat.color, borderColor: cat.color }]}
    >
      <Ionicons name={cat.icon as any} size={12} color={selected ? Colors.white : Colors.textSecondary} />
      <Text style={[styles.chipText, selected && { color: Colors.white }]}>{cat.name}</Text>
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
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shop</Text>
        <View style={styles.headerRight}>
          <Ionicons name="options-outline" size={20} color={Colors.textSecondary} />
          <Text style={styles.countText}>{filtered.length} items</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={17} color={Colors.textSecondary} style={{ marginRight: 8 }} />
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
            <Ionicons name="close-circle" size={17} color={Colors.textMuted} />
          </Pressable>
        )}
      </View>

      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.chipsRow}
        renderItem={({ item }) => (
          <CategoryChip
            cat={item}
            selected={selectedCat === item.id}
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.selectionAsync();
              setSelectedCat(prev => prev === item.id ? null : item.id);
            }}
          />
        )}
        style={{ maxHeight: 46, marginBottom: 6 }}
      />

      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        renderItem={({ item, index }) => <ProductRow product={item} index={index} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={styles.emptyText}>Try a different search or category</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 14, paddingTop: 8,
  },
  headerTitle: { fontFamily: 'Poppins_700Bold', fontSize: 28, color: Colors.text },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  countText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: Colors.textSecondary },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 12,
    backgroundColor: Colors.white, borderRadius: 14, paddingHorizontal: 14,
    borderWidth: 1.5, borderColor: Colors.cardBorder, height: 46,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6, elevation: 2,
  },
  searchInput: { flex: 1, fontFamily: 'Poppins_400Regular', fontSize: 14, color: Colors.text, height: '100%' },
  chipsRow: { paddingHorizontal: 20, gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16,
    backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.cardBorder,
  },
  chipText: { fontFamily: 'Poppins_500Medium', fontSize: 12, color: Colors.textSecondary },
  listContent: { paddingHorizontal: 20, paddingTop: 10, gap: 10 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white, borderRadius: 18, padding: 14,
    borderWidth: 1, borderColor: Colors.cardBorder, gap: 12,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2,
  },
  rowImageBox: { width: 68, height: 68, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  rowImage: { width: 54, height: 54 },
  rowInfo: { flex: 1, gap: 2 },
  rowBrand: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: Colors.textSecondary },
  rowName: { fontFamily: 'Poppins_600SemiBold', fontSize: 14, color: Colors.text },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowUnit: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textMuted },
  organicTag: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: Colors.primaryLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
  },
  organicTagText: { fontFamily: 'Poppins_500Medium', fontSize: 9, color: Colors.primary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingNum: { fontFamily: 'Poppins_600SemiBold', fontSize: 11, color: Colors.text },
  reviewCount: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textSecondary },
  rowRight: { alignItems: 'flex-end', gap: 6, minWidth: 70 },
  discountTag: { backgroundColor: '#FEE2E2', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  discountTagText: { fontFamily: 'Poppins_700Bold', fontSize: 9, color: Colors.error },
  rowPrice: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.text },
  oldPrice: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textMuted, textDecorationLine: 'line-through' },
  addBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyMinus: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  qtyPlus: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  qtyNum: { fontFamily: 'Poppins_700Bold', fontSize: 13, color: Colors.text, minWidth: 16, textAlign: 'center' },
  emptyBox: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: 18, color: Colors.text },
  emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: Colors.textSecondary },
});
