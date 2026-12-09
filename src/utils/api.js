// Comunicación con el backend Laravel (CanchaYa)
const BASE_URL = import.meta.env.QCLI_API_URL || 'http://localhost:8000/api'

export function getToken() {
  return localStorage.getItem('token')
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (body) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté activo (php artisan serve).')
  }

  const data = await res.json().catch(() => ({}))

  if (res.status === 401 && token && !path.startsWith('/login')) {
    // La sesión venció o el token ya no es válido: se vuelve al inicio de sesión
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.replace('/login')
  }

  if (!res.ok) {
    const firstError = data.errors ? Object.values(data.errors)[0][0] : null
    const error = new Error(firstError || data.message || 'No se pudo completar la solicitud.')
    error.status = res.status
    throw error
  }
  return data
}
