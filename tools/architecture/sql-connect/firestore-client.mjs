function encodeValue(value) {
  if (value===null) return {nullValue:null}
  if (typeof value==='string') return {stringValue:value}
  if (Number.isSafeInteger(value)) return {integerValue:String(value)}
  if (value?.constructor!==Object) throw Error('format')
  return {mapValue:{fields:Object.fromEntries(Object.entries(value).map(([k,v])=>[k,encodeValue(v)]))}}
}

function decodeValue(field) {
  if ('nullValue' in field) return null
  if ('integerValue' in field) return Number(field.integerValue)
  if ('stringValue' in field) return field.stringValue
  if ('timestampValue' in field) return field.timestampValue
  // The REST representation of an empty map omits its fields property.
  if (field.mapValue?.constructor===Object&&!Object.keys(field.mapValue).length)return {}
  if (!field.mapValue?.fields) throw Error('format')
  return Object.fromEntries(Object.entries(field.mapValue.fields).map(([k,v])=>[k,decodeValue(v)]))
}

// Only the current identity can supply a token or the document path. No live listener.
export function firestoreClient({project,getUser,origin,restoreOnly=false,verifyWindow}) {
  const local=project==='demo-opendataacademy' && ['http://127.0.0.1:19376','http://127.0.0.1:19379'].includes(origin)
  if (!local && !(project==='opendataacademy' && origin==='https://firestore.googleapis.com')) throw Error('target')
  const path='projects/'+project+'/databases/(default)/documents'
  async function send(user,operation,body,timeout=12000) {
    if (!user || user!==getUser()) throw Error('session')
    if (restoreOnly && operation!=='batchGet') throw Error('restricted')
    if(verifyWindow)await verifyWindow()
    if (user!==getUser()) throw Error('session')
    const token=await user.getIdToken(restoreOnly)
    // Refreshing a token can outlive the local pilot window.
    if(verifyWindow)await verifyWindow()
    if (user!==getUser()) throw Error('session')
    const result=await fetch(origin+'/v1/'+path+':'+operation,{
      method:'POST',credentials:'omit',redirect:'error',cache:'no-store',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
      signal:AbortSignal.timeout(timeout),body:JSON.stringify(body)
    })
    const data=await result.json()
    if (user!==getUser()) throw Error('session')
    if (!result.ok) {
      if ([401,403].includes(result.status)) throw Error('restricted')
      if (['FAILED_PRECONDITION','ABORTED','ALREADY_EXISTS','NOT_FOUND'].includes(data.error?.status)) throw Error('conflict')
      if (result.status===429) throw Error('budget')
      throw Error('unavailable')
    }
    return data
  }
  return {send,path}
}

export {encodeValue,decodeValue}
