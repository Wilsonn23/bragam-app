import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../components/theme';
import { BRAGA_POIS } from '../constants/bragaMapData';
import { ContextBanner } from '../components/RecommendationParts';
import RecommendationCarousel from '../components/RecommendationCarousel';

const HOME_RECOMMENDATION_COUNT = 5;
const SHEET_HORIZONTAL_PADDING = 20;
const TRIP_CARD_GAP = 12;

function haversineMeters(a, b) {
  if (!a || !b) return 0;
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinLon * sinLon;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

function getPoiCoord(stop, allPois = BRAGA_POIS) {
  if (!stop) return null;
  const lat = Number(stop.coordinate?.latitude ?? stop.latitude ?? stop.lat);
  const lng = Number(stop.coordinate?.longitude ?? stop.longitude ?? stop.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return { latitude: lat, longitude: lng };
  }
  const matched = allPois.find(
    (item) =>
      (stop.id && String(item.id) === String(stop.id)) ||
      item.name?.toLowerCase() === stop.name?.toLowerCase()
  );
  if (matched) {
    const mLat = Number(matched.coordinate?.latitude ?? matched.latitude);
    const mLng = Number(matched.coordinate?.longitude ?? matched.longitude);
    if (Number.isFinite(mLat) && Number.isFinite(mLng)) {
      return { latitude: mLat, longitude: mLng };
    }
  }
  return null;
}

function formatStopDistance(prevStop, currStop, allPois) {
  if (currStop?.distance) return currStop.distance;
  if (!prevStop) return 'Start';
  const c1 = getPoiCoord(prevStop, allPois);
  const c2 = getPoiCoord(currStop, allPois);
  if (!c1 || !c2) return '±150m';
  const meters = haversineMeters(c1, c2);
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}km`;
  return `${Math.max(10, meters)}m`;
}

function resolveUserDisplayName(user) {
  if (!user) return 'User';
  if (typeof user === 'string' && user.trim()) return user.trim();
  const rawName =
    user.name ||
    user.fullName ||
    user.full_name ||
    user.displayName ||
    user.username ||
    (typeof user.email === 'string' ? user.email.split('@')[0] : '');
  return String(rawName || 'User').trim();
}

export default function HomeScreen({
  user = null,
  pois = [],
  tripPlans = [],
  bookmarkedPois = [],
  onOpenDetail,
  onOpenDirections,
  onOpenBookmarks,
  onOpenVisitHistory = undefined,
  onOpenAccount = undefined,
  onToggleSave,
  onAddToItinerary,
  onUseTrip,
  onEditTrip,
  onCreateTrip,
  recommendations = null,
  weatherStatus = 'loading',
  onRefreshWeather = undefined,
  onOpenRecommendations = undefined,
  onOpenPreferences = undefined,
}) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const topInset =
    insets.top > 0
      ? insets.top
      : Platform.OS === 'android'
      ? StatusBar.currentHeight || 28
      : 44;

  const userName = useMemo(() => resolveUserDisplayName(user), [user]);
  const avatarUri = user?.avatar_url || user?.avatarUrl || null;

  const datasetPois = useMemo(
    () => (Array.isArray(pois) && pois.length > 0 ? pois : BRAGA_POIS),
    [pois]
  );

  // Ukuran kartu dan interval snap untuk swipe carousel Trip
  const tripCardWidth = Math.max(
    240,
    windowWidth - SHEET_HORIZONTAL_PADDING * 2
  );
  const tripSnapInterval = tripCardWidth + TRIP_CARD_GAP;

  // State indeks carousel Trip & expand daftar stop
  const tripScrollRef = useRef(null);
  const [tripIndex, setTripIndex] = useState(0);
  const [isTripExpanded, setIsTripExpanded] = useState(true);

  useEffect(() => {
    if (tripPlans.length === 0) {
      setTripIndex(0);
    } else if (tripIndex >= tripPlans.length) {
      const clamped = tripPlans.length - 1;
      setTripIndex(clamped);
      tripScrollRef.current?.scrollTo({
        x: clamped * tripSnapInterval,
        animated: false,
      });
    }
  }, [tripPlans.length, tripIndex, tripSnapInterval]);

  // Rekomendasi kontekstual (preferensi, waktu, lokasi, rating, cuaca) dari engine
  const recommendedItems = useMemo(
    () => (recommendations?.items || []).slice(0, HOME_RECOMMENDATION_COUNT),
    [recommendations]
  );

  const handleTripScrollEnd = (event) => {
    if (tripPlans.length <= 1) return;
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextIdx = Math.round(offsetX / tripSnapInterval);
    const clampedIdx = Math.max(0, Math.min(tripPlans.length - 1, nextIdx));
    if (clampedIdx !== tripIndex) {
      setTripIndex(clampedIdx);
    }
  };

  const handleSelectTripDot = (idx) => {
    setTripIndex(idx);
    tripScrollRef.current?.scrollTo({
      x: idx * tripSnapInterval,
      animated: true,
    });
  };

  return (
    <View style={styles.root}>
      {/* Top Purple Header */}
      <View style={styles.headerArea}>
        {/* Dekorasi Waysign di sisi kanan bawah tombol & di belakang sheet */}
        <Image
          source={require('../../assets/splash/waysign.png')}
          style={[styles.waysignDecor, { top: topInset + 38 }]}
          resizeMode="contain"
          pointerEvents="none"
        />

        <View style={[styles.headerContent, { paddingTop: topInset + 14 }]}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.greetingTitle} numberOfLines={1}>
              Hi, {userName}!
            </Text>
            <Text style={styles.greetingSubtitle}>
              Mau jalan-jalan ke mana{'\n'}di Braga hari ini?
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onOpenVisitHistory}
              style={styles.circleIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Lihat histori kunjungan"
            >
              <MaterialCommunityIcons
                name="history"
                size={21}
                color={COLORS.darkPurple}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onOpenBookmarks}
              style={styles.circleIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Lihat destinasi tersimpan"
            >
              <Ionicons name="bookmark" size={19} color={COLORS.darkPurple} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onOpenAccount}
              style={styles.profileCircleBtn}
              accessibilityRole="button"
              accessibilityLabel="Buka pengaturan akun"
            >
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.profileCircleImage}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="person" size={19} color={COLORS.darkPurple} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Main White Rounded Sheet */}
      <View style={styles.sheetContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Section 1: Trip Plan */}
          <Text style={styles.sectionHeading}>
            Coba Pakai Rencana Jalan-Jalanmu, Yuk!
          </Text>

          {tripPlans.length > 0 ? (
            <>
              <ScrollView
                ref={tripScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={tripSnapInterval}
                snapToAlignment="start"
                disableIntervalMomentum
                onMomentumScrollEnd={handleTripScrollEnd}
                style={styles.tripCarouselBleed}
                contentContainerStyle={styles.tripCarouselContent}
              >
                {tripPlans.map((plan, planIdx) => {
                  const planStops = plan?.stops || [];
                  return (
                    <View
                      key={plan.id || planIdx}
                      style={[styles.tripCard, { width: tripCardWidth }]}
                    >
                      {/* Trip Card Header */}
                      <View style={styles.tripCardHeader}>
                        <View style={styles.tripTitleGroup}>
                          <MaterialCommunityIcons
                            name="map-marker-path"
                            size={26}
                            color={COLORS.darkPurple}
                          />
                          <Text style={styles.tripCardTitle} numberOfLines={1}>
                            {plan.title}
                          </Text>
                        </View>

                        <View style={styles.tripCardButtons}>
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => onUseTrip?.(plan)}
                            style={styles.pakaiBtn}
                          >
                            <Text style={styles.pakaiBtnText}>Pakai</Text>
                            <MaterialCommunityIcons
                              name="directions"
                              size={14}
                              color={COLORS.darkPurple}
                              style={{ marginLeft: 3 }}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => onEditTrip?.(plan)}
                            style={styles.editBtn}
                          >
                            <Text style={styles.editBtnText}>Edit</Text>
                            <MaterialCommunityIcons
                              name="pencil-outline"
                              size={13}
                              color={COLORS.white}
                              style={{ marginLeft: 3 }}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() => setIsTripExpanded((prev) => !prev)}
                            style={{ paddingLeft: 2 }}
                          >
                            <Ionicons
                              name={
                                isTripExpanded ? 'chevron-up' : 'chevron-down'
                              }
                              size={20}
                              color={COLORS.darkPurple}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>

                      {/* Trip Stops Timeline */}
                      {isTripExpanded && (
                        <View style={styles.tripCardBody}>
                          {planStops.length === 0 ? (
                            <Text style={styles.emptyTripStopsText}>
                              Belum ada destinasi di rencana ini.
                            </Text>
                          ) : (
                            planStops.map((stop, idx) => {
                              const isLast = idx === planStops.length - 1;
                              const distLabel = formatStopDistance(
                                idx > 0 ? planStops[idx - 1] : null,
                                stop,
                                datasetPois
                              );
                              return (
                                <View
                                  key={`${plan.id}-${stop.id || idx}-${idx}`}
                                  style={styles.stopRow}
                                >
                                  {/* Time + Circle Timeline */}
                                  <View style={styles.timelineCol}>
                                    <View style={styles.timeNodeRow}>
                                      <View style={styles.nodeCircle} />
                                      <Text style={styles.timeText}>
                                        {stop.time || '09.00'}
                                      </Text>
                                    </View>
                                    {!isLast && (
                                      <View style={styles.dottedConnector} />
                                    )}
                                  </View>

                                  {/* Destination Info */}
                                  <View
                                    style={[
                                      styles.stopInfoBox,
                                      !isLast && styles.stopDivider,
                                    ]}
                                  >
                                    <View style={styles.smallPinCol}>
                                      <View style={styles.smallPinCircle}>
                                        <Ionicons
                                          name="location"
                                          size={15}
                                          color={COLORS.darkPurple}
                                        />
                                      </View>
                                      <Text style={styles.smallDistText}>
                                        {distLabel}
                                      </Text>
                                    </View>
                                    <Text
                                      style={styles.stopName}
                                      numberOfLines={2}
                                    >
                                      {stop.name}
                                    </Text>
                                  </View>
                                </View>
                              );
                            })
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
              </ScrollView>

              {/* Carousel Dots Dinamis Sesuai Jumlah Trip */}
              {tripPlans.length > 1 && (
                <View style={styles.dotsRow}>
                  {tripPlans.map((plan, idx) => (
                    <TouchableOpacity
                      key={plan.id || idx}
                      onPress={() => handleSelectTripDot(idx)}
                      style={[
                        styles.dot,
                        idx === tripIndex && styles.dotActive,
                      ]}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.emptyTripBox}>
              <Text style={styles.emptyTripTitle}>
                Kamu belum memiliki rencana perjalanan
              </Text>
              <Text style={styles.emptyTripSub}>
                Buat rencana perjalanan otomatis atau pilih destinasi favoritmu di Braga.
              </Text>
            </View>
          )}

          {/* Buat Rencana Baru Button -> ke TripSettingScreen */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onCreateTrip}
            style={styles.newPlanBtn}
          >
            <Text style={styles.newPlanBtnText}>Buat Rencana Baru</Text>
            <Ionicons
              name="add"
              size={22}
              color={COLORS.darkPurple}
              style={{ marginLeft: 6 }}
            />
          </TouchableOpacity>

          {/* Divider "Atau" */}
          <View style={styles.orDividerRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>Atau</Text>
            <View style={styles.orLine} />
          </View>

          {/* Section 2: Rekomendasi kontekstual */}
          <Text style={styles.sectionHeading}>
            Rekomendasi Untukmu di Braga
          </Text>

          {recommendations && (
            <View style={styles.recoContextWrap}>
              <ContextBanner
                context={recommendations.context}
                weatherStatus={weatherStatus}
                onRefreshWeather={onRefreshWeather}
              />
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onOpenPreferences}
                style={styles.recoPrefBtn}
                accessibilityRole="button"
                accessibilityLabel="Atur preferensi rekomendasi"
              >
                <Ionicons name="options-outline" size={16} color={COLORS.darkPurple} />
                <Text style={styles.recoPrefText}>Atur preferensi</Text>
              </TouchableOpacity>
            </View>
          )}

          {recommendedItems.length > 0 ? (
            <>
              {/* Geser kartu untuk melihat rekomendasi lain */}
              <RecommendationCarousel
                items={recommendedItems}
                bookmarkedPois={bookmarkedPois}
                bleed={20}
                onOpenDetail={onOpenDetail}
                onOpenDirections={onOpenDirections}
                onToggleSave={onToggleSave}
                onAddToItinerary={onAddToItinerary}
              />

              {onOpenRecommendations && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={onOpenRecommendations}
                  style={styles.recoSeeAllBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.recoSeeAllText}>
                    Lihat semua {recommendations?.items.length || ''} rekomendasi
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
                </TouchableOpacity>
              )}
            </>
          ) : recommendations && recommendations.context.hiddenClosed > 0 ? (
            <View style={styles.recoEmpty}>
              <Text style={styles.recoEmptyText}>
                Tempat yang cocok sedang tutup. Coba ubah waktu kunjungan di preferensi.
              </Text>
            </View>
          ) : (
            <Text style={styles.sectionHeading}>
              Buka Explore untuk memuat atau mencoba ulang destinasi.
            </Text>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.primaryPurple,
  },
  headerArea: {
    backgroundColor: COLORS.primaryPurple,
    position: 'relative',
  },
  waysignDecor: {
    position: 'absolute',
    right: 10,
    width: 180,
    height: 200,
    zIndex: 0,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 22,
    paddingBottom: 48,
    zIndex: 2,
  },
  greetingTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  greetingSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.white,
    lineHeight: 21,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  circleIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.lavenderTint,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  profileCircleImage: {
    width: '100%',
    height: '100%',
  },
  sheetContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    overflow: 'hidden',
    zIndex: 3,
  },
  scrollContent: {
    paddingHorizontal: SHEET_HORIZONTAL_PADDING,
    paddingTop: 20,
    paddingBottom: 28,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 14,
  },
  tripCarouselBleed: {
    marginHorizontal: -SHEET_HORIZONTAL_PADDING,
  },
  tripCarouselContent: {
    paddingHorizontal: SHEET_HORIZONTAL_PADDING,
    gap: TRIP_CARD_GAP,
    alignItems: 'flex-start',
  },
  tripCard: {
    borderWidth: 1.8,
    borderColor: COLORS.darkPurple,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  tripCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1.8,
    borderBottomColor: COLORS.darkPurple,
    gap: 6,
  },
  tripTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minWidth: 0,
  },
  tripCardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primaryPurple,
  },
  tripCardButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pakaiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.4,
    borderColor: COLORS.primaryPurple,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pakaiBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryPurple,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkPurple,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  editBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.white,
  },
  tripCardBody: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    position: 'relative',
  },
  emptyTripStopsText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 8,
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineCol: {
    width: 78,
    alignItems: 'flex-start',
  },
  timeNodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nodeCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.darkPurple,
    backgroundColor: COLORS.white,
  },
  timeText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dottedConnector: {
    width: 2,
    height: 28,
    marginLeft: 9,
    borderLeftWidth: 2,
    borderStyle: 'dotted',
    borderColor: COLORS.mediumPurple,
  },
  stopInfoBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 8,
  },
  stopDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  smallPinCol: {
    alignItems: 'center',
    marginRight: 10,
    minWidth: 34,
  },
  smallPinCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.lavenderTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallDistText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  stopName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  emptyTripBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.mediumPurple,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softLilacBg,
    padding: 16,
    alignItems: 'center',
  },
  emptyTripTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.darkPurple,
    marginBottom: 4,
  },
  emptyTripSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 17,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.lavenderTint,
  },
  dotActive: {
    width: 16,
    backgroundColor: COLORS.darkPurple,
  },
  newPlanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderWidth: 1.8,
    borderColor: COLORS.primaryPurple,
    borderRadius: RADIUS.pill,
    paddingVertical: 7,
    paddingHorizontal: 18,
    marginTop: 12,
  },
  newPlanBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primaryPurple,
  },
  orDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    gap: 12,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  orText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  recoContextWrap: {
    marginBottom: 14,
  },
  recoPrefBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 5,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lavenderTint,
  },
  recoPrefText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.darkPurple,
  },
  recoSeeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
    alignSelf: 'center',
    backgroundColor: COLORS.darkPurple,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  recoSeeAllText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  recoEmpty: {
    backgroundColor: COLORS.lavenderTint,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  recoEmptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});