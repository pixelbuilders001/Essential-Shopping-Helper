import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  TextInput, Platform, Modal, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
  FadeIn, FadeInDown, Layout, SlideInRight,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useLists, ShoppingList, ListItem } from '@/context/ListsContext';

const LIST_PRESETS = [
  { icon: 'basket', color: '#16A34A', label: 'Groceries' },
  { icon: 'medkit', color: '#E11D48', label: 'Medicine' },
  { icon: 'home', color: '#0284C7', label: 'Household' },
  { icon: 'cafe', color: '#B45309', label: 'Pantry' },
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
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>New List</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Give your list a name..."
            placeholderTextColor={Colors.textMuted}
            style={styles.input}
            autoFocus
            returnKeyType="done"
          />
          <Text style={styles.sectionLabel}>List type</Text>
          <View style={styles.presetsGrid}>
            {LIST_PRESETS.map(p => (
              <Pressable
                key={p.icon}
                onPress={() => { setSelectedPreset(p); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
                style={[
                  styles.presetBtn,
                  selectedPreset.icon === p.icon && { borderColor: p.color, backgroundColor: p.color + '18' }
                ]}
              >
                <View style={[styles.presetIconWrap, { backgroundColor: p.color + '20' }]}>
                  <Ionicons name={p.icon as any} size={20} color={p.color} />
                </View>
                <Text style={[styles.presetLabel, selectedPreset.icon === p.icon && { color: p.color }]}>
                  {p.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={handleCreate}
            style={[styles.createBtn, !name.trim() && { opacity: 0.4 }]}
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
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
          <View style={styles.sheetHandle} />
          <View style={[styles.addItemHeader, { backgroundColor: list.color + '15' }]}>
            <View style={[styles.addItemIcon, { backgroundColor: list.color + '25' }]}>
              <Ionicons name={list.icon as any} size={20} color={list.color} />
            </View>
            <Text style={[styles.sheetTitle, { color: list.color }]}>{list.name}</Text>
          </View>
          <TextInput
            value={itemName}
            onChangeText={setItemName}
            placeholder="Item name..."
            placeholderTextColor={Colors.textMuted}
            style={styles.input}
            autoFocus
          />
          <TextInput
            value={qty}
            onChangeText={setQty}
            placeholder="Quantity (e.g. 2 packs, 1 bottle)"
            placeholderTextColor={Colors.textMuted}
            style={styles.input}
          />
          <Pressable
            onPress={handleAdd}
            style={[styles.createBtn, { backgroundColor: list.color }, !itemName.trim() && { opacity: 0.4 }]}
            disabled={!itemName.trim()}
          >
            <Text style={styles.createBtnText}>Add to List</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function ListItemRow({ item, listId, listColor }: { item: ListItem; listId: string; listColor: string }) {
  const { toggleItem, removeItem } = useLists();
  const scale = useSharedValue(1);
  const checkAnim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View layout={Layout.springify()} style={styles.listItemRow}>
      <Animated.View style={checkAnim}>
        <Pressable
          onPress={() => {
            scale.value = withSpring(0.8, {}, () => { scale.value = withSpring(1); });
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            toggleItem(listId, item.id);
          }}
          style={[styles.checkbox, item.checked && { backgroundColor: listColor, borderColor: listColor }]}
        >
          {item.checked && <Ionicons name="checkmark" size={13} color={Colors.white} />}
        </Pressable>
      </Animated.View>
      <View style={styles.listItemContent}>
        <Text style={[styles.listItemName, item.checked && styles.strikethrough]}>{item.name}</Text>
        <Text style={styles.listItemQty}>{item.quantity}</Text>
      </View>
      <Pressable onPress={() => removeItem(listId, item.id)} hitSlop={10}>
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
  const pct = total > 0 ? checked / total : 0;

  return (
    <Animated.View entering={SlideInRight.springify()} layout={Layout.springify()} style={styles.listCard}>
      <Pressable
        onPress={() => { setExpanded(!expanded); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
        style={styles.listCardTop}
      >
        <View style={[styles.listIconCircle, { backgroundColor: list.color + '20' }]}>
          <Ionicons name={list.icon as any} size={24} color={list.color} />
        </View>
        <View style={styles.listCardMeta}>
          <Text style={styles.listCardName}>{list.name}</Text>
          <Text style={styles.listCardCount}>
            {total === 0 ? 'Empty' : `${checked} of ${total} done`}
          </Text>
          {total > 0 && (
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${pct * 100}%` as any, backgroundColor: list.color }]} />
            </View>
          )}
        </View>
        <View style={styles.listCardActions}>
          <Pressable onPress={() => Alert.alert('Delete', `Delete "${list.name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteList(list.id) },
          ])} hitSlop={8}>
            <Ionicons name="trash-outline" size={17} color="#FCA5A5" />
          </Pressable>
          <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={17} color={Colors.textSecondary} />
        </View>
      </Pressable>

      {expanded && (
        <Animated.View entering={FadeIn.duration(180)} style={styles.listBody}>
          <View style={[styles.listDivider, { backgroundColor: list.color + '30' }]} />
          {list.items.length === 0 ? (
            <Text style={styles.emptyListMsg}>No items yet. Add your first item!</Text>
          ) : (
            list.items.map(item => (
              <ListItemRow key={item.id} item={item} listId={list.id} listColor={list.color} />
            ))
          )}
          <View style={styles.listFooter}>
            <Pressable onPress={() => setAddItemVisible(true)} style={styles.addItemBtn}>
              <Ionicons name="add-circle" size={17} color={list.color} />
              <Text style={[styles.addItemText, { color: list.color }]}>Add item</Text>
            </Pressable>
            {checked > 0 && (
              <Pressable onPress={() => clearChecked(list.id)}>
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

  const totalChecked = lists.reduce((s, l) => s + l.items.filter(i => i.checked).length, 0);
  const totalItems = lists.reduce((s, l) => s + l.items.length, 0);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Lists</Text>
          <Text style={styles.headerSub}>{lists.length} lists · {totalChecked}/{totalItems} items done</Text>
        </View>
        <Pressable
          onPress={() => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setCreateVisible(true); }}
          style={styles.newBtn}
        >
          <LinearGradient colors={[Colors.primaryDark, Colors.primary]} style={styles.newBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Ionicons name="add" size={20} color={Colors.white} />
            <Text style={styles.newBtnText}>New List</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {lists.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="list-outline" size={52} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No lists yet</Text>
          <Text style={styles.emptyText}>Organize your shopping with lists</Text>
          <Pressable onPress={() => setCreateVisible(true)} style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>Create your first list</Text>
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
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 16, paddingTop: 8,
  },
  headerTitle: { fontFamily: 'Poppins_700Bold', fontSize: 28, color: Colors.text },
  headerSub: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: Colors.textSecondary, marginTop: -4 },
  newBtn: { borderRadius: 22, overflow: 'hidden' },
  newBtnGrad: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10 },
  newBtnText: { fontFamily: 'Poppins_600SemiBold', fontSize: 14, color: Colors.white },
  listContent: { paddingHorizontal: 20, gap: 12 },
  listCard: {
    backgroundColor: Colors.white, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1.5, borderColor: Colors.cardBorder,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2,
  },
  listCardTop: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  listIconCircle: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  listCardMeta: { flex: 1, gap: 3 },
  listCardName: { fontFamily: 'Poppins_600SemiBold', fontSize: 15, color: Colors.text },
  listCardCount: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: Colors.textSecondary },
  progressBar: { height: 4, backgroundColor: Colors.cardBorder, borderRadius: 2, marginTop: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2, minWidth: 4 },
  listCardActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  listBody: { paddingHorizontal: 16, paddingBottom: 14 },
  listDivider: { height: 1, marginBottom: 8 },
  emptyListMsg: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: Colors.textMuted, textAlign: 'center', paddingVertical: 10 },
  listItemRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.cardBorder + '80',
  },
  checkbox: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 1.5, borderColor: Colors.cardBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  listItemContent: { flex: 1 },
  listItemName: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: Colors.text },
  strikethrough: { textDecorationLine: 'line-through', color: Colors.textMuted },
  listItemQty: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: Colors.textSecondary, marginTop: 1 },
  listFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  addItemText: { fontFamily: 'Poppins_500Medium', fontSize: 13 },
  clearCheckedText: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: Colors.textSecondary },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyIconWrap: { width: 96, height: 96, borderRadius: 48, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: 20, color: Colors.text },
  emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: Colors.textSecondary },
  emptyBtn: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 22, marginTop: 8 },
  emptyBtnText: { fontFamily: 'Poppins_600SemiBold', fontSize: 14, color: Colors.white },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30,
    padding: 24, paddingBottom: 44, gap: 14,
    borderTopWidth: 1.5, borderColor: Colors.cardBorder,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.cardBorder, alignSelf: 'center', marginBottom: 4 },
  sheetTitle: { fontFamily: 'Poppins_700Bold', fontSize: 20, color: Colors.text },
  addItemHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14 },
  addItemIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  input: {
    backgroundColor: Colors.background, borderRadius: 14, borderWidth: 1.5,
    borderColor: Colors.cardBorder, paddingHorizontal: 16, paddingVertical: 13,
    fontFamily: 'Poppins_400Regular', fontSize: 15, color: Colors.text,
  },
  sectionLabel: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: Colors.textSecondary },
  presetsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  presetBtn: {
    width: '22%', alignItems: 'center', gap: 6, padding: 10,
    borderRadius: 14, borderWidth: 1.5, borderColor: Colors.cardBorder,
  },
  presetIconWrap: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  presetLabel: { fontFamily: 'Poppins_500Medium', fontSize: 10, color: Colors.textSecondary, textAlign: 'center' },
  createBtn: { backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
  createBtnText: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: Colors.white },
});
