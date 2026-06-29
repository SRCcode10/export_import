import { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Pressable, 
  TextInput, 
  StatusBar,
  ViewStyle,
  TextStyle
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';

interface Shipment {
  id: string;
  trackingNo: string;
  origin: string;
  destination: string;
  status: 'In Transit' | 'Customs Cleared' | 'Pending' | 'Delivered';
  carrier: string;
  estArrival: string;
  type: 'Sea Freight' | 'Air Cargo';
  progress: number; // 0 to 1
  steps: { title: string; completed: boolean; date?: string }[];
}

const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: 's1',
    trackingNo: 'GT-992384-SEA',
    origin: 'Port of Hamburg, DE',
    destination: 'Port of New York, US',
    status: 'In Transit',
    carrier: 'Hapag-Lloyd',
    estArrival: 'June 28, 2026',
    type: 'Sea Freight',
    progress: 0.65,
    steps: [
      { title: 'Cargo Loaded', completed: true, date: 'June 10' },
      { title: 'Vessel Departed', completed: true, date: 'June 12' },
      { title: 'Ocean Transit', completed: true, date: 'Active' },
      { title: 'Customs Clearance', completed: false },
      { title: 'Out for Delivery', completed: false },
    ]
  },
  {
    id: 's2',
    trackingNo: 'GT-551029-AIR',
    origin: 'Incheon Int Airport, KR',
    destination: 'Los Angeles Airport, US',
    status: 'Customs Cleared',
    carrier: 'Korean Air Cargo',
    estArrival: 'June 22, 2026',
    type: 'Air Cargo',
    progress: 0.85,
    steps: [
      { title: 'Departed Facility', completed: true, date: 'June 18' },
      { title: 'Flight Arrived', completed: true, date: 'June 19' },
      { title: 'Customs Cleared', completed: true, date: 'June 20' },
      { title: 'Final Handover', completed: false },
    ]
  },
  {
    id: 's3',
    trackingNo: 'GT-448821-SEA',
    origin: 'Port of Shanghai, CN',
    destination: 'Port of Rotterdam, NL',
    status: 'Pending',
    carrier: 'Maersk Line',
    estArrival: 'July 15, 2026',
    type: 'Sea Freight',
    progress: 0.15,
    steps: [
      { title: 'Booking Confirmed', completed: true, date: 'June 19' },
      { title: 'Container Received', completed: false },
      { title: 'Vessel Departure', completed: false },
    ]
  }
];

