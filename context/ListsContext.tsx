import React, { createContext, useContext, useState, useMemo, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ListItem {
  id: string;
  name: string;
  quantity: string;
  checked: boolean;
  category?: string;
}

export interface ShoppingList {
  id: string;
  name: string;
  icon: string;
  color: string;
  items: ListItem[];
  createdAt: number;
}

interface ListsContextValue {
  lists: ShoppingList[];
  createList: (name: string, icon: string, color: string) => void;
  deleteList: (listId: string) => void;
  addItem: (listId: string, item: Omit<ListItem, 'id' | 'checked'>) => void;
  removeItem: (listId: string, itemId: string) => void;
  toggleItem: (listId: string, itemId: string) => void;
  clearChecked: (listId: string) => void;
  updateListName: (listId: string, name: string) => void;
}

const ListsContext = createContext<ListsContextValue | null>(null);
const STORAGE_KEY = '@freshcart_lists';

const DEFAULT_LISTS: ShoppingList[] = [
  {
    id: 'list_1',
    name: 'Weekly Groceries',
    icon: 'basket',
    color: '#16A34A',
    createdAt: Date.now() - 86400000,
    items: [
      { id: 'li1', name: 'Organic Milk', quantity: '1 gallon', checked: false, category: 'Dairy' },
      { id: 'li2', name: 'Sourdough Bread', quantity: '1 loaf', checked: true, category: 'Bakery' },
      { id: 'li3', name: 'Eggs', quantity: '1 dozen', checked: false, category: 'Dairy' },
      { id: 'li4', name: 'Spinach', quantity: '1 bag', checked: false, category: 'Produce' },
    ],
  },
  {
    id: 'list_2',
    name: 'Medicine Cabinet',
    icon: 'medkit',
    color: '#E11D48',
    createdAt: Date.now() - 172800000,
    items: [
      { id: 'li5', name: 'Vitamin D3', quantity: '1 bottle', checked: false, category: 'Vitamins' },
      { id: 'li6', name: 'Fish Oil', quantity: '1 bottle', checked: false, category: 'Supplements' },
      { id: 'li7', name: 'Ibuprofen', quantity: '1 pack', checked: true, category: 'Pain Relief' },
    ],
  },
];

export function ListsProvider({ children }: { children: ReactNode }) {
  const [lists, setLists] = useState<ShoppingList[]>(DEFAULT_LISTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(data => {
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed.length > 0) setLists(parsed);
        } catch {}
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
  }, [lists, loaded]);

  const createList = (name: string, icon: string, color: string) => {
    const newList: ShoppingList = {
      id: `list_${Date.now()}`,
      name,
      icon,
      color,
      items: [],
      createdAt: Date.now(),
    };
    setLists(prev => [newList, ...prev]);
  };

  const deleteList = (listId: string) => {
    setLists(prev => prev.filter(l => l.id !== listId));
  };

  const addItem = (listId: string, item: Omit<ListItem, 'id' | 'checked'>) => {
    setLists(prev => prev.map(l => l.id === listId
      ? { ...l, items: [...l.items, { ...item, id: `li_${Date.now()}`, checked: false }] }
      : l
    ));
  };

  const removeItem = (listId: string, itemId: string) => {
    setLists(prev => prev.map(l => l.id === listId
      ? { ...l, items: l.items.filter(i => i.id !== itemId) }
      : l
    ));
  };

  const toggleItem = (listId: string, itemId: string) => {
    setLists(prev => prev.map(l => l.id === listId
      ? { ...l, items: l.items.map(i => i.id === itemId ? { ...i, checked: !i.checked } : i) }
      : l
    ));
  };

  const clearChecked = (listId: string) => {
    setLists(prev => prev.map(l => l.id === listId
      ? { ...l, items: l.items.filter(i => !i.checked) }
      : l
    ));
  };

  const updateListName = (listId: string, name: string) => {
    setLists(prev => prev.map(l => l.id === listId ? { ...l, name } : l));
  };

  const value = useMemo(() => ({
    lists, createList, deleteList, addItem, removeItem,
    toggleItem, clearChecked, updateListName,
  }), [lists]);

  return <ListsContext.Provider value={value}>{children}</ListsContext.Provider>;
}

export function useLists() {
  const ctx = useContext(ListsContext);
  if (!ctx) throw new Error('useLists must be used within ListsProvider');
  return ctx;
}
