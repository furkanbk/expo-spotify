import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// screens
import LibraryScreen from '../screens/Library';
import { PlaylistDetail, SmartPlaylist } from '../screens/smart/PlaylistScreens';

const Stack = createNativeStackNavigator();

function StackLibrary() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Library"
        component={LibraryScreen}
        options={{
          headerShown: false
        }}
      />
      <Stack.Screen name="PlaylistDetail" component={PlaylistDetail} options={{ headerShown: false }} />
      <Stack.Screen name="SmartPlaylist" component={SmartPlaylist} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

export default StackLibrary;
