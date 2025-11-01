/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar, useColorScheme, AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@contexts/ThemeContext';
import { AppRoutings } from '@screens';
import { ToastManager } from '@components';
import '@config/_axios/AxiosConfig'; // Initialize axios interceptors
import {
  initializeCartStore,
  clearCartStoreOnExit,
} from '@store/CartStore.new';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    // Initialize cart store when app starts
    initializeCartStore();

    // Handle app state changes
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        // Clear cart store when app goes to background
        clearCartStoreOnExit();
      } else if (nextAppState === 'active') {
        // Reinitialize cart store when app becomes active
        initializeCartStore();
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => {
      subscription?.remove();
      // Clear cart store when app unmounts
      clearCartStoreOnExit();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider initialTheme={isDarkMode ? 'dark' : 'light'}>
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          backgroundColor="transparent"
          translucent
        />
        <AppRoutings isDark={isDarkMode} />
        <ToastManager />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
