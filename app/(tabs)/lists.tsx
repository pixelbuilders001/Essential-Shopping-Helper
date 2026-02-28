import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  TextInput, Platform, Modal, ScrollView, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
  FadeIn, FadeInDown, FadeOut, Layout, SlideInRight,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useLists, ShoppingList, ListItem } from '@/context/ListsContext';

const LIST_PRESETS = [
  { icon: 'basket', color: '#16A34A', label: 'Groceries' },
  { icon: 'medkit', color: '#E11D48', label: 'Medicine' },
  { icon: 'home', color: '#0EA5E9', label: 'Household' },
  { icon: 'cafe', color: '#D97706', label: 'Pantry' },
  { icon: 'fitness', color: '#7C3AED', label: 'Health' },
  { icon: 'paw', color: '#EA580C', label: 'Pet Care' },
  { icon: 'star', color: '#F59E0B', label: 'Favorites' },
  { icon: 'gift', color: '#EC4899', label: 'Gifts' },
];

function CreateListModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { createList } = useLists();
  const [name, setName] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(LIST_PRESETS[0]);

  const handleCreate = () => {
    if (!name.trim()) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    createList(name.trim(), selectedPreset.icon, selectedPreset.color);
    setName('');
    setSelectedPreset(LIST_PRESETS[0]);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={e => e.stopPropagation()}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>New List</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="List name..."
            placeholderTextColor={Colors.textMuted}
            style={styles.modalInput}
            autoFocus
            returnKeyType="done"
          />
          <Text style={styles.modalLabel}>Choose type</Text>
          <View style={styles.presetsGrid}>
            {LIST_PRESETS.map(preset => (
              <Pressable
                key={preset.icon}
                onPress={() => setSelectedPreset(preset)}
                style={[
                  styles.presetItem,
                  selectedPreset.icon === preset.icon && { borderColor: preset.color, backgroundColor: preset.color + '22' }
                ]}
              >
                <View style={[styles.presetIcon, { backgroundColor: preset.color + '22' }]}>
                  <Ionicons name={preset.icon as any} size={22} color={preset.color} />
                </View>
                <Text style={styles.presetLabel}>{preset.label}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={handleCreate}
            style={[styles.createBtn, !name.trim() && { opacity: 0.5 }]}
            disabled={!name.trim()}
          >
            <Text style={styles.createBtnText}>Create List</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function AddItemModal({ list, visible, onClose }: { list: ShoppingList; visible: boolean; onClose: () => void }) {
  const { addItem } = useLists();
  const [itemName, setItemName] = useState('');
  const [qty, setQty] = useState('');

  const handleAdd = () => {
    if (!itemName.trim()) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addItem(list.id, { name: itemName.trim(), quantity: qty.trim() || '1' });
    setItemName('');
    setQty('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={e => e.stopPropagation()}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Add Item</Text>
          <TextInput
            value={itemName}
            onChangeText={setItemName}
            placeholder="Item name..."
            placeholderTextColor={Colors.textMuted}
            style={styles.modalInput}
            autoFocus
          />
          <TextInput
            value={qty}
            onChangeText={setQty}
            placeholder="Quantity (e.g. 2 packs)"
            placeholderTextColor={Colors.textMuted}
            style={styles.modalInput}
          />
          <Pressable
            onPress={handleAdd}
            style={[styles.createBtn, !itemName.trim() && { opacity: 0.5 }]}
            disabled={!itemName.trim()}
          >
            <Text style={styles.createBtnText}>Add Item</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function ListItemRow({ item, listId, index }: { item: ListItem; listId: string; index: number }) {
  const { toggleItem, removeItem } = useLists();
  const scale = useSharedValue(1);
  const checkAnim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleToggle = () => {
    scale.value = withSpring(0.85, {}, () => { scale.value = withSpring(1); });
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleItem(listId, item.id);
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify()}
      layout={Layout.springify()}
      style={styles.listItemRow}
    >
      <Animated.View style={checkAnim}>
        <Pressable
          onPress={handleToggle}
          style={[styles.checkbox, item.checked && { backgroundColor: Colors.primary, borderColor: Colors.primary }]}
        >
          {item.checked && <Ionicons name="checkmark" size={14} color={Colors.white} />}
        </Pressable>
      </Animated.View>
      <View style={styles.listItemInfo}>
        <Text style={[styles.listItemName, item.checked && styles.strikethrough]}>
          {item.name}
        </Text>
        <Text style={styles.listItemQty}>{item.quantity}</Text>
      </View>
      <Pressable onPress={() => removeItem(listId, item.id)} hitSlop={8}>
        <Ionicons name="close" size={16} color={Colors.textMuted} />
      </Pressable>
    </Animated.View>
  );
}

function ListCard({ list }: { list: ShoppingList }) {
  const { deleteList, clearChecked } = useLists();
  const [expanded, setExpanded] = useState(false);
  const [addItemVisible, setAddItemVisible] = useState(false);
  const checked = list.items.filter(i => i.checked).length;
  const total = list.items.length;
  const progress = total > 0 ? checked / total : 0;

  const handleDelete = () => {
    Alert.alert('Delete List', `Delete "${list.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => {
          if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteList(list.id);
        },
      },
    ]);
  };

  return (
    <Animated.View entering={SlideInRight.springify()} layout={Layout.springify()} style={styles.listCard}>
      <Pressable onPress={() => setExpanded(!expanded)} style={styles.listCardHeader}>
        <View style={[styles.listIconWrap, { backgroundColor: list.color + '22' }]}>
          <Ionicons name={list.icon as any} size={24} color={list.color} />
        </View>
        <View style={styles.listCardMeta}>
          <Text style={styles.listCardName}>{list.name}</Text>
          <Text style={styles.listCardCount}>{checked}/{total} items</Text>
          {total > 0 && (
            <View style={styles.progressBar}>
              <Animated.View
                style={[styles.progressFill, {
                  width: `${progress * 100}%` as any,
                  backgroundColor: list.color,
                }]}
              />
            </View>
          )}
        </View>
        <View style={styles.listCardActions}>
          <Pressable onPress={handleDelete} hitSlop={8}>
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </Pressable>
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={Colors.textSecondary}
          />
        </View>
      </Pressable>

      {expanded && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.listCardBody}>
          <View style={styles.listDivider} />
          {list.items.length === 0 ? (
            <Text style={styles.emptyListText}>No items yet. Add some below.</Text>
          ) : (
            list.items.map((item, i) => (
              <ListItemRow key={item.id} item={item} listId={list.id} index={i} />
            ))
          )}
          <View style={styles.listFooter}>
            <Pressable onPress={() => setAddItemVisible(true)} style={styles.addItemBtn}>
              <Ionicons name="add" size={16} color={list.color} />
              <Text style={[styles.addItemText, { color: list.color }]}>Add item</Text>
            </Pressable>
            {checked > 0 && (
              <Pressable
                onPress={() => { clearChecked(list.id); if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                style={styles.clearCheckedBtn}
              >
                <Text style={styles.clearCheckedText}>Clear checked</Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      )}
      <AddItemModal list={list} visible={addItemVisible} onClose={() => setAddItemVisible(false)} />
    </Animated.View>
  );
}

export default function ListsScreen() {
  const insets = useSafeAreaInsets();
  const { lists } = useLists();
  const [createVisible, setCreateVisible] = useState(false);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const totalChecked = lists.reduce((sum, l) => sum + l.items.filter(i => i.checked).length, 0);
  const totalItems = lists.reduce((sum, l) => sum + l.items.length, 0);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Lists</Text>
          <Text style={styles.headerSub}>{lists.length} lists · {totalChecked}/{totalItems} done</Text>
        </View>
        <Pressable
          onPress={() => {
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setCreateVisible(true);
          }}
          style={styles.newListBtn}
        >
          <LinearGradient
            colors={[Colors.primaryDark, Colors.primary]}
            style={styles.newListGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="add" size={20} color={Colors.white} />
            <Text style={styles.newListText}>New</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {lists.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="list-outline" size={52} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No lists yet</Text>
          <Text style={styles.emptyText}>Create your first shopping list</Text>
          <Pressable onPress={() => setCreateVisible(true)} style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>Create List</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={lists}
          keyExtractor={l => l.id}
          renderItem={({ item }) => <ListCard list={item} />}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad + 100 }]}
          showsVerticalScrollIndicator={false}
        />
      )}

      <CreateListModal visible={createVisible} onClose={() => setCreateVisible(false)} />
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
    paddingBottom: 16,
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
  newListBtn: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  newListGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  newListText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 12,
    paddingTop: 4,
  },
  listCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  listCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  listIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listCardMeta: {
    flex: 1,
    gap: 3,
  },
  listCardName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 15,
    color: Colors.text,
  },
  listCardCount: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  progressBar: {
    height: 3,
    backgroundColor: Colors.cardBorder,
    borderRadius: 2,
    marginTop: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    minWidth: 4,
  },
  listCardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listCardBody: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  listDivider: {
    height: 1,
    backgroundColor: Colors.cardBorder,
    marginBottom: 10,
  },
  emptyListText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingVertical: 8,
  },
  listItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder + '80',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemInfo: {
    flex: 1,
  },
  listItemName: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: Colors.text,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  listItemQty: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
  },
  listFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addItemText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
  },
  clearCheckedBtn: {
    padding: 4,
  },
  clearCheckedText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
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
  emptyBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 8,
  },
  emptyBtnText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 14,
  },
  modalHandle: {
    width: 36,
    height: 4,
    backgroundColor: Colors.cardBorder,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: Colors.text,
  },
  modalInput: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: 'Poppins_400Regular',
    fontSize: 15,
    color: Colors.text,
  },
  modalLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetItem: {
    width: '22%',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
  },
  presetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  createBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  createBtnText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.white,
  },
});
