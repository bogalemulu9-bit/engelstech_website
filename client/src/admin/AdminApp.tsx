import { Route, Routes } from 'react-router-dom';
import { AuthProvider, RequireAuth } from './auth';
import { AdminLayout, LoginPage } from './AdminLayout';
import { ContentManager } from './ContentManager';
import { AccountScreen, AuditScreen, Dashboard, IntegrationsScreen, LeadsScreen, SocialLinksScreen, UsersScreen } from './Screens';

/** Command Center routes (everything under /admin). */
export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="leads" element={<LeadsScreen />} />
          <Route path="content/:kind" element={<ContentManager />} />
          <Route path="settings" element={<SocialLinksScreen />} />
          <Route path="users" element={<UsersScreen />} />
          <Route path="integrations" element={<IntegrationsScreen />} />
          <Route path="audit" element={<AuditScreen />} />
          <Route path="account" element={<AccountScreen />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
