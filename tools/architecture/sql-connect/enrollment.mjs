// Only the authentication adapter can select a user. No UID goes into variables.
export function enrollmentApi({endpoint, getUser, track, edition,verifyWindow}) {
  async function request(user, name, variables = {}) {
    if (!user || user !== getUser()) throw Error('session')
    if(verifyWindow)await verifyWindow()
    if (user!==getUser()) throw Error('session')
    const token = await user.getIdToken()
    // Refreshing a token can outlive the local pilot window.
    if(verifyWindow)await verifyWindow()
    if (user !== getUser()) throw Error('session')
    const method = name === 'MyEnrollment' ? 'executeQuery' : 'executeMutation'
    const url = new URL(endpoint)
    url.pathname += ':' + method
    const response = await fetch(url, {
      method:'POST', credentials:'omit', redirect:'error', cache:'no-store',
      signal:AbortSignal.timeout(12000),
      headers:{'Content-Type':'application/json','X-Firebase-Auth-Token':token},
      body:JSON.stringify({operationName:name,variables})
    })
    const result = await response.json()
    if (user !== getUser()) throw Error('session')
    if (!response.ok || result.errors?.length || !result.data) {
      const error = result.errors?.[0] || result.error || result
      if ([401,403].includes(response.status) || error.message?.includes('PILOT_ONLY')) throw Error('restricted')
      if (name === 'Enroll' && error.extensions?.code === 'ALREADY_EXISTS') return
      throw Error('unavailable')
    }
    return result.data
  }
  async function read(user) {
    const {enrollment:row} = await request(user,'MyEnrollment')
    if (row===null) return null
    if (row?.trackId!==track || row?.edition!==edition || !Number.isFinite(Date.parse(row.enrolledAt))) {
      throw Error('invalid-response')
    }
    return row
  }
  async function change(user, action, previous) {
    if (action==='enroll') await request(user,'Enroll')
    else if (action==='withdraw' && previous?.enrolledAt) {
      await request(user,'Withdraw',{enrolledAt:previous.enrolledAt})
    } else throw Error('invalid-action')
    // Read again even on a duplicate or an old cancellation. Do not infer success.
    return read(user)
  }
  return {read,change}
}
