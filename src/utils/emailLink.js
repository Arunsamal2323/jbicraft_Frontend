/**
 * Reads the uid + token from an emailed link (verify email / reset password).
 * Accepts ?token=<uid>.<token> (current), ?uid=..&token=.. (older links) and an HTML-escaped "amp;token".
 */
export function readEmailLink(params) {
  let uid = params.get('uid')
  let token = params.get('token') || params.get('amp;token')
  if (!uid && token && token.includes('.')) {
    const dot = token.indexOf('.')
    uid = token.slice(0, dot)
    token = token.slice(dot + 1)
  }
  return { uid, token }
}