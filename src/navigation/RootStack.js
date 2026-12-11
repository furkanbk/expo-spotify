import * as React from 'react';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// navigation
import TabNavigation from './TabNavigation';

// screens
import ModalMusicPlayer from '../screens/ModalMusicPlayer';
import ModalMoreOptions from '../screens/ModalMoreOptions';
import { ConfirmDialog, CreateSheet, ManageSheet, PlaylistMenu } from '../screens/smart/Sheets';
import { SmartBuilding, SmartIntro, SmartName, SmartPick } from '../screens/smart/CreateFlow';
import { AddToPlaylist } from '../screens/smart/PlaylistScreens';

const sheet = { headerShown: false, presentation: 'transparentModal', animation: 'fade' };
const step = { headerShown: false, presentation: 'card', animation: 'slide_from_right' };

const Stack = createNativeStackNavigator();

function RootStack() {
  return (
    <NavigationContainer theme={DarkTheme}>
      <Stack.Navigator
        screenOptions={{
          presentation: 'fullScreenModal'
        }}
      >
        <Stack.Screen
          name="TabNavigation"
          component={TabNavigation}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="ModalMusicPlayer"
          component={ModalMusicPlayer}
          options={{
            headerShown: false
          }}
        />
        <Stack.Screen
          name="ModalMoreOptions"
          component={ModalMoreOptions}
          options={{
            animation: 'slide_from_bottom',
            headerShown: false,
            presentation: 'transparentModal'
          }}
        />

        {/* Smart Playlists */}
        <Stack.Screen name="CreateSheet" component={CreateSheet} options={sheet} />
        <Stack.Screen name="PlaylistMenu" component={PlaylistMenu} options={sheet} />
        <Stack.Screen name="ManageSheet" component={ManageSheet} options={sheet} />
        <Stack.Screen name="ConfirmDialog" component={ConfirmDialog} options={sheet} />
        <Stack.Screen name="SmartIntro" component={SmartIntro} options={step} />
        <Stack.Screen name="SmartPick" component={SmartPick} options={step} />
        <Stack.Screen name="SmartName" component={SmartName} options={step} />
        <Stack.Screen name="SmartBuilding" component={SmartBuilding} options={{ ...step, animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="AddToPlaylist" component={AddToPlaylist} options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default RootStack;
