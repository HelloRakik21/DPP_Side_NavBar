import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/*
 * "Back" on full-page screens (product / template editor, passport view) returns to the panel page the
 * person came from (a list or the dashboard), never to the previous step and never further back.
 * AppShell records the last panel page it showed.
 */
let lastPanelPage: string | null = null

export function useRememberPanelPage() {
  const { pathname, search } = useLocation()
  useEffect(() => { lastPanelPage = pathname + search }, [pathname, search])
}

export function useBack(fallback: string) {
  const navigate = useNavigate()
  return () => navigate(lastPanelPage ?? fallback)
}
