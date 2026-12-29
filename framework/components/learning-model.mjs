// Indices survive translation. Never mutate a lesson's inputs.
export function project(rows,filters,visible){
  const selected=rows.filter(row=>filters.every((i,k)=>i<0||row[k]===rows[i][k]))
  return selected.map(row=>row.filter((_,i)=>visible[i]))
}

export function combine(keys,charges,left,group){
  const rows=[]
  for(const key of keys){
    const values=charges.filter(([id])=>id===key).map(([,n])=>n)
    if(!values.length){
      if(left)rows.push([key,null])
    }else if(group)rows.push([key,values.reduce((a,n)=>a+n,0)])
    else for(const n of values)rows.push([key,n])
  }
  return rows
}

export function references(values,copy,added){
  const queue=[...values]
  const trial=copy?queue.slice():queue
  if(added!==null)trial.push(added)
  return {queue,trial}
}

// A page contributes once per write. An atomic publish updates the cursor
// with the data. With two independent writes a crash can replay the same page.
export function replay(pages,atomic,actions){
  let cursor=0,phase='ready',crashed=false
  const writes=[]
  for(const action of actions){
    if(cursor===pages.length)break
    if(action==='crash'&&phase!=='ready'){
      phase='ready'
      crashed=true
    }else if(action==='advance'){
      crashed=false
      if(phase==='ready')phase='read'
      else if(phase==='read'){
        writes.push(cursor)
        if(!atomic){phase='written';continue}
        cursor++
        phase='ready'
      }else{
        cursor++
        phase='ready'
      }
    }
  }
  return {cursor,phase,crashed,writes,total:writes.reduce((a,i)=>a+pages[i],0)}
}
