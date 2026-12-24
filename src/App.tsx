import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Landing from '@/pages/Landing';
import AppLayout from '@/components/layout/AppLayout';
import Overview from '@/pages/Overview';
import WebsiteScanner from '@/pages/WebsiteScanner';
import ExposureScanner from '@/pages/ExposureScanner';
import Relationships from '@/pages/Relationships';
import History from '@/pages/History';
import ReportDetail from '@/pages/ReportDetail';
import Settings from '@/pages/Settings';
import About from '@/pages/About';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Overview />} />
          <Route path="website" element={<WebsiteScanner />} />
          <Route path="exposure" element={<ExposureScanner />} />
          <Route path="relationships" element={<Relationships />} />
          <Route path="history" element={<History />} />
          <Route path="history/:id" element={<ReportDetail />} />
          <Route path="settings" element={<Settings />} />
          <Route path="about" element={<About />} />
        </Route>
        <Route path="*" element={<Landing />} />
      </Routes>
    </BrowserRouter>
  );
}
