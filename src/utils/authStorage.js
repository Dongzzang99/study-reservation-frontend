export const getAccessToken = () => localStorage.getItem('accessToken')

export const getUserRole = () => localStorage.getItem('userRole')

export const isAdminUser = () => getUserRole() === 'ADMIN'

export const setAuthUser = ({ accessToken, role }) => {
  localStorage.setItem('accessToken', accessToken)

  if (role) {
    localStorage.setItem('userRole', role)
  }
}

export const clearAuthUser = () => {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('userRole')
}
