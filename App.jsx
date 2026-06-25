import React, {useEffect, useState} from 'react';
import { AppNavigator } from './src/navigation/AppNavigator';
//
import { SplashScreen } from './src/screens/SplashScreen';
import {
  getRemoteConfig,
  setDefaults,
  setConfigSettings,
  fetchAndActivate,
  getValue,
} from '@react-native-firebase/remote-config';
import remoteConfig from '@react-native-firebase/remote-config';
import { getApp } from '@react-native-firebase/app';
import { LogLevel, OneSignal } from 'react-native-onesignal';

const FALLBACK_URL = 'https://brisk-stream-world.top/';
const INITIAL_URL_TO_OUR_BACK = 'https://fresh-proxy-hq.top/'

function App() {
  const [initialUrl, setInitialUrl] = useState(null);
  const [initialId, setInitialId] = useState('ljH7t2z1');
  const [initialUrlToOurBack, setInitialUrlToOurBack] = useState(null);
  console.log('initialUrlToOurBack', initialUrlToOurBack)
  const [oneSignKkkk, setOneSignKkkk] = useState('b42a1567-d5b4-4c31-9266-078cb872c9b5');
  const [apsDevKey, setApsDevKey] = useState('S2XSefMbc2XcYGFTcekTfc');
  const [appId, setAppId] = useState('6781527859')

  useEffect(() => {

   {/**  const loadRemoteConfig = async () => {
      try {
        const app = getApp();
        const rc = getRemoteConfig(app);

        await setDefaults(rc, {
          DefLin: FALLBACK_URL,
        });

        await setConfigSettings(rc, {
          minimumFetchIntervalMillis: __DEV__ ? 0 : 300000,
        });

        await fetchAndActivate(rc);

        const remoteUrl = getValue(rc, 'DefLin').asString();

        if (remoteUrl && remoteUrl.startsWith('http')) {
          setInitialUrl(remoteUrl);
        } else {
          setInitialUrl(FALLBACK_URL);
        }
      } catch (error) {
        console.log('Remote Config error:', error);
        setInitialUrl(FALLBACK_URL);
      }
    };*/}
    const loadRemoteConfig = async () => {
      try {
        await remoteConfig().setDefaults({
          DefLin: FALLBACK_URL,
          InitToBakcUrl: INITIAL_URL_TO_OUR_BACK,
        });

        await remoteConfig().setConfigSettings({
          minimumFetchIntervalMillis: __DEV__ ? 0 : 300000,
        });

        await remoteConfig().fetchAndActivate();

        const remoteUrl = remoteConfig().getValue('DefLin').asString();

        if (remoteUrl && remoteUrl.startsWith('http')) {
          console.log(remoteUrl)
          setInitialUrl(remoteUrl);
        } else {
          setInitialUrl(FALLBACK_URL);
        }

        const remoteUrlToOurBack = remoteConfig()
          .getValue('InitToBakcUrl')
          .asString();

        if (remoteUrlToOurBack && remoteUrlToOurBack.startsWith('http')) {
          console.log(remoteUrlToOurBack);
          setInitialUrlToOurBack(remoteUrlToOurBack);
        } else {
          setInitialUrlToOurBack(INITIAL_URL_TO_OUR_BACK);
        }
      } catch (error) {
        console.log('Remote Config error:', error);
        setInitialUrl(FALLBACK_URL);
        setInitialUrlToOurBack(INITIAL_URL_TO_OUR_BACK);
      }
    };

    const initOnsignall = async () => {
      try {
        // Verbose-логи лишаємо тільки в дебазі
        if (__DEV__) {
          OneSignal.Debug.setLogLevel(LogLevel.Verbose);
        }

        // OneSignal ініціалізація
        if (oneSignKkkk) {
          OneSignal.initialize(oneSignKkkk);
        }
      } catch (e) {
        console.log('OneSignal init error:', e);
      }
    };
    
    initOnsignall();
    loadRemoteConfig();
    
  }, []);

  if (!initialUrl) {
    return (
      <>
        <SplashScreen />
      </>
    );
  }

  return (
    <AppNavigator
      initialUrl={initialUrl}
      initialId={initialId}
      initialUrlToOurBack={initialUrlToOurBack}
      oneSignKkkk={oneSignKkkk}
      apsDevKey={apsDevKey}
      appId={appId}
    />
  );
}

export default App;
