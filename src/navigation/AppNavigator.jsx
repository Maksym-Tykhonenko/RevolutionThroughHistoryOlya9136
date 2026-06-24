import React, {useCallback, useEffect, useMemo, useState, useRef} from 'react';
import {StyleSheet, View} from 'react-native';
import {BottomNav} from '../components/BottomNav';
import {fieldEssaysById} from '../data/fieldEssays';
import {atlasStopsById} from '../data/atlasStops';
import {
  getFavorites,
  getJourney,
  getOnboardingComplete,
  hasReadArticle,
  hasFavorite,
  hasVisited,
  recordQuizScoreState,
  saveFavorites,
  saveJourney,
  setOnboardingComplete,
  toggleReadArticleState,
  toggleFavoriteState,
  toggleVisitedState,
  updateLocationNoteState,
} from '../storage/appStorage';
import {colors} from '../theme';
//import type {
//  FieldEssay,
//  DetailRoute,
//  FavoriteKind,
//  FavoriteState,
//  JourneyState,
//  AtlasStop,
//  TabKey,
//} from '../types';
import ProductScreen from '../screens/ProductScreen';
import {ArticleDetailScreen} from '../screens/ArticleDetailScreen';
import {ArticlesScreen} from '../screens/ArticlesScreen';
import {FactsScreen} from '../screens/FactsScreen';
import {FavoritesScreen} from '../screens/FavoritesScreen';
import {LocationDetailScreen} from '../screens/LocationDetailScreen';
import {LocationsScreen} from '../screens/LocationsScreen';
import {MapScreen} from '../screens/MapScreen';
import {OnboardingScreen} from '../screens/OnboardingScreen';
import {QuizScreen} from '../screens/QuizScreen';
import { SplashScreen } from '../screens/SplashScreen';
// nav
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
const Stack = createNativeStackNavigator();

//type Phase = 'splash' | 'onboarding' | 'main';

//const defaultFavorites: FavoriteState = {
//  articles: [],
//  locations: [],
//};

//const defaultJourney: JourneyState = {
//  visitedLocations: [],
//  readArticles: [],
//  locationNotes: {},
//  quizAttempts: 0,
//  quizBestScore: 0,
//  quizLastScore: 0,
//};

export function AppNavigator() {
  //console.log('initialUrl from App.tsx:', initialUrl);
  const [route, setRoute] = useState(false);
  console.log('route===>', route);
  const [isLoading, setIsLoading] = useState(false);

  ///////// Route
  const Route = ({isFatch}) => {
    //if (!completeLink) {
    //  // Показуємо тільки лоудери, поки acceptTransparency і completeLink не true
    //  //return null;
    //  return <SplashScreen />;
    //}

    if (isFatch) {
      return (
        <Stack.Navigator>
          <Stack.Screen
            initialParams={{
              //responseToPushPermition,
              //product: finalLink,
              //timeStampUserId: timeStampUserId,
              //customUserAgent: customUserAgent,
              //initialUrl: INITIAL_URL,
              //initialId: URL_IDENTIFAIRE,
              //initialUrlToOurBack: FATCH_TO_OUR_BACK,
              //uid,
            }}
            name="ProductScreen"
            component={ProductScreen}
            options={{headerShown: false}}
          />
        </Stack.Navigator>
      );
    }
    return (
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="AppNavigatorFlow" component={AppNavigatorFlow} />
      </Stack.Navigator>
    );
  };

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(true);
    }, 4000);
  }, []);

  return (
    <NavigationContainer>
      {!isLoading ? <SplashScreen /> : <Route isFatch={route} />}
    </NavigationContainer>
  );
};

