import * as React from 'react';
import { Platform, StatusBar, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { func } from './src/constants';

// root stack navigation
import RootStack from './src/navigation/RootStack';

// app context state
import AppState from './src/context/AppState';

// Smart Playlists prototype state + toast
import { SmartProvider } from './src/smart/store';
import { Toast } from './src/smart/ui';

function App() {
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function prepare() {
      try {
        // keeps the splash screen visible while assets are cached
        await SplashScreen.preventAutoHideAsync();

        // pre-load/cache assets: images, fonts, and videos
        await func.loadAssetsAsync();
      } catch (e) {
        // console.warn(e);
      } finally {
        // loading is complete
        setIsLoading(false);
      }
    }

    prepare();
  }, []);

  React.useEffect(() => {
    // when loading is complete
    if (isLoading === false) {
      // hide splash function
      const hideSplash = async () => SplashScreen.hideAsync();

      // hide splash screen to show app
      hideSplash();
    }
  }, [isLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <AppState>
      <SmartProvider>
        <StatusBar barStyle="light-content" />

        {/* on web, show the app in a phone-sized column */}
        <View style={Platform.OS === 'web' ? webFrame : { flex: 1 }}>
          <RootStack />
          <Toast />
        </View>
      </SmartProvider>
    </AppState>
  );
}

const webFrame = {
  flex: 1,
  width: '100%',
  maxWidth: 430,
  marginHorizontal: 'auto',
  overflow: 'hidden',
  borderLeftWidth: 1,
  borderRightWidth: 1,
  borderColor: '#222222'
};

export default App;
