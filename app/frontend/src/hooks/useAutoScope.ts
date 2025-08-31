import { useState, useEffect } from 'react'

interface ScopeState {
  current: 'absolute' | 'per_head'
  autoToggle: boolean
  toggleInterval: number // ms
}

export function useAutoScope(initialScope: 'absolute' | 'per_head' = 'absolute', autoToggleEvery = 60000) {
  const [state, setState] = useState<ScopeState>({
    current: initialScope,
    autoToggle: true,
    toggleInterval: autoToggleEvery
  })

  useEffect(() => {
    if (!state.autoToggle) return

    const timer = setTimeout(() => {
      setState(prev => ({
        ...prev,
        current: prev.current === 'absolute' ? 'per_head' : 'absolute'
      }))
    }, state.toggleInterval)

    return () => clearTimeout(timer)
  }, [state.current, state.autoToggle, state.toggleInterval])

  const setScope = (scope: 'absolute' | 'per_head') => {
    setState(prev => ({ ...prev, current: scope }))
  }

  const enableAutoToggle = () => {
    setState(prev => ({ ...prev, autoToggle: true }))
  }

  const disableAutoToggle = () => {
    setState(prev => ({ ...prev, autoToggle: false }))
  }

  return {
    scope: state.current,
    autoToggle: state.autoToggle,
    setScope,
    enableAutoToggle,
    disableAutoToggle
  }
}
