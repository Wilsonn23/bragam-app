import React, { useState, useEffect, useMemo } from 'react';
import { View, StyleSheet, StatusBar, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import AnimatedSplashScreen from './src/components/AnimatedSplashScreen';
import BottomNavBar from './src/components/BottomNavBar';
import PoiTriggerModal from './src/components/PoiTriggerModal';
import AddToTripModal from './src/components/AddToTripModal';
import HomeScreen from './src/screens/HomeScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import TripScreen from './src/screens/TripScreen';
import TripSettingScreen from './src/screens/TripSettingScreen';
import AccountScreen from './src/screens/AccountScreen';
import LoginScreen from './src/screens/LoginScreen';
import PoiDetailScreen from './src/screens/PoiDetailScreen';
import NavigationScreen from './src/screens/NavigationScreen';
import TripRouteSummaryScreen from './src/screens/TripRouteSummaryScreen';
import BookmarkScreen from './src/screens/BookmarkScreen';
import RecommendationScreen from './src/screens/RecommendationScreen';
import PreferencesScreen from './src/screens/PreferencesScreen';
import { DEFAULT_PREFERENCES, normalizePreferences } from './src/recommendation/preferences';
import { useRecommendationContext, useRecommendations } from './src/recommendation/useRecommendations';
import { fetchUserPreferences, saveUserPreferences } from './src/services/preferencesApi';
import { COLORS } from './src/components/theme';
import { usePois } from './src/poi/PoiProvider';
import { useAppActive, useForegroundLocation } from './src/hooks/useForegroundLocation';
import { usePoiTriggers } from './src/hooks/usePoiTriggers';
import VisitHistoryScreen from './src/screens/VisitHistoryScreen';
import UserReviewsScreen from './src/screens/UserReviewsScreen';
import {
  fetchUserBookmarks,
  toggleUserBookmark,
  fetchUserTrips,
  saveUserTripPlan,
  appendStopToExistingTrip,
  deleteUserTripPlan,
  fetchUserVisits,
  recordUserVisit,
  logoutUser,
} from './src/services/userDataService';
import { applyRatingOverrides } from './src/poi/ratings';
import { setUnauthorizedHandler } from './src/services/session';

SplashScreen.preventAutoHideAsync().catch(() => {});

function MainApp() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const { pois, loading, error } = usePois();

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  // Fresh ratings fetched on the detail Review tab. Applied only to what screens display;
  // the geofence keeps the original `pois` so its visit/cooldown state is never reset.
  const [ratingOverrides, setRatingOverrides] = useState({});
  const displayPois = useMemo(() => applyRatingOverrides(pois, ratingOverrides), [pois, ratingOverrides]);
  const handleRatingChange = (poiId, next) => {
    setRatingOverrides((prev) => {
      const current = prev[poiId];
      if (current && current.rating === next.rating && current.reviewsCount === next.reviewsCount) return prev;
      return { ...prev, [poiId]: next };
    });
  };
  const active = useAppActive();
  const gps = useForegroundLocation(active);
  const { event, dismiss } = usePoiTriggers(pois, gps.sample, active);
  const [activeTab, setActiveTab] = useState('Home');

  // Rekomendasi kontekstual: preferensi user + waktu + lokasi + rating + cuaca
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [preferencesReturn, setPreferencesReturn] = useState(null);
  const [preferencesKey, setPreferencesKey] = useState(0);
  const recommendationContext = useRecommendationContext();
  const recommendations = useRecommendations(displayPois, preferences, gps.sample, recommendationContext);

  useEffect(() => {
    const userId = currentUser?.id;
    if (!userId) return;
    let isMounted = true;
    fetchUserPreferences(userId)
      .then((loaded) => { if (isMounted) setPreferences(loaded); })
      .catch((err) => console.warn('Gagal memuat preferensi:', err?.message || err));
    return () => { isMounted = false; };
  }, [currentUser?.id]);

  // Server rejected the session token (expired/invalid): return to login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setPreferences(DEFAULT_PREFERENCES);
      setVisitedPois([]);
      setCurrentUser(null);
      Alert.alert('Sesi berakhir', 'Silakan login kembali untuk melanjutkan.');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // Sub-screens state: null | 'PoiDetail' | 'Navigation' | 'TripSummary' | 'TripSetting' | 'Bookmark'
  const [subScreen, setSubScreen] = useState(null);
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [selectedTrip, setSelectedTrip] = useState(null);

  // State khusus Itinerary Builder & Navigasi Berantai (dimuat dari Supabase)
  const [tripPlans, setTripPlans] = useState([]);
  const [editingTrip, setEditingTrip] = useState(null);
  const [activeTripChain, setActiveTripChain] = useState(null);

  // State daftar POI yang disimpan ke Bookmark (dimuat dari Supabase)
  const [bookmarkedPois, setBookmarkedPois] = useState([]);

  // State daftar POI yang sudah dikunjungi user (dimuat dari Supabase)
  const [visitedPois, setVisitedPois] = useState([]);

  // State POI yang sedang akan ditambahkan ke Trip melalui AddToTripModal
  const [poiToAddTrip, setPoiToAddTrip] = useState(null);

  // State khusus Geofence Trigger Notification
  const [geofencePoi, setGeofencePoi] = useState(null);

  // Hitung penyusutan tinggi window saat keyboard muncul
  const [fullHeight, setFullHeight] = useState(0);
  const [currentHeight, setCurrentHeight] = useState(0);

  // Muat data Bookmark, Trip & Histori Kunjungan user dari Supabase saat login / dataset POI siap
  useEffect(() => {
    let isMounted = true;
    const userId = currentUser?.id;

    if (!userId || !Array.isArray(pois) || pois.length === 0) {
      if (!userId) {
        setTripPlans([]);
        setBookmarkedPois([]);
        setVisitedPois([]);
      }
      return;
    }

    Promise.all([
      fetchUserBookmarks(userId, pois),
      fetchUserTrips(userId, pois),
      fetchUserVisits(userId, pois),
    ])
      .then(([loadedBookmarks, loadedTrips, loadedVisits]) => {
        if (!isMounted) return;
        setBookmarkedPois(loadedBookmarks);
        setTripPlans(loadedTrips);
        setVisitedPois(loadedVisits);
      })
      .catch((err) => {
        console.warn('Gagal memuat data user dari Supabase:', err?.message || err);
      });

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id, pois]);

  const isPoiBookmarked = (targetPoi) => {
    if (!targetPoi) return false;
    return bookmarkedPois.some(
      (item) =>
        (targetPoi.id && String(item.id) === String(targetPoi.id)) ||
        item.name?.toLowerCase() === targetPoi.name?.toLowerCase()
    );
  };

  const isPoiVisited = (targetPoi) => {
    if (!targetPoi) return false;
    return visitedPois.some(
      (item) =>
        (targetPoi.id && String(item.poiId ?? item.id) === String(targetPoi.id)) ||
        (item.poiName ?? item.name)?.toLowerCase() === targetPoi.name?.toLowerCase()
    );
  };

  const handleMarkVisited = async (targetPoi, visitRecord) => {
    if (!targetPoi || !currentUser?.id) return;
    const alreadyVisited = isPoiVisited(targetPoi);

    const normalizedRecord = visitRecord || {
      poiId: String(targetPoi.id),
      poiName: targetPoi.name,
      category: targetPoi.category || '',
      imageUrl: targetPoi.images?.[0]?.imageUrl || targetPoi.imageUrl || null,
      visitedAt: new Date().toISOString(),
      distanceMeters: null,
    };

    if (!alreadyVisited) {
      setVisitedPois((prev) => [normalizedRecord, ...prev]);
    }

    try {
      const saved = await recordUserVisit(
        currentUser.id,
        targetPoi.id,
        normalizedRecord.distanceMeters
      );
      if (saved?.visited_at) {
        setVisitedPois((prev) =>
          prev.map((item) =>
            String(item.poiId ?? item.id) === String(targetPoi.id)
              ? { ...item, visitedAt: saved.visited_at }
              : item
          )
        );
      }
    } catch (err) {
      Alert.alert(
        'Gagal Menyimpan Kunjungan',
        err?.message || 'Tidak dapat menyimpan riwayat kunjungan ke database.'
      );
    }
  };

  const handleToggleSavePoi = async (targetPoi) => {
    if (!targetPoi || !currentUser?.id) return;
    const alreadySaved = isPoiBookmarked(targetPoi);

    // Optimistic UI update
    setBookmarkedPois((prev) => {
      if (alreadySaved) {
        return prev.filter(
          (item) =>
            !(
              (targetPoi.id && String(item.id) === String(targetPoi.id)) ||
              item.name?.toLowerCase() === targetPoi.name?.toLowerCase()
            )
        );
      }
      return [targetPoi, ...prev];
    });

    try {
      await toggleUserBookmark(currentUser.id, targetPoi.id, alreadySaved);
    } catch (err) {
      Alert.alert(
        'Gagal Menyimpan Bookmark',
        err?.message || 'Tidak dapat menyimpan bookmark ke database.'
      );
    }
  };

  const handleRemoveBookmark = async (targetPoi) => {
    if (!targetPoi || !currentUser?.id) return;

    setBookmarkedPois((prev) =>
      prev.filter(
        (item) =>
          !(
            (targetPoi.id && String(item.id) === String(targetPoi.id)) ||
            item.name?.toLowerCase() === targetPoi.name?.toLowerCase()
          )
      )
    );

    try {
      await toggleUserBookmark(currentUser.id, targetPoi.id, true);
    } catch (err) {
      Alert.alert(
        'Gagal Menghapus Bookmark',
        err?.message || 'Tidak dapat menghapus bookmark dari database.'
      );
    }
  };

  // Buka pop-up pilih Trip atau Membuat Trip Baru dari halaman mana pun
  const handleAddToItinerary = (targetPoi) => {
    if (!targetPoi) return;
    setPoiToAddTrip(targetPoi);
  };

  const handleConfirmAddStopToExistingTrip = async (tripId, newStop, tripTitle) => {
    const targetTrip = tripPlans.find((p) => p.id === tripId);
    const currentCount = targetTrip?.stops?.length || 0;

    try {
      await appendStopToExistingTrip(currentUser.id, tripId, newStop, currentCount);
      setTripPlans((prev) => prev.map(plan => plan.id === tripId
        ? { ...plan, stops: [...(plan.stops || []), newStop] } : plan));
      Alert.alert(
        'Ditambahkan ke Trip',
        `${newStop.name} berhasil ditambahkan ke "${tripTitle}".`
      );
    } catch (err) {
      Alert.alert(
        'Gagal Menyimpan Destinasi',
        err?.message || 'Tidak dapat menyimpan destinasi ke database.'
      );
    }
  };

  const handleConfirmCreateNewTripWithPoi = async (createdPlan) => {
    if (!currentUser?.id) return;
    try {
      const savedPlan = await saveUserTripPlan(currentUser.id, createdPlan);
      setTripPlans((prev) => [savedPlan, ...prev]);
      Alert.alert(
        'Trip Baru Dibuat',
        `"${savedPlan.title}" berhasil dibuat dengan destinasi ${savedPlan.stops[0]?.name}.`
      );
    } catch (err) {
      Alert.alert(
        'Gagal Membuat Trip',
        err?.message || 'Tidak dapat menyimpan Trip baru ke database.'
      );
    }
  };

  const handleContainerLayout = (event) => {
    const { height } = event.nativeEvent.layout;
    if (height > 0) {
      setCurrentHeight(height);
      setFullHeight((prev) => (height > prev ? height : prev));
    }
  };

  const windowShrink =
    fullHeight > 0 && currentHeight > 0 ? Math.max(0, fullHeight - currentHeight) : 0;

  const handleOpenDetail = (poi) => {
    const byId = displayPois.find((item) => item.id === poi?.id);
    const byName = displayPois.filter(
      (item) => item.name.toLowerCase() === poi?.name?.toLowerCase()
    );
    const selected = byId || (byName.length === 1 ? byName[0] : null);
    if (!selected) {
      Alert.alert(
        'Destinasi belum tersedia',
        loading
          ? 'Data destinasi sedang dimuat.'
          : error || 'Data detail destinasi tidak ditemukan.'
      );
      return;
    }
    setSelectedPoi(selected);
    setSubScreen('PoiDetail');
  };

  // Navigasi tunggal ke 1 POI
  const handleOpenDirections = (poi) => {
    setActiveTripChain(null);
    setSelectedPoi(poi);
    setActiveTab('Explore');
    setSubScreen('Navigation');
  };

  const handleOpenBookmarks = () => {
    setSubScreen('Bookmark');
  };

  const handleOpenRecommendations = () => {
    setSubScreen('Recommendations');
  };

  const handleOpenPreferences = () => {
    setPreferencesReturn(subScreen);
    setPreferencesKey((key) => key + 1);
    setSubScreen('Preferences');
  };

  const handleSavePreferences = async (draft) => {
    const next = normalizePreferences(draft);
    try {
      setPreferences(await saveUserPreferences(currentUser.id, next));
    } catch (err) {
      // Still apply for this session so the user sees the effect; warn that it is not synced.
      setPreferences(next);
      Alert.alert(
        'Preferensi diterapkan sementara',
        `Belum tersimpan ke server: ${err?.message || 'koneksi gagal'}. Pengaturan berlaku sampai kamu keluar.`
      );
    }
    setSubScreen(preferencesReturn);
  };

  // loginUser/registerUser already stored the token in the session module;
  // screens only receive the plain profile.
  const handleLogin = (user) => {
    const { token: _token, ...profile } = user || {};
    setCurrentUser(profile);
  };

  // Revokes the session on the server, clears the local token, and resets per-user state.
  const handleLogout = () => {
    logoutUser();
    setPreferences(DEFAULT_PREFERENCES);
    setVisitedPois([]);
    setCurrentUser(null);
  };

  // Tombol "Pakai" pada card Trip -> Mulai navigasi berantai (GPS -> POI 1 -> POI 2 -> ...)
  const handleUseTrip = (trip) => {
    if (!trip?.stops || trip.stops.length === 0) {
      Alert.alert('Rencana Kosong', 'Rencana perjalanan ini belum memiliki destinasi.');
      return;
    }
    setSelectedTrip(trip);
    setActiveTripChain(trip.stops);
    setSelectedPoi(trip.stops[0]);
    setActiveTab('Explore');
    setSubScreen('Navigation');
  };

  // Tombol "Edit" pada card Trip -> Buka Setting Trip dengan data trip terpilih
  const handleEditTrip = (trip) => {
    setEditingTrip(trip);
    setSubScreen('TripSetting');
  };

  // Tombol "Buat Rencana" -> Buka Setting Trip dari nol
  const handleCreateTrip = () => {
    setEditingTrip(null);
    setSubScreen('TripSetting');
  };

  // Simpan hasil Buat Rencana Baru atau Edit Trip ke Supabase
  const handleSaveTripPlan = async (savedPlan) => {
    if (!currentUser?.id) return;
    try {
      const persistedPlan = await saveUserTripPlan(currentUser.id, savedPlan);
      setTripPlans((prev) => {
        const exists = prev.some((p) => p.id === persistedPlan.id);
        if (exists) {
          return prev.map((p) => (p.id === persistedPlan.id ? persistedPlan : p));
        }
        return [persistedPlan, ...prev];
      });
      setEditingTrip(null);
      setSubScreen(null);
    } catch (err) {
      Alert.alert(
        'Gagal Menyimpan Trip',
        err?.message || 'Tidak dapat menyimpan perubahan Trip ke database.'
      );
    }
  };

  // Simpan rute multi-POI dari NavigationScreen sebagai Trip baru ke Supabase
  const handleSaveNavigationAsTrip = async (newPlan) => {
    if (!currentUser?.id) return false;
    try {
      const persistedPlan = await saveUserTripPlan(currentUser.id, newPlan);
      setTripPlans((prev) => [persistedPlan, ...prev]);
      return true;
    } catch (err) {
      Alert.alert(
        'Gagal Menyimpan Trip',
        err?.message || 'Tidak dapat menyimpan Trip baru ke database.'
      );
      return false;
    }
  };

  // Hapus Trip Plan setelah konfirmasi "Ya"
  const handleDeleteTripPlan = async (planId) => {
    if (!currentUser?.id) return;
    try {
      await deleteUserTripPlan(currentUser.id, planId);
      setTripPlans((prev) => prev.filter((p) => p.id !== planId));
    } catch (err) {
      Alert.alert(
        'Gagal Menghapus Trip',
        err?.message || 'Tidak dapat menghapus Trip dari database.'
      );
    }
  };

  const handleSelectTab = (tab) => {
    setActiveTripChain(null);
    setEditingTrip(null);
    setSubScreen(null);
    setActiveTab(tab);
  };

  const userLiveCoord =
    Number.isFinite(Number(gps?.sample?.latitude)) &&
    Number.isFinite(Number(gps?.sample?.longitude))
      ? {
          latitude: Number(gps.sample.latitude),
          longitude: Number(gps.sample.longitude),
        }
      : null;

  const renderContent = () => {
    if (subScreen === 'PoiDetail') {
      return (
        <PoiDetailScreen
          poi={selectedPoi}
          isSaved={isPoiBookmarked(selectedPoi)}
          isVisited={isPoiVisited(selectedPoi)}
          onMarkVisited={handleMarkVisited}
          onToggleSave={handleToggleSavePoi}
          onAddToItinerary={handleAddToItinerary}
          onBack={() => setSubScreen(null)}
          onOpenDirections={handleOpenDirections}
          currentUser={currentUser}
          onRatingChange={handleRatingChange}
        />
      );
    }

    if (subScreen === 'Bookmark') {
      return (
        <BookmarkScreen
          bookmarkedPois={bookmarkedPois}
          onBack={() => setSubScreen(null)}
          onOpenDetail={handleOpenDetail}
          onOpenDirections={handleOpenDirections}
          onRemoveBookmark={handleRemoveBookmark}
          onAddToItinerary={handleAddToItinerary}
        />
      );
    }

    if (subScreen === 'TripSetting') {
      return (
        <TripSettingScreen
          initialPlan={editingTrip}
          pois={displayPois}
          existingCount={tripPlans.length}
          onSavePlan={handleSaveTripPlan}
          onBack={() => {
            setEditingTrip(null);
            setSubScreen(null);
          }}
        />
      );
    }

    if (subScreen === 'Navigation') {
      return (
        <NavigationScreen
          key={
            activeTripChain
              ? `trip-${selectedTrip?.id}`
              : selectedPoi?.id || selectedPoi?.name
          }
          poi={selectedPoi}
          pois={displayPois}
          tripStops={activeTripChain}
          existingTripCount={tripPlans.length}
          onSaveAsTrip={handleSaveNavigationAsTrip}
          onBack={() => {
            setActiveTripChain(null);
            setSubScreen(null);
          }}
        />
      );
    }

    if (subScreen === 'Recommendations') {
      return (
        <RecommendationScreen
          recommendations={recommendations}
          preferences={preferences}
          weatherStatus={recommendationContext.weatherStatus}
          onRefreshWeather={recommendationContext.refreshWeather}
          onBack={() => setSubScreen(null)}
          onOpenDetail={handleOpenDetail}
          onOpenPreferences={handleOpenPreferences}
        />
      );
    }

    if (subScreen === 'Preferences') {
      return (
        <PreferencesScreen
          key={preferencesKey}
          preferences={preferences}
          pois={displayPois}
          userCoord={gps.sample}
          context={recommendationContext}
          onBack={() => setSubScreen(preferencesReturn)}
          onSave={handleSavePreferences}
        />
      );
    }

    if (subScreen === 'TripSummary') {
      return (
        <TripRouteSummaryScreen
          trip={selectedTrip}
          onBack={() => setSubScreen(null)}
        />
      );
    }
    
    if (subScreen === 'VisitHistory') {
      return (
        <VisitHistoryScreen
          visitedPois={visitedPois}
          onBack={() => setSubScreen(null)}
          onOpenDetail={handleOpenDetail}
          onOpenDirections={handleOpenDirections}
          onAddToItinerary={handleAddToItinerary}
        />
      );
    }
    if (subScreen === 'UserReviews') {
      return (
        <UserReviewsScreen
          user={currentUser}
          allPois={pois}
          onBack={() => setSubScreen(null)}
          onOpenDetail={handleOpenDetail}
        />
      );
    }

    switch (activeTab) {
      case 'Home':
        return (
          <HomeScreen
            user={currentUser}
            pois={displayPois}
            tripPlans={tripPlans}
            bookmarkedPois={bookmarkedPois}
            onOpenDetail={handleOpenDetail}
            onOpenDirections={handleOpenDirections}
            onOpenBookmarks={handleOpenBookmarks}
            onOpenVisitHistory={() => setSubScreen('VisitHistory')}
            onOpenAccount={() => {
              setSubScreen(null);
              setActiveTab('Account');
            }}
            onToggleSave={handleToggleSavePoi}
            onAddToItinerary={handleAddToItinerary}
            onUseTrip={handleUseTrip}
            onEditTrip={handleEditTrip}
            onCreateTrip={handleCreateTrip}
            recommendations={recommendations}
            weatherStatus={recommendationContext.weatherStatus}
            onRefreshWeather={recommendationContext.refreshWeather}
            onOpenRecommendations={handleOpenRecommendations}
            onOpenPreferences={handleOpenPreferences}
          />
        );
      case 'Explore':
        return (
          <ExploreScreen
            windowShrink={windowShrink}
            pois={displayPois}
            bookmarkedPois={bookmarkedPois}
            onOpenDetail={handleOpenDetail}
            onOpenDirections={handleOpenDirections}
            onOpenBookmarks={handleOpenBookmarks}
            onToggleSave={handleToggleSavePoi}
            onAddToItinerary={handleAddToItinerary}
            onSimulateGeofence={() => {
              const target =
                pois.find((p) => p.name.toLowerCase().includes('citywalk')) ||
                pois[0];
              setGeofencePoi(target);
            }}
          />
        );
      case 'Trip':
        return (
          <TripScreen
            plans={tripPlans}
            pois={displayPois}
            onUseTrip={handleUseTrip}
            onEditTrip={handleEditTrip}
            onCreateTrip={handleCreateTrip}
            onDeleteTrip={handleDeleteTripPlan}
          />
        );
      case 'Account':
        return (
          <AccountScreen
            user={currentUser}
            visitedPois={visitedPois}
            onLogout={handleLogout}
            onOpenPreferences={handleOpenPreferences}
            onOpenVisitHistory={() => setSubScreen('VisitHistory')}
            onOpenUserReviews={() => setSubScreen('UserReviews')}
            onUpdateUser={(updatedFields) =>
              setCurrentUser((prev) => (prev ? { ...prev, ...updatedFields } : prev))
            }
          />
        );
      default:
        return (
          <HomeScreen
            user={currentUser}
            pois={displayPois}
            tripPlans={tripPlans}
            bookmarkedPois={bookmarkedPois}
            onOpenDetail={handleOpenDetail}
            onOpenDirections={handleOpenDirections}
            onOpenBookmarks={handleOpenBookmarks}
            onToggleSave={handleToggleSavePoi}
            onAddToItinerary={handleAddToItinerary}
            onUseTrip={handleUseTrip}
            onEditTrip={handleEditTrip}
            onCreateTrip={handleCreateTrip}
            recommendations={recommendations}
            weatherStatus={recommendationContext.weatherStatus}
            onRefreshWeather={recommendationContext.refreshWeather}
            onOpenRecommendations={handleOpenRecommendations}
            onOpenPreferences={handleOpenPreferences}
          />
        );
    }
  };

  const visiblePoi = event
    ? { ...event.poi, distanceMeters: event.distanceMeters }
    : geofencePoi;
  const closePoi = () => {
    if (event) dismiss();
    else setGeofencePoi(null);
  };

  const showBottomNav =
    subScreen !== 'PoiDetail' && subScreen !== 'TripSetting' && subScreen !== 'Preferences';
  const isLightStatusBar =
    subScreen === null && (activeTab === 'Home' || activeTab === 'Account');

  if (showSplash) {
    return <AnimatedSplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <View onLayout={handleContainerLayout} style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle={isLightStatusBar ? 'light-content' : 'dark-content'}
      />

      {/* Konten halaman otomatis mengisi ruang tepat di atas BottomNavBar */}
      <View style={styles.screenWrapper}>
        {renderContent()}
      </View>

      {/* Navbar berada dalam aliran flex normal (tidak menimpa konten layar) */}
      {showBottomNav && (
        <BottomNavBar activeTab={activeTab} onSelectTab={handleSelectTab} />
      )}

      {/* Pop-up Pilih Trip / Membuat Trip Baru saat Add to Itinerary ditekan */}
      <AddToTripModal
        visible={Boolean(poiToAddTrip)}
        poi={poiToAddTrip}
        tripPlans={tripPlans}
        allPois={pois}
        userCoord={userLiveCoord}
        onClose={() => setPoiToAddTrip(null)}
        onSelectExistingTrip={handleConfirmAddStopToExistingTrip}
        onCreateNewTrip={handleConfirmCreateNewTripWithPoi}
      />

      {/* Geofence Notification Pop-up */}
      <PoiTriggerModal
        visible={Boolean(visiblePoi)}
        poi={visiblePoi}
        isSaved={isPoiBookmarked(visiblePoi)}
        onClose={closePoi}
        onSave={handleToggleSavePoi}
        onAddToItinerary={handleAddToItinerary}
        onCheckNow={(poi) => {
          closePoi();
          handleOpenDetail(poi);
        }}
        onDirections={(poi) => {
          closePoi();
          handleOpenDirections(poi);
        }}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.softLilacBg,
  },
  screenWrapper: {
    flex: 1,
  },
});