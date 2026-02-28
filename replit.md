# FreshCart - Grocery & Daily Essentials App

## Overview
A modern, dark-themed mobile app for grocery shopping and daily use items (including medicines). Built with Expo React Native.

## Features
- **Home Screen** - Hero banner, featured deals, category filter pills, product grid
- **Shop Screen** - Full product catalog with search and category filtering
- **Cart Screen** - Item management with quantity controls, order summary, checkout
- **Lists Screen** - Custom shopping lists with checkboxes and progress tracking

## Tech Stack
- **Frontend**: Expo Router (React Native), Expo SDK 54
- **Fonts**: Poppins (Google Fonts via @expo-google-fonts/poppins)
- **State**: React Context + AsyncStorage for persistence
- **Animation**: react-native-reanimated
- **Icons**: @expo/vector-icons (Ionicons)
- **UI**: expo-linear-gradient, expo-blur, expo-haptics, expo-glass-effect (NativeTabs)

## Architecture
- `app/(tabs)/` - 4 tab screens (index, shop, cart, lists)
- `context/CartContext.tsx` - Cart state management
- `context/ListsContext.tsx` - Shopping lists state management
- `constants/products.ts` - Product catalog data (30+ products across 10 categories)
- `constants/colors.ts` - Dark theme color palette (emerald green accent)

## Color Palette
- Background: #0D1117 (near black)
- Surface: #161B22 (dark navy)
- Primary: #16A34A (emerald green)
- Text: #F0F6FC (near white)
- Accent: #22D3EE (cyan)

## Workflows
- **Start Backend**: Express server on port 5000
- **Start Frontend**: Expo dev server on port 8081
