import React from 'react';
import AppLayout from './_layout';
import RootNavigator from '../navigation/RootNavigator';

// Main app entry inside src/app/ connecting global providers to RootNavigator.
export default function AppEntry() {
  return (
    <AppLayout>
      <RootNavigator />
    </AppLayout>
  );
}
