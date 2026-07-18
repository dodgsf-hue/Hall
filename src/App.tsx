/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider } from './context/AppContext';
import { SandboxProvider } from './context/SandboxContext';
import Layout from './components/Layout';
import SandboxTransition from './components/SandboxTransition';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SandboxProvider>
        <AppProvider>
          <Layout />
          <SandboxTransition />
        </AppProvider>
      </SandboxProvider>
    </QueryClientProvider>
  );
}
