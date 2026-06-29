import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { 
  ActivityIndicator, 
  Pressable, 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TextInput, 
  StatusBar,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { authClient } from '@/utils/auth-client';
import { useAuthSession } from '@/utils/auth-session';
import { trpc } from '@/utils/trpc';
import { IconSymbol } from '@/components/ui/icon-symbol';

const { width } = Dimensions.get('window');

// Mock data for B2B e-commerce
const CATEGORIES = [
  { id: '1', name: 'Electronics', icon: 'bolt', count: '1.2k items' },
  { id: '2', name: 'Machinery', icon: 'build', count: '850 items' },
  { id: '3', name: 'Textiles', icon: 'layers', count: '3.1k items' },
  { id: '4', name: 'Food & Agri', icon: 'eco', count: '940 items' },
];

const FEATURED_PRODUCTS = [
  {
    id: 'p1',
    title: 'Industrial Heavy Duty CNC Lathe',
    category: 'Machinery',
    moq: '1 Unit',
    price: '$24,500.00',
    origin: 'Germany',
    rating: '4.9',
    imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300',
  },
  {
    id: 'p2',
    title: 'Premium Organic Arabica Coffee Beans',
    category: 'Food & Agri',
    moq: '500 kg',
    price: '$4.20 / kg',
    origin: 'Colombia',
    rating: '4.8',
    imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300',
  },
  {
    id: 'p3',
    title: 'OEM Smart Home Control Panel Hub',
    category: 'Electronics',
    moq: '100 Units',
    price: '$18.50',
    origin: 'South Korea',
    rating: '4.7',
    imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=300',
  },
];

export default function HomeScreen() {
  const queryClient = useQueryClient();
  const { session, clearLocalSession } = useAuthSession();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const profile = trpc.user.me.useQuery(undefined, {
    enabled: Boolean(session),
  });

  useEffect(() => {
    if (profile.error?.data?.code !== 'UNAUTHORIZED') return;

    void clearLocalSession().finally(() => {
      queryClient.clear();
      router.replace('/(auth)/login');
    });
  }, [clearLocalSession, profile.error, queryClient]);

  async function logout() {
    try {
      await authClient.signOut();
    } finally {
      await clearLocalSession();
      queryClient.clear();
      router.replace('/(auth)/login');
    }
  }

  const userInitial = profile.data?.name ? profile.data.name.charAt(0).toUpperCase() : 'U';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      
      {/* Top Header Row */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userInitial}</Text>
          </View>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{profile.data?.name || 'Loading...'}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <Pressable style={styles.iconButton}>
            <IconSymbol name="bell.fill" size={22} color="#1E293B" />
            <View style={styles.badge} />
          </Pressable>
          <Pressable onPress={() => void logout()} style={[styles.iconButton, styles.logoutButton]}>
            <IconSymbol name="lock.fill" size={18} color="#EF4444" />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <IconSymbol name="magnifyingglass" size={20} color="#64748B" style={styles.searchIcon} />
          <TextInput
            placeholder="Search suppliers, products or HS codes..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Pressable style={styles.filterButton}>
            <IconSymbol name="slider.horizontal.3" size={20} color="#2563EB" />
          </Pressable>
        </View>

        {/* Global Statistics Cards */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overview</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Active Orders</Text>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statChange}>+2 this week</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>In Transit</Text>
            <Text style={[styles.statValue, { color: '#2563EB' }]}>4</Text>
            <Text style={styles.statChange}>Next: 2 days</Text>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Global Categories</Text>
          <Pressable><Text style={styles.seeAllText}>See All</Text></Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
              style={[
                styles.categoryCard,
                selectedCategory === cat.id && styles.categoryCardSelected
              ]}
            >
              <Text style={[
                styles.categoryName,
                selectedCategory === cat.id && styles.categoryNameSelected
              ]}>
                {cat.name}
              </Text>
              <Text style={[
                styles.categoryCount,
                selectedCategory === cat.id && styles.categoryCountSelected
              ]}>
                {cat.count}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Featured Products / Verified Suppliers */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Verified Global Listings</Text>
          <Pressable><Text style={styles.seeAllText}>Filter</Text></Pressable>
        </View>

        {profile.isPending ? (
          <ActivityIndicator size="small" color="#2563EB" style={{ marginVertical: 20 }} />
        ) : null}

        <View style={styles.productsContainer}>
          {FEATURED_PRODUCTS.filter(p => !selectedCategory || p.category === CATEGORIES.find(c => c.id === selectedCategory)?.name).map((product) => (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productImagePlaceholder}>
                <IconSymbol name="cart.fill" size={32} color="#94A3B8" />
                <View style={styles.originBadge}>
                  <Text style={styles.originText}>{product.origin}</Text>
                </View>
              </View>
              <View style={styles.productInfo}>
                <Text style={styles.productCategory}>{product.category}</Text>
                <Text style={styles.productTitle} numberOfLines={2}>{product.title}</Text>
                <View style={styles.ratingRow}>
                  <IconSymbol name="star.fill" size={14} color="#F59E0B" />
                  <Text style={styles.ratingText}>{product.rating} (Verified)</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.productPrice}>{product.price}</Text>
                  <Text style={styles.productMoq}>MOQ: {product.moq}</Text>
                </View>
                <Pressable style={styles.quoteButton}>
                  <Text style={styles.quoteButtonText}>Request Import Quote</Text>
                  <IconSymbol name="arrow.right" size={14} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        {/* Footer info showing logged in user role */}
        <View style={styles.footerInfo}>
          <Text style={styles.footerUserRole}>Logged in as {profile.data?.role || 'Guest'} • secure session active</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 18,
  },
  welcomeText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoutButton: {
    backgroundColor: '#FEF2F2',
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  filterButton: {
    paddingLeft: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#E2E8F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  seeAllText: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginVertical: 4,
  },
  statChange: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '600',
  },
  categoriesScroll: {
    marginBottom: 24,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCardSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  categoryNameSelected: {
    color: '#FFFFFF',
  },
  categoryCount: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  categoryCountSelected: {
    color: '#DBEAFE',
  },
  productsContainer: {
    gap: 16,
    marginBottom: 20,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: 180,
  },
  productImagePlaceholder: {
    width: 120,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  originBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  originText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  productInfo: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  productCategory: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginVertical: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  productMoq: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  quoteButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  quoteButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  footerInfo: {
    alignItems: 'center',
    marginVertical: 20,
  },
  footerUserRole: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
});