const AppNavigatorFlow = () => {
  const [phase, setPhase] = useState('onboarding');
  const [bootReady, setBootReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [favorites, setFavorites] = useState();
  const [journey, setJourney] = useState();
  const [activeTab, setActiveTab] = useState('atlas');
  const [detail, setDetail] = useState(null);
  const [mapFocusId, setMapFocusId] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function boot() {
      const [storedOnboarding, storedFavorites, storedJourney] =
        await Promise.all([
          getOnboardingComplete(),
          getFavorites(),
          getJourney(),
        ]);

      if (!mounted) {
        return;
      }

      setOnboardingDone(storedOnboarding);
      setFavorites(storedFavorites);
      setJourney(storedJourney);
      setBootReady(true);
    }

    boot();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!splashDone || !bootReady) {
      return;
    }

    setPhase(onboardingDone ? 'main' : 'onboarding');
  }, [bootReady, onboardingDone, splashDone]);

  const toggleFavorite = useCallback((kind, id) => {
    setFavorites(current => {
      const next = toggleFavoriteState(current, kind, id);
      saveFavorites(next);
      return next;
    });
  }, []);

  const updateJourney = useCallback(
    (producer) => {
      setJourney(current => {
        const next = producer(current);
        saveJourney(next);
        return next;
      });
    },
    [],
  );

  const toggleVisited = useCallback(
    (id) => {
      updateJourney(current => toggleVisitedState(current, id));
    },
    [updateJourney],
  );

  const toggleReadArticle = useCallback(
    (id) => {
      updateJourney(current => toggleReadArticleState(current, id));
    },
    [updateJourney],
  );

  const saveLocationNote = useCallback(
    (locationId, note) => {
      updateJourney(current =>
        updateLocationNoteState(current, locationId, note),
      );
    },
    [updateJourney],
  );

  const recordQuizScore = useCallback(
    (score) => {
      updateJourney(current => recordQuizScoreState(current, score));
    },
    [updateJourney],
  );

  const finishOnboarding = useCallback(async () => {
    await setOnboardingComplete();
    setOnboardingDone(true);
    setPhase('main');
  }, []);

  const openTab = useCallback((tab) => {
    setActiveTab(tab);
    setDetail(null);
    setMapFocusId(null);
  }, []);

  const openArticle = useCallback((article) => {
    setActiveTab('library');
    setDetail({type: 'article', id: article.id});
  }, []);

  const openLocation = useCallback((location) => {
    setActiveTab('atlas');
    setDetail({type: 'location', id: location.id});
  }, []);

  const openLocationOnMap = useCallback((location) => {
    setMapFocusId(location.id);
    setActiveTab('mapRoom');
    setDetail(null);
  }, []);

  const detailScreen = useMemo(() => {
    if (!detail) {
      return null;
    }

    if (detail.type === 'article') {
      const article = fieldEssaysById[detail.id];

      if (!article) {
        return null;
      }

      return (
        <ArticleDetailScreen
          article={article}
          favorite={hasFavorite(favorites, 'article', article.id)}
          read={hasReadArticle(journey, article.id)}
          onBack={() => setDetail(null)}
          onOpenLocation={openLocation}
          onToggleRead={() => toggleReadArticle(article.id)}
          onToggleFavorite={() => toggleFavorite('article', article.id)}
        />
      );
    }

    const location = atlasStopsById[detail.id];

    if (!location) {
      return null;
    }

    return (
      <LocationDetailScreen
        location={location}
        favorite={hasFavorite(favorites, 'location', location.id)}
        note={journey.locationNotes[location.id] ?? ''}
        visited={hasVisited(journey, location.id)}
        onBack={() => setDetail(null)}
        onOpenArticle={openArticle}
        onOpenMap={() => openLocationOnMap(location)}
        onSaveNote={note => saveLocationNote(location.id, note)}
        onToggleFavorite={() => toggleFavorite('location', location.id)}
        onToggleVisited={() => toggleVisited(location.id)}
      />
    );
  }, [
    detail,
    favorites,
    journey,
    openArticle,
    openLocation,
    openLocationOnMap,
    saveLocationNote,
    toggleFavorite,
    toggleReadArticle,
    toggleVisited,
  ]);

  if (phase === 'splash') {
    return <SplashScreen  />;
  }

  if (phase === 'onboarding') {
    return <OnboardingScreen onComplete={finishOnboarding} />;
  }

  return (
    <View style={styles.root}>
      {detailScreen || (
        <>
          {activeTab === 'atlas' ? (
            <LocationsScreen
              favorites={favorites}
              journey={journey}
              onOpenLocation={openLocation}
              onOpenMap={() => openTab('mapRoom')}
              onToggleFavorite={id => toggleFavorite('location', id)}
              onToggleVisited={toggleVisited}
            />
          ) : null}
          {activeTab === 'library' ? (
            <ArticlesScreen
              favorites={favorites}
              journey={journey}
              onOpenArticle={openArticle}
              onToggleFavorite={id => toggleFavorite('article', id)}
              onToggleRead={toggleReadArticle}
            />
          ) : null}
          {activeTab === 'mapRoom' ? (
            <MapScreen
              favorites={favorites}
              focusedLocationId={mapFocusId}
              journey={journey}
              onOpenLocation={openLocation}
              onToggleFavorite={id => toggleFavorite('location', id)}
              onToggleVisited={toggleVisited}
            />
          ) : null}
          {activeTab === 'quizLab' ? (
            <QuizScreen journey={journey} onComplete={recordQuizScore} />
          ) : null}
          {activeTab === 'briefing' ? <FactsScreen journey={journey} /> : null}
          {activeTab === 'vault' ? (
            <FavoritesScreen
              favorites={favorites}
              journey={journey}
              onOpenArticle={openArticle}
              onOpenLocation={openLocation}
              onToggleArticle={id => toggleFavorite('article', id)}
              onToggleLocation={id => toggleFavorite('location', id)}
              onToggleRead={toggleReadArticle}
              onToggleVisited={toggleVisited}
              onTabPress={openTab}
            />
          ) : null}
        </>
      )}
      <BottomNav activeTab={activeTab} onTabPress={openTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