export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'Active' | 'Delivered'>('All');
  const [selectedShipment, setSelectedShipment] = useState<string | null>('s1');

  const filteredShipments = MOCK_SHIPMENTS.filter((s) => {
    const matchesSearch = s.trackingNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.destination.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'All') return matchesSearch;
    if (activeTab === 'Active') return matchesSearch && s.status !== 'Delivered';
    return matchesSearch && s.status === 'Delivered';
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      
      {/* Title & Action Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Global Shipments</Text>
          <Text style={styles.headerSubtitle}>Real-time customs & supply chain tracking</Text>
        </View>
        <Pressable style={styles.newShipmentButton}>
          <Text style={styles.newShipmentText}>+ Add</Text>
        </Pressable>
      </View>

      {/* Tabs / Filter Row */}
      <View style={styles.filterTabs}>
        {(['All', 'Active', 'Delivered'] as const).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabButton, activeTab === tab ? styles.tabButtonActive : {}]}
          >
            <Text style={[styles.tabText, activeTab === tab ? styles.tabTextActive : {}]}>
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <IconSymbol name="magnifyingglass" size={20} color="#64748B" style={styles.searchIcon} />
          <TextInput
            placeholder="Search by Tracking ID, Origin, Destination..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Shipments List */}
        <View style={styles.listContainer}>
          {filteredShipments.map((shipment) => {
            const isExpanded = selectedShipment === shipment.id;
            const statusColor = 
              shipment.status === 'In Transit' ? '#2563EB' :
              shipment.status === 'Customs Cleared' ? '#10B981' :
              shipment.status === 'Pending' ? '#F59E0B' : '#64748B';

            return (
              <View key={shipment.id} style={[styles.shipmentCard, isExpanded ? styles.shipmentCardExpanded : {}]}>
                <Pressable 
                  onPress={() => setSelectedShipment(isExpanded ? null : shipment.id)}
                  style={styles.cardHeader}
                >
                  <View style={styles.cardInfoCol}>
                    <View style={styles.trackingRow}>
                      <Text style={styles.trackingNo}>{shipment.trackingNo}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
                        <Text style={[styles.statusText, { color: statusColor }]}>{shipment.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.carrierText}>{shipment.carrier} • {shipment.type}</Text>
                  </View>
                  <IconSymbol 
                    name="chevron.right" 
                    size={20} 
                    color="#64748B" 
                    style={{ transform: [{ rotate: isExpanded ? '90deg' : '0deg' }] }}
                  />
                </Pressable>

                {/* Simplified Route Line */}
                <View style={styles.routeContainer}>
                  <View style={styles.routeEndpoint}>
                    <Text style={styles.routeLabel}>ORIGIN</Text>
                    <Text style={styles.routeCity}>{shipment.origin.split(',')[0]}</Text>
                  </View>
                  <View style={styles.routeConnector}>
                    <View style={styles.routeLine} />
                    <IconSymbol name="shippingbox.fill" size={16} color="#94A3B8" />
                    <View style={styles.routeLine} />
                  </View>
                  <View style={[styles.routeEndpoint, { alignItems: 'flex-end' }]}>
                    <Text style={styles.routeLabel}>DESTINATION</Text>
                    <Text style={styles.routeCity}>{shipment.destination.split(',')[0]}</Text>
                  </View>
                </View>

                {/* Progress bar */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${shipment.progress * 100}%`, backgroundColor: statusColor }]} />
                  </View>
                  <View style={styles.etaRow}>
                    <Text style={styles.etaLabel}>EST. ARRIVAL</Text>
                    <Text style={styles.etaValue}>{shipment.estArrival}</Text>
                  </View>
                </View>

                {/* Expanded Details / Timeline */}
                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <View style={styles.divider} />
                    <Text style={styles.timelineTitle}>Tracking History</Text>
                    
                    <View style={styles.timeline}>
                      {shipment.steps.map((step, idx) => {
                        const isLast = idx === shipment.steps.length - 1;
                        return (
                          <View key={idx} style={styles.timelineItem}>
                            <View style={styles.timelineIndicator}>
                              <View style={[
                                styles.timelineDot,
                                step.completed ? styles.timelineDotCompleted : styles.timelineDotPending
                              ]} />
                              {!isLast && <View style={[
                                styles.timelineLine,
                                step.completed ? styles.timelineLineCompleted : styles.timelineLinePending
                              ]} />}
                            </View>
                            <View style={styles.timelineDetails}>
                              <Text style={[
                                styles.timelineStepTitle,
                                step.completed ? styles.timelineStepTitleCompleted : styles.timelineStepTitlePending
                              ]}>
                                {step.title}
                              </Text>
                              {step.date && <Text style={styles.timelineStepDate}>{step.date}</Text>}
                            </View>
                          </View>
                        );
                      })}
                    </View>

                    {/* Action buttons inside expanded card */}
                    <View style={styles.cardActions}>
                      <Pressable style={styles.secondaryCardButton}>
                        <Text style={styles.secondaryButtonText}>Documents</Text>
                      </Pressable>
                      <Pressable style={styles.primaryCardButton}>
                        <Text style={styles.primaryButtonText}>Contact Agent</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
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
  } as ViewStyle,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  } as ViewStyle,
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  } as TextStyle,
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  } as TextStyle,
  newShipmentButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  } as ViewStyle,
  newShipmentText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  } as TextStyle,
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  } as ViewStyle,
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  } as ViewStyle,
  tabButtonActive: {
    backgroundColor: '#0F172A',
  } as ViewStyle,
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  } as TextStyle,
  tabTextActive: {
    color: '#FFFFFF',
  } as TextStyle,
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  } as ViewStyle,
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 16,
  } as ViewStyle,
  searchIcon: {
    marginRight: 8,
  } as TextStyle,
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  } as TextStyle,
  listContainer: {
    gap: 16,
  } as ViewStyle,
  shipmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.01,
    shadowRadius: 4,
    elevation: 1,
  } as ViewStyle,
  shipmentCardExpanded: {
    borderColor: '#2563EB',
  } as ViewStyle,
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  } as ViewStyle,
  cardInfoCol: {
    flex: 1,
  } as ViewStyle,
  trackingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  } as ViewStyle,
  trackingNo: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  } as TextStyle,
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  } as ViewStyle,
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  } as TextStyle,
  carrierText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  } as TextStyle,
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  } as ViewStyle,
  routeEndpoint: {
    flex: 1,
  } as ViewStyle,
  routeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.5,
    marginBottom: 2,
  } as TextStyle,
  routeCity: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  } as TextStyle,
  routeConnector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  } as ViewStyle,
  routeLine: {
    width: 20,
    height: 2,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 4,
  } as ViewStyle,
  progressContainer: {
    marginBottom: 4,
  } as ViewStyle,
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 8,
  } as ViewStyle,
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  } as ViewStyle,
  etaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as ViewStyle,
  etaLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.5,
  } as TextStyle,
  etaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  } as TextStyle,
  expandedContent: {
    marginTop: 14,
  } as ViewStyle,
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 14,
  } as ViewStyle,
  timelineTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  } as TextStyle,
  timeline: {
    paddingLeft: 4,
    marginBottom: 16,
  } as ViewStyle,
  timelineItem: {
    flexDirection: 'row',
    minHeight: 45,
  } as ViewStyle,
  timelineIndicator: {
    alignItems: 'center',
    marginRight: 12,
  } as ViewStyle,
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  } as ViewStyle,
  timelineDotCompleted: {
    backgroundColor: '#2563EB',
  } as ViewStyle,
  timelineDotPending: {
    backgroundColor: '#CBD5E1',
  } as ViewStyle,
  timelineLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  } as ViewStyle,
  timelineLineCompleted: {
    backgroundColor: '#2563EB',
  } as ViewStyle,
  timelineLinePending: {
    backgroundColor: '#E2E8F0',
  } as ViewStyle,
  timelineDetails: {
    flex: 1,
    paddingBottom: 10,
  } as ViewStyle,
  timelineStepTitle: {
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  timelineStepTitleCompleted: {
    color: '#334155',
  } as TextStyle,
  timelineStepTitlePending: {
    color: '#94A3B8',
  } as TextStyle,
  timelineStepDate: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  } as TextStyle,
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  } as ViewStyle,
  secondaryCardButton: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  } as ViewStyle,
  secondaryButtonText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  } as TextStyle,
  primaryCardButton: {
    flex: 1.5,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#2563EB',
  } as ViewStyle,
  primaryButtonText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  } as TextStyle,
});
