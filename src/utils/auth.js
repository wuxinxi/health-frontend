import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'
const H5TokenKey = 'H5-Token'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token)
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

export function getH5Token() {
  return Cookies.get(H5TokenKey)
}

export function setH5Token(token) {
  return Cookies.set(H5TokenKey, token)
}

export function removeH5Token() {
  return Cookies.remove(H5TokenKey)
}

export function createCookie(key, value) {
  return Cookies.set(key, value)
}

export function getCookie(key) {
  return Cookies.get(key)
}

export function removeCookie(key) {
  return Cookies.remove(key)
}