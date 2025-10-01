


import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, Button } from 'react-native';
import { GlobalContextProviders } from './components/_globalContextProviders';
import About from './pages/about';
import Admin from './pages/admin';
import Goals from './pages/goals';
import Login from './pages/login';
import Terms from './pages/terms';
import Home from './pages/_index';
import Survey from './pages/survey';
import Travel from './pages/travel';
import Careers from './pages/careers';
import Contact from './pages/contact';
import Pricing from './pages/pricing';
import Privacy from './pages/privacy';
import Profile from './pages/profile';
import Calendar from './pages/calendar';
import Register from './pages/register';
import Settings from './pages/settings';
import Shopping from './pages/shopping';
import Waitlist from './pages/waitlist';
import Dashboard from './pages/dashboard';
import Productivity from './pages/productivity';
// ...add more as needed


const Stack = createNativeStackNavigator();

function NotFoundScreen({ navigation }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>Not Found</Text>
      <Text>The page you are looking for does not exist.</Text>
      <Button title="Go Home" onPress={() => navigation.replace('Home')} />
    </View>
  );
}

export default function App() {
  return (
    <GlobalContextProviders>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          
          <Stack.Screen name="Dashboard" component={Dashboard} />
          
          
        </Stack.Navigator>
      </NavigationContainer>
    </GlobalContextProviders>
  );
}


