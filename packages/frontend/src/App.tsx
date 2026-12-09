import type React from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import { useInsights } from '@/hooks/useInsights';
import { StravaAuthProvider } from '@/hooks/StravaAuthProvider';
// Eager routes: a lazy route chunk shows a loader on every cold load (issue #76).
import Hub from '@/screens/Hub/Hub';
import Attestations from '@/screens/Attestations/Attestations';
import StravaCallback from '@/screens/StravaCallback/StravaCallback';
import About from '@/screens/About/About';
import Heatmap from '@/screens/Heatmap/Heatmap';
import Privacy from '@/screens/Privacy/Privacy';
import NotFound from '@/screens/NotFound/NotFound';

function App(): React.JSX.Element {
  useInsights();

  return (
    <StravaAuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Hub />} />
          <Route path="/attestations" element={<Attestations />} />
          <Route path="/oauth" element={<StravaCallback />} />
          <Route path="/heatmap" element={<Heatmap />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </StravaAuthProvider>
  );
}

export default App;
