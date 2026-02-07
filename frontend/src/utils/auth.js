export function saveToken(token){
  localStorage.setItem('token', token)
}

export function getToken(){
  return localStorage.getItem('token')
}

export function clearAuth(){
  localStorage.removeItem('token')
  localStorage.removeItem('role')
}

export function saveRole(role){
  localStorage.setItem('role', role)
}

export function getRole(){
  return localStorage.getItem('role') || 'user'
}

// Try to decode a JWT to get the payload safely (not verification) - optional helper
export function parseJwt(token){
  try{
    const b = token.split('.')[1]
    return JSON.parse(atob(b))
  }catch(e){return null}
}
