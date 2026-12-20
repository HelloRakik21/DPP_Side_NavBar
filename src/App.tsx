import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { Toaster } from './components/ui'
import { useApp } from './features/app/store'
import { ProductEditor, TemplateEditor } from './features/editor/Editor'
import { DashboardPage } from './pages/Dashboard'
import { PassportView } from './pages/PassportView'
import { PassportsPage } from './pages/Passports'
import { PlaceholderPage } from './pages/Placeholder'
import { ProductsPage } from './pages/Products'
import { TemplatesPage } from './pages/Templates'

/*
 * Two admin panels:
 *  REO (Relational Economic Operator): builds products and passports from templates.
 *  CAM: creates and versions the templates.
 */
function Home() {
  const panel = useApp((s) => s.panel)
  return <Navigate to={panel === 'cam' ? '/cam/templates' : '/reo/dashboard'} replace />
}

const reoPages: [string, string][] = [['mass-dpp', 'Mass DPP'], ['users', 'User Management'], ['actors', 'Actor Management'], ['roles', 'Role Management'], ['vc-wallet', 'VC wallet'], ['audit', 'Audit management'], ['system', 'System']]
const camPages: [string, string][] = [['dashboard', 'Dashboard'], ['companies', 'Company management'], ['id-schema', 'ID Schema'], ['audit', 'Audit management'], ['settings', 'System settings']]

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reo" element={<AppShell panel="reo" />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="passports" element={<PassportsPage />} />
          {reoPages.map(([p, t]) => <Route key={p} path={p} element={<PlaceholderPage title={t} />} />)}
        </Route>
        <Route path="/reo/products/:id" element={<ProductEditor />} />
        <Route path="/reo/products/:id/passport" element={<PassportView />} />
        <Route path="/cam" element={<AppShell panel="cam" />}>
          <Route index element={<Navigate to="templates" replace />} />
          <Route path="templates" element={<TemplatesPage />} />
          {camPages.map(([p, t]) => <Route key={p} path={p} element={<PlaceholderPage title={t} />} />)}
        </Route>
        <Route path="/cam/templates/:id" element={<TemplateEditor />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Toaster />
    </HashRouter>
  )
}
