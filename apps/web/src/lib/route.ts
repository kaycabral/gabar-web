import type { Route } from 'next'

function isInternalPath(path: string): path is Route {
  return path.startsWith('/') && !path.startsWith('//')
}

/**
 * Narrows a runtime-built internal path (query strings, `?from=` values,
 * props fed from data) to a typed route. Static hrefs should stay literals
 * so typedRoutes can check them. Anything else (protocol-relative, external)
 * falls back instead of reaching Link.
 */
export function toRoute(path: string, fallback: Route = '/'): Route {
  return isInternalPath(path) ? path : fallback
}
